#!/usr/bin/env python3
"""把擁有者接受的難度校準建議寫入三份難度檔，並印出可貼入內容 PR 的異動清單。

用法：
  python3 scripts/apply-calibration.py report.json --accept q12,bcsc-s01-rq003
      [--accept-all] [--dry-run] [--markdown OUT] [--content-dir content]

輸入是 `scripts/calibrate-difficulty.py --json` 的報告，只讀其中 `suggestions[]`。
沒有 --accept／--accept-all，或有 --dry-run：只印出建議與將發生的異動，不寫檔。
整批驗證通過才寫入（全有或全無）；任何錯誤都不寫檔並以 exit 1 結束。
只由擁有者手動執行；腳本不執行建置、不碰 index.html。分級仍由擁有者逐題決定。
"""

import argparse
import json
import math
import os
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
# 與 calibrate-difficulty.py 的 BANK_FILE 相同：Hard 與陌生病例共用 extra-difficulty.json。
BANK_FILE = {"core": "core", "bcsc": "bcsc", "hard": "extra", "extra": "extra"}
FILE_NAMES = {"core": "core-difficulty.json", "bcsc": "bcsc-difficulty.json",
              "extra": "extra-difficulty.json"}
LEVELS = ("basic", "moderate", "advanced")
LEVEL_LABEL = {"basic": "基礎", "moderate": "中等", "advanced": "進階"}
BANK_LABEL = {"core": "核心", "bcsc": "BCSC", "hard": "Hard", "extra": "陌生病例"}
SUGGESTION_KEYS = ("id", "bank", "editorialLevel", "suggestedLevel", "n",
                   "firstCorrectRate", "stillWrongRate", "medianFirstSeconds")


class CalibrationError(Exception):
    pass


def _is_number(value):
    if not isinstance(value, (int, float)) or isinstance(value, bool):
        return False
    try:
        return math.isfinite(value)
    except OverflowError:
        # 超大整數（例如 401 位數）無法轉成浮點數，視為不合格。
        return False


def load_suggestions(path):
    try:
        with open(path, encoding="utf-8") as handle:
            report = json.load(handle)
    except (OSError, UnicodeDecodeError, ValueError) as exc:
        raise CalibrationError(f"無法讀取報告 {path}：{exc}")
    if not isinstance(report, dict) or not isinstance(report.get("suggestions"), list):
        raise CalibrationError("報告缺少 suggestions 陣列")
    suggestions = []
    for index, item in enumerate(report["suggestions"]):
        where = f"suggestions 第 {index + 1} 項"
        if not isinstance(item, dict):
            raise CalibrationError(f"{where} 不是物件")
        missing = [key for key in SUGGESTION_KEYS if key not in item]
        if missing:
            raise CalibrationError(f"{where} 缺少欄位 " + ", ".join(missing))
        if not isinstance(item["id"], str) or not item["id"]:
            raise CalibrationError(f"{where}：id 必須是非空字串")
        if not isinstance(item["bank"], str) or item["bank"] not in BANK_FILE:
            raise CalibrationError(f"{where}：bank 不合法：{item['bank']!r}")
        if not isinstance(item["editorialLevel"], str) or item["editorialLevel"] not in LEVELS:
            raise CalibrationError(f"{where}：editorialLevel 不合法：{item['editorialLevel']!r}")
        if not isinstance(item["suggestedLevel"], str) or item["suggestedLevel"] not in LEVELS:
            raise CalibrationError(
                f"{item['id']}：新分級必須是 basic／moderate／advanced（實際 {item['suggestedLevel']!r}）")
        if not isinstance(item["n"], int) or isinstance(item["n"], bool) or item["n"] < 1:
            raise CalibrationError(f"{where}：n 必須是正整數")
        for key in ("firstCorrectRate", "stillWrongRate"):
            if not _is_number(item[key]):
                raise CalibrationError(f"{where}：{key} 必須是數字")
        seconds = item["medianFirstSeconds"]
        if seconds is not None and not _is_number(seconds):
            raise CalibrationError(f"{where}：medianFirstSeconds 必須是數字或 null")
        suggestions.append({key: item[key] for key in SUGGESTION_KEYS})
    return suggestions


