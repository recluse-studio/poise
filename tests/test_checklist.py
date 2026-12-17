"""Tests for Poise's 8-stage Markdown audit checklist and CLI generator/verifier."""
from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))

from poise_cli import bundle
from poise_cli.main import main


class ChecklistTests(unittest.TestCase):
    def test_audit_checklist_doc_exists_has_all_8_stages_and_is_synced(self):
        doc = ROOT / "docs" / "AUDIT_CHECKLIST.md"
        self.assertTrue(doc.is_file(), "docs/AUDIT_CHECKLIST.md must exist")
        text = doc.read_text(encoding="utf-8")
        for stage_num in range(1, 9):
            self.assertIn(f"## Stage {stage_num}:", text)
        self.assertIn("poise audit", text)
        self.assertIn("poise checklist --verify", text)
        self.assertIn("Evidence:", text)
        self.assertIn("docs/AUDIT_CHECKLIST.md", bundle.COMMON)

    def test_cli_generates_surface_checklist_and_verify_blocks_incomplete_or_blank_evidence(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp) / "SampleApp"
            app_dir.mkdir()
            (app_dir / "PreferencesView.swift").write_text(
                "import SwiftUI\nstruct PreferencesView: View { var body: some View { Text(\"Prefs\") } }\n",
                encoding="utf-8",
            )
            (app_dir / "WorkspaceSidebar.swift").write_text(
                "import SwiftUI\nstruct WorkspaceSidebar: View { var body: some View { Text(\"Rail\") } }\n",
                encoding="utf-8",
            )
            (app_dir / "MainEditorView.swift").write_text(
                "import SwiftUI\nstruct MainEditorView: View { var body: some View { Text(\"Editor\") } }\n",
                encoding="utf-8",
            )
            out_md = Path(tmp) / "poise-audit-checklist.md"

            rc_gen = main(["checklist", str(app_dir), "--output", str(out_md)])
            self.assertEqual(rc_gen, 0)
            self.assertTrue(out_md.is_file())
            generated = out_md.read_text(encoding="utf-8")
            self.assertIn("PreferencesView", generated)
            self.assertIn("WorkspaceSidebar", generated)
            self.assertIn("MainEditorView", generated)
            for stage_num in range(1, 9):
                self.assertIn(f"## Stage {stage_num}:", generated)

            # Unchecked generated checklist must fail --verify
            self.assertEqual(main(["checklist", "--verify", str(out_md)]), 1)

            # Checking all boxes WITHOUT replacing placeholder evidence must still fail --verify
            checked_no_evidence = generated.replace("- [ ]", "- [x]")
            out_md.write_text(checked_no_evidence, encoding="utf-8")
            self.assertEqual(main(["checklist", "--verify", str(out_md)]), 1)

            # Replacing every placeholder evidence block with real observations must pass --verify
            completed = "\n".join(
                "Inspected PreferencesView, WorkspaceSidebar, and MainEditorView in code and rendered screenshots; verified alignment and exit 0."
                if line.strip().startswith("> TODO:")
                else line
                for line in checked_no_evidence.splitlines()
            ) + "\n"
            out_md.write_text(completed, encoding="utf-8")
            self.assertEqual(main(["checklist", "--verify", str(out_md)]), 0)

    def test_skill_and_cli_docs_mandate_staged_checklist_workflow(self):
        skill = (ROOT / "skill" / "SKILL.md").read_text(encoding="utf-8")
        cli_doc = (ROOT / "docs" / "CLI.md").read_text(encoding="utf-8")
        self.assertIn("docs/AUDIT_CHECKLIST.md", skill)
        self.assertIn("poise checklist", skill)
        self.assertIn("poise checklist --verify", skill)
        self.assertIn("poise checklist", cli_doc)
        self.assertIn("--verify", cli_doc)


if __name__ == "__main__":
    unittest.main()
