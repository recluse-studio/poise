"""Tests for the editorial website profile and web kit layer."""
from __future__ import annotations

import json
from pathlib import Path
import tempfile
import unittest

from cli.poise_cli.main import main
from cli.poise_cli.unified import run_unified_audit

ROOT = Path(__file__).resolve().parent.parent


class WebsiteProfileTests(unittest.TestCase):
    def test_editorial_css_and_docs_exist(self) -> None:
        self.assertTrue((ROOT / "docs" / "WEBSITE.md").is_file())
        editorial = (ROOT / "kits" / "web" / "src" / "editorial.css").read_text(encoding="utf-8")
        self.assertIn(".poise-editorial", editorial)
        self.assertIn("prefers-reduced-motion", editorial)
        self.assertIn("forced-colors", editorial)
        pkg = json.loads((ROOT / "kits" / "web" / "package.json").read_text(encoding="utf-8"))
        self.assertEqual(pkg["exports"]["./editorial.css"], "./src/editorial.css")

    def test_website_profile_records_profile_and_skips_settings_surface(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "SettingsView.tsx").write_text(
                "export function SettingsView() { return <Button>Save</Button>; }\n",
                encoding="utf-8",
            )
            (root / "index.html").write_text("<main><a href='/support/'>Support</a></main>\n", encoding="utf-8")
            app_report = run_unified_audit(root, profile="app")
            web_report = run_unified_audit(root, profile="website")
            self.assertEqual(web_report["profile"], "website")
            app_rules = {f["rule_id"] for f in app_report["domains"]["ui_congruence"]["findings"]}
            web_rules = {f["rule_id"] for f in web_report["domains"]["ui_congruence"]["findings"]}
            self.assertIn("UNCONGRUENT_SETTINGS_SURFACE", app_rules)
            self.assertNotIn("UNCONGRUENT_SETTINGS_SURFACE", web_rules)

    def test_cli_accepts_website_profile(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text("<main><a href='/support/'>Support</a></main>\n", encoding="utf-8")
            out = root / "audit.json"
            code = main(["audit", str(root), "--profile", "website", "--output", str(out)])
            self.assertEqual(code, 0)
            payload = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual(payload["profile"], "website")


if __name__ == "__main__":
    unittest.main()
