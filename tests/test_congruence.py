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

    def test_congruence_recognizes_poise_primitives_and_prescribes_them(self):
        from poise_cli.congruence import audit_congruence

        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "GoodSettingsView.swift").write_text(
                """import SwiftUI
import PoiseKit
struct GoodSettingsView: View {
    var body: some View {
        PoiseSettingsPage(title: "Settings", onReset: {}) {
            PoiseSettingsSection("Writing") {
                PoiseToggleRow("Focus mode", isOn: $focus)
            }
        }
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "WebSettingsView.tsx").write_text(
                """export function WebSettingsView() {
  return (
    <div className="poise poise-settings-page">
      <section className="poise-settings-section">
        <label className="poise-settings-row"><input type="checkbox" /></label>
      </section>
    </div>
  );
}
""",
                encoding="utf-8",
            )
            report = audit_congruence(app_dir)
            self.assertEqual(report["findings"], [])

            (app_dir / "RawSettingsView.swift").write_text(
                """import SwiftUI
struct RawSettingsView: View {
    var body: some View {
        Form { Toggle("Focus", isOn: $focus) }
    }
}
""",
                encoding="utf-8",
            )
            report2 = audit_congruence(app_dir)
            self.assertEqual(len(report2["findings"]), 1)
            self.assertIn("PoiseSettingsPage", report2["findings"][0]["detail"])


if __name__ == "__main__":
    unittest.main()
