"""Audit applications against Poise's Information, Feature Density & Settings Budget (docs/COMPLEXITY.md)."""
from __future__ import annotations

from dataclasses import asdict, dataclass
import json
import os
from pathlib import Path
import re

from .sources import RUST_OPTIONS, SETTINGS

SKIP_DIRS = frozenset({
    ".git", ".hg", ".svn", "node_modules", "target", ".build", ".swiftpm", ".godot",
    "__pycache__", ".venv", "venv", "dist", "build", ".qa", "releases",
    ".next", ".nuxt", "DerivedData", "Pods", "__tests__", "__mocks__",
    "fixtures", "e2e", "playwright", "Archive", "archive", "MathJax",
    "vendor", "third_party",
})
TEST_FILE_RE = re.compile(r"(?:\.(?:test|spec|stories|mock|mocks)\.[^.]+$|(?:^|_)tests?\.[^.]+$)", re.I)
SUPPORTED_SUFFIXES = frozenset({
    ".html", ".htm", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".swift", ".rs", ".gd", ".tscn",
})

SETTINGS_PATH_HINT = re.compile(r"(?:setting|pref|preference|option|config)", re.I)
SETTINGS_SYMBOL_HINT = re.compile(
    r"\b(?:function|const|class|struct)\s+[A-Z]\w*(?:Settings|Preferences|Options|Config)\w*",
)
SETTINGS_ROUTE_RE = re.compile(r"""['"](/settings/[a-z0-9/_-]+)['"]""", re.I)
ONBOARDING_HINT = re.compile(r"(?:onboarding|wizard|welcome|setup)", re.I)

# Disclosure / menu container tags for HTML & JSX/TSX
DISCLOSURE_TAG_RE = re.compile(
    r"<(?P<close>/)?(?P<tag>details|Menu|SubMenu|DropdownMenuSub|ContextMenuSub|Accordion|AccordionItem|Disclosure|Popover)\b(?P<attrs>[^>]*)>",
)
MENU_BLOCK_RE = re.compile(
    r"<(?P<tag>menu|Menu|MenuPopup|MenuContent|DropdownMenu|DropdownMenuContent|ContextMenuContent|Popover|PopoverContent)\b[^>]*>(?P<body>.*?)</(?P=tag)>",
    re.S,
)
MENU_ITEM_RE = re.compile(r"<(?:menuitem|MenuItem|DropdownMenuItem|ContextMenuItem|CommandItem|li|button)\b", re.I)
MENU_GROUP_OR_SEARCH_RE = re.compile(
    r"<(?:input|hr|Separator|DropdownMenuSeparator|MenuDivider|MenuSeparator|Divider|MenuGroup|DropdownMenuGroup|CommandInput|Search|fieldset)\b|\b(?:placeholder\s*=\s*['\"][^'\"]*search|filter)\b",
    re.I,
)

# Data-driven menu detection (context menus, action menus, command palettes)
MENU_FILE_HINT = re.compile(r"(?:menu|palette|contextmenu|actionmenu)", re.I)
MENU_TYPE_HINT = re.compile(r"\b(?:ContextMenuItem|MenuItem|ActionMenuItem|CommandItem|MenuItemConstructorOptions)\b")
DATA_MENU_ITEM_RE = re.compile(r"\{[^{}]{0,220}?\bid\s*:\s*['\"][^'\"]+['\"][^{}]{0,220}?\blabel\s*:", re.S)
DATA_MENU_LABEL_CLICK_RE = re.compile(r"\{[^{}]{0,220}?\blabel\s*:\s*[^,\n}]+[^{}]{0,220}?\b(?:click|onSelect|onClick|action|command)\s*:", re.S)

