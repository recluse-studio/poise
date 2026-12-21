"""Poise sweep: deep corner discovery, subtraction-first workbook, visual capture gate, and host test lock-in."""
from __future__ import annotations

import json
from pathlib import Path
import re

from .capture import verify_captures
from .bundle import destination
from .host import host_path, scaffold_host_tests
from .sources import SETTINGS, TUI, GUI, WEB, RUST_OPTIONS, ui_sources
from .terminal import verify_frames
from .checklist import discover_surfaces, generate_checklist, verify_checklist
from .congruence import POISE_TOKEN_RE
from .unified import run_unified_audit

CORNER_PATTERNS: list[tuple[str, str, re.Pattern[str], str]] = [
    ("menu", "Action menu",
     re.compile(r"\b(?:PoiseMenu|PopupMenu|Kind::Menu)\b|<(?:(?:Dropdown)?Menu|MenuPopup)\b|\.menu_button\s*\(|\bMenu\s*[({]|poise/menu\.gd"),
     "Keep at most eight actions, with Help and Settings directly reachable. Check Escape and focus return."),
    ("corner_control", "Thumb controls",
     re.compile(r"\bPoiseCornerControl\b|poise/corner_control\.gd"),
     "Test both hands, keyboard, tap and flick. Verify the second row closes without losing work."),
    ("orientation", "First run and help",
     re.compile(r"\b(?:PoiseFirstRun|PoiseFirstRunContent|poiseFirstRun|PoiseHelpEntry|Kind::FirstRun|Surface::first_run)\b"),
     "Open and dismiss guidance, then reopen it without losing a draft."),
    (
        "context_menu",
        "Right-click / context menu",
        re.compile(r"\.contextMenu\s*(?:\{|\()|\bonContextMenu\b|<ContextMenu\b|\.context_menu\s*\("),
        "Audit every item for calm verb-object copy, cap at <= 8 items, remove nested submenus, and verify visually.",
    ),
    (
        "menu_bar_commands",
        "App menu bar commands",
        re.compile(r"\b(?:CommandMenu|CommandGroup)\s*\(|:\s*Commands\b|\b(?:MenuBar|MenuButton)\b"),
        "Verify macOS/desktop menu bar items match workspace labels, avoid jargon, and never hide primary workflows.",
    ),
    (
        "sheet",
        "Modal sheet / drawer",
        re.compile(r"\.sheet\s*\(|\.fullScreenCover\s*\(|<(?:dialog|Dialog|Sheet|Drawer|Modal)\b|\b(?:egui::Modal|Window)::new\b|role=[\"']dialog[\"']"),
        "Use PoisePanel/PoiseSettingsPage framing, clear Dismiss/action verbs, and capture in normal + narrow widths.",
    ),
    (
        "popover",
        "Popover / floating panel",
        re.compile(r"\.popover\s*\(|\bpopover\s*=|<Popover\b|\bPopupPanel\b"),
        "Keep popovers scannable without prose walls or clipped controls; replace dense popovers with PoiseMenu or inline controls.",
    ),
    (
        "alert",
        "Alert / confirmation dialog",
        re.compile(r"\.alert\s*\(|\.confirmationDialog\s*\(|\b(?:PoiseConfirmation|ConfirmationDialog|AlertDialog|AcceptDialog)\b|(?:Surface::|\.)confirmation\s*\(|\bwindow\.(?:confirm|alert)\s*\("),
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
        re.compile(r"\b(?:ErrorBanner|ToastView|PoiseNotice|Kind::Notice|show_result|toast|Snackbar|AlertBanner|errorMessage|showError|statusBanner)\b"),
        "Use PoiseNotice (8s undo/dismiss window) with plain cause + recovery; never dump raw error codes or stack text.",
    ),
    (
        "empty_state",
        "Empty state",
        re.compile(r"\b(?:ContentUnavailableView|EmptyStateView|NoResultsView|PoiseEmptyState|EmptyState|Kind::Empty|empty_state|emptyState)\b"),
        "Use PoiseEmptyState with one calm sentence and one clear verb-object action.",
    ),
]

