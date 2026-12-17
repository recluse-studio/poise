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

from poise_cli.support import audit_support


def run_support(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-B", str(BIN), "support", *args],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )


class SupportAuditTests(unittest.TestCase):
    def test_clean_app_with_consistent_inline_help_and_safe_diagnostics_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "App.tsx").write_text(
                'export function App() {\n'
                '  return (\n'
                '    <main>\n'
                '      <button onClick={openHelpDrawer}>Help</button>\n'
                '      <a href="https://example.com/help" target="_blank" rel="noopener noreferrer">Docs</a>\n'
                '    </main>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            (app_dir / "diagnostics.ts").write_text(
                'export function buildDiagnosticBundle(appVersion: string) {\n'
                '  return { appVersion, platform: navigator.platform };\n'
                '}\n',
                encoding="utf-8",
            )
            (app_dir / "Workspace.tsx").write_text(
                'export function Workspace() { return <section>Ready</section>; }\n',
                encoding="utf-8",
            )
            report = audit_support(app_dir)
            self.assertEqual(report["status"], "pass")
            self.assertEqual(report["summary"]["findings"], 0)
            self.assertTrue(report["summary"]["help_entry_found"])

    def test_detects_blocking_tour_and_unsolicited_chat_popup(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "Tour.tsx").write_text(
                'import Joyride from "react-joyride";\n'
                'export function Tour() {\n'
                '  useEffect(() => { setTimeout(() => Intercom("show"), 3000); }, []);\n'
                '  return <Joyride steps={[]} />;\n'
                '}\n',
                encoding="utf-8",
            )
            report = audit_support(app_dir)
            self.assertEqual(report["status"], "fail")
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("BLOCKING_TOUR_OR_COACHMARK", rule_ids)
            self.assertIn("UNSOLICITED_SUPPORT_POPUP", rule_ids)

    def test_detects_hover_only_help_destructive_help_and_unsafe_diagnostics(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "HelpBar.tsx").write_text(
                'export function HelpBar() {\n'
                '  function openHelp() { window.location.href = "/help"; }\n'
                '  return (\n'
                '    <div>\n'
                '      <span onMouseEnter={() => showHelpTip()}>?</span>\n'
                '      <button title="This button exports your entire workspace after validating all rows and saving them to disk.">Export</button>\n'
                '      <a href="https://example.com/support">Support</a>\n'
                '    </div>\n'
                '  );\n'
                '}\n',
                encoding="utf-8",
            )
            (app_dir / "bugReport.ts").write_text(
                'export function exportDiagnosticReport() {\n'
                '  return { cookies: document.cookie, env: process.env };\n'
                '}\n',
                encoding="utf-8",
            )
            report = audit_support(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("HOVER_ONLY_HELP", rule_ids)
            self.assertIn("DESTRUCTIVE_HELP_NAVIGATION", rule_ids)
            self.assertIn("UNSAFE_DIAGNOSTIC_EXPORT", rule_ids)

    def test_detects_missing_help_entry_in_multi_file_app(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            for name in ("A.tsx", "B.tsx", "C.tsx"):
                (app_dir / name).write_text(f"export const {name[0]} = () => <div />;\n", encoding="utf-8")
            report = audit_support(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("MISSING_HELP_ENTRY", rule_ids)

    def test_cli_check_and_json_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "popup.js").write_text(
                'window.onload = () => { openSupportChat(); };\n',
                encoding="utf-8",
            )
            out_json = app_dir / "support.json"
            res = run_support(str(app_dir), "--check", "--json", "--output", str(out_json))
            self.assertEqual(res.returncode, 1)
            data = json.loads(out_json.read_text(encoding="utf-8"))
            self.assertEqual(data["summary"]["errors"], 1)
            self.assertEqual(data["findings"][0]["rule_id"], "UNSOLICITED_SUPPORT_POPUP")

    def test_support_catches_swiftui_buried_help_and_hover_tooltips(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "WorkspaceRail.swift").write_text(
                """import SwiftUI
struct WorkspaceRail: View {
    var body: some View {
        Menu {
            Button("Style Check", action: check)
            Button("Help", action: openHelp)
            Button("Getting Started", action: openOnboarding)
        } label: {
            Image(systemName: "ellipsis")
        }
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "EditorToolbar.swift").write_text(
                """import SwiftUI
struct EditorToolbar: View {
    var body: some View {
        Button("Export") {}
            .help("Exports the active document and validates all citations, footnotes, and images before writing to disk.")
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "DiagnosticExport.swift").write_text(
                """import Foundation
func buildDiagnosticReport() -> [String: Any] {
    return ["env": ProcessInfo.processInfo.environment]
}
""",
                encoding="utf-8",
            )
            report = audit_support(app_dir)
            rule_ids = {f["rule_id"] for f in report["findings"]}
            self.assertIn("BURIED_HELP_ENTRY", rule_ids)
            self.assertIn("HOVER_ONLY_HELP", rule_ids)
            self.assertIn("UNSAFE_DIAGNOSTIC_EXPORT", rule_ids)


if __name__ == "__main__":
    unittest.main()