# Settings option controls
WEB_OPTION_RE = re.compile(
    r"<input\b[^>]*type\s*=\s*['\"](?:checkbox|radio|range)['\"]|<select\b|<(?:Switch|Toggle|Checkbox|RadioGroup|Slider|Select|SegmentedControl|Poise(?:Toggle|Slider|Picker|Action|Settings)Row)\b|role\s*=\s*['\"](?:switch|checkbox)['\"]",
    re.I,
)
WEB_GROUP_RE = re.compile(
    r"<(?:fieldset|section|h2|h3|h4|SettingsGroup|SettingsSection|PoiseSettingsSection|PreferenceGroup|FormSection|TabList)\b",
    re.I,
)
SWIFT_OPTION_RE = re.compile(
    r"(?<!\bstruct\s)(?<!\bclass\s)(?<!\bfunc\s)(?<!\benum\s)"
    r"\b(?:Toggle|Picker|Stepper|Slider|ColorPicker|DatePicker"
    r"|Poise(?:Toggle|Slider|Picker|Action|Settings)Row|[A-Z]\w*(?:Setting|Choice|Toggle|Slider|Picker|Stepper))\s*\("
)
SWIFT_GROUP_RE = re.compile(r"\b(?:Section|GroupBox|TabView|Form|PortiaSettingsSection|SettingsSection|PoiseSettingsSection)\s*(?:\(|\{)")
SWIFT_SECTION_ENUM_RE = re.compile(
    r"\benum\s+\w*(?:Preferences|Settings)\w*Section\b[^{]*\{(?P<body>[^}]*)\}",
    re.S,
)
SWIFT_SECTION_SWITCH_RE = re.compile(
    r"\bswitch\s+(?:self\.)?(?:session\.)?(?:section|tab|selectedTab|selectedSection|page)\b[^{]*\{(?P<body>[^}]*)\}",
    re.S,
)
SWIFT_MENU_OPENER_RE = re.compile(r"\bMenu\b[^{;\n]*\{")
SWIFT_MENU_ITEM_RE = re.compile(r"\b(?:Button|Toggle|Picker|Link|Menu)\s*(?:\(|\{)")
SWIFT_ELLIPSIS_LABEL_RE = re.compile(r'ellipsis|"More"|\'More\'|FileMenuMark|More commands', re.I)
GODOT_OPTION_RE = re.compile(r"\b(?:CheckButton|CheckBox|OptionButton|HSlider|VSlider|SpinBox)\b")
GODOT_GROUP_RE = re.compile(r"\b(?:TabContainer|HSeparator|VSeparator|FoldableContainer|PanelContainer)\b")

RESET_HINT_RE = re.compile(
    r"\b(?:reset|onReset|resetToDefaults|PoiseResetBar|reset_requested|restore\s+default|restoreDefault|resetToDefault|reset_defaults|use\s+default|defaults)\b",
    re.I,
)
OS_A11Y_TOGGLE_RE = re.compile(
    r"(?:reduced?\s+motion|high\s+contrast|system\s+font\s+size|screen\s+reader\s+mode)",
    re.I,
)
OS_A11Y_INHERIT_RE = re.compile(
    r"(?:prefers-reduced-motion|prefers-contrast|accessibilityReduceMotion|accessibilityDifferentiateWithoutColor|UIAccessibility|matchMedia|DisplayServer)",
    re.I,
)
SKIP_HINT_RE = re.compile(r"\b(?:skip|not\s+now|later|dismiss|close)\b", re.I)
STEP_MARKER_RE = re.compile(r"\bstep\s*[1-9]\b|['\"]step[1-9]['\"]", re.I)


@dataclass
class BudgetFinding:
    path: str
    line: int
    rule_id: str
    severity: str  # "error" or "warning"
    message: str
    detail: str


def _line_number(content: str, offset: int) -> int:
    return content.count("\n", 0, offset) + 1


def _strip_tags(fragment: str) -> str:
    # Strip JSX expression blocks so code identifiers inside {...} are not counted as prose words.
    text = fragment
    for _ in range(6):
        next_text = re.sub(r"\{[^{}]*\}", " ", text)
        if next_text == text:
            break
        text = next_text
    return re.sub(r"<[^>]+>", " ", text)


def _load_budget_limits(base: Path) -> dict:
    defaults = {
        "maxSettingsRoutes": 8,
        "maxTotalSettingsControls": 35,
        "maxControlsPerSettingsView": 12,
        "maxMenuActions": 8,
        "skipResetCheck": [],
    }
    for candidate in (base / "poise.app.json", base.parent / "poise.app.json"):
        if candidate.is_file() and not candidate.is_symlink():
            try:
                data = json.loads(candidate.read_text(encoding="utf-8"))
                raw = data.get("budget")
                if isinstance(raw, dict):
                    for key in ("maxSettingsRoutes", "maxTotalSettingsControls", "maxControlsPerSettingsView", "maxMenuActions"):
                        if isinstance(raw.get(key), int) and raw[key] > 0:
                            defaults[key] = raw[key]
                    if isinstance(raw.get("skipResetCheck"), list):
                        defaults["skipResetCheck"] = [str(x) for x in raw["skipResetCheck"]]
                break
            except (OSError, ValueError):
                pass
    return defaults


