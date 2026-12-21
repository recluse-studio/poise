"""Audit UI congruence and layout alignment against Poise's visual and structural system."""
from __future__ import annotations

from dataclasses import asdict, dataclass
import os
from pathlib import Path
import re

from .sources import RUST_OPTIONS

SKIP_DIRS = frozenset({
    ".git", ".hg", ".svn", "node_modules", "target", ".build", ".swiftpm", ".godot",
    "__pycache__", ".venv", "venv", "dist", "build", ".qa", "releases",
    ".next", ".nuxt", "DerivedData", "Pods", "__tests__", "__mocks__",
    "fixtures", "e2e", "playwright", "Archive", "archive", "MathJax",
    "vendor", "third_party",
})
TEST_FILE_RE = re.compile(r"(?:\.(?:test|spec|stories|mock|mocks)\.[^.]+$|(?:^|_)tests?\.[^.]+$)", re.I)
SUPPORTED_SUFFIXES = frozenset({
    ".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".swift", ".rs", ".gd", ".tscn",
})

SETTINGS_VIEW_PATH_RE = re.compile(r"(?:Settings|Preferences).*View\.(?:swift|tsx|jsx)$|(?:Settings|Preferences)\.(?:swift|tsx|jsx)$", re.I)
SETTINGS_VIEW_SYMBOL_RE = re.compile(r"\b(?:struct|function|const)\s+[A-Z]\w*(?:Settings|Preferences)\w*View\b")
SIDEBAR_PATH_RE = re.compile(r"(?:Sidebar|Rail|NavigationBar|Drawer|Toolbar)", re.I)

POISE_TOKEN_RE = re.compile(
    r"\b(?:poise_ui|PoiseTerminal|PoiseApp|PoiseCornerControl|PoiseButton|PoiseFirstRun|PoiseSurface|PoiseTileStyle|PoiseMark|PoiseOrientation|PoiseKit|PoiseTheme|PoiseTokens"
    r"|PoisePanel|PoiseRoomLayout|PoiseSectionHeader|PoiseButtonStyle|PoiseField|PoiseDisclosure"
    r"|PoiseSettingsPage|PoiseSettingsSection|PoiseSettingsRow|PoiseToggleRow|PoisePickerRow|PoiseSliderRow|PoiseActionRow|PoiseResetBar"
    r"|PoiseRail|PoiseSidebarRow|PoiseMenu|PoiseToolbar"
    r"|PoiseConfirmation|PoiseNotice|PoiseEmptyState|PoiseHelpEntry"
    r"|validateSettingsBudget|validateMenuBudget)\b"
    r"|--poise-(?:ground|bone|wash|rest|active|quiet|hollow|shade|lift|overlay|rise|faint|dim|mid|ink)"
    r"|\bpoise-(?:room|rail|toolbar|settings-page|settings-section|settings-row|reset-bar|menu|confirmation|notice|empty-state|help-entry)\b",
)
SWIFT_ELLIPSIS_MENU_RE = re.compile(r"\bMenu\b[\s\S]{0,1800}?label\s*:\s*\{[\s\S]{0,250}?(?:ellipsis|FileMenuMark)", re.I)
SWIFT_TEXT_BUTTON_RE = re.compile(r'\bButton\s*\(\s*(?:"[^"]+"|[A-Za-z_]\w*\.(?:label|title))')
SWIFT_SMALL_FRAME_RE = re.compile(
    r"\.frame\s*\([^)]*(?:\b(?:width|height|minWidth|minHeight)\s*:\s*(?P<size>\d+(?:\.\d+)?))[^)]*\)",
)
SWIFT_VIEW_THAT_FITS_PICKER_RE = re.compile(
    r"\bViewThatFits\b[\s\S]{0,1200}?\bPicker\s*\([^)]*\)[\s\S]{0,250}?\.pickerStyle\s*\(\s*\.menu\s*\)",
)


@dataclass
class CongruenceFinding:
    path: str
    line: int
    rule_id: str
    severity: str
    message: str
    detail: str