SETTINGS_FILE_RE = re.compile(r"(?:Settings|Preferences|Prefs|Options|Config)", re.I)
RAW_CONTROL_RE = re.compile(r"(?:\b(?:Toggle|Picker|Slider|Stepper|SettingsRow|SettingsToggle|SettingsSlider|CheckButton|CheckBox|OptionButton|HSlider|Poise(?:Toggle|Picker|Slider|Settings|Action)Row)|<(?:input|select|Switch|Checkbox|Slider|Select))\b")
ELLIPSIS_MENU_RE = re.compile(r"\bMenu\b[\s\S]{0,1600}?(?:ellipsis|more_vert|more_horiz|FileMenuMark)", re.I)


def _line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def _detect_runtime(root: Path, files: list[Path]) -> str:
    counts = {"swift": 0, "web": 0, "godot": 0, "rust": 0}
    for file in files:
        suffix = file.suffix.lower()
        counts["web" if suffix in WEB else "swift" if suffix == ".swift" else
               "rust" if suffix == ".rs" else "godot"] += 1
    for name, runtime in (("project.godot", "godot"), ("Cargo.toml", "rust"), ("Package.swift", "swift")):
        if (root / name).exists() and counts[runtime] >= max(counts.values()):
            return runtime
    return max(counts, key=counts.get) if files else "web"


