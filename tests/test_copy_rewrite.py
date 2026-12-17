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

from poise_cli.copy_rewrite import rewrite_app, rewrite_copy


def run_copy(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-B", str(BIN), "copy", *args],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )


class CopyRewriteRulesTests(unittest.TestCase):
    def test_rewrites_hype_interjections_and_exclamations(self):
        out, rules, conf, _ = rewrite_copy("Oops! Couldn't upload the file!", surface="notification")
        self.assertEqual(out, "Couldn't upload the file.")
        self.assertIn("FAKE_EMPATHY_INTERJECTION", rules)
        self.assertIn("EXCLAMATION_HYPE", rules)
        self.assertEqual(conf, "auto")

    def test_rewrites_cheerleading_and_cute_progress(self):
        out, rules, conf, _ = rewrite_copy("Awesome! You're crushing it!", surface="notification")
        self.assertEqual(out, "Done.")
        self.assertEqual(rules, ["HYPE_CELEBRATION"])
        self.assertEqual(conf, "auto")

        out, rules, _, _ = rewrite_copy("Working our magic...", surface="status")
        self.assertEqual(out, "Working…")
        self.assertEqual(rules, ["CUTE_PROGRESS_FILLER"])

    def test_rewrites_confirmshaming_blaming_jargon_and_empty_state(self):
        out, rules, _, _ = rewrite_copy("No thanks, I prefer paying full price", surface="button")
        self.assertEqual(out, "Not now")
        self.assertEqual(rules, ["CONFIRMSHAMING"])

        out, rules, _, _ = rewrite_copy("You entered an invalid email address!", surface="error")
        self.assertEqual(out, "Check the email address.")
        self.assertIn("BLAMING_LANGUAGE", rules)

        out, rules, _, _ = rewrite_copy("Initiating background synchronization sequence", surface="status")
        self.assertEqual(out, "Syncing")
        self.assertEqual(rules, ["JARGON_ABSTRACTION"])

        out, rules, _, _ = rewrite_copy("Nothing to see here!", surface="copy")
        self.assertEqual(out, "Nothing here yet.")
        self.assertEqual(rules, ["VAGUE_EMPTY_STATE"])

    def test_flags_manual_review_without_fabricating_context(self):
        out, rules, conf, _ = rewrite_copy("Are you sure?", surface="dialog")
        self.assertEqual(out, "Are you sure?")
        self.assertEqual(rules, ["VAGUE_CONFIRMATION"])
        self.assertEqual(conf, "review")

        out, rules, conf, _ = rewrite_copy("Quiet. Focused. Yours.", surface="copy")
        self.assertEqual(out, "Quiet. Focused. Yours.")
        self.assertEqual(rules, ["SLOGAN_FRAGMENT"])
        self.assertEqual(conf, "review")

        out, rules, conf, _ = rewrite_copy("OK", surface="button")
        self.assertEqual(out, "OK")
        self.assertEqual(rules, ["GENERIC_BUTTON_LABEL"])
        self.assertEqual(conf, "review")

    def test_preserves_clean_calm_copy_and_dynamic_interpolation(self):
        clean = "The file couldn't be saved. Check available disk space."
        out, rules, _, _ = rewrite_copy(clean, surface="error")
        self.assertEqual(out, clean)
        self.assertEqual(rules, [])

        interp = "Oops! ${count} files failed!"
        out, rules, _, _ = rewrite_copy(interp, surface="notification")
        self.assertEqual(out, interp)
        self.assertEqual(rules, [])


class CopyRewriteAppTests(unittest.TestCase):
    def _build_fixture_app(self, root: Path) -> None:
        (root / "web").mkdir()
        (root / "web" / "app.tsx").write_text(
            'export function App() {\n'
            '  toast.success("Awesome! All done!");\n'
            '  new Notification("Oops! Sync failed!");\n'
            '  const codeVar = "Oops! Do not touch non-UI constant!";\n'
            '  return (\n'
            '    <div>\n'
            '      <button>No thanks, I don\'t care about saving time</button>\n'
            '      <p>Nothing to see here!</p>\n'
            '      <div role="status">Working our magic...</div>\n'
            '    </div>\n'
            '  );\n'
            '}\n',
            encoding="utf-8",
        )
        (root / "swift").mkdir()
        (root / "swift" / "View.swift").write_text(
            'import SwiftUI\n'
            'struct NoticeView: View {\n'
            '  var body: some View {\n'
            '    Text("Hang tight...")\n'
            '      .alert("Are you sure?", isPresented: .constant(true)) {}\n'
            '  }\n'
            '}\n'
            'func push(content: UNMutableNotificationContent) {\n'
            '  content.title = "Yay! Export finished!"\n'
            '}\n',
            encoding="utf-8",
        )
        (root / "godot").mkdir()
        (root / "godot" / "hud.gd").write_text(
            'extends Control\n'
            'func _ready():\n'
            '    $StatusLabel.text = "Please wait..."\n'
            '    $ErrorDialog.dialog_text = "You entered an invalid seed!"\n',
            encoding="utf-8",
        )
        (root / "locales").mkdir()
        (root / "locales" / "en.json").write_text(
            json.dumps({
                "notificationTitle": "Woohoo! Backup complete!",
                "errorMessage": "Something went wrong!",
                "internalId": "Oops! Not a UI key!",
            }, indent=2) + "\n",
            encoding="utf-8",
        )
        # Ignored metadata JSON
        (root / "package.json").write_text(
            json.dumps({"name": "demo", "description": "Oops! Package metadata!"}) + "\n",
            encoding="utf-8",
        )

    def test_dry_run_then_apply_and_idempotency(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            self._build_fixture_app(app_dir)

            dry = rewrite_app(app_dir, apply=False, include_diff=True)
            self.assertEqual(dry["status"], "findings")
            self.assertGreaterEqual(dry["summary"]["auto_rewrites"], 9)
            self.assertEqual(dry["summary"]["rewrites_applied"], 0)
            self.assertEqual(dry["summary"]["manual_review"], 1)  # "Are you sure?"
            self.assertTrue(dry["diffs"])

            # Verify dry run did not touch files
            self.assertIn("Awesome! All done!", (app_dir / "web" / "app.tsx").read_text(encoding="utf-8"))

            # Apply rewrites
            applied = rewrite_app(app_dir, apply=True)
            self.assertEqual(applied["summary"]["files_modified"], 4)
            self.assertGreaterEqual(applied["summary"]["rewrites_applied"], 9)

            tsx = (app_dir / "web" / "app.tsx").read_text(encoding="utf-8")
            self.assertIn('toast.success("Done.")', tsx)
            self.assertIn('new Notification("Sync failed.")', tsx)
            self.assertIn('<button>Not now</button>', tsx)
            self.assertIn('<p>Nothing here yet.</p>', tsx)
            self.assertIn('<div role="status">Working…</div>', tsx)
            # Non-UI variable must remain untouched
            self.assertIn('const codeVar = "Oops! Do not touch non-UI constant!";', tsx)

            swift = (app_dir / "swift" / "View.swift").read_text(encoding="utf-8")
            self.assertIn('Text("Loading…")', swift)
            self.assertIn('content.title = "Export finished."', swift)
            # Manual-review dialog stays intact
            self.assertIn('.alert("Are you sure?"', swift)

            gd = (app_dir / "godot" / "hud.gd").read_text(encoding="utf-8")
            self.assertIn('$StatusLabel.text = "Working…"', gd)
            self.assertIn('$ErrorDialog.dialog_text = "Check the seed."', gd)

            locale = json.loads((app_dir / "locales" / "en.json").read_text(encoding="utf-8"))
            self.assertEqual(locale["notificationTitle"], "Backup complete.")
            self.assertEqual(locale["errorMessage"], "That didn’t work. Try again.")
            self.assertEqual(locale["internalId"], "Oops! Not a UI key!")

            # package.json must remain untouched
            pkg = json.loads((app_dir / "package.json").read_text(encoding="utf-8"))
            self.assertEqual(pkg["description"], "Oops! Package metadata!")

            # Re-scanning should find 0 auto rewrites remaining (idempotent)
            second = rewrite_app(app_dir, apply=False)
            self.assertEqual(second["summary"]["auto_rewrites"], 0)
            self.assertEqual(second["summary"]["manual_review"], 1)

    def test_cli_flags_check_diff_json_and_apply(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "notify.js").write_text(
                'toast.info("Oops! Connection dropped!");\n',
                encoding="utf-8",
            )
            out_json = app_dir / "report.json"

            # --check fails when findings exist
            check_res = run_copy(str(app_dir), "--check", "--json", "--output", str(out_json))
            self.assertEqual(check_res.returncode, 1)
            report = json.loads(out_json.read_text(encoding="utf-8"))
            self.assertEqual(report["summary"]["auto_rewrites"], 1)

            # --diff shows unified diff without modifying file
            diff_res = run_copy(str(app_dir), "--diff")
            self.assertEqual(diff_res.returncode, 0)
            self.assertIn('-toast.info("Oops! Connection dropped!");', diff_res.stdout)
            self.assertIn('+toast.info("Connection dropped.");', diff_res.stdout)

            # --apply writes rewrite, then --check exits 0
            apply_res = run_copy(str(app_dir), "--apply")
            self.assertEqual(apply_res.returncode, 0)
            self.assertEqual((app_dir / "notify.js").read_text(encoding="utf-8"), 'toast.info("Connection dropped.");\n')

            clean_check = run_copy(str(app_dir), "--check")
            self.assertEqual(clean_check.returncode, 0)

    def test_copy_catches_settings_prose_and_jargon_labels(self):
        with tempfile.TemporaryDirectory() as tmp:
            app_dir = Path(tmp)
            (app_dir / "EditorSettingsView.swift").write_text(
                """import SwiftUI
struct EditorSettingsView: View {
    var body: some View {
        VStack {
            Toggle("Keep only main HTML content", isOn: $a)
            Toggle("Preview compatibility mode", isOn: $b)
            DisclosureGroup("More information", isExpanded: $c) {
                Text("Focus dims paragraphs around the one you are editing. Typewriter keeps the cursor at your chosen height.")
            }
        }
    }
}
""",
                encoding="utf-8",
            )
            report = rewrite_app(app_dir, apply=False)
            rules = {r for f in report["findings"] for r in f["rule_ids"]}
            self.assertIn("VAGUE_DISCLOSURE_LABEL", rules)
            self.assertIn("IMPLEMENTATION_JARGON_LABEL", rules)
            self.assertIn("SETTINGS_PROSE_WALL", rules)


if __name__ == "__main__":
    unittest.main()
