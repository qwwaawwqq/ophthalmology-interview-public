#!/usr/bin/env python3
"""Offline tests for scripts/calibrate-difficulty.py (synthetic exports in a temp dir)."""

import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "calibrate-difficulty.py"
DIFFICULTY = [ROOT / "content" / f"{name}-difficulty.json" for name in ("core", "bcsc", "extra")]


def load(name):
    with open(ROOT / "content" / f"{name}-difficulty.json", encoding="utf-8") as handle:
        return json.load(handle)


CORE = load("core")
BCSC = load("bcsc")


def first_id(table, level, skip=0):
    return [qid for qid, value in table.items() if value == level][skip]


def row(qid, bank="core", level=None, first="correct", still_wrong=False, seconds=None):
    table = CORE if bank == "core" else BCSC
    data = {"id": qid, "bankKind": bank, "pastExam": False,
            "level": level or table[qid], "first": first, "retries": 0,
            "stillWrong": still_wrong, "firstDay": "2026-12-10"}
    if seconds is not None:
        data["firstSeconds"] = seconds
    return data


def export(rows):
    return {"schemaVersion": 1, "kind": "oph-difficulty-calibration",
            "exportedAt": "2026-12-31", "contentVersion": None, "rows": rows}


class CalibrateDifficultyTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.count = 0

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, data):
        self.count += 1
        path = self.dir / f"learner{self.count}.json"
        text = data if isinstance(data, str) else json.dumps(data)
        path.write_text(text, encoding="utf-8")
        return str(path)

    def run_script(self, files, *extra):
        out = self.dir / "report.json"
        proc = subprocess.run(
            [sys.executable, str(SCRIPT), *files, "--json", str(out), *extra],
            capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        return json.loads(out.read_text(encoding="utf-8")), proc

    def learners(self, qid, firsts, bank="core"):
        return [self.write(export([row(qid, bank, first=f)])) for f in firsts]

    def test_malformed_files_are_skipped(self):
        qid = first_id(CORE, "basic")
        good = self.write(export([row(qid)]))
        bad_rows = [
            "{not json",
            json.dumps({"kind": "oph-difficulty-calibration", "rows": []}),
            json.dumps(dict(export([]), schemaVersion=2)),
            json.dumps(dict(export([]), kind="other")),
            json.dumps(export([dict(row(qid), bankKind="nope")])),
            json.dumps(export([dict(row(qid), first="maybe")])),
            json.dumps(export([dict(row(qid), retries=-1)])),
            json.dumps(export([dict(row(qid), stillWrong="no")])),
            json.dumps(export([dict(row(qid), firstSeconds="ten")])),
            json.dumps(export([row(qid), {"id": qid}])),
        ]
        bad = [self.write(text) for text in bad_rows]
        report, proc = self.run_script([good, *bad], "--min-learners", "1")
        self.assertEqual(report["learners"], 1)
        self.assertEqual(proc.stderr.count("略過"), len(bad))
        self.assertIn("# 難度校準報告", proc.stdout)

    def test_oversized_seconds_skips_file_not_batch(self):
        qid = first_id(CORE, "basic")
        good = self.write(export([row(qid)]))
        huge = "1" * 401
        text = json.dumps(export([row(qid)])).replace(
            '"firstDay"', '"firstSeconds": ' + huge + ', "firstDay"', 1)
        bad = self.write(text)
        report, proc = self.run_script([good, bad], "--min-learners", "1")
        self.assertEqual(report["learners"], 1)
        self.assertEqual(proc.stderr.count("略過"), 1)
        self.assertIn("firstSeconds", proc.stderr)

    def test_duplicate_ids_in_one_file_count_once(self):
        qid = first_id(CORE, "basic")
        path = self.write(export([row(qid, first="wrong"), row(qid, first="correct"),
                                  row(qid, first="correct")]))
        report, proc = self.run_script([path], "--min-learners", "1")
        summary = next(s for s in report["summary"]
                       if s["bank"] == "core" and s["editorialLevel"] == "basic")
        self.assertEqual(summary["answers"], 1)
        self.assertEqual(summary["firstCorrectRate"], 0.0)
        self.assertEqual(report["suggestions"][0]["n"], 1)
        self.assertIn("重複題號", proc.stderr)

    def test_no_suggestion_below_min_learners(self):
        qid = first_id(CORE, "basic")
        files = self.learners(qid, ["wrong", "wrong"])
        report, _ = self.run_script(files)  # default --min-learners 3
        self.assertEqual(report["suggestions"], [])
        report, _ = self.run_script(files, "--min-learners", "2")
        self.assertEqual([s["id"] for s in report["suggestions"]], [qid])
        self.assertEqual(report["suggestions"][0]["suggestedLevel"], "advanced")

    def test_threshold_boundaries(self):
        moderate = first_id(CORE, "moderate")
        # 17/20 = 0.85 exactly -> basic (>= --basic).
        files = self.learners(moderate, ["correct"] * 17 + ["wrong"] * 3)
        report, _ = self.run_script(files)
        self.assertEqual(report["suggestions"][0]["suggestedLevel"], "basic")
        # 16/20 = 0.80 -> moderate, same as editorial: no suggestion.
        files = self.learners(moderate, ["correct"] * 16 + ["wrong"] * 4)
        report, _ = self.run_script(files)
        self.assertEqual(report["suggestions"], [])

        advanced = first_id(CORE, "advanced")
        # 3/5 = 0.60 exactly -> moderate (not < --advanced).
        files = self.learners(advanced, ["correct"] * 3 + ["wrong"] * 2)
        report, _ = self.run_script(files)
        self.assertEqual(report["suggestions"][0]["suggestedLevel"], "moderate")
        # 2/5 = 0.40 -> advanced, same as editorial: no suggestion.
        files = self.learners(advanced, ["correct"] * 2 + ["wrong"] * 3)
        report, _ = self.run_script(files)
        self.assertEqual(report["suggestions"], [])
        # Custom thresholds move the boundary.
        report, _ = self.run_script(files, "--advanced", "0.40")
        self.assertEqual(report["suggestions"][0]["suggestedLevel"], "moderate")

    def test_stats_and_export_level_mismatch(self):
        qid = first_id(BCSC, "basic")
        files = [
            self.write(export([row(qid, "bcsc", first="wrong", still_wrong=True, seconds=10)])),
            self.write(export([row(qid, "bcsc", level="advanced", first="wrong", seconds=30)])),
            self.write(export([row(qid, "bcsc", first="correct")])),
        ]
        report, proc = self.run_script(files)
        s = report["suggestions"][0]
        self.assertEqual((s["id"], s["bank"], s["n"]), (qid, "bcsc", 3))
        self.assertAlmostEqual(s["firstCorrectRate"], 1 / 3)
        self.assertAlmostEqual(s["stillWrongRate"], 1 / 3)
        self.assertEqual(s["medianFirstSeconds"], 20)
        self.assertTrue(s["exportLevelDiffers"])
        self.assertIn("匯出時分級不同", proc.stdout)

    def test_refuses_json_into_content(self):
        path = self.write(export([]))
        proc = subprocess.run(
            [sys.executable, str(SCRIPT), path, "--json", str(ROOT / "content" / "x.json")],
            capture_output=True, text=True, check=False)
        self.assertNotEqual(proc.returncode, 0)
        self.assertFalse((ROOT / "content" / "x.json").exists())

    def test_content_files_unchanged(self):
        before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in DIFFICULTY}
        qid = first_id(CORE, "basic")
        self.run_script(self.learners(qid, ["wrong"] * 3))
        after = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in DIFFICULTY}
        self.assertEqual(before, after)

    def summary_row(self, report, bank, level):
        return next(s for s in report["summary"]
                    if s["bank"] == bank and s["editorialLevel"] == level)

    def test_summary_median_seconds(self):
        a, b = first_id(CORE, "basic"), first_id(CORE, "basic", 1)
        files = [
            self.write(export([row(a, seconds=10), row(b, seconds=40)])),
            self.write(export([row(a, seconds=20), row(b)])),
        ]
        report, proc = self.run_script(files)
        s = self.summary_row(report, "core", "basic")
        self.assertEqual(s["answers"], 4)
        self.assertEqual(s["withSeconds"], 3)
        self.assertEqual(s["medianFirstSeconds"], 20)
        self.assertIn("| 首答秒數中位數 |", proc.stdout.splitlines()[7])

    def test_summary_without_seconds_is_none(self):
        qid = first_id(CORE, "advanced")
        report, proc = self.run_script(self.learners(qid, ["wrong"]))
        s = self.summary_row(report, "core", "advanced")
        self.assertEqual(s["answers"], 1)
        self.assertIsNone(s["medianFirstSeconds"])
        self.assertEqual(s["withSeconds"], 0)
        line = next(l for l in proc.stdout.splitlines() if l.startswith("| 核心 | 進階 "))
        self.assertTrue(line.endswith("| 0.0% | 0.0% | — |"), line)
        empty = self.summary_row(report, "bcsc", "basic")
        self.assertIsNone(empty["stillWrongRate"])
        self.assertIsNone(empty["medianFirstSeconds"])

    def test_summary_still_wrong_rate(self):
        a, b = first_id(BCSC, "moderate"), first_id(BCSC, "moderate", 1)
        files = [
            self.write(export([row(a, "bcsc", first="wrong", still_wrong=True),
                               row(b, "bcsc")])),
            self.write(export([row(a, "bcsc", first="wrong"),
                               row(b, "bcsc", first="wrong", still_wrong=True)])),
            self.write(export([row(a, "bcsc")])),
        ]
        report, _ = self.run_script(files)
        s = self.summary_row(report, "bcsc", "moderate")
        self.assertEqual(s["answers"], 5)
        self.assertAlmostEqual(s["stillWrongRate"], 2 / 5)

    def test_json_questions_lists_every_question(self):
        a = first_id(CORE, "basic")
        b = first_id(BCSC, "moderate")
        files = [self.write(export([row(a, first="wrong"), row(b, "bcsc")]))]
        report, _ = self.run_script(files)  # default --min-learners 3: no suggestions
        self.assertEqual(report["suggestions"], [])
        self.assertEqual(len(report["questions"]), 2)
        keys = [(q["bank"], q["id"]) for q in report["questions"]]
        self.assertEqual(keys, sorted(keys))
        self.assertEqual(set(keys), {("core", a), ("bcsc", b)})
        self.assertTrue(all(q["n"] == 1 for q in report["questions"]))


if __name__ == "__main__":
    unittest.main()
