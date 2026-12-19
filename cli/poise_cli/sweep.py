"""Poise sweep: deep corner discovery, subtraction-first workbook, visual capture gate, and host test lock-in."""
from __future__ import annotations

import json
import os
from pathlib import Path
import re

from .audit import SKIP_DIRS, VENDOR_FILE_RE
from .checklist import discover_surfaces, generate_checklist, verify_checklist
from .congruence import POISE_TOKEN_RE
from .ignore import is_ignored, load_ignore_patterns
from .unified import run_unified_audit

SCAN_SUFFIXES = {".swift", ".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".html", ".htm", ".gd", ".tscn"}
SKIP_TEST_DIRS = {"tests", "test", "__tests__", "uitests", "fixtures", "mocks", "poisekit"}

CORNER_PATTERNS: list[tuple[str, str, re.Pattern[str], str]] = [
    (
        "context_menu",
        "Right-click / context menu",
        re.compile(r"\.contextMenu\s*(?:\{|\()|\bonContextMenu\b"),
        "Audit every item for calm verb-object copy, cap at <= 8 items, remove nested submenus, and verify visually.",
    ),
    (
        "menu_bar_commands",
        "App menu bar commands",
        re.compile(r"\b(?:CommandMenu|CommandGroup)\s*\(|:\s*Commands\b"),
        "Verify macOS/desktop menu bar items match workspace labels, avoid jargon, and never hide primary workflows.",
    ),
    (
        "sheet",
        "Modal sheet / drawer",
        re.compile(r"\.sheet\s*\(|\.fullScreenCover\s*\(|<dialog\b|role=[\"']dialog[\"']"),
        "Use PoisePanel/PoiseSettingsPage framing, clear Dismiss/action verbs, and capture in normal + narrow widths.",
    ),
    (
        "popover",
        "Popover / floating panel",
        re.compile(r"\.popover\s*\(|\bpopover\s*="),
        "Keep popovers scannable without prose walls or clipped controls; replace dense popovers with PoiseMenu or inline controls.",
    ),
    (
        "alert",
        "Alert / confirmation dialog",
        re.compile(r"\.alert\s*\(|\.confirmationDialog\s*\(|\bwindow\.(?:confirm|alert)\s*\("),
        "Replace generic 'Are you sure?' / 'OK' with PoiseConfirmation (exact object, consequence, recovery, and verb-object button).",
    ),
    (
        "permission_prompt",
        "Permission / consent prompt",
        re.compile(r"\b(?:requestAuthorization|requestAccess|requestPermission|UNUserNotificationCenter|AVCaptureDevice\.requestAccess|PHPhotoLibrary\.requestAuthorization|Notification\.requestPermission)\b"),
        "State plainly why access is needed and what works without it; never block launch before the person tries the app.",
    ),
    (
        "error_banner",
        "Error banner / toast / notice",
        re.compile(r"\b(?:ErrorBanner|ToastView|Snackbar|AlertBanner|errorMessage|showError|statusBanner)\b"),
        "Use PoiseNotice (8s undo/dismiss window) with plain cause + recovery; never dump raw error codes or stack text.",
    ),
    (
        "empty_state",
        "Empty state",
        re.compile(r"\b(?:ContentUnavailableView|EmptyStateView|NoResultsView|emptyState)\b"),
        "Use PoiseEmptyState with one calm sentence and one clear verb-object action.",
    ),
]

SETTINGS_FILE_RE = re.compile(r"(?:Settings|Preferences|Prefs|Options|Config)", re.I)
RAW_CONTROL_RE = re.compile(r"\b(?:Toggle|Picker|Slider|Stepper|SettingsRow|SettingsToggle|SettingsSlider|<input|<select|<Switch)\b")
ELLIPSIS_MENU_RE = re.compile(r"\bMenu\b[\s\S]{0,1600}?(?:ellipsis|more_vert|more_horiz|FileMenuMark)", re.I)


def _should_skip_dir(name: str) -> bool:
    low = name.lower()
    return (
        low in SKIP_DIRS
        or low in SKIP_TEST_DIRS
        or low.startswith(("archive", "final-submission", "new-build", "backup", "."))
    )


def _line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def _detect_runtime(root: Path, files: list[Path]) -> str:
    swift_count = sum(1 for p in files if p.suffix.lower() == ".swift")
    web_count = sum(1 for p in files if p.suffix.lower() in {".tsx", ".jsx", ".ts", ".js", ".html", ".htm", ".vue", ".svelte"})
    if swift_count > 0 and swift_count >= web_count:
        return "swift"
    if web_count > 0:
        return "web"
    return "swift" if (root / "Package.swift").exists() else "web"


def discover_corners(root: Path, excludes=None) -> dict:
    """Discover all hidden secondary surfaces and subtraction candidates in an app."""
    root = root.resolve()
    patterns = load_ignore_patterns(root, excludes)
    files: list[Path] = []
    if root.is_file():
        files = [root]
    else:
        for dirpath, dirnames, filenames in os.walk(root):
            base_dir = Path(dirpath)
            dirnames[:] = sorted(
                d for d in dirnames
                if not _should_skip_dir(d)
                and not is_ignored((base_dir / d).relative_to(root).as_posix(), d, patterns)
            )
            for fname in sorted(filenames):
                if VENDOR_FILE_RE.search(fname):
                    continue
                p = base_dir / fname
                if p.suffix.lower() in SCAN_SUFFIXES and not is_ignored(p.relative_to(root).as_posix(), fname, patterns):
                    files.append(p)

    corners: list[dict] = []
    subtraction_candidates: list[dict] = []

    for path in files:
        rel = path.name if root.is_file() else path.relative_to(root).as_posix()
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue

        for kind, label, regex, guidance in CORNER_PATTERNS:
            matches = list(regex.finditer(text))
            if matches:
                corners.append({
                    "kind": kind,
                    "label": label,
                    "path": rel,
                    "line": _line_number(text, matches[0].start()),
                    "count": len(matches),
                    "guidance": guidance,
                })

        control_count = len(RAW_CONTROL_RE.findall(text))
        is_settings = bool(SETTINGS_FILE_RE.search(rel))
        uses_poise = bool(POISE_TOKEN_RE.search(text))

        if is_settings and control_count > 0:
            if not uses_poise:
                corners.append({
                    "kind": "raw_settings",
                    "label": "Raw non-Poise settings surface",
                    "path": rel,
                    "line": 1,
                    "count": control_count,
                    "guidance": "Cut superfluous toggles first, then rebuild remaining controls with PoiseSettingsPage, PoiseSettingsSection, PoiseToggleRow/PickerRow/SliderRow, and PoiseResetBar.",
                })
            if control_count >= 3:
                subtraction_candidates.append({
                    "kind": "settings_subtraction",
                    "path": rel,
                    "control_count": control_count,
                    "uses_poise": uses_poise,
                    "action": "Review every control before styling: delete low-value toggles, fold into smart defaults, or move frequent controls beside the work. Keep <= 6 per section and <= 15 total.",
                })

        if ELLIPSIS_MENU_RE.search(text):
            subtraction_candidates.append({
                "kind": "overflow_menu_subtraction",
                "path": rel,
                "control_count": len(re.findall(r"\bButton\s*\(|<button\b", text)),
                "uses_poise": uses_poise,
                "action": "Flatten ellipsis/overflow menu: cut low-value items, promote Settings & Help to PoiseRail footer, and cap secondary items at <= 8 with PoiseMenu.",
            })

    runtime = _detect_runtime(root, files)
    surfaces = discover_surfaces(root, excludes=excludes)
    return {
        "target": str(root),
        "runtime": runtime,
        "files_scanned": len(files),
        "surfaces": surfaces,
        "corners": corners,
        "subtraction_candidates": subtraction_candidates,
    }


def _build_required_captures(discovery: dict) -> list[dict]:
    """Build the visual & responsive capture matrix covering main, secondary, and stressed states."""
    captures: list[dict] = [
        {
            "id": "workspace-normal",
            "title": "Primary workspace (normal desktop/default width)",
            "state": "normal",
            "screenshot": "screenshots/workspace-normal.png",
        },
        {
            "id": "workspace-narrow",
            "title": "Primary workspace (narrow / compact width — verify no clipped labels or icon drift)",
            "state": "narrow",
            "screenshot": "screenshots/workspace-narrow.png",
        },
        {
            "id": "workspace-large-text",
            "title": "Primary workspace (largest Dynamic Type / 200% zoom — verify calm reflow)",
            "state": "large-text",
            "screenshot": "screenshots/workspace-large-text.png",
        },
        {
            "id": "empty-or-first-run",
            "title": "Empty state or first-run orientation surface",
            "state": "empty",
            "screenshot": "screenshots/empty-or-first-run.png",
        },
    ]
    corner_kinds = {c["kind"] for c in discovery["corners"]}
    has_settings = bool(discovery["surfaces"].get("settings")) or "raw_settings" in corner_kinds
    if has_settings:
        captures.append({
            "id": "settings-aligned",
            "title": "Settings surface (verify PoiseSettingsPage alignment, budget <= 15 controls, Reset bar)",
            "state": "settings",
            "screenshot": "screenshots/settings-aligned.png",
        })
    if corner_kinds & {"context_menu", "menu_bar_commands", "popover"} or discovery["surfaces"].get("navigation"):
        captures.append({
            "id": "menus-and-rail",
            "title": "Sidebar/rail, toolbar, and open secondary/context menu (verify <= 8 items, no ellipsis sprawl)",
            "state": "menus",
            "screenshot": "screenshots/menus-and-rail.png",
        })
    if corner_kinds & {"sheet", "alert", "error_banner", "permission_prompt"}:
        captures.append({
            "id": "overlays-and-confirmations",
            "title": "Modal sheet, destructive confirmation, or error notice (verify exact consequence & recovery copy)",
            "state": "overlays",
            "screenshot": "screenshots/overlays-and-confirmations.png",
        })
    return captures


def generate_sweep_pack(root: Path, out_dir: Path, version: str = "", excludes=None) -> dict:
    """Generate a complete Poise sweep pack: manifest, subtraction workbook, and 8-stage checklist."""
    root = root.resolve()
    out_dir = out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "screenshots").mkdir(exist_ok=True)

    discovery = discover_corners(root, excludes=excludes)
    audit_report = run_unified_audit(root, excludes=excludes)
    required_captures = _build_required_captures(discovery)

    checklist_md = generate_checklist(root, version=version, excludes=excludes)
    checklist_path = out_dir / "poise-audit-checklist.md"
    checklist_path.write_text(checklist_md, encoding="utf-8")

    host_test_default = (
        "Tests/PoiseSweepGateTests.swift"
        if discovery["runtime"] == "swift"
        else "tests/poise-sweep.test.mjs"
    )

    manifest = {
        "version": version or "dev",
        "target": str(root),
        "runtime": discovery["runtime"],
        "checklist_path": "poise-audit-checklist.md",
        "host_test_path": host_test_default,
        "baseline_audit": audit_report["summary"],
        "subtraction_candidates": discovery["subtraction_candidates"],
        "corners": discovery["corners"],
        "required_captures": required_captures,
    }
    (out_dir / "sweep-manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    s = audit_report["summary"]
    plan_lines = [
        f"# Poise Full-App Sweep Plan — {root.name}",
        "",
        f"- **Target:** `{root}`",
        f"- **Runtime:** `{discovery['runtime']}`",
        f"- **Baseline `poise audit`:** {s['total_findings']} findings ({s['errors']} errors, {s['warnings']} warnings)",
        f"- **Discovered hidden corners:** {len(discovery['corners'])}",
        f"- **Subtraction candidates:** {len(discovery['subtraction_candidates'])}",
        f"- **Required visual captures:** {len(required_captures)}",
        "",
        "> Execute Phases 1 through 4 in order. When finished, run `poise sweep --verify "
        + f"{out_dir}` — it exits 0 only when `poise audit --check` passes with 0 findings, every required screenshot is a real image file on disk, the 8-stage checklist is complete, and the host regression test exists.",
        "",
        "---",
        "",
        "## Phase 1: Subtraction Pass (Cut Before You Style)",
        "",
        "Do not wrap bloated menus or settings in Poise rows. For each candidate below, delete low-value options, fold safe choices into defaults, or move frequent controls beside the work:",
        "",
    ]
    if not discovery["subtraction_candidates"]:
        plan_lines.append("- No overloaded settings or ellipsis menus detected statically; verify manually during visual capture.")
    else:
        for cand in discovery["subtraction_candidates"]:
            plan_lines.append(
                f"- [ ] `{cand['path']}` ({cand['kind']}, {cand['control_count']} controls) — {cand['action']}"
            )

    plan_lines.extend([
        "",
        "## Phase 2: Corner-by-Corner Surface Alignment",
        "",
        "Sweep every secondary surface below so nothing outside the main workspace stays raw or noisy:",
        "",
    ])
    if not discovery["corners"]:
        plan_lines.append("- No secondary corners matched static patterns; inspect context menus, sheets, alerts, and empty states manually.")
    else:
        for corner in discovery["corners"]:
            plan_lines.append(
                f"- [ ] **{corner['label']}** — `{corner['path']}:{corner['line']}` ({corner['count']}x): {corner['guidance']}"
            )

    plan_lines.extend([
        "",
        "## Phase 3: Visual Capture Matrix",
        "",
        "Capture a real screenshot for every state below into `screenshots/` and inspect each image for clipping, misalignment, and crowding:",
        "",
    ])
    for cap in required_captures:
        plan_lines.append(f"- [ ] `{cap['screenshot']}` — {cap['title']}")

    plan_lines.extend([
        "",
        "## Phase 4: Host Test Lock-In",
        "",
        f"Scaffold and wire `{host_test_default}` into the app's test suite using:",
        "",
        "```sh",
        f"poise sweep {root} --init-tests --runtime {discovery['runtime']}",
        "```",
        "",
        "Then run the final hard verification gate:",
        "",
        "```sh",
        f"poise sweep --verify {out_dir}",
        "```",
        "",
    ])
    (out_dir / "SWEEP_PLAN.md").write_text("\n".join(plan_lines), encoding="utf-8")
    return manifest


SWIFT_HOST_TEST_TEMPLATE = """import XCTest
import PoiseKit

/// Host-app Poise regression gate generated by `poise sweep --init-tests`.
/// Replace the sample descriptors below with your app's live settings, menus,
/// confirmations, empty states, and first-run orientation content so any future
/// PR that adds sprawl, jargon, or buried help fails `swift test` immediately.
final class PoiseSweepGateTests: XCTestCase {
    func testSettingsBudgetStaysWithinPoiseLimits() {
        let budget = PoiseSettingsBudget(
            sections: [
                .init(title: "General", controls: [
                    .init(label: "Save automatically", hint: "Writes changes to disk as you pause."),
                ]),
            ],
            hasResetToDefaults: false
        )
        XCTAssertEqual(budget.problems, [], "Settings exceeded Poise budget: \\(budget.problems)")
    }

    func testSecondaryMenusStayFlatAndCapped() {
        let menu = PoiseMenuContract(
            items: [
                .init(title: "Export PDF"),
                .init(title: "Print Document"),
            ],
            hasNestedSubmenus: false
        )
        XCTAssertEqual(menu.problems, [], "Menu broke Poise contract: \\(menu.problems)")
    }

    func testDestructiveConfirmationsNameConsequenceAndRecovery() {
        let confirm = PoiseConfirmationContent(
            title: "Delete draft?",
            consequence: "Removes the file from this workspace.",
            recovery: "You can restore it from Trash.",
            confirmTitle: "Delete draft"
        )
        XCTAssertEqual(confirm.problems, [], "Confirmation copy broke Poise rules: \\(confirm.problems)")
    }

    func testEmptyStateAndFirstRunOrientationStayCalm() {
        let empty = PoiseEmptyStateContent(
            title: "Nothing here yet",
            message: "Start a new item to begin.",
            actionTitle: "New item"
        )
        XCTAssertEqual(empty.problems, [])

        let firstRun = PoiseFirstRunContent(
            appName: "App",
            summary: "App keeps your work organized on your device.",
            steps: ["Create an item.", "Edit it directly.", "Reopen this guide anytime in Settings."]
        )
        XCTAssertEqual(firstRun.problems, [])
    }

    func testPoiseAuditPassesZeroFindings() throws {
        // Optional CI hook: set POISE_CLI to the `poise` executable path to fail on any audit drift.
        guard let poiseBin = ProcessInfo.processInfo.environment["POISE_CLI"], !poiseBin.isEmpty else {
            return
        }
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: poiseBin)
        proc.arguments = ["audit", FileManager.default.currentDirectoryPath, "--check"]
        try proc.run()
        proc.waitUntilExit()
        XCTAssertEqual(proc.terminationStatus, 0, "poise audit --check reported findings.")
    }
}
"""

WEB_HOST_TEST_TEMPLATE = """import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import {
  validateSettingsBudget,
  validateMenuBudget,
  validateConfirmation,
  validateEmptyState,
} from '../poise-ui/index.js';

// Host-app Poise regression gate generated by `poise sweep --init-tests`.
// Wire your app's live settings, menus, confirmations, and empty states here
// so future PRs cannot silently reintroduce sprawl or non-Poise copy.

test('Poise settings budget stays within limits', () => {
  const res = validateSettingsBudget({
    sections: [
      {
        title: 'General',
        controls: [{ label: 'Save automatically', hint: 'Writes changes as you pause.' }],
      },
    ],
    hasResetToDefaults: false,
  });
  assert.deepEqual(res.problems, []);
});

test('Poise secondary menus stay flat and capped', () => {
  const res = validateMenuBudget({
    items: [{ title: 'Export PDF' }, { title: 'Print Document' }],
    hasNestedSubmenus: false,
  });
  assert.deepEqual(res.problems, []);
});

test('Poise confirmations and empty states follow calm copy rules', () => {
  const confirm = validateConfirmation({
    title: 'Delete draft?',
    consequence: 'Removes the file from this workspace.',
    recovery: 'You can restore it from Trash.',
    confirmTitle: 'Delete draft',
  });
  assert.deepEqual(confirm.problems, []);

  const empty = validateEmptyState({
    title: 'Nothing here yet',
    message: 'Start a new item to begin.',
    actionTitle: 'New item',
  });
  assert.deepEqual(empty.problems, []);
});

test('poise audit --check passes when POISE_CLI is configured', () => {
  const poiseBin = process.env.POISE_CLI;
  if (!poiseBin) return;
  execFileSync(poiseBin, ['audit', process.cwd(), '--check'], { stdio: 'inherit' });
});
"""


def scaffold_host_tests(root: Path, runtime: str | None = None, output: Path | None = None, force: bool = False) -> Path:
    """Write a host-app Poise regression gate test for SwiftUI or Web."""
    root = root.resolve()
    if runtime is None:
        runtime = discover_corners(root)["runtime"]
    if runtime not in {"swift", "web"}:
        raise ValueError(f"Unsupported runtime '{runtime}' for --init-tests (use 'swift' or 'web').")

    if output is not None:
        dest = output.resolve()
    else:
        dest = (
            root / "Tests" / "PoiseSweepGateTests.swift"
            if runtime == "swift"
            else root / "tests" / "poise-sweep.test.mjs"
        )
    if dest.exists() and not force:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    template = SWIFT_HOST_TEST_TEMPLATE if runtime == "swift" else WEB_HOST_TEST_TEMPLATE
    dest.write_text(template, encoding="utf-8")
    return dest


def _is_valid_image_file(path: Path) -> tuple[bool, str]:
    if not path.is_file():
        return False, "file does not exist"
    size = path.stat().st_size
    if size < 1024:
        return False, f"file is too small ({size} bytes; expected >= 1024 bytes real screenshot)"
    head = path.read_bytes()[:12]
    is_png = head.startswith(b"\x89PNG\r\n\x1a\n")
    is_jpeg = head.startswith(b"\xff\xd8\xff")
    is_webp = head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if not (is_png or is_jpeg or is_webp):
        return False, "file is not a valid image (expected PNG, JPEG, or WebP header)"
    return True, "ok"


def verify_sweep(sweep_dir: Path, app_path: Path | None = None, excludes=None) -> dict:
    """Verify a completed Poise sweep pack: real screenshots, completed checklist, host test, and 0-finding audit."""
    sweep_dir = sweep_dir.resolve()
    issues: list[str] = []
    manifest_path = sweep_dir / "sweep-manifest.json"
    if not manifest_path.is_file():
        return {
            "status": "fail",
            "sweep_dir": str(sweep_dir),
            "issues": [f"Missing sweep-manifest.json in {sweep_dir}"],
        }

    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return {
            "status": "fail",
            "sweep_dir": str(sweep_dir),
            "issues": [f"Invalid sweep-manifest.json: {exc}"],
        }

    # 1. Verify every required visual capture is a real image file
    captures = manifest.get("required_captures", [])
    verified_captures = 0
    for cap in captures:
        rel_shot = cap.get("screenshot", "")
        shot_path = sweep_dir / rel_shot
        ok, reason = _is_valid_image_file(shot_path)
        if ok:
            verified_captures += 1
        else:
            issues.append(f"Screenshot '{rel_shot}' ({cap.get('id', 'capture')}): {reason}.")

    # 2. Verify 8-stage Markdown checklist is complete with real evidence
    checklist_rel = manifest.get("checklist_path", "poise-audit-checklist.md")
    checklist_path = sweep_dir / checklist_rel
    if not checklist_path.is_file():
        issues.append(f"Checklist '{checklist_rel}' is missing from {sweep_dir}.")
    else:
        chk = verify_checklist(checklist_path)
        if chk["status"] != "pass":
            issues.append(f"Checklist '{checklist_rel}' failed verification ({len(chk['issues'])} issues): {chk['issues'][0]}")

    # 3. Verify host regression test exists in target app
    target = (app_path or Path(manifest.get("target", ""))).resolve()
    host_test_rel = manifest.get("host_test_path", "")
    if host_test_rel:
        host_test_path = Path(host_test_rel) if Path(host_test_rel).is_absolute() else (target / host_test_rel)
        if not host_test_path.is_file():
            issues.append(
                f"Host regression test '{host_test_rel}' is missing in {target}. Run `poise sweep {target} --init-tests`."
            )

    # 4. Run live unified `poise audit` on the target app and require 0 findings
    audit_findings = 0
    if not target.exists():
        issues.append(f"Target app path '{target}' does not exist.")
    else:
        audit_report = run_unified_audit(target, excludes=excludes)
        audit_findings = audit_report["summary"]["total_findings"]
        if audit_findings > 0:
            issues.append(
                f"Live `poise audit` still reports {audit_findings} finding(s) in {target} — fix all findings before completing sweep."
            )

    return {
        "status": "pass" if not issues else "fail",
        "sweep_dir": str(sweep_dir),
        "target": str(target),
        "verified_captures": verified_captures,
        "total_captures": len(captures),
        "audit_findings": audit_findings,
        "issues": issues,
    }

