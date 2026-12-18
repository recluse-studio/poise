"""Staged Markdown checklist generator and completion verifier for Poise."""
from __future__ import annotations

import os
from pathlib import Path
import re

from .audit import SKIP_DIRS, VENDOR_FILE_RE
from .ignore import is_ignored, load_ignore_patterns
from .unified import run_unified_audit


UI_SUFFIXES = {".swift", ".tsx", ".jsx", ".vue", ".svelte", ".html", ".tscn"}
SKIP_TEST_DIRS = {"tests", "test", "__tests__", "uitests", "fixtures", "mocks", "poisekit"}

SWIFT_VIEW_RE = re.compile(r"\bstruct\s+([A-Z][A-Za-z0-9_]*)\s*:\s*[^{]*\bView\b")
WEB_COMPONENT_RE = re.compile(
    r"(?:export\s+(?:default\s+)?)?(?:function|const)\s+([A-Z][A-Za-z0-9_]*)\s*(?:\([^)]*\)|=)"
)

CATEGORY_ORDER = ("settings", "navigation", "overlays", "orientation", "workspace")
CATEGORY_LABELS = {
    "settings": "Settings & Preferences",
    "navigation": "Navigation Chrome (Sidebars, Rails, Headers, Toolbars)",
    "overlays": "Menus, Popovers, Sheets & Modals",
    "orientation": "Orientation, Onboarding, Empty States & Help",
    "workspace": "Primary Workspace & Content Views",
}

SETTINGS_RE = re.compile(r"(settings|preferences|prefs|config|options)", re.I)
NAV_RE = re.compile(r"(sidebar|rail|toolbar|header|navbar|navigation|tabbar|split|chrome|dock|breadcrumb)", re.I)
OVERLAY_RE = re.compile(r"(menu|popover|sheet|modal|dialog|drawer|inspector|picker|palette|command|overlay|alert)", re.I)
ORIENTATION_RE = re.compile(r"(onboard|firstrun|first_run|welcome|help|support|empty|guide|tutorial|intro|walkthrough)", re.I)


def _should_skip_dir(name: str) -> bool:
    low = name.lower()
    return (
        low in SKIP_DIRS
        or low in SKIP_TEST_DIRS
        or low.startswith(("archive", "final-submission", "new-build", "backup", "."))
    )


def _classify_surface(name: str, rel_path: str) -> str:
    combined = f"{name} {rel_path}"
    if SETTINGS_RE.search(combined):
        return "settings"
    if ORIENTATION_RE.search(combined):
        return "orientation"
    if NAV_RE.search(combined):
        return "navigation"
    if OVERLAY_RE.search(combined):
        return "overlays"
    return "workspace"


def discover_surfaces(root: Path, excludes=None) -> dict[str, list[dict[str, str]]]:
    """Discover user-facing UI surfaces across SwiftUI, Web, and Godot sources."""
    root = root.resolve()
    patterns = load_ignore_patterns(root, excludes)
    buckets: dict[str, list[dict[str, str]]] = {k: [] for k in CATEGORY_ORDER}
    seen: set[tuple[str, str]] = set()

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
                if p.suffix.lower() in UI_SUFFIXES and not is_ignored(p.relative_to(root).as_posix(), fname, patterns):
                    files.append(p)

    for path in files:
        rel = path.name if root.is_file() else path.relative_to(root).as_posix()
        suffix = path.suffix.lower()
        names: list[str] = []
        if suffix == ".tscn":
            names.append(path.stem)
        else:
            try:
                text = path.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            if suffix == ".swift":
                names.extend(SWIFT_VIEW_RE.findall(text))
                if (
                    not names
                    and re.search(r"\b(?:import\s+SwiftUI|var\s+body\s*:\s*some\s+View|UIView|NSView)\b", text)
                    and re.search(r"(View|Sidebar|Rail|Toolbar|Settings|Preferences|Sheet|Popover|Menu)\.swift$", path.name)
                ):
                    names.append(path.stem)
            elif suffix in {".tsx", ".jsx"}:
                names.extend(WEB_COMPONENT_RE.findall(text)[:6])
                if not names:
                    names.append(path.stem)
            else:
                names.append(path.stem)

        for name in names:
            key = (name, rel)
            if key in seen:
                continue
            seen.add(key)
            cat = _classify_surface(name, rel)
            buckets[cat].append({"name": name, "path": rel})

    for cat in CATEGORY_ORDER:
        buckets[cat].sort(key=lambda item: (item["path"], item["name"]))
    return buckets


