"""Validate the host's exported runtime models, including labels absent from source."""
from __future__ import annotations

import json
from pathlib import Path
import re

from .bundle import destination
from .copy_rewrite import rewrite_copy

GROUPS = {
    "settings": "density_and_settings",
    "menus": "density_and_settings",
    "buttons": "calm_copy",
    "confirmations": "calm_copy",
    "emptyStates": "orientation_and_support",
    "firstRun": "orientation_and_support",
}
DIRECT = re.compile(r"^(?:Help|Support|How it works|Getting started|Settings|Preferences)(?:\s|$)", re.I)
SYSTEM = re.compile(r"\b(?:reduce[d]? motion|high contrast|increase contrast|dynamic type|voiceover|bold text|invert colors|grayscale)\b", re.I)
VAGUE = {"ok", "okay", "yes", "no", "submit", "continue", "confirm", "click here", "got it"}


def _text(value, surface="copy") -> list[str]:
    if not isinstance(value, str) or not value.strip():
        return [f"Provide {surface} text."]
    _, rules, _, why = rewrite_copy(value, surface=surface)
    issues = [why] if rules else []
    if surface == "button" and value.strip().lower() in VAGUE:
        issues.append("Name the action on the button.")
    if "!" in value or (surface == "copy" and (len(value) > 140 or re.search(r"[.?!]\s+\S", value))):
        issues.append("Use a short, calm sentence.")
    return issues


def _rows(data, key):
    rows = data.get(key)
    if not isinstance(rows, list) or not rows or not all(isinstance(row, dict) for row in rows):
        raise ValueError(f"Provide a nonempty {key} array of objects.")
    return rows


def _problems(group: str, item) -> list[str]:
    if group == "buttons":
        return _text(item, "button")
    if not isinstance(item, dict):
        raise ValueError(f"Each {group} entry needs an object.")
    issues = []
    if group == "settings":
        sections = _rows(item, "sections")
        if len(sections) > 5:
            issues.append("Limit Settings to five sections.")
        count = 0
        for section in sections:
            issues += _text(section.get("title"), "disclosure")
            controls = _rows(section, "controls")
            count += len(controls)
            if len(controls) > 6:
                issues.append("Keep at most six controls together.")
            for control in controls:
                label = control.get("label")
                issues += _text(label, "toggle")
                if SYSTEM.search(str(label)):
                    issues.append("Inherit the system accessibility preference.")
                if control.get("hint"):
                    issues += _text(control["hint"])
        if count > 15:
            issues.append("Keep at most fifteen settings.")
        if count >= 3 and item.get("hasResetToDefaults") is not True:
            issues.append("Provide Reset to defaults.")
    elif group == "menus":
        items = _rows(item, "items")
        if len(items) > 8 or item.get("hasNestedSubmenus"):
            issues.append("Keep the menu flat and limited to eight actions.")
        for action in items:
            title = action.get("title")
            issues += _text(title, "button")
            if "items" in action or "submenu" in action:
                issues.append("Flatten the submenu.")
            if DIRECT.search(str(title).strip()):
                issues.append("Keep Settings and Help directly reachable.")
    elif group == "firstRun":
        issues += _text(item.get("appName"), "label")
        issues += _text(item.get("summary"))
        steps = item.get("steps")
        if not isinstance(steps, list) or len(steps) not in (2, 3):
            issues.append("Use two or three steps.")
        else:
            for step in steps:
                issues += _text(step)
        issues += _text(item.get("enterTitle", "Start"), "button")
    elif group == "confirmations":
        issues += _text(item.get("title"), "dialog")
        for key in ["consequence", "recovery"]:
            if not item.get(key):
                issues.append(f"Name the {key}.")
            else:
                issues += _text(item[key])
        issues += _text(item.get("confirmTitle"), "button")
    elif group == "emptyStates":
        issues += _text(item.get("title"), "label")
        issues += _text(item.get("message"))
        if item.get("actionTitle") is not None:
            issues += _text(item["actionTitle"], "button")
    return issues


def audit_contracts(target: Path, domains: dict) -> None:
    if not target.is_dir():
        return
    path = destination(target, "poise.contracts.json")
    if not path.exists():
        return

    def add(group, message):
        domain = domains[GROUPS.get(group, "ui_congruence")]
        domain["findings"].append(dict(path=path.name, line=1, severity="error",
            rule_id="HOST_CONTRACT", message=message, detail="Correct the model used by the host and regenerate its export."))
        domain["findings_count"] += 1
        domain["status"] = "fail"

    try:
        models = json.loads(path.read_bytes())
        if not isinstance(models, dict) or not models or set(models) - GROUPS.keys():
            raise ValueError("Expected host models under " + ", ".join(GROUPS) + ".")
        for group, items in models.items():
            if not isinstance(items, list) or not items:
                add(group, f"Expected one or more entries in {group}.")
                continue
            for index, item in enumerate(items):
                try:
                    issues = _problems(group, item)
                except ValueError as exc:
                    issues = [str(exc)]
                if issues:
                    add(group, f"{group}[{index}] " + " ".join(dict.fromkeys(issues)))
    except (OSError, ValueError) as exc:
        add("", str(exc))
