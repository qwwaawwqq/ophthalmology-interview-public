#!/usr/bin/env python3
"""彙整匿名首答匯出檔，對照編輯難度檔，列出分級可能需要調整的題目。

用法：
  python3 scripts/calibrate-difficulty.py FILE... [--min-learners 3]
      [--basic 0.85] [--advanced 0.60] [--json OUT]

只讀取輸入檔與 content/*-difficulty.json，絕不寫入 content/ 或 index.html。
結果只是供人工審閱的建議；分級調整需另開內容 PR。
"""

import argparse
import json
import math
import re
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
DIFFICULTY_FILES = {
    "core": CONTENT / "core-difficulty.json",
    "bcsc": CONTENT / "bcsc-difficulty.json",
    "extra": CONTENT / "extra-difficulty.json",
}
# Hard 與陌生病例兩庫共用 extra-difficulty.json。
BANK_FILE = {"core": "core", "bcsc": "bcsc", "hard": "extra", "extra": "extra"}
BANKS = ("core", "bcsc", "hard", "extra")
LEVELS = ("basic", "moderate", "advanced")
LEVEL_LABEL = {"basic": "基礎", "moderate": "中等", "advanced": "進階"}
BANK_LABEL = {"core": "核心", "bcsc": "BCSC", "hard": "Hard", "extra": "陌生病例"}
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TOP_KEYS = {"schemaVersion", "kind", "exportedAt", "contentVersion", "rows"}
ROW_KEYS = {"id", "bankKind", "pastExam", "level", "first", "retries",
            "stillWrong", "firstDay"}


def warn(message):
    print(message, file=sys.stderr)


def _is_int(value):
    return isinstance(value, int) and not isinstance(value, bool)


def _is_number(value):
    if not isinstance(value, (int, float)) or isinstance(value, bool):
        return False
    try:
        return math.isfinite(value)
    except OverflowError:
        # 超大整數（例如 401 位數）無法轉成浮點數，視為不合格。
        return False


def validate_row(row):
    """回傳錯誤訊息；合格則回傳 None。"""
    if not isinstance(row, dict):
        return "列不是物件"
    missing = sorted(ROW_KEYS - row.keys())
    if missing:
        return "缺少欄位 " + ", ".join(missing)
    if not isinstance(row["id"], str) or not row["id"].strip():
        return "id 必須是非空字串"
    if row["bankKind"] not in BANKS:
        return f"bankKind 不合法：{row['bankKind']!r}"
    if not isinstance(row["pastExam"], bool):
        return "pastExam 必須是布林值"
    if row["level"] not in LEVELS:
        return f"level 不合法：{row['level']!r}"
    if row["first"] not in ("correct", "wrong"):
        return f"first 不合法：{row['first']!r}"
    if not _is_int(row["retries"]) or row["retries"] < 0:
        return "retries 必須是非負整數"
    if not isinstance(row["stillWrong"], bool):
        return "stillWrong 必須是布林值"
    if not isinstance(row["firstDay"], str) or not DATE_RE.match(row["firstDay"]):
        return "firstDay 必須是 YYYY-MM-DD"
    seconds = row.get("firstSeconds")
    if seconds is not None and (not _is_number(seconds) or seconds < 0):
        return "firstSeconds 必須是非負數或 null"
    return None


def validate_export(data):
    """回傳錯誤訊息；合格則回傳 None。"""
    if not isinstance(data, dict):
        return "最外層不是物件"
    missing = sorted(TOP_KEYS - data.keys())
    if missing:
        return "缺少欄位 " + ", ".join(missing)
    if data["schemaVersion"] != 1 or isinstance(data["schemaVersion"], bool):
        return f"schemaVersion 必須是 1（實際 {data['schemaVersion']!r}）"
    if data["kind"] != "oph-difficulty-calibration":
        return f"kind 不合法：{data['kind']!r}"
    if not isinstance(data["exportedAt"], str) or not data["exportedAt"]:
        return "exportedAt 必須是非空字串"
    version = data["contentVersion"]
    if version is not None and not isinstance(version, str):
        return "contentVersion 必須是字串或 null"
    if not isinstance(data["rows"], list):
        return "rows 必須是陣列"
    for index, row in enumerate(data["rows"]):
        error = validate_row(row)
        if error:
            return f"第 {index + 1} 列：{error}"
    return None