def generate_checklist(root: Path, version: str = "", excludes=None) -> str:
    """Generate an 8-stage Markdown audit checklist pre-populated with app surfaces."""
    root = root.resolve()
    surfaces = discover_surfaces(root, excludes=excludes)
    total_surfaces = sum(len(v) for v in surfaces.values())
    audit_report = run_unified_audit(root, excludes=excludes)
    s = audit_report["summary"]

    lines: list[str] = [
        f"# Poise 8-Stage Audit Checklist — {root.name}",
        "",
        f"- **Target:** `{root}`",
        f"- **Poise version:** `{version or 'dev'}`",
        f"- **Discovered UI surfaces:** {total_surfaces}",
        f"- **Baseline `poise audit`:** {s['total_findings']} findings ({s['errors']} errors, {s['warnings']} warnings)",
        "",
        "> Complete every stage in order. Do not check a box without inspecting the surface in code and on screen, and replace every `> TODO:` block with concrete observed evidence. Verify completion with `poise checklist --verify <this-file>`.",
        "",
        "---",
        "",
        "## Stage 1: Complete Surface Inventory",
        "",
        "Inspect and account for every discovered UI surface below (and add any dynamic modals, alerts, or menus not captured statically):",
        "",
    ]

    if total_surfaces == 0:
        lines.append("- [ ] Manually inventoried all screens, sidebars, menus, popovers, and settings views for this project")
    else:
        for cat in CATEGORY_ORDER:
            items = surfaces[cat]
            if not items:
                continue
            lines.append(f"### {CATEGORY_LABELS[cat]} ({len(items)})")
            lines.append("")
            for item in items:
                lines.append(f"- [ ] `{item['name']}` (`{item['path']}`)")
            lines.append("")

    lines.extend([
        "- [ ] Confirmed no additional windows, sheets, context menus, or settings panes are missing from this inventory",
        "",
        "Evidence:",
        "> TODO: Summarize total surfaces verified, any dynamic surfaces added, and the runtime platform(s) inspected.",
        "",
        "---",
        "",
        "## Stage 2: Automated Floor (`poise audit --check`)",
        "",
        f"Baseline findings by domain: "
        + ", ".join(f"{k}={v['findings']}" for k, v in audit_report["domains"].items())
        + ".",
        "",
        "- [ ] Ran `poise audit` and triaged every error and warning across all five domains",
        "- [ ] Applied safe deterministic copy rewrites (`poise copy --apply`) and resolved manual review items",
        "- [ ] Fixed all `density_and_settings` (`budget`) findings at their source",
        "- [ ] Fixed all `orientation_and_support` (`support`) findings at their source",
        "- [ ] Fixed all `ui_congruence` and `wordless_and_motion` findings at their source",
        "- [ ] Re-ran `poise audit --check` and confirmed exit code 0",
        "",
        "Evidence:",
        "> TODO: Record before/after `poise audit` counts and the concrete code changes made.",
        "",
        "---",
        "",
        "## Stage 3: First-Run, Orientation, Help & Recovery",
        "",
        "- [ ] First launch lands on a calm, usable surface (or skippable Poise first-run orientation from frame one)",
        "- [ ] No blocking product tours, unsolicited auto-opening support modals, or forced setup walls",
        "- [ ] Help / Getting Started lives in one consistent, directly reachable place (never buried inside an ellipsis `...` menu)",
        "- [ ] Opening Help or Settings preserves unsaved drafts, selection, and scroll position",
        "- [ ] Returning users see guidance fade; first-run orientation is replayable from Settings -> How it works",
        "- [ ] Undo and recovery paths work cleanly after an accidental action or failed write",
        "",
        "Evidence:",
        "> TODO: Record what was observed on first launch, where Help is placed, and how recovery was exercised.",
        "",
        "---",
        "",
        "## Stage 4: Navigation Chrome, Visual Rhythm & Layout Alignment",
        "",
        "- [ ] Every sidebar, rail, header, and toolbar uses one coherent visual grammar (no bare icon strip paired with a catch-all ellipsis hiding text commands)",
        "- [ ] Adjacent controls share consistent baselines, padding, corner radius, stroke weight, and visual hierarchy",
        "- [ ] Interactive targets meet Poise minimums (>= 44pt pointer, >= 60pt touch) with breathing room",
        "- [ ] Layout adapts cleanly across window widths, split sizes, and portrait/landscape orientations without clipping or awkward swaps",
        "- [ ] Only one primary action stands out per surface; state is conveyed by brightness, never hue alone",
        "",
        "Evidence:",
        "> TODO: List the navigation surfaces inspected on screen/screenshots and the alignment fixes applied.",
        "",
        "---",
        "",
        "## Stage 5: Menus, Popovers, Overflow & Feature Density",
        "",
        "- [ ] Opened every menu, context menu, toolbar popover, and ellipsis/overflow trigger in the running app",
        "- [ ] No ellipsis (`...`) or More menu hides primary workflows, settings, or more than 8 items",
        "- [ ] No nested submenus inside overflow menus; navigation depth stops at two layers",
        "- [ ] Frequent task controls live beside the work rather than inside Settings or an overflow list",
        "- [ ] Low-value or redundant options have been cut or folded into sensible defaults",
        "",
        "Evidence:",
        "> TODO: List the menus/popovers opened, before/after item counts, and what was cut, promoted, or flattened.",
        "",
        "---",
        "",
        "## Stage 6: Settings & Preferences Congruence",
        "",
        "- [ ] Every settings view adopts Poise surfaces, spacing, and tokens (`PoiseSurface`, `PoiseTileStyle`, `PoiseMark`, `--poise-*`)",
        "- [ ] Control rows (toggles, pickers, sliders, color swatches, reset buttons) align cleanly on consistent columns and baselines",
        "- [ ] No OS accessibility preferences (Reduce Motion, High Contrast, Dynamic Type, VoiceOver) are duplicated as custom app toggles",
        "- [ ] No multi-sentence prose walls explain controls that should be self-evident",
        "- [ ] A clear one-step Reset to Defaults action exists wherever multiple settings remain",
        "",
        "Evidence:",
        "> TODO: List every settings pane inspected, surface/alignment updates made, and controls simplified.",
        "",
        "---",
        "",
        "## Stage 7: Calm Copy, Alerts, Tooltips & Edge States",
        "",
        "- [ ] Zero generic button labels (`OK`, `Yes`, `No`, `Submit`); every action names its verb and object",
        "- [ ] Every destructive confirmation names the object, exact consequence, and undo/recovery path",
        "- [ ] Zero vague disclosure labels (`More information`, `Advanced`, `Options`, `Details`) and zero implementation jargon",
        "- [ ] Zero essential guidance hidden exclusively in hover-only tooltips (`.help()`, `title=`)",
        "- [ ] Empty states, loading states, offline/error states, and notifications are calm, truthful, and free of filler",
        "",
        "Evidence:",
        "> TODO: Summarize the alerts, disclosures, empty states, and copy reviewed and rewritten.",
        "",
        "---",
        "",
        "## Stage 8: Final Live Verification & Proof",
        "",
        "- [ ] Re-ran `poise audit --check` and confirmed exit code 0 across all five domains",
        "- [ ] Reviewed rendered after-screenshots of every modified surface for visual alignment and calm hierarchy",
        "- [ ] Exercised keyboard navigation, focus visibility, touch targets, Reduced Motion, High Contrast, and grayscale",
        "- [ ] Verified accessible names and announcements with the platform screen reader",
        "- [ ] Confirmed this checklist passes `poise checklist --verify` with exit code 0",
        "",
        "Evidence:",
        "> TODO: Record final command outputs, screenshots reviewed, and accessibility checks performed.",
        "",
    ])

    return "\n".join(lines)


