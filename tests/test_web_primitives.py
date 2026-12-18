"""Tests for Poise Web UI/UX primitives CSS and JS contract validators."""
from __future__ import annotations

from pathlib import Path
import subprocess
import unittest


ROOT = Path(__file__).resolve().parents[1]
WEB_SRC = ROOT / "kits" / "web" / "src"


class WebPrimitivesTests(unittest.TestCase):
    def test_web_primitives_css_and_js_contracts(self):
        css_path = WEB_SRC / "primitives.css"
        js_path = WEB_SRC / "primitives.js"
        index_css = (WEB_SRC / "index.css").read_text(encoding="utf-8")
        self.assertTrue(css_path.is_file(), "kits/web/src/primitives.css must exist")
        self.assertTrue(js_path.is_file(), "kits/web/src/primitives.js must exist")
        self.assertIn("./primitives.css", index_css)

        css = css_path.read_text(encoding="utf-8")
        for selector in (
            ".poise-room",
            ".poise-rail",
            ".poise-toolbar",
            ".poise-settings-page",
            ".poise-settings-section",
            ".poise-settings-row",
            ".poise-reset-bar",
            ".poise-confirmation",
            ".poise-notice",
            ".poise-empty-state",
            ".poise-help-entry",
        ):
            self.assertIn(selector, css)

        script = (
            f"import * as p from '{(WEB_SRC / 'index.js').as_uri()}';\n"
            "const badSettings = p.validateSettingsBudget({sections: [{title: 'Advanced', controls: ["
            "{label: 'Reduce motion'}, {label: 'Option 2'}, {label: 'Option 3'}, {label: 'Option 4'},"
            "{label: 'Option 5'}, {label: 'Option 6'}, {label: 'Option 7'}]}], hasResetToDefaults: false});\n"
            "if (badSettings.valid) process.exit(10);\n"
            "const badMenu = p.validateMenuBudget({items: Array.from({length: 9}, (_, i) => ({title: i === 8 ? 'Help' : `Item ${i+1}`})), hasNestedSubmenus: true});\n"
            "if (badMenu.valid) process.exit(11);\n"
            "const badConfirm = p.validateConfirmation({title: 'Are you sure?', consequence: '', recovery: '', confirmTitle: 'OK'});\n"
            "if (badConfirm.valid) process.exit(12);\n"
            "const goodConfirm = p.validateConfirmation({title: 'Delete Chapter 3?', consequence: 'Removes the file.', recovery: 'Restore from Trash.', confirmTitle: 'Delete Chapter 3'});\n"
            "if (!goodConfirm.valid) process.exit(13);\n"
            "const goodEmpty = p.validateEmptyState({title: 'No drafts yet', message: 'Start a new draft.', actionTitle: 'New draft'});\n"
            "if (!goodEmpty.valid) process.exit(14);\n"
            "console.log('WEB_PRIMITIVES_OK');\n"
        )
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", script],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, msg=f"node failed: {proc.stdout}\n{proc.stderr}")
        self.assertIn("WEB_PRIMITIVES_OK", proc.stdout)


if __name__ == "__main__":
    unittest.main()