def _is_settings_file(path: Path, rel: str, content: str) -> bool:
    if SETTINGS_PATH_HINT.search(rel) or SETTINGS.search(content):
        return True
    return bool(SETTINGS_SYMBOL_HINT.search(content))


def _check_web_disclosure_depth(content: str, rel: str) -> list[BudgetFinding]:
    findings: list[BudgetFinding] = []
    stack: list[str] = []
    reported_lines: set[int] = set()
    for match in DISCLOSURE_TAG_RE.finditer(content):
        tag = match.group("tag")
        is_close = bool(match.group("close"))
        attrs = match.group("attrs") or ""
        is_self_closing = attrs.rstrip().endswith("/")
        if is_close:
            for idx in range(len(stack) - 1, -1, -1):
                if stack[idx] == tag:
                    del stack[idx:]
                    break
            continue
        if is_self_closing:
            continue
        stack.append(tag)
        if len(stack) > 2:
            line = _line_number(content, match.start())
            if line not in reported_lines:
                reported_lines.add(line)
                findings.append(BudgetFinding(
                    path=rel,
                    line=line,
                    rule_id="DEEP_DISCLOSURE",
                    severity="error",
                    message=f"Disclosure/menu nesting reaches depth {len(stack)} (Poise limit: 2 levels).",
                    detail=f"Nested path: {' > '.join(stack)}. Flatten or trim options instead of burying them a third layer deep.",
                ))
    return findings


def _check_swift_disclosure_depth(content: str, rel: str) -> list[BudgetFinding]:
    findings: list[BudgetFinding] = []
    opener = re.compile(r"\b(DisclosureGroup|Menu)\b[^{;\n]*\{")
    # Walk line-by-line tracking brace depth for DisclosureGroup / Menu scopes
    active_depths: list[tuple[str, int]] = []
    brace_depth = 0
    for idx, line_text in enumerate(content.splitlines(), start=1):
        m = opener.search(line_text)
        opens = line_text.count("{")
        closes = line_text.count("}")
        if m:
            active_depths.append((m.group(1), brace_depth + 1))
            if len(active_depths) > 2:
                chain = " > ".join(name for name, _ in active_depths)
                findings.append(BudgetFinding(
                    path=rel,
                    line=idx,
                    rule_id="DEEP_DISCLOSURE",
                    severity="error",
                    message=f"SwiftUI disclosure/menu nesting reaches depth {len(active_depths)} (Poise limit: 2 levels).",
                    detail=f"Nested path: {chain}. Keep controls within two layers of depth.",
                ))
        brace_depth = max(0, brace_depth + opens - closes)
        while active_depths and brace_depth < active_depths[-1][1]:
            active_depths.pop()
    return findings


def _check_godot_disclosure_depth(content: str, rel: str, suffix: str) -> list[BudgetFinding]:
    findings: list[BudgetFinding] = []
    if suffix == ".tscn":
        for idx, line_text in enumerate(content.splitlines(), start=1):
            if "PopupMenu" in line_text or "FoldableContainer" in line_text:
                parent_match = re.search(r'parent="([^"]+)"', line_text)
                if parent_match:
                    segments = [s for s in parent_match.group(1).split("/") if "Menu" in s or "Foldable" in s]
                    if len(segments) >= 2:
                        findings.append(BudgetFinding(
                            path=rel,
                            line=idx,
                            rule_id="DEEP_DISCLOSURE",
                            severity="error",
                            message="Godot menu/foldable nesting exceeds 2 levels.",
                            detail=f"Parent path '{parent_match.group(1)}' nests a third menu or disclosure layer.",
                        ))
    return findings


