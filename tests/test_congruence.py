"""Tests for Poise UI congruence and layout alignment auditing."""
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))


class CongruenceAuditTests(unittest.TestCase):
    def test_congruence_catches_unaligned_settings_and_sidebar_mismatch(self):
        from poise_cli.congruence import audit_congruence

        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "AppearanceSettingsView.swift").write_text(
                """import SwiftUI
struct AppearanceSettingsView: View {
    var body: some View {
        ScrollView {
            VStack {
                Toggle("Focus", isOn: $a)
                Toggle("Typewriter", isOn: $b)
                Button("Small") {}
                    .frame(width: 28, height: 28)
            }
        }
        .background(palette.drawerColumnColor)
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "WorkspaceRail.swift").write_text(
                """import SwiftUI
struct WorkspaceRail: View {
    var body: some View {
        VStack {
            Button(action: openFiles) { Image(systemName: "doc") }
            Button(action: openSettings) { Image(systemName: "gear") }
            Menu {
                Button("Style Check", action: check)
                Button("Help", action: help)
                Button("Getting Started", action: onboard)
                Button("Export PDF", action: exportPdf)
            } label: {
                Image(systemName: "ellipsis")
            }
        }
    }
}
""",
                encoding="utf-8",
            )
            report = audit_congruence(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("UNCONGRUENT_SETTINGS_SURFACE", rule_ids)
            self.assertIn("SIDEBAR_CHROME_MISMATCH", rule_ids)
            self.assertIn("CONTROL_ALIGNMENT_DRIFT", rule_ids)


if __name__ == "__main__":
    unittest.main()