def discover_corners(root: Path, excludes=None) -> dict:
    """Discover all hidden secondary surfaces and subtraction candidates in an app."""
    if root.is_symlink():
        raise ValueError("Choose an app directory, not a symlink.")
    root = root.resolve(strict=True)
    files = list(ui_sources(root, excludes))
    has_tui = has_gui = False
    corners: list[dict] = []
    subtraction_candidates: list[dict] = []

    for path in files:
        rel = path.name if root.is_file() else path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8", errors="ignore")
        has_tui |= bool(TUI.search(text))
        has_gui |= bool(GUI.search(text))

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

        control_count = len((RUST_OPTIONS if path.suffix == ".rs" else RAW_CONTROL_RE).findall(text))
        is_settings = bool(SETTINGS_FILE_RE.search(rel) or SETTINGS.search(text))
        uses_poise = bool(POISE_TOKEN_RE.search(re.sub(r"(?m)^\s*import PoiseKit\s*$", "", text)) or "addons/poise/" in text)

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
                "control_count": len(re.findall(r"\bButton\s*\(|<(?:button|Button|MenuItem|DropdownMenuItem|PoiseButton)\b|\.(?:button|add_item)\s*\(", text)),
                "uses_poise": uses_poise,
                "action": "Flatten ellipsis/overflow menu: cut low-value items, promote Settings & Help to PoiseRail footer, and cap secondary items at <= 8 with PoiseMenu.",
            })

    runtime = _detect_runtime(root, files)
    surfaces = discover_surfaces(root, excludes=excludes)
    return {
        "target": str(root),
        "runtime": runtime,
        "interface": "tui" if has_tui and not has_gui else "gui",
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
    has_settings = bool(discovery["surfaces"].get("settings")) or "raw_settings" in corner_kinds or any(c["kind"] == "settings_subtraction" for c in discovery["subtraction_candidates"])
    if has_settings:
        captures.append({
            "id": "settings-aligned",
            "title": "Settings surface (verify PoiseSettingsPage alignment, budget <= 15 controls, Reset bar)",
            "state": "settings",
            "screenshot": "screenshots/settings-aligned.png",
        })
    if corner_kinds & {"context_menu", "menu_bar_commands", "popover", "menu", "corner_control"} or discovery["surfaces"].get("navigation"):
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
    if discovery.get("interface") == "tui":
        for cap in captures:
            cap.pop("screenshot")
            cap["frame"] = f"frames/{cap['id']}.txt"
        captures[1]["title"] = "Compact terminal at 40 columns or less"
        captures[2]["title"] = "Enlarged cells with at most 50 columns and 15 rows"
    return captures


def generate_sweep_pack(root: Path, out_dir: Path, version: str = "", excludes=None, *,
                        runtime: str | None = None, interface: str | None = None, force: bool = False) -> dict:
    """Generate a complete Poise sweep pack: manifest, subtraction workbook, and 8-stage checklist."""
    discovery = discover_corners(root, excludes=excludes)
    root = root.resolve()
    if runtime:
        discovery["runtime"] = runtime
    if interface:
        discovery["interface"] = interface
    if not discovery["files_scanned"]:
        raise ValueError("No supported app sources found. Check the path and exclusions.")
    if out_dir.is_symlink():
        raise ValueError("Use a local output directory.")
    out_dir = out_dir.resolve()
    if root == out_dir:
        raise ValueError("Use a dedicated sweep output directory.")
    for name in ("sweep-manifest.json", "poise-audit-checklist.md", "SWEEP_PLAN.md"):
        if destination(out_dir, name).exists() and not force:
            raise ValueError(f"Retained existing sweep in {out_dir}. Use --capture, a new folder or --force.")
    tui = discovery["interface"] == "tui"
    media = "frames" if tui else "screenshots"
    destination(out_dir, f"{media}/probe")
    (out_dir / media).mkdir(exist_ok=True, parents=True)
    audit_report = run_unified_audit(root, excludes=excludes)
    required_captures = _build_required_captures(discovery)

    checklist_md = generate_checklist(root, version=version, excludes=excludes)
    checklist_path = out_dir / "poise-audit-checklist.md"
    checklist_path.write_text(checklist_md, encoding="utf-8")

    host_test_default = host_path(root, discovery["runtime"])
    manifest = {
        "interface": discovery["interface"],
        "excludes": list(excludes or []),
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
        + f"{out_dir}` — it exits 0 only when `poise audit --check` passes with 0 findings, all required captures and their measurements pass, the 8-stage checklist is complete, and the host regression test exists.",
        "",
        "---",
        "",
        "## Phase 1: Subtraction Pass (Cut Before You Style)",
        "",
        "Do not wrap bloated menus or settings in Poise rows. For each candidate below, delete low-value options, fold safe choices into defaults, or move frequent controls beside the work:",
        "",
    ]
    plan_lines.append("After each decision, state what was cut, moved, folded or kept and why.")
    if not discovery["subtraction_candidates"]:
        plan_lines.append("- No overloaded settings or ellipsis menus detected statically; verify manually during visual capture.")
    else:
        for cand in discovery["subtraction_candidates"]:
            plan_lines.append(
                f"- [ ] `{cand['path']}` ({cand['kind']}, {cand['control_count']} controls) — {cand['action']}"
            )

            plan_lines.append("> Decision: TODO")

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

            plan_lines.append("> Capture: TODO")

    plan_lines.extend([
        "",
        "## Phase 3: Visual Capture Matrix",
        "",
        "Capture each state with `poise sweep --capture`. Reference its ID after each corner above, adding extra states for distinct views. Inspect each capture for clipping, misalignment and crowding.",
        "",
    ])
    for cap in required_captures:
        plan_lines.append(f"- [ ] `{cap.get('frame') or cap.get('screenshot')}` — {cap['title']}")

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


def verify_sweep(sweep_dir: Path, app_path: Path | None = None, excludes=None) -> dict:
    """Verify a completed Poise sweep pack: real screenshots, completed checklist, host test, and 0-finding audit."""
    sweep_dir = sweep_dir.resolve()
    issues: list[str] = []
    manifest_path = destination(sweep_dir, "sweep-manifest.json")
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

    if not isinstance(manifest, dict) or not manifest.get("target"):
        return {"status": "fail", "issues": ["Missing sweep target."]}
    captures = manifest.get("required_captures", [])
    if not isinstance(captures, list):
        return {"status": "fail", "issues": ["Invalid capture list."]}
    verifier = verify_frames if manifest.get("interface") == "tui" else verify_captures
    verified_captures, failures = verifier(sweep_dir, captures)
    issues.extend(manifest.get("capture_errors", []))
    issues.extend(failures)

    # 2. Verify 8-stage Markdown checklist is complete with real evidence
    checklist_rel = manifest.get("checklist_path", "poise-audit-checklist.md")
    checklist_path = destination(sweep_dir, checklist_rel)
    if not checklist_path.is_file():
        issues.append(f"Checklist '{checklist_rel}' is missing from {sweep_dir}.")
    else:
        chk = verify_checklist(checklist_path)
        if chk["status"] != "pass":
            issues.append(f"Checklist '{checklist_rel}' failed verification ({len(chk['issues'])} issues): {chk['issues'][0]}")

    plan_path = destination(sweep_dir, "SWEEP_PLAN.md")
    if not plan_path.is_file():
        issues.append("Missing SWEEP_PLAN.md.")
    else:
        plan = plan_path.read_text(encoding="utf-8")
        checked = re.findall(r"^- \[[xX]\] .+", plan, re.M)
        candidates = manifest.get("subtraction_candidates", [])
        corners = manifest.get("corners", [])
        if re.search(r"^- \[ \]", plan, re.M) or len(checked) < len(candidates) + len(corners) + sum(
                cap.get("state") != "extra" for cap in captures if isinstance(cap, dict)):
            issues.append("The sweep plan still has unchecked or missing items.")
        decisions = re.findall(r"^> Decision:[ \t]*(.*)$", plan, re.M)
        if len(decisions) < len(candidates) or any(len(row.strip()) < 12 or re.search(r"\b(?:todo|tbd)\b", row, re.I) for row in decisions):
            issues.append("Record what was cut, moved, folded or kept and why for every candidate.")
        evidence = re.findall(r"^> Capture:[ \t]*(.*)$", plan, re.M)
        keys = {cap.get("id") for cap in captures if isinstance(cap, dict)}
        if len(evidence) < len(corners) or any(not row.split() or row.split()[0].strip("`,") not in keys for row in evidence):
            issues.append("Link every secondary surface to a measured capture ID in the plan.")

    # 3. Verify host regression test exists in target app
    target = (app_path or Path(manifest.get("target", ""))).resolve()
    host_test_rel = manifest.get("host_test_path", "")
    if not host_test_rel:
        issues.append("Missing host regression test path.")
    else:
        host_test_path = destination(target, host_test_rel)
        if not host_test_path.is_file():
            issues.append(
                f"Host regression test '{host_test_rel}' is missing in {target}. Run `poise sweep {target} --init-tests`."
            )

        else:
            source = host_test_path.read_text(encoding="utf-8")
            if not all(token in source for token in ("poise", "audit", "--check")):
                issues.append("The host test must run poise audit --check.")

    # 4. Run live unified `poise audit` on the target app and require 0 findings
    audit_findings = 0
    if not target.exists():
        issues.append(f"Target app path '{target}' does not exist.")
    else:
        scoped = excludes or manifest.get("excludes", [])
        current = discover_corners(target, excludes=scoped)
        if not current["files_scanned"]:
            issues.append("No app source files remain in scope.")
        needed = {(item["id"], item["state"]) for item in _build_required_captures(current)}
        supplied = {(item.get("id"), item.get("state")) for item in captures if isinstance(item, dict)}
        missing = {key for key, state in needed - supplied}
        covered = {(c["kind"], c["path"]) for c in manifest.get("corners", [])}
        new = {(c["kind"], c["path"]) for c in current["corners"]} - covered
        if new:
            issues.append(f"Discovered {len(new)} new secondary surfaces. Refresh the inventory.")
        if missing:
            issues.append("Missing required states: " + ", ".join(sorted(missing)))
        audit_report = run_unified_audit(target, excludes=scoped)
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