def _extract_swift_settings_sections(content: str, rel: str) -> set[str]:
    sections: set[str] = set()
    if not SETTINGS_PATH_HINT.search(rel) and not SETTINGS_SYMBOL_HINT.search(content):
        return sections
    for m in SWIFT_SECTION_ENUM_RE.finditer(content):
        for case_line in re.findall(r"\bcase\s+([^\n;]+)", m.group("body")):
            for item in case_line.split(","):
                name = item.strip().split("=")[0].split("(")[0].strip()
                if name and re.match(r"^[a-zA-Z_]\w*$", name):
                    sections.add(f"swift-settings:{name.lower()}")
    for m in SWIFT_SECTION_SWITCH_RE.finditer(content):
        for name in re.findall(r"\bcase\s+\.([a-zA-Z_]\w*)\b", m.group("body")):
            sections.add(f"swift-settings:{name.lower()}")
    return sections


def _find_balanced_block(content: str, open_brace_idx: int) -> tuple[str, int]:
    depth = 0
    for idx in range(open_brace_idx, len(content)):
        ch = content[idx]
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return content[open_brace_idx + 1:idx], idx + 1
    return content[open_brace_idx + 1:], len(content)


def _check_swift_menus(content: str, rel: str, limit: int) -> tuple[list[BudgetFinding], int]:
    findings: list[BudgetFinding] = []
    max_actions = 0
    pos = 0
    for m in SWIFT_MENU_OPENER_RE.finditer(content):
        if m.start() < pos:
            continue
        open_idx = content.find("{", m.start())
        if open_idx == -1:
            continue
        body, end_idx = _find_balanced_block(content, open_idx)
        pos = end_idx
        line = _line_number(content, m.start())
        # Inspect label trailing block (up to 350 chars after closing brace)
        tail = content[end_idx:end_idx + 350]
        is_overflow = bool(SWIFT_ELLIPSIS_LABEL_RE.search(tail))
        nested_menus = len(re.findall(r"\bMenu\s*(?:\(|\{)", body))
        items = len(re.findall(r"\b(?:Button|Toggle|Picker|Link)\s*(?:\(|\{)", body))
        max_actions = max(max_actions, items)
        if is_overflow and (items >= 6 or (nested_menus >= 1 and items >= 4)):
            severity = "error" if items >= 9 or (nested_menus >= 1 and items >= 5) else "warning"
            findings.append(BudgetFinding(
                path=rel,
                line=line,
                rule_id="OVERFLOW_MENU_SPRAWL",
                severity=severity,
                message=f"Ellipsis/overflow menu hides {items} text actions" + (f" and {nested_menus} nested submenu(s)." if nested_menus else "."),
                detail="Promote recurring commands to clear primary controls, cut low-value items, and avoid hiding settings or submenus behind an ellipsis.",
            ))
        elif items > limit:
            findings.append(BudgetFinding(
                path=rel,
                line=line,
                rule_id="MENU_FEATURE_DENSITY",
                severity="error" if items >= 16 else "warning",
                message=f"SwiftUI Menu defines {items} actions in one surface.",
                detail="Cut superfluous commands or split distinct menus instead of overloading one menu.",
            ))
    return findings, max_actions