def parse_accept(values):
    ids = []
    for value in values or []:
        for part in value.split(","):
            part = part.strip()
            if part and part not in ids:
                ids.append(part)
    return ids


def select(suggestions, accept_ids, accept_all):
    if accept_all:
        return list(suggestions)
    by_id = {}
    for item in suggestions:
        by_id.setdefault(item["id"], []).append(item)
    chosen, errors = [], []
    for qid in accept_ids:
        matches = by_id.get(qid)
        if not matches:
            errors.append(f"{qid}：不在報告的 suggestions 裡")
        elif len(matches) > 1:
            errors.append(f"{qid}：在報告中出現於多個庫，無法判斷")
        else:
            chosen.append(matches[0])
    if errors:
        raise CalibrationError("\n".join(errors))
    return chosen


def load_tables(content_dir):
    tables, texts = {}, {}
    for key, name in FILE_NAMES.items():
        path = Path(content_dir) / name
        try:
            text = path.read_text(encoding="utf-8")
            tables[key] = json.loads(text)
        except (OSError, UnicodeDecodeError, ValueError) as exc:
            raise CalibrationError(f"無法讀取難度檔 {path}：{exc}")
        if not isinstance(tables[key], dict):
            raise CalibrationError(f"難度檔 {path} 不是物件")
        texts[key] = text
    return tables, texts


def plan_changes(chosen, tables):
    """驗證整批；回傳 {檔案鍵: {題號: 新分級}}。有任何錯誤就拋出。"""
    changes, errors = {}, []
    for item in chosen:
        file_key = BANK_FILE[item["bank"]]
        qid = item["id"]
        current = tables[file_key].get(qid)
        if qid not in tables[file_key]:
            errors.append(f"{qid}：不在 {FILE_NAMES[file_key]}")
            continue
        if current != item["editorialLevel"]:
            errors.append(f"{qid}：{FILE_NAMES[file_key]} 現行為 {current!r}，報告為 "
                          f"{item['editorialLevel']!r}；分級已改，請重新產生報告")
            continue
        previous = changes.setdefault(file_key, {}).get(qid)
        if previous is not None and previous != item["suggestedLevel"]:
            errors.append(f"{qid}：同一難度檔收到互相衝突的新分級")
            continue
        changes[file_key][qid] = item["suggestedLevel"]
    if errors:
        raise CalibrationError("\n".join(errors))
    return changes


def serialize(table):
    return json.dumps(table, ensure_ascii=False, indent=2) + "\n"


def write_changes(content_dir, tables, changes):
    outputs = {}
    for file_key, updates in changes.items():
        table = dict(tables[file_key])
        for qid, level in updates.items():
            table[qid] = level  # 既有鍵：原位更新，順序不變
        outputs[file_key] = serialize(table)
    # 先全部寫成暫存檔，再逐一替換，盡量避免寫到一半。
    staged = []
    try:
        for file_key, text in outputs.items():
            target = Path(content_dir) / FILE_NAMES[file_key]
            fd, tmp = tempfile.mkstemp(dir=target.parent, prefix=".calib-", suffix=".json")
            with os.fdopen(fd, "w", encoding="utf-8", newline="") as handle:
                handle.write(text)
            staged.append((tmp, target))
    except OSError:
        for tmp, _ in staged:
            os.unlink(tmp)
        raise
    for tmp, target in staged:
        os.replace(tmp, target)


def stage_markdown(path, markdown):
    """把 Markdown 寫到目的地同目錄的暫存檔；目錄不存在或不可寫時丟 OSError。"""
    target = Path(path)
    if target.is_dir():
        raise IsADirectoryError(f"{path} 是目錄")
    fd, tmp = tempfile.mkstemp(dir=target.parent if str(target.parent) else ".",
                               prefix=".calib-md-", suffix=".md")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(markdown)
    except BaseException:
        os.unlink(tmp)
        raise
    return tmp, target