def _line_number(content: str, offset: int) -> int:
    return content.count("\n", 0, offset) + 1


def iter_target_files(root: Path, excludes=None):
    from .ignore import is_ignored, load_ignore_patterns
    if root.is_symlink():
        raise ValueError(f"Refusing a symbolic link at {root}")
    if root.is_file():
        if root.suffix.lower() in SUPPORTED_SUFFIXES:
            yield root
        return
    if not root.is_dir():
        raise ValueError(f"Missing target path {root}")
    patterns = load_ignore_patterns(root, excludes)
    for dirpath, dirnames, filenames in os.walk(root):
        base_dir = Path(dirpath)
        dirnames[:] = sorted(
            d for d in dirnames
            if d not in SKIP_DIRS
            and not d.startswith(".")
            and not d.lower().startswith(("archive", "final-submission", "new-build-"))
            and not d.lower().endswith(("tests", "uitests", "testsupport"))
            and not (base_dir / d).is_symlink()
            and not is_ignored((base_dir / d).relative_to(root).as_posix(), d, patterns)
        )
        for name in sorted(filenames):
            if TEST_FILE_RE.search(name):
                continue
            candidate = base_dir / name
            if candidate.is_symlink() or candidate.suffix.lower() not in SUPPORTED_SUFFIXES:
                continue
            if is_ignored(candidate.relative_to(root).as_posix(), name, patterns):
                continue
            yield candidate