STAGE_HEADER_RE = re.compile(r"^##\s+Stage\s+(\d+):\s*(.*)$", re.M)
UNCHECKED_RE = re.compile(r"^\s*-\s+\[\s\]\s+(.+)$", re.M)
PLACEHOLDER_RE = re.compile(r"(?:\bTODO:|Replace this placeholder)", re.I)


def verify_checklist(checklist_path: Path) -> dict:
    """Verify that all 8 stages are present, every checkbox is checked, and every stage has real evidence."""
    if not checklist_path.is_file():
        raise FileNotFoundError(f"Checklist file not found: {checklist_path}")
    text = checklist_path.read_text(encoding="utf-8")

    matches = list(STAGE_HEADER_RE.finditer(text))
    found_stages = {int(m.group(1)): m for m in matches}
    issues: list[str] = []
    unchecked_items: list[str] = []
    missing_evidence: list[int] = []

    for stage_num in range(1, 9):
        if stage_num not in found_stages:
            issues.append(f"Missing required heading: ## Stage {stage_num}:")

    for item in UNCHECKED_RE.findall(text):
        unchecked_items.append(item.strip())
    if unchecked_items:
        issues.append(f"{len(unchecked_items)} unchecked item(s) remain.")

    for idx, match in enumerate(matches):
        stage_num = int(match.group(1))
        start = match.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        section = text[start:end]
        ev_match = re.search(r"^Evidence:\s*$", section, re.M)
        if not ev_match:
            missing_evidence.append(stage_num)
            issues.append(f"Stage {stage_num} is missing an 'Evidence:' section.")
            continue
        ev_body = section[ev_match.end():]
        # Stop at horizontal rule if present
        ev_body = re.split(r"^---\s*$", ev_body, maxsplit=1, flags=re.M)[0]
        cleaned_lines = [
            re.sub(r"^>\s*", "", line).strip()
            for line in ev_body.splitlines()
            if line.strip()
        ]
        cleaned = " ".join(cleaned_lines).strip()
        if not cleaned or PLACEHOLDER_RE.search(cleaned) or len(cleaned) < 15:
            missing_evidence.append(stage_num)
            issues.append(f"Stage {stage_num} Evidence is empty or still contains a placeholder.")

    status = "pass" if not issues else "fail"
    return {
        "status": status,
        "path": str(checklist_path),
        "stages_found": sorted(found_stages.keys()),
        "unchecked_count": len(unchecked_items),
        "unchecked_items": unchecked_items[:20],
        "missing_evidence_stages": missing_evidence,
        "issues": issues,
    }