def load_exports(paths):
    """讀取並驗證匯出檔；不合格的檔案整檔略過。回傳每位學習者的題目字典。"""
    learners = []
    for path in paths:
        try:
            with open(path, encoding="utf-8") as handle:
                data = json.load(handle)
        except (OSError, UnicodeDecodeError, ValueError) as exc:
            warn(f"略過 {path}：無法讀取 JSON（{exc}）")
            continue
        error = validate_export(data)
        if error:
            warn(f"略過 {path}：{error}")
            continue
        rows = {}
        duplicates = 0
        for row in data["rows"]:
            if row["id"] in rows:
                duplicates += 1
                continue
            rows[row["id"]] = row
        if duplicates:
            warn(f"{path}：{duplicates} 個重複題號只計第一列")
        learners.append(rows)
    return learners


def load_editorial():
    editorial = {}
    for key, path in DIFFICULTY_FILES.items():
        with open(path, encoding="utf-8") as handle:
            editorial[key] = json.load(handle)
    return editorial


def suggest_level(rate, basic, advanced):
    if rate >= basic:
        return "basic"
    if rate < advanced:
        return "advanced"
    return "moderate"


def aggregate(learners, editorial, min_learners, basic, advanced):
    per_question = {}
    unknown = set()
    for rows in learners:
        for qid, row in rows.items():
            bank = row["bankKind"]
            level = editorial[BANK_FILE[bank]].get(qid)
            if level not in LEVELS:
                unknown.add((bank, qid))
                continue
            entry = per_question.setdefault((bank, qid), {
                "id": qid, "bank": bank, "editorialLevel": level,
                "n": 0, "correct": 0, "stillWrong": 0, "seconds": [],
                "exportLevels": set(),
            })
            entry["n"] += 1
            entry["correct"] += row["first"] == "correct"
            entry["stillWrong"] += row["stillWrong"]
            if row.get("firstSeconds") is not None:
                entry["seconds"].append(row["firstSeconds"])
            entry["exportLevels"].add(row["level"])
    if unknown:
        warn(f"{len(unknown)} 個題號不在該庫的編輯難度檔，未計入")

    summary = []
    for bank in BANKS:
        for level in LEVELS:
            entries = [e for e in per_question.values()
                       if e["bank"] == bank and e["editorialLevel"] == level]
            answers = sum(e["n"] for e in entries)
            correct = sum(e["correct"] for e in entries)
            still_wrong = sum(e["stillWrong"] for e in entries)
            seconds = [x for e in entries for x in e["seconds"]]
            summary.append({
                "bank": bank, "editorialLevel": level,
                "questions": len(entries), "answers": answers,
                "firstCorrectRate": correct / answers if answers else None,
                "stillWrongRate": still_wrong / answers if answers else None,
                "medianFirstSeconds": (statistics.median(seconds)
                                       if seconds else None),
                "withSeconds": len(seconds),
            })

    questions = []
    suggestions = []
    for key in sorted(per_question):
        e = per_question[key]
        rate = e["correct"] / e["n"]
        mismatch = sorted(e["exportLevels"] - {e["editorialLevel"]})
        item = {
            "id": e["id"], "bank": e["bank"],
            "editorialLevel": e["editorialLevel"], "n": e["n"],
            "firstCorrectRate": rate,
            "stillWrongRate": e["stillWrong"] / e["n"],
            "medianFirstSeconds": (statistics.median(e["seconds"])
                                   if e["seconds"] else None),
            "exportLevelDiffers": bool(mismatch),
            "exportLevels": mismatch,
        }
        questions.append(item)
        if e["n"] >= min_learners:
            suggested = suggest_level(rate, basic, advanced)
            if suggested != e["editorialLevel"]:
                suggestions.append(dict(item, suggestedLevel=suggested))
    return {
        "learners": len(learners),
        "thresholds": {"minLearners": min_learners, "basic": basic,
                       "advanced": advanced},
        "summary": summary,
        "suggestions": suggestions,
        "questions": questions,
        "exportLevelMismatches": [q for q in questions if q["exportLevelDiffers"]],
        "unknownQuestions": [{"bank": b, "id": q} for b, q in sorted(unknown)],
    }