def _scan_file(content: str, rel: str, suffix: str) -> list[CongruenceFinding]:
    findings: list[CongruenceFinding] = []
    is_settings_view = bool(SETTINGS_VIEW_PATH_RE.search(rel) or SETTINGS_VIEW_SYMBOL_RE.search(content))

    if suffix in (".rs", ".gd", ".tscn"):
        has_options = RUST_OPTIONS.search(content) if suffix == ".rs" else re.search(r"\b(?:CheckButton|OptionButton|CheckBox|HSlider)\b", content)
        if has_options and re.search(r"settings|preferences", rel + " " + content, re.I) and not POISE_TOKEN_RE.search(content) and "addons/poise/" not in content:
            detail = ("Build a Surface with Kind::Settings and render with gui::Options or PoiseTerminal."
                      if suffix == ".rs" else "Use PoiseSettingsPage with native toggle, picker, slider and action rows.")
            findings.append(CongruenceFinding(rel, _line_number(content, has_options.start()), "UNCONGRUENT_SETTINGS_SURFACE",
                "warning", "Settings controls bypass the Poise settings layout.", detail))
        if suffix == ".rs":
            for item in re.finditer(r"\.add_sized\(\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]\s*,\s*(?:egui::)?Button::new", content):
                if min(map(float, item.groups())) < 44:
                    findings.append(CongruenceFinding(rel, _line_number(content, item.start()), "CONTROL_ALIGNMENT_DRIFT",
                        "warning", "The egui button is smaller than 44 points.", "Use gui::Options::button and enable touch for 60-point targets."))
            if re.search(r"\b(?:ratatui|crossterm)\b", content) and re.search(r"\b(?:RAPID_BLINK|SLOW_BLINK|BlinkingBar|BlinkingBlock)\b", content):
                findings.append(CongruenceFinding(rel, 1, "TERMINAL_BLINK", "warning",
                    "The application requests a blinking terminal cue.", "Use a stable text marker for focus and preserve the user's cursor preference."))

    # 1. Settings surfaces that bypass Poise tokens/surfaces entirely
    if is_settings_view and suffix in (".swift", ".tsx", ".jsx", ".html", ".htm"):
        has_controls = bool(re.search(r"(?:\b(?:Toggle|Picker|Slider|Stepper|Button|SettingsRow|SettingsSlider|SettingsChoice)|<(?:input|select|Switch|button))\b", content))
        if has_controls and not POISE_TOKEN_RE.search(re.sub(r"(?m)^\s*import PoiseKit\s*$", "", content)):
            findings.append(CongruenceFinding(
                path=rel,
                line=1,
                rule_id="UNCONGRUENT_SETTINGS_SURFACE",
                severity="warning",
                message="Settings view does not adopt Poise primitives or tokens (PoiseSettingsPage, PoiseSettingsSection, PoiseToggleRow, .poise-settings-page, or --poise-*).",
                detail="Compose settings with PoiseSettingsPage, PoiseSettingsSection, PoiseToggleRow/PoisePickerRow/PoiseSliderRow, and PoiseResetBar (or .poise-settings-page on Web) so spacing, controls, and surfaces stay congruent with the main workspace.",
            ))

    if suffix == ".swift":
        # 2. Sidebar / rail mixing icon strip with ellipsis text menu
        if SIDEBAR_PATH_RE.search(rel):
            for m in SWIFT_ELLIPSIS_MENU_RE.finditer(content):
                block = m.group(0)
                text_buttons = len(SWIFT_TEXT_BUTTON_RE.findall(block))
                if text_buttons >= 3:
                    findings.append(CongruenceFinding(
                        path=rel,
                        line=_line_number(content, m.start()),
                        rule_id="SIDEBAR_CHROME_MISMATCH",
                        severity="warning",
                        message=f"Sidebar/rail pairs icon controls with an ellipsis menu containing {text_buttons} text actions.",
                        detail="Compose the sidebar with PoiseRail and PoiseSidebarRow (with dedicated footer slots for Settings and Help) and cap secondary actions with PoiseMenu instead of pairing bare icons with a text-heavy ellipsis menu.",
                    ))

        # 3. Undersized interactive frames (< 44pt minimum control target) near Button/Menu/StudioAction
        for m in SWIFT_SMALL_FRAME_RE.finditer(content):
            size = float(m.group("size"))
            if 16.0 <= size < 44.0:
                start_ctx = max(0, m.start() - 220)
                window = content[start_ctx:m.start()]
                if re.search(r"\b(?:Button|Menu|Toggle|Picker|Link|StudioAction)\b", window) and "Image(systemName:" not in window[-80:]:
                    findings.append(CongruenceFinding(
                        path=rel,
                        line=_line_number(content, m.start()),
                        rule_id="CONTROL_ALIGNMENT_DRIFT",
                        severity="warning",
                        message=f"Interactive control uses a {size:g}pt frame (Poise minimum control target: 44pt).",
                        detail="Keep interactive targets at 44pt (60pt for touch) on a uniform grid so controls align cleanly and remain easy to hit.",
                    ))
                    break

        # 4. ViewThatFits switching between icon strip and dropdown Picker(.menu)
        vtf = SWIFT_VIEW_THAT_FITS_PICKER_RE.search(content)
        if vtf and is_settings_view:
            findings.append(CongruenceFinding(
                path=rel,
                line=_line_number(content, vtf.start()),
                rule_id="CONTROL_ALIGNMENT_DRIFT",
                severity="warning",
                message="Settings header switches between an icon strip and a menu Picker via ViewThatFits.",
                detail="Use one consistent, aligned navigation grammar across widths instead of swapping between unrelated control styles.",
            ))

    return findings


def audit_congruence(target: Path, excludes=None) -> dict:
    """Scan an application file or directory for Poise UI congruence and alignment drift."""
    target = target.resolve(strict=True)
    base = target.parent if target.is_file() else target

    findings: list[dict] = []
    files_scanned = 0

    for file_path in iter_target_files(target, excludes=excludes):
        files_scanned += 1
        rel = file_path.relative_to(base).as_posix()
        suffix = file_path.suffix.lower()
        content = file_path.read_text(encoding="utf-8", errors="ignore")
        for item in _scan_file(content, rel, suffix):
            findings.append(asdict(item))

    errors = sum(1 for f in findings if f["severity"] == "error")
    warnings = sum(1 for f in findings if f["severity"] == "warning")
    return {
        "status": "pass" if not findings else "fail" if errors else "warn",
        "target": str(target),
        "summary": {
            "files_scanned": files_scanned,
            "findings": len(findings),
            "errors": errors,
            "warnings": warnings,
        },
        "findings": findings,
    }
