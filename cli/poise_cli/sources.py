"""Shared source discovery for the application checklist and sweep."""
from __future__ import annotations

import os
from pathlib import Path
import re

from .audit import SKIP_DIRS, VENDOR_FILE_RE
from .ignore import is_ignored, load_ignore_patterns

WEB = {".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs", ".vue", ".svelte", ".html", ".htm"}
SUFFIXES = WEB | {".rs", ".swift", ".gd", ".tscn"}
SKIP = {name.lower() for name in SKIP_DIRS} | {"tests", "test", "uitests", "fixtures", "mocks", "poisekit", "target"}
TEST_OR_DECLARATION = re.compile(r"\.(?:test|spec|stories|mock|mocks|d)\.[^.]+$|Tests\.swift$", re.I)
TUI = re.compile(r"\b(?:ratatui|crossterm|termion|PoiseTerminal|tui::|Textual|ink\.render)\b")
GUI = re.compile(r"\b(?:egui|eframe|iced|druid|slint|winit|gtk|SwiftUI|React)\b")
RUST_VIEW = re.compile(r"\bfn\s+((?:render|draw|show|view|update|ui|screen|settings|help|menu|dialog)(?:_\w+)?)\s*[<(]")
RUST_KIND = re.compile(r"Surface::(?:new\(\s*Kind::(\w+)|(\w+)\()")
RUST_OPTIONS = re.compile(r"\b(?:Role::(?:Toggle|Choice|Slider|Picker)|Slider::new|ComboBox::from_[a-z_]+)\b|\.(?:checkbox|toggle_value|choice|radio_value)\s*\(")
RUST_INTERACTIVE = re.compile(r"\b(?:PoiseTerminal|Button|Action|Checkbox|Slider|TextEdit|ListItem)::new\b|\.(?:button|small_button|checkbox|selectable_label|menu_button|radio_value|text_edit_singleline)\s*\(")
SETTINGS = re.compile(r"\b(?:PoiseSettingsPage|PoiseSettingsSection|PoiseSettingsBudget|Kind::Settings|fn (?:show_|draw_|render_)?settings|PoiseSettings)\b|poise-settings-page|poise/settings_page\.gd")
GODOT_VIEW = re.compile(r"\bextends\s+(?:Control|Panel\w*|CanvasLayer|\w*Container|Window|Node2D|Button|Popup\w*)\b|\b(?:Poise\w+|CheckButton|Label|Button|ConfirmationDialog)\.new\(|addons/poise/[\w_]+\.gd")
POISE_ROW = re.compile(r"\bPoise(?:Toggle|Slider|Picker|Action|Settings)Row\b")


def ui_sources(root: Path, excludes=None):
    if root.is_symlink() or not root.exists():
        raise ValueError(f"Choose an existing local app at {root}")
    if root.is_file():
        if root.suffix.lower() in SUFFIXES:
            yield root
        return
    patterns = load_ignore_patterns(root, excludes)
    for folder, dirs, files in os.walk(root):
        base = Path(folder)
        dirs[:] = sorted(
            d for d in dirs if d.lower() not in SKIP and not (base / d).is_symlink()
            and not d.lower().startswith(("archive", "final-submission", "new-build", "backup", "."))
            and not d.lower().endswith(("tests", "uitests", "testsupport"))
            and not is_ignored((base / d).relative_to(root).as_posix(), d, patterns)
        )
        for name in sorted(files):
            path = base / name
            if path.suffix.lower() not in SUFFIXES or path.is_symlink() or VENDOR_FILE_RE.search(name) or TEST_OR_DECLARATION.search(name):
                continue
            if not is_ignored(path.relative_to(root).as_posix(), name, patterns):
                yield path