def pct(value):
    return "—" if value is None else f"{value * 100:.1f}%"


def secs(value):
    return "—" if value is None else f"{value:g}"


def render_markdown(report):
    t = report["thresholds"]
    lines = [
        "# 難度校準報告",
        "",
        f"學習者檔案：{report['learners']}。門檻：正確率 ≥ {t['basic']:.2f} 建議基礎，"
        f"< {t['advanced']:.2f} 建議進階，其餘中等；學習者數 ≥ {t['minLearners']} 才提建議。",
        "樣本來自個人與 PGY 學習者的首答，不等於甄審通過率。",
        "",
        "## 各庫各級首答正確率（依編輯分級）",
        "",
        "| 庫 | 編輯分級 | 題數 | 首答數 | 首答正確率 | 仍錯比例 | 首答秒數中位數 |",
        "|---|---|---:|---:|---:|---:|---:|",
    ]
    for row in report["summary"]:
        lines.append(
            f"| {BANK_LABEL[row['bank']]} | {LEVEL_LABEL[row['editorialLevel']]} "
            f"| {row['questions']} | {row['answers']} | {pct(row['firstCorrectRate'])} "
            f"| {pct(row['stillWrongRate'])} | {secs(row['medianFirstSeconds'])} |")
    lines += ["", "## 建議調整的題目", ""]
    if report["suggestions"]:
        lines += [
            "| 題號 | 庫 | 編輯分級 | n | 首答正確率 | 建議 | 仍錯比例 | 首答秒數中位數 | 備註 |",
            "|---|---|---|---:|---:|---|---:|---:|---|",
        ]
        for s in report["suggestions"]:
            note = "匯出時分級不同" if s["exportLevelDiffers"] else ""
            lines.append(
                f"| {s['id']} | {BANK_LABEL[s['bank']]} | {LEVEL_LABEL[s['editorialLevel']]} "
                f"| {s['n']} | {pct(s['firstCorrectRate'])} | {LEVEL_LABEL[s['suggestedLevel']]} "
                f"| {pct(s['stillWrongRate'])} | {secs(s['medianFirstSeconds'])} | {note} |")
    else:
        lines.append("沒有符合條件的建議。")
    mismatches = report["exportLevelMismatches"]
    if mismatches:
        lines += ["", "## 匯出時分級不同", "",
                  "以下題目的匯出 `level` 與現行編輯難度檔不同，可能是匯出後分級已改：", ""]
        for q in mismatches:
            exported = "、".join(LEVEL_LABEL[x] for x in q["exportLevels"])
            lines.append(f"- {q['id']}（{BANK_LABEL[q['bank']]}）：編輯 "
                         f"{LEVEL_LABEL[q['editorialLevel']]}，匯出 {exported}")
    return "\n".join(lines) + "\n"


def _rate(text):
    value = float(text)
    if not math.isfinite(value) or not 0.0 <= value <= 1.0:
        raise argparse.ArgumentTypeError("必須介於 0 與 1")
    return value


def _positive_int(text):
    value = int(text)
    if value < 1:
        raise argparse.ArgumentTypeError("必須 ≥ 1")
    return value


def _refuse_protected(path):
    resolved = Path(path).resolve()
    if resolved == (ROOT / "index.html").resolve():
        return True
    content = CONTENT.resolve()
    return resolved == content or content in resolved.parents


def main(argv=None):
    parser = argparse.ArgumentParser(description="彙整匿名首答匯出檔並提出難度調整建議")
    parser.add_argument("files", nargs="+", metavar="FILE")
    parser.add_argument("--min-learners", type=_positive_int, default=3)
    parser.add_argument("--basic", type=_rate, default=0.85)
    parser.add_argument("--advanced", type=_rate, default=0.60)
    parser.add_argument("--json", dest="json_out", metavar="OUT")
    args = parser.parse_args(argv)
    if args.advanced > args.basic:
        parser.error("--advanced 不可大於 --basic")
    if args.json_out and _refuse_protected(args.json_out):
        parser.error("--json 不可寫入 content/ 或 index.html")

    learners = load_exports(args.files)
    report = aggregate(learners, load_editorial(), args.min_learners,
                       args.basic, args.advanced)
    sys.stdout.write(render_markdown(report))
    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as handle:
            json.dump(report, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