def pct(value):
    return f"{value * 100:.1f}%"


def render_markdown(items, title):
    lines = [f"## {title}", ""]
    if not items:
        lines.append("（無）")
        return "\n".join(lines) + "\n"
    lines += [
        "| 題號 | 庫 | 原分級→新分級 | n | 首答正確率 | 仍錯比例 | 首答秒數中位數 |",
        "|---|---|---|---:|---:|---:|---:|",
    ]
    for s in items:
        seconds = s["medianFirstSeconds"]
        lines.append(
            f"| {s['id']} | {BANK_LABEL[s['bank']]} "
            f"| {LEVEL_LABEL[s['editorialLevel']]}→{LEVEL_LABEL[s['suggestedLevel']]} "
            f"| {s['n']} | {pct(s['firstCorrectRate'])} | {pct(s['stillWrongRate'])} "
            f"| {'—' if seconds is None else f'{seconds:g}'} |")
    return "\n".join(lines) + "\n"


def _refuse_protected(path, content_dir):
    resolved = Path(path).resolve()
    if resolved == (ROOT / "index.html").resolve():
        return True
    for content in {CONTENT.resolve(), Path(content_dir).resolve()}:
        if resolved == content or content in resolved.parents:
            return True
    return False


def main(argv=None):
    parser = argparse.ArgumentParser(description="把擁有者接受的難度校準建議寫入難度檔")
    parser.add_argument("report", metavar="REPORT")
    parser.add_argument("--accept", action="append", metavar="IDS",
                        help="接受的題號，逗號分隔；可重複")
    parser.add_argument("--accept-all", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--markdown", metavar="OUT")
    parser.add_argument("--content-dir", default=str(CONTENT))
    args = parser.parse_args(argv)
    if args.markdown and _refuse_protected(args.markdown, args.content_dir):
        parser.error("--markdown 不可寫入 content/ 或 index.html")

    try:
        suggestions = load_suggestions(args.report)
        accept_ids = parse_accept(args.accept)
        tables, texts = load_tables(args.content_dir)
        if not accept_ids and not args.accept_all:
            sys.stdout.write("未指定 --accept 或 --accept-all：只列出建議，不寫任何檔。\n\n")
            sys.stdout.write(render_markdown(suggestions, "報告中的建議（未接受）"))
            return 0
        chosen = select(suggestions, accept_ids, args.accept_all)
        changes = plan_changes(chosen, tables)
    except CalibrationError as exc:
        print("錯誤，未寫入任何檔案：\n" + str(exc), file=sys.stderr)
        return 1

    title = "難度分級異動（預覽，未寫入）" if args.dry_run else "難度分級異動"
    markdown = render_markdown(chosen, title)
    if not args.dry_run:
        # 先把 Markdown 寫成暫存檔，確認目的地可寫後才改難度檔（全有或全無）。
        staged_md = None
        if args.markdown:
            try:
                staged_md = stage_markdown(args.markdown, markdown)
            except OSError as exc:
                print(f"錯誤，未寫入任何檔案：無法寫入 --markdown {args.markdown}：{exc}",
                      file=sys.stderr)
                return 1
        try:
            write_changes(args.content_dir, tables, changes)
        except BaseException:
            if staged_md:
                os.unlink(staged_md[0])
            raise
        if staged_md:
            os.replace(*staged_md)
    sys.stdout.write(markdown)
    if args.dry_run:
        sys.stdout.write("\n--dry-run：未寫入任何檔。\n")
    else:
        files = "、".join(FILE_NAMES[k] for k in changes) or "（無）"
        sys.stdout.write(f"\n已更新：{files}\n")
        sys.stdout.write("接著請執行 `python3 scripts/apply-enrichment.py` 與 "
                         "`python3 scripts/apply-textbook.py`（本腳本不執行、不碰 index.html）。\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