def _check_menu_density(content: str, rel: str, suffix: str, max_menu_actions: int = 8) -> tuple[list[BudgetFinding], int]:
    """Return (findings, menu_action_count) for JSX, SwiftUI, and data-driven menus."""
    findings: list[BudgetFinding] = []
    max_actions = 0

    if suffix in (".rs", ".gd", ".tscn"):
        # Count per menu. Other views in the file must not inflate an action list.
        blocks = []
        if suffix == ".rs":
            for item in re.finditer(r"\.(?:context_menu|menu_button)\s*\([^{;]*\{", content):
                body, _ = _find_balanced_block(content, item.end() - 1)
                blocks.append((item.start(), body))
            for item in re.finditer(r"Surface::new\(\s*Kind::Menu\b", content):
                blocks.append((item.start(), re.split(r"\n\s*Kind::|;|\n\s*}", content[item.start():], 1)[0]))
            if not blocks and MENU_FILE_HINT.search(rel):
                blocks.append((0, content))
        else:
            groups = {}
            for item in re.finditer(r"(\w+)\.add_(?:item|check_item|radio_check_item|icon_item|submenu_item)\s*\(.*", content):
                if "menu" in item[1].lower() or "PopupMenu" in content:
                    groups.setdefault(item[1], []).append(item)
            blocks.extend((row[0].start(), "\n".join(m[0] for m in row)) for row in groups.values())
        for offset, body in blocks:
            count = len(re.findall(r"(?:\.(?:button|small_button|selectable_label|add_(?:\w+_)?item)|(?:Action|ListItem)::new)\s*\(", body))
            max_actions = max(max_actions, count)
            if count > max_menu_actions or re.search(r"\.(?:menu_button|add_submenu_item)\s*\(", body):
                findings.append(BudgetFinding(rel, _line_number(content, offset), "MENU_FEATURE_DENSITY", "error",
                    f"Menu contains {count} actions or a nested menu.", f"Flatten commands and keep at most {max_menu_actions} actions."))
            if re.search(r'"(?:Help|Support|Settings|Preferences|How it works)"', body, re.I):
                findings.append(BudgetFinding(rel, _line_number(content, offset), "BURIED_HELP_IN_MENU", "warning",
                    "Help or Settings sits inside a command menu.", "Give these actions a direct keyboard route beside the workspace."))
        return findings, max_actions

    if suffix == ".swift":
        return _check_swift_menus(content, rel, max_menu_actions)

    if suffix in (".html", ".htm", ".jsx", ".tsx"):
        for match in MENU_BLOCK_RE.finditer(content):
            body = match.group("body")
            line = _line_number(content, match.start())
            items = len(MENU_ITEM_RE.findall(body))
            max_actions = max(max_actions, items)
            has_group_or_search = bool(MENU_GROUP_OR_SEARCH_RE.search(body))
            if items > max_menu_actions and not has_group_or_search:
                findings.append(BudgetFinding(
                    path=rel,
                    line=line,
                    rule_id="DENSE_MENU_OR_DIALOG",
                    severity="warning",
                    message=f"Menu or popover lists {items} items without grouping or search.",
                    detail="Group related commands, add type-to-filter search, or trim low-value items.",
                ))
            words = re.findall(r"[A-Za-z0-9’']+", _strip_tags(body))
            if len(words) > 120:
                findings.append(BudgetFinding(
                    path=rel,
                    line=line,
                    rule_id="DENSE_MENU_OR_DIALOG",
                    severity="warning",
                    message=f"Menu or popover contains {len(words)} words of text.",
                    detail="Menus and popovers should be scannable controls, not prose walls.",
                ))

    if suffix in (".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"):
        if MENU_FILE_HINT.search(rel) or MENU_TYPE_HINT.search(content):
            id_label_items = len(DATA_MENU_ITEM_RE.findall(content))
            label_click_items = len(DATA_MENU_LABEL_CLICK_RE.findall(content))
            data_items = max(id_label_items, label_click_items)
            max_actions = max(max_actions, data_items)
            if data_items > max_menu_actions:
                findings.append(BudgetFinding(
                    path=rel,
                    line=1,
                    rule_id="MENU_FEATURE_DENSITY",
                    severity="error" if data_items >= max(20, max_menu_actions + 8) else "warning",
                    message=f"Data-driven menu defines {data_items} actions in one surface.",
                    detail="Cut superfluous commands that rarely pay rent in real use, or split distinct object menus instead of overloading one menu.",
                ))

    return findings, max_actions


