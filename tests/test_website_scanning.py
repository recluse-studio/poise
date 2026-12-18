"""Tests for website-friendly directory pruning, ignore files, and canvas transforms."""
from __future__ import annotations

import json
from pathlib import Path
import tempfile
import unittest

from cli.poise_cli.audit import audit
from cli.poise_cli.main import main
from cli.poise_cli.unified import run_unified_audit


class WebsiteScanningTests(unittest.TestCase):
    def test_canvas_translate_is_not_flagged_as_ui_motion(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "canvas.js").write_text(
                "function draw(context, ctx) { context.translate(10, 20); ctx.translate(1, 2); }\n",
                encoding="utf-8",
            )
            (root / "ui.js").write_text(
                "function slide(el) { el.style.transform = 'translateX(12px)'; }\n",
                encoding="utf-8",
            )
            report = audit(root, app_scope=True)
            paths = [v["path"] for v in report["violations"] if v["rule_id"] == "MOTION"]
            self.assertNotIn("canvas.js", paths)
            self.assertIn("ui.js", paths)

    def test_poiseignore_and_exclude_prune_directories(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / ".poiseignore").write_text("# generated content\nmedia/\n*.gen.js\n", encoding="utf-8")
            (root / "media").mkdir()
            (root / "media" / "bad.js").write_text("el.style.transform = 'translateY(8px)';\n", encoding="utf-8")
            (root / "extra").mkdir()
            (root / "extra" / "bad.js").write_text("el.style.transform = 'translateY(8px)';\n", encoding="utf-8")
            (root / "skip.gen.js").write_text("el.style.transform = 'translateY(8px)';\n", encoding="utf-8")
            (root / "site.js").write_text("context.translate(4, 4);\n", encoding="utf-8")

            report = run_unified_audit(root, excludes=["extra"])
            self.assertEqual(report["status"], "pass")
            self.assertEqual(report["summary"]["total_findings"], 0)

    def test_cli_exclude_flag_on_audit(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text("<main><h1>Site</h1></main>\n", encoding="utf-8")
            (root / "blog").mkdir()
            (root / "blog" / "post.js").write_text("el.style.transform = 'translateX(5px)';\n", encoding="utf-8")
            out = root / "report.json"
            code = main(["audit", str(root), "--exclude", "blog", "--output", str(out), "--check"])
            self.assertEqual(code, 0)
            payload = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual(payload["summary"]["total_findings"], 0)


if __name__ == "__main__":
    unittest.main()
