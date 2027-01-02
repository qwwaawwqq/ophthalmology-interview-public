#!/usr/bin/env python3
"""Offline tests for scripts/apply-calibration.py (synthetic difficulty files in a temp dir)."""

import contextlib
import importlib.util
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.dont_write_bytecode = True  # test_j 直接載入腳本，不留下 __pycache__

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "apply-calibration.py"
NAMES = ("core", "bcsc", "extra")

TABLES = {
    "core": {"q1": "moderate", "q2": "basic", "q12": "basic", "notes-01-01": "moderate"},
    "bcsc": {"bcsc-s01-rq001": "basic", "bcsc-s01-rq003": "advanced"},
    "extra": {"hard-01": "advanced", "case-01": "moderate"},
}


def suggestion(qid, bank, editorial, suggested, n=4, rate=0.5, still=0.25, seconds=42):
    return {"id": qid, "bank": bank, "editorialLevel": editorial, "n": n,
            "firstCorrectRate": rate, "stillWrongRate": still,
            "medianFirstSeconds": seconds, "exportLevelDiffers": False,
            "exportLevels": [], "suggestedLevel": suggested}


SUGGESTIONS = [
    suggestion("q12", "core", "basic", "advanced", n=5, rate=0.4, still=0.2, seconds=31.5),
    suggestion("bcsc-s01-rq003", "bcsc", "advanced", "basic", n=3, rate=1.0, still=0.0,
               seconds=None),
    suggestion("hard-01", "hard", "advanced", "moderate"),
]


class ApplyCalibrationTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.content = self.dir / "content"
        self.content.mkdir()
        for name in NAMES:
            text = json.dumps(TABLES[name], ensure_ascii=False, indent=2) + "\n"
            (self.content / f"{name}-difficulty.json").write_text(text, encoding="utf-8")
        self.report = self.dir / "report.json"
        self.write_report(SUGGESTIONS)
        self.before = self.snapshot()

    def tearDown(self):
        self.tmp.cleanup()

    def write_report(self, suggestions):
        data = {"learners": 5, "summary": [], "suggestions": suggestions}
        self.report.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    def snapshot(self):
        return {name: (self.content / f"{name}-difficulty.json").read_bytes() for name in NAMES}

    def run_script(self, *args):
        return subprocess.run(
            [sys.executable, str(SCRIPT), str(self.report), "--content-dir",
             str(self.content), *args],
            capture_output=True, text=True, encoding="utf-8")

    def test_a_no_accept_writes_nothing(self):
        result = self.run_script()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("不寫任何檔", result.stdout)
        self.assertIn("q12", result.stdout)
        self.assertEqual(self.snapshot(), self.before)

    def test_a_dry_run_writes_nothing(self):
        result = self.run_script("--accept", "q12", "--dry-run")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("基礎→進階", result.stdout)
        self.assertIn("未寫入", result.stdout)
        self.assertEqual(self.snapshot(), self.before)

    def test_b_accept_one_changes_only_that_key(self):
        result = self.run_script("--accept", "q12")
        self.assertEqual(result.returncode, 0, result.stderr)
        after = self.snapshot()
        self.assertEqual(after["bcsc"], self.before["bcsc"])
        self.assertEqual(after["extra"], self.before["extra"])
        expected = dict(TABLES["core"], q12="advanced")
        text = after["core"].decode("utf-8")
        self.assertEqual(text, json.dumps(expected, ensure_ascii=False, indent=2) + "\n")
        self.assertEqual(list(json.loads(text)), list(TABLES["core"]))
        before_lines = self.before["core"].decode("utf-8").splitlines()
        changed = [i for i, (a, b) in enumerate(zip(before_lines, text.splitlines())) if a != b]
        self.assertEqual(len(changed), 1)
        self.assertIn('"q12": "advanced"', text.splitlines()[changed[0]])
        self.assertIn("apply-enrichment.py", result.stdout)
        self.assertIn("apply-textbook.py", result.stdout)

    def test_c_unknown_id_rejects_batch(self):
        result = self.run_script("--accept", "q12,q999")
        self.assertEqual(result.returncode, 1)
        self.assertIn("q999", result.stderr)
        self.assertEqual(self.snapshot(), self.before)

    def test_d_current_level_differs_rejects_batch(self):
        changed = dict(TABLES["bcsc"], **{"bcsc-s01-rq003": "moderate"})
        path = self.content / "bcsc-difficulty.json"
        path.write_text(json.dumps(changed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        self.before = self.snapshot()
        result = self.run_script("--accept", "q12", "--accept", "bcsc-s01-rq003")
        self.assertEqual(result.returncode, 1)
        self.assertIn("分級已改，請重新產生報告", result.stderr)
        self.assertEqual(self.snapshot(), self.before)

    def test_d_invalid_new_level_rejects(self):
        bad = [dict(SUGGESTIONS[0], suggestedLevel="easy")]
        self.write_report(bad)
        result = self.run_script("--accept", "q12")
        self.assertEqual(result.returncode, 1)
        self.assertEqual(self.snapshot(), self.before)

    def test_d_non_string_fields_rejected_without_traceback(self):
        for key, value in (("bank", []), ("bank", {}), ("editorialLevel", []),
                           ("suggestedLevel", {})):
            self.write_report([dict(SUGGESTIONS[0], **{key: value})])
            result = self.run_script("--accept", "q12")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("未寫入任何檔案", result.stderr)
            self.assertNotIn("Traceback", result.stderr)
            self.assertEqual(self.snapshot(), self.before)

    def test_d_oversized_integer_rates_rejected_without_traceback(self):
        huge = 10 ** 400
        for key in ("firstCorrectRate", "stillWrongRate", "medianFirstSeconds"):
            self.write_report([dict(SUGGESTIONS[0], **{key: huge})])
            result = self.run_script("--accept", "q12")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("未寫入任何檔案", result.stderr)
            self.assertNotIn("Traceback", result.stderr)
            self.assertEqual(self.snapshot(), self.before)

    def test_e_accept_all_applies_every_suggestion(self):
        result = self.run_script("--accept-all")
        self.assertEqual(result.returncode, 0, result.stderr)
        core = json.loads((self.content / "core-difficulty.json").read_text(encoding="utf-8"))
        bcsc = json.loads((self.content / "bcsc-difficulty.json").read_text(encoding="utf-8"))
        extra = json.loads((self.content / "extra-difficulty.json").read_text(encoding="utf-8"))
        self.assertEqual(core, dict(TABLES["core"], q12="advanced"))
        self.assertEqual(bcsc, dict(TABLES["bcsc"], **{"bcsc-s01-rq003": "basic"}))
        self.assertEqual(extra, dict(TABLES["extra"], **{"hard-01": "moderate"}))

    def test_f_markdown_one_row_per_question(self):
        out = self.dir / "changes.md"
        result = self.run_script("--accept", "q12,bcsc-s01-rq003", "--markdown", str(out))
        self.assertEqual(result.returncode, 0, result.stderr)
        text = out.read_text(encoding="utf-8")
        rows = [line for line in text.splitlines()
                if line.startswith("| ") and not line.startswith("| 題號")]
        self.assertEqual(rows, [
            "| q12 | 核心 | 基礎→進階 | 5 | 40.0% | 20.0% | 31.5 |",
            "| bcsc-s01-rq003 | BCSC | 進階→基礎 | 3 | 100.0% | 0.0% | — |",
        ])
        self.assertIn(text, result.stdout)

    def test_g_markdown_inside_content_refused(self):
        result = self.run_script("--accept", "q12", "--markdown", str(self.content / "x.md"))
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse((self.content / "x.md").exists())
        self.assertEqual(self.snapshot(), self.before)
        result = self.run_script("--markdown", str(ROOT / "content" / "x.md"))
        self.assertNotEqual(result.returncode, 0)
        result = self.run_script("--markdown", str(ROOT / "index.html"))
        self.assertNotEqual(result.returncode, 0)

    def test_h_dry_run_does_not_write_markdown(self):
        out = self.dir / "preview.md"
        out.write_text("existing report\n", encoding="utf-8")
        result = self.run_script("--accept", "q12", "--dry-run", "--markdown", str(out))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(out.read_text(encoding="utf-8"), "existing report\n")
        self.assertEqual(self.snapshot(), self.before)
        missing = self.dir / "nope" / "preview.md"
        result = self.run_script("--accept", "q12", "--dry-run", "--markdown", str(missing))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertFalse(missing.exists())

    def test_i_unwritable_markdown_rejects_batch(self):
        # 檔名過長：暫存檔寫得進去，最後的替換才失敗。
        for out in (self.dir / "nope" / "changes.md", self.dir, self.dir / ("x" * 300 + ".md")):
            result = self.run_script("--accept", "q12", "--markdown", str(out))
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("未寫入任何檔案", result.stderr)
            self.assertNotIn("Traceback", result.stderr)
            self.assertEqual(self.snapshot(), self.before)
        self.assertEqual([p.name for p in self.dir.iterdir() if p.name.startswith(".calib")], [])

    def test_j_failure_midway_restores_every_file(self):
        spec = importlib.util.spec_from_file_location("apply_calibration", SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        out, real = self.dir / "changes.md", os.replace
        args = [str(self.report), "--content-dir", str(self.content), "--accept-all",
                "--markdown", str(out)]
        for existing in (None, "existing report\n"):
            for fail_at in range(1, 5):  # Markdown 與三份難度檔，輪流在其中一份失敗
                with self.subTest(existing=existing, fail_at=fail_at):
                    if existing is not None:
                        out.write_text(existing, encoding="utf-8")
                    calls = []

                    def replace(source, target):
                        calls.append(target)
                        if len(calls) == fail_at:
                            raise OSError(28, "No space left on device")
                        real(source, target)

                    stdout, stderr = io.StringIO(), io.StringIO()
                    with mock.patch.object(module.os, "replace", replace), \
                            contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
                        self.assertEqual(module.main(args), 1)
                    self.assertEqual(len(calls), fail_at)
                    self.assertIn("未寫入任何檔案", stderr.getvalue())
                    self.assertIn(str(calls[-1]), stderr.getvalue())
                    self.assertEqual(stdout.getvalue(), "")
                    self.assertEqual(self.snapshot(), self.before)
                    self.assertEqual(out.read_text(encoding="utf-8") if out.exists() else None, existing)
                    self.assertEqual([p.name for folder in (self.dir, self.content)
                                      for p in folder.iterdir() if p.name.startswith(".calib")], [])


if __name__ == "__main__":
    unittest.main()
