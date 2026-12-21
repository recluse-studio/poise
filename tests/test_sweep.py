"""Tests for poise sweep corner discovery, pack generation, test scaffolding, and verification."""
from __future__ import annotations

import json
from pathlib import Path
import re
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))


class SweepToolTests(unittest.TestCase):
    def test_stage1_discover_corners_and_generate_sweep_pack(self):
        from poise_cli.sweep import discover_corners, generate_sweep_pack

        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp) / "SampleApp"
            app_dir.mkdir()
            (app_dir / "EditorView.swift").write_text(
                """import SwiftUI
struct EditorView: View {
    var body: some View {
        VStack {
            Text("Draft")
        }
        .contextMenu {
            Button("Duplicate") {}
            Button("Delete") {}
        }
        .sheet(isPresented: $showExport) {
            ExportSheetView()
        }
        .alert("Are you sure?", isPresented: $showDelete) {
            Button("OK") {}
        }
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "AppCommands.swift").write_text(
                """import SwiftUI
struct AppCommands: Commands {
    var body: some Commands {
        CommandMenu("Format") {
            Button("Bold") {}
        }
    }
}
""",
                encoding="utf-8",
            )
            (app_dir / "RawSettingsView.swift").write_text(
                """import SwiftUI
struct RawSettingsView: View {
    var body: some View {
        Form {
            Toggle("Option 1", isOn: $a)
            Toggle("Option 2", isOn: $b)
            Toggle("Option 3", isOn: $c)
            Toggle("Option 4", isOn: $d)
        }
    }
}
""",
                encoding="utf-8",
            )

            corners = discover_corners(app_dir)
            kinds = {c["kind"] for c in corners["corners"]}
            self.assertIn("context_menu", kinds)
            self.assertIn("sheet", kinds)
            self.assertIn("alert", kinds)
            self.assertIn("menu_bar_commands", kinds)
            self.assertIn("raw_settings", kinds)
            self.assertGreaterEqual(len(corners["subtraction_candidates"]), 1)

            out_dir = Path(tmp) / "sweep-out"
            manifest = generate_sweep_pack(app_dir, out_dir, version="3.0.1")
            self.assertTrue((out_dir / "sweep-manifest.json").is_file())
            self.assertTrue((out_dir / "SWEEP_PLAN.md").is_file())
            self.assertTrue((out_dir / "poise-audit-checklist.md").is_file())
            self.assertGreaterEqual(len(manifest["required_captures"]), 4)
            plan_text = (out_dir / "SWEEP_PLAN.md").read_text(encoding="utf-8")
            self.assertIn("Phase 1: Subtraction Pass", plan_text)
            self.assertIn("Phase 2: Corner-by-Corner Surface Alignment", plan_text)
            self.assertIn("Phase 3: Visual Capture Matrix", plan_text)
            self.assertIn("Phase 4: Host Test Lock-In", plan_text)

    def test_stage2_scaffold_host_tests_and_verify_sweep_gate(self):
        from poise_cli.sweep import generate_sweep_pack, scaffold_host_tests, verify_sweep

        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp) / "CleanApp"
            app_dir.mkdir()
            (app_dir / "WorkspaceView.swift").write_text(
                """import SwiftUI
import PoiseKit
struct WorkspaceView: View {
    var body: some View {
        PoiseRoomLayout {
            PoiseRail(title: "Notes") {
                PoiseSidebarRow("Inbox", selected: true) {}
            } footer: {
                PoiseHelpEntry {}
            }
        } main: {
            PoiseEmptyState(
                PoiseEmptyStateContent(title: "No notes yet", message: "Start a note to begin.", actionTitle: "New note"),
                action: {}
            )
        }
    }
}
""",
                encoding="utf-8",
            )

            # Scaffold SwiftUI & Web host gate tests
            swift_test = scaffold_host_tests(app_dir, runtime="swift")
            self.assertTrue(swift_test.is_file())
            swift_src = swift_test.read_text(encoding="utf-8")
            self.assertIn("PoiseSettingsBudget", swift_src)
            self.assertIn("PoiseMenuContract", swift_src)
            self.assertIn("poise", swift_src)

            web_test = scaffold_host_tests(app_dir, runtime="web")
            self.assertTrue(web_test.is_file())
            web_src = web_test.read_text(encoding="utf-8")
            self.assertIn("validateSettingsBudget", web_src)
            self.assertIn("validateMenuBudget", web_src)

            out_dir = Path(tmp) / "sweep-out"
            manifest = generate_sweep_pack(app_dir, out_dir, version="3.0.1")

            # Must fail initially: missing screenshots + incomplete checklist
            res_initial = verify_sweep(out_dir)
            self.assertEqual(res_initial["status"], "fail")
            self.assertTrue(any("screenshot" in i.lower() for i in res_initial["issues"]))
            self.assertTrue(any("checklist" in i.lower() for i in res_initial["issues"]))

            # Put a fake text file masquerading as PNG -> must still fail
            first_shot = out_dir / manifest["required_captures"][0]["screenshot"]
            first_shot.write_text("not a real png" * 200, encoding="utf-8")
            res_fake = verify_sweep(out_dir)
            self.assertEqual(res_fake["status"], "fail")
            self.assertTrue(any("not a valid image" in i.lower() for i in res_fake["issues"]))

            # The old gate accepted a header plus zeroes. Completing the checklist cannot rescue it.
            valid_png = b"\x89PNG\r\n\x1a\n" + (b"\x00" * 1200)
            for cap in manifest["required_captures"]:
                (out_dir / cap["screenshot"]).write_bytes(valid_png)

            checklist_path = out_dir / "poise-audit-checklist.md"
            completed = checklist_path.read_text(encoding="utf-8").replace("- [ ] ", "- [x] ")
            completed = re.sub(
                r"^> TODO:.*$",
                "> Verified live in WorkspaceView.swift and screenshots; zero findings remain.",
                completed,
                flags=re.MULTILINE,
            )
            checklist_path.write_text(completed, encoding="utf-8")

            fake = verify_sweep(out_dir)
            self.assertEqual(fake["status"], "fail")
            self.assertEqual(fake["verified_captures"], 0)
            self.assertTrue(any("screenshot" in i.lower() for i in fake["issues"]))

    def test_stage3_cli_sweep_subcommand_end_to_end(self):
        from poise_cli.main import main

        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp) / "App"
            app_dir.mkdir()
            (app_dir / "MainView.swift").write_text(
                """import SwiftUI
import PoiseKit
struct MainView: View {
    var body: some View {
        PoiseSurface { Text("Ready") }
    }
}
""",
                encoding="utf-8",
            )
            out_dir = Path(tmp) / "sweep-pack"
            rc_gen = main(["sweep", str(app_dir), "--output", str(out_dir)])
            self.assertEqual(rc_gen, 0)
            self.assertTrue((out_dir / "sweep-manifest.json").is_file())

            rc_init = main(["sweep", str(app_dir), "--init-tests", "--runtime", "swift"])
            self.assertEqual(rc_init, 0)
            self.assertTrue((app_dir / "Tests" / "PoiseSweepGateTests.swift").is_file())

            # Before screenshots & checklist completion, --verify must exit 1
            rc_fail = main(["sweep", "--verify", str(out_dir)])
            self.assertEqual(rc_fail, 1)


if __name__ == "__main__":
    unittest.main()
