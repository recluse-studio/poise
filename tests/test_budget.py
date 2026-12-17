from __future__ import annotations

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
BIN = ROOT / "bin" / "poise"
sys.path.insert(0, str(ROOT / "cli"))

from poise_cli.budget import audit_budget


def run_budget(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-B", str(BIN), "budget", *args],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )


class BudgetAuditTests(unittest.TestCase):
    def test_clean_settings_and_menu_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "SettingsPanel.tsx").write_text(
                'export function SettingsPanel() {\n'
                '  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n'
                '  return (\n'
                '    <section>\n'
                '      <h2>General</h2>\n'
                '      <Switch label="Auto-save drafts" />\n'
                '      <Switch label="Share crash reports" />\n'
                '      <button onClick={resetDefaults}>Reset to defaults</button>\n'
                '    </section>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            (app_dir / "Menu.tsx").write_text(
                'export function FileMenu() {\n'
                '  return (\n'
                '    <Menu>\n'
                '      <MenuItem>New</MenuItem>\n'
                '      <SubMenu>\n'
                '        <MenuItem>Export PDF</MenuItem>\n'
                '      </SubMenu>\n'
                '    </Menu>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            self.assertEqual(report["status"], "pass")
            self.assertEqual(report["summary"]["findings"], 0)

    def test_detects_deep_disclosure_across_web_and_swift(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "Nested.tsx").write_text(
                'export function Nested() {\n'
                '  return (\n'
                '    <Menu>\n'
                '      <SubMenu>\n'
                '        <SubMenu>\n'
                '          <MenuItem>Too deep</MenuItem>\n'
                '        </SubMenu>\n'
                '      </SubMenu>\n'
                '    </Menu>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            (app_dir / "Nested.swift").write_text(
                'import SwiftUI\n'
                'struct NestedView: View {\n'
                '  var body: some View {\n'
                '    DisclosureGroup("One") {\n'
                '      DisclosureGroup("Two") {\n'
                '        DisclosureGroup("Three") {\n'
                '          Text("Buried")\n'
                '        }\n'
                '      }\n'
                '    }\n'
                '  }\n'
                '}\n',
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            self.assertEqual(report["status"], "fail")
            deep = [f for f in report["findings"] if f["rule_id"] == "DEEP_DISCLOSURE"]
            self.assertEqual(len(deep), 2)

    def test_detects_settings_sprawl_missing_reset_and_os_a11y_duplication(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            toggles = "\n".join(f'      <Switch label="Option {i}" />' for i in range(13))
            (app_dir / "AppSettings.tsx").write_text(
                'export function AppSettings() {\n'
                '  return (\n'
                '    <div>\n'
                f'{toggles}\n'
                '      <Switch label="Reduced motion" />\n'
                '    </div>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("SETTINGS_TOGGLE_SPRAWL", rule_ids)
            self.assertIn("SETTINGS_NO_RESET", rule_ids)
            self.assertIn("DUPLICATE_OS_ACCESSIBILITY", rule_ids)

    def test_detects_dense_menu_and_unskippable_onboarding(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            items = "\n".join(f"      <MenuItem>Action {i}</MenuItem>" for i in range(18))
            (app_dir / "BigMenu.tsx").write_text(
                f"export const BigMenu = () => (<Menu>\n{items}\n</Menu>);\n",
                encoding="utf-8",
            )
            (app_dir / "OnboardingWizard.tsx").write_text(
                'export const steps = ["step1", "step2", "step3", "step4"];\n'
                'export function OnboardingWizard() { return <button>Next</button>; }\n',
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("DENSE_MENU_OR_DIALOG", rule_ids)
            self.assertIn("SETUP_GATE_WITHOUT_SKIP", rule_ids)

    def test_cli_check_and_json_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "deep.html").write_text(
                "<details><details><details><p>Too deep</p></details></details></details>\n",
                encoding="utf-8",
            )
            out_json = app_dir / "budget.json"
            res = run_budget(str(app_dir), "--check", "--json", "--output", str(out_json))
            self.assertEqual(res.returncode, 1)
            data = json.loads(out_json.read_text(encoding="utf-8"))
            self.assertEqual(data["summary"]["errors"], 1)
            self.assertEqual(data["findings"][0]["rule_id"], "DEEP_DISCLOSURE")

    def test_detects_whole_app_feature_density_and_data_driven_menu_bloat(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            # 10 separate settings routes + 40 total toggles split across 10 small files
            routes = ", ".join(f'"/settings/tab-{i}"' for i in range(10))
            (app_dir / "SettingsNav.tsx").write_text(f"export const routes = [{routes}];\n", encoding="utf-8")
            for i in range(10):
                toggles = "\n".join(f'  <Switch label="Flag {i}_{j}" />' for j in range(4))
                (app_dir / f"Section{i}Settings.tsx").write_text(
                    f"export function Section{i}Settings() {{ return <div>\n{toggles}\n</div>; }}\n",
                    encoding="utf-8",
                )
            # Data-driven context menu with 22 actions
            items = ",\n".join(f'  {{ id: "act-{i}", label: "Action {i}" }}' for i in range(22))
            (app_dir / "threadActionMenu.logic.ts").write_text(
                f"export const items: ContextMenuItem[] = [\n{items}\n];\n",
                encoding="utf-8",
            )
            # Test file with huge menu should be skipped
            (app_dir / "threadActionMenu.test.ts").write_text(
                f"export const items: ContextMenuItem[] = [\n{items}\n];\n",
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("APP_SETTINGS_SPRAWL", rule_ids)
            self.assertIn("MENU_FEATURE_DENSITY", rule_ids)
            self.assertEqual(report["summary"]["settings_routes"], 10)
            self.assertEqual(report["summary"]["total_settings_controls"], 40)
            # Ensure test file was excluded
            self.assertFalse(any("test.ts" in f["path"] for f in report["findings"]))

    def test_budget_catches_swiftui_settings_and_ellipsis_menus(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "PreferencesView.swift").write_text(
                """import SwiftUI
enum PreferencesSection: String, CaseIterable {
    case appearance, editor, intelligence, goals, manage
}
struct PreferencesView: View {
    var body: some View { EmptyView() }
}
""",
                encoding="utf-8",
            )
            (app_dir / "AppearanceSettingsView.swift").write_text(
                """import SwiftUI
struct AppearanceSettingsView: View {
    var body: some View {
        VStack {
            FontChoice(label: "Editor font", name: $a)
            FontChoice(label: "Preview font", name: $b)
            SettingsSlider(title: "Type size", value: $c)
            SettingsSlider(title: "Opacity", value: $d)
            SettingsChoice(title: "Flavor", selection: $e)
            SettingsChoice(title: "Highlight", selection: $f)
            SettingsChoice(title: "Template", selection: $g)
            ColorSetting(label: "Canvas", value: $h)
            ColorSetting(label: "Drawer", value: $i)
            ColorSetting(label: "Surface", value: $j)
            ColorSetting(label: "Text", value: $k)
            Toggle("Focus", isOn: $l)
            Toggle("Typewriter", isOn: $m)
        }
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "SidebarRail.swift").write_text(
                """import SwiftUI
struct SidebarRail: View {
    var body: some View {
        Menu {
            Button("Style Check") {}
            Button("Help") {}
            Button("Onboarding") {}
            Button("Export PDF") {}
            Button("Export HTML") {}
            Button("Word Count") {}
            Button("Graph") {}
            Button("Backlinks") {}
            Button("Outline") {}
            Menu("Panel Width") {
                Button("Narrower") {}
                Button("Wider") {}
            }
        } label: {
            Image(systemName: "ellipsis")
        }
    }
}
""",
                encoding="utf-8",
            )
            report = audit_budget(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("SETTINGS_TOGGLE_SPRAWL", rule_ids)
            self.assertIn("OVERFLOW_MENU_SPRAWL", rule_ids)
            self.assertGreaterEqual(report["summary"]["settings_routes"], 5)
            self.assertGreaterEqual(report["summary"]["total_settings_controls"], 13)


if __name__ == "__main__":
    unittest.main()