def _check_settings_surface(
    path: Path,
    rel: str,
    content: str,
    suffix: str,
    max_controls: int = 12,
    skip_reset_check: list[str] | None = None,
) -> tuple[list[BudgetFinding], int]:
    """Return (findings, option_control_count) for a settings surface."""
    findings: list[BudgetFinding] = []
    if not _is_settings_file(path, rel, content):
        return findings, 0

    if suffix in (".html", ".htm", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"):
        controls = len(WEB_OPTION_RE.findall(content))
        groups = len(WEB_GROUP_RE.findall(content))
    elif suffix == ".swift":
        controls = len(SWIFT_OPTION_RE.findall(content))
        groups = len(SWIFT_GROUP_RE.findall(content))
    elif suffix == ".rs":
        controls = len(RUST_OPTIONS.findall(content))
        groups = len(re.findall(r"\bSection::new\b|\.(?:group|heading)\s*\(", content))
    else:
        controls = len(GODOT_OPTION_RE.findall(content)) + len(re.findall(r'"kind"\s*:\s*"(?:toggle|picker|slider|action)"', content))
        groups = len(GODOT_GROUP_RE.findall(content))

    if controls == 0:
        return findings, 0

    # Components still pay the same budget when their rows are all styled correctly.
    if SETTINGS.search(content):
        max_controls = min(max_controls, 15) if groups > 1 else min(max_controls, 6)
        for match in re.finditer(r"<PoiseSettingsSection\b[^>]*>(.*?)</PoiseSettingsSection>", content, re.S):
            if len(WEB_OPTION_RE.findall(match[1])) > 6 and groups > 1:
                findings.append(BudgetFinding(rel, _line_number(content, match.start()), "SETTINGS_TOGGLE_SPRAWL", "error",
                    "A settings section exceeds six controls.", "Remove options or move frequent actions beside the work."))
        if suffix == ".swift" and groups > 1:
            for match in re.finditer(r"\bPoiseSettingsSection\s*\([^{]*\{", content):
                section, _ = _find_balanced_block(content, match.end() - 1)
                if len(SWIFT_OPTION_RE.findall(section)) > 6:
                    findings.append(BudgetFinding(rel, _line_number(content, match.start()), "SETTINGS_TOGGLE_SPRAWL", "error",
                        "A settings section exceeds six controls.", "Fold rarely changed settings into defaults."))
    if controls > max_controls:
        findings.append(BudgetFinding(
            path=rel,
            line=1,
            rule_id="SETTINGS_TOGGLE_SPRAWL",
            severity="error",
            message=f"Settings view exposes {controls} option controls in one surface.",
            detail="Apply 'Default first, setting last': fold rare flags into sensible defaults, move frequent controls beside the work, and cut toggles that do not pay rent.",
        ))
    elif controls >= 7 and groups == 0:
        findings.append(BudgetFinding(
            path=rel,
            line=1,
            rule_id="SETTINGS_TOGGLE_SPRAWL",
            severity="warning",
            message=f"Settings view exposes {controls} ungrouped option controls.",
            detail="Group related options under clear task headings or trim unneeded toggles.",
        ))

    skip_reset = any(rel.endswith(pat) or pat in rel for pat in (skip_reset_check or ()))
    if controls >= 3 and not skip_reset and not RESET_HINT_RE.search(content):
        findings.append(BudgetFinding(
            path=rel,
            line=1,
            rule_id="SETTINGS_NO_RESET",
            severity="warning",
            message=f"Settings view with {controls} options has no visible reset-to-defaults path.",
            detail="Provide a clear one-step reset to defaults so users can recover from changed preferences.",
        ))

    a11y_match = OS_A11Y_TOGGLE_RE.search(content)
    if a11y_match and not OS_A11Y_INHERIT_RE.search(content):
        findings.append(BudgetFinding(
            path=rel,
            line=_line_number(content, a11y_match.start()),
            rule_id="DUPLICATE_OS_ACCESSIBILITY",
            severity="warning",
            message=f"Settings view appears to recreate OS accessibility preference ({a11y_match.group(0)!r}) without inheriting system settings.",
            detail="Inherit operating-system accessibility settings automatically instead of adding redundant in-app toggles.",
        ))

    return findings, controls


def _check_onboarding_gate(rel: str, content: str) -> list[BudgetFinding]:
    if not ONBOARDING_HINT.search(rel):
        return []
    distinct_steps = {m.group(0).lower() for m in STEP_MARKER_RE.finditer(content)}
    if len(distinct_steps) >= 4 and not SKIP_HINT_RE.search(content):
        return [BudgetFinding(
            path=rel,
            line=1,
            rule_id="SETUP_GATE_WITHOUT_SKIP",
            severity="warning",
            message=f"Multi-step setup flow ({len(distinct_steps)} steps detected) has no visible Skip or Later exit.",
            detail="Start on a usable surface with sensible defaults and always offer a dignified Skip path.",
        )]
    return []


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


def audit_budget(target: Path, excludes=None) -> dict:
    """Scan an application file or directory against Poise's Information, Feature Density & Settings Budget."""
    target = target.resolve(strict=True)
    base = target.parent if target.is_file() else target

    limits = _load_budget_limits(base)
    findings: list[dict] = []
    files_scanned = 0
    settings_files = 0
    settings_routes: set[str] = set()
    settings_controls_by_file: list[tuple[int, str]] = []
    menu_actions_by_file: list[tuple[int, str]] = []

    for file_path in iter_target_files(target, excludes=excludes):
        files_scanned += 1
        rel = file_path.relative_to(base).as_posix()
        suffix = file_path.suffix.lower()
        content = file_path.read_text(encoding="utf-8", errors="ignore")

        for route in SETTINGS_ROUTE_RE.findall(content):
            settings_routes.add(route.lower())
        if suffix == ".swift":
            settings_routes.update(_extract_swift_settings_sections(content, rel))

        file_findings: list[BudgetFinding] = []
        if suffix in (".html", ".htm", ".jsx", ".tsx"):
            file_findings.extend(_check_web_disclosure_depth(content, rel))
        elif suffix == ".swift":
            file_findings.extend(_check_swift_disclosure_depth(content, rel))
        elif suffix in (".gd", ".tscn"):
            file_findings.extend(_check_godot_disclosure_depth(content, rel, suffix))

        menu_findings, menu_actions = _check_menu_density(content, rel, suffix, limits["maxMenuActions"])
        file_findings.extend(menu_findings)
        if menu_actions > 0:
            menu_actions_by_file.append((menu_actions, rel))

        settings_findings, settings_controls = _check_settings_surface(
            file_path,
            rel,
            content,
            suffix,
            limits["maxControlsPerSettingsView"],
            limits["skipResetCheck"],
        )
        file_findings.extend(settings_findings)
        if settings_controls > 0:
            settings_files += 1
            settings_controls_by_file.append((settings_controls, rel))

        file_findings.extend(_check_onboarding_gate(rel, content))

        for item in file_findings:
            findings.append(asdict(item))

    # Whole-application feature density checks (catches bloat split across dozens of files)
    total_settings_controls = sum(count for count, _ in settings_controls_by_file)
    if target.is_dir():
        max_routes = limits["maxSettingsRoutes"]
        max_total_controls = limits["maxTotalSettingsControls"]
        if len(settings_routes) > max_routes:
            top_routes = ", ".join(sorted(settings_routes)[:10])
            findings.append(asdict(BudgetFinding(
                path=".",
                line=1,
                rule_id="APP_SETTINGS_SPRAWL",
                severity="error",
                message=f"Application defines {len(settings_routes)} distinct settings sections/routes (Poise budget: <= {max_routes}).",
                detail=f"Settings has grown into a secondary application ({top_routes}...). Audit which features pay rent in real use, fold rare options into sensible defaults, and move task-specific controls beside the work.",
            )))
        if total_settings_controls > max_total_controls:
            top_files = ", ".join(f"{path} ({count})" for count, path in sorted(settings_controls_by_file, reverse=True)[:5])
            findings.append(asdict(BudgetFinding(
                path=".",
                line=1,
                rule_id="APP_SETTINGS_SPRAWL",
                severity="error",
                message=f"Application accumulates {total_settings_controls} option controls across {settings_files} settings views (Poise budget: <= {max_total_controls}).",
                detail=f"Heaviest settings surfaces: {top_files}. Cut inherited or speculative toggles instead of splitting bloat across more tabs.",
            )))

    heaviest_surfaces = [
        {"kind": "settings", "path": path, "count": count}
        for count, path in sorted(settings_controls_by_file, reverse=True)[:5]
    ] + [
        {"kind": "menu", "path": path, "count": count}
        for count, path in sorted(menu_actions_by_file, reverse=True)[:5]
    ]

    errors = sum(1 for f in findings if f["severity"] == "error")
    warnings = sum(1 for f in findings if f["severity"] == "warning")
    return {
        "status": "pass" if not findings else "fail" if errors else "warn",
        "target": str(target),
        "summary": {
            "files_scanned": files_scanned,
            "settings_files": settings_files,
            "settings_routes": len(settings_routes),
            "total_settings_controls": total_settings_controls,
            "menu_surfaces": len(menu_actions_by_file),
            "findings": len(findings),
            "errors": errors,
            "warnings": warnings,
        },
        "feature_density": {
            "settings_routes": sorted(settings_routes),
            "total_settings_controls": total_settings_controls,
            "heaviest_surfaces": heaviest_surfaces,
        },
        "findings": findings,
    }
