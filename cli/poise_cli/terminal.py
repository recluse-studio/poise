"""Plain terminal frame evidence. Coordinates here are character cells, never CSS pixels."""
from __future__ import annotations

import json
from pathlib import Path
import unicodedata

from .bundle import destination, sha
from .capture import ID, _write_bytes, read_json

MAX_FRAME = 2_000_000


def _cells(text: str) -> int:
    # Count whole rendered clusters. No terminal escape sequence is ever executed.
    width = 0
    join = False
    for ch in text:
        if ch == "\u200d":
            join = True
        elif unicodedata.category(ch) in {"Cc", "Cf", "Cs"}:
            raise ValueError("Control codes are not allowed in a plain terminal frame.")
        elif unicodedata.category(ch) in {"Mn", "Me"} or "\U0001f3fb" <= ch <= "\U0001f3ff":
            continue
        elif join:
            join = False
        else:
            width += 2 if unicodedata.east_asian_width(ch) in ("W", "F") else 1
    return width


def _paths(folder: Path, cap: dict) -> tuple[Path, Path]:
    key = cap["id"]
    if not isinstance(key, str) or not ID.fullmatch(key) or cap["frame"] != f"frames/{key}.txt":
        raise ValueError("Invalid terminal state or frame path.")
    return destination(folder, cap["frame"]), destination(folder, f"observations/{key}.json")


def _measure(cap: dict, data: bytes, dimensions: dict) -> dict:
    if not isinstance(dimensions, dict) or set(dimensions) - {"width", "height"}:
        raise ValueError("Terminal options may only set the frame width and height in cells.")
    rows = data.decode("utf-8").removesuffix("\n").split("\n")
    lengths = [_cells(line) for line in rows]
    width = dimensions.get("width", max(lengths))
    height = dimensions.get("height", len(rows))
    if type(width) is not int or type(height) is not int or not (1 <= width <= 1000 and 1 <= height <= 1000):
        raise ValueError("Invalid terminal dimensions.")
    if not dimensions and len(set(lengths)) != 1:
        raise ValueError("Preserve trailing cells or supply the frame width and height in --states.")
    if not any(line.strip() for line in rows):
        raise ValueError("Empty terminal frame.")
    issues = []
    focus = []
    tree = []
    for i, (line, size) in enumerate(zip(rows, lengths), 1):
        if size > width or i > height:
            issues.append({"rule": "ROW_OVERFLOW", "message": f"Row {i} exceeds the {width} × {height} viewport."})
        text = line.rstrip()
        if text:
            selected = text.startswith("> ")
            if selected:
                focus.append(i)
            tree.append({"role": "focus" if selected else "line", "name": text.strip(), "row": i, "cells": _cells(text)})
    if len(focus) != 1 or any(not rows[i-1][2:].strip() for i in focus):
        issues.append({"rule": "TERMINAL_FOCUS", "message": "Expose one current action with a stable > marker and a name."})
    if cap["state"] == "narrow" and width > 40:
        issues.append({"rule": "TERMINAL_WIDTH", "message": "Exercise the compact layout at 40 columns or less."})
    if cap["state"] == "large-text" and (width > 50 or height > 15):
        issues.append({"rule": "TERMINAL_ZOOM", "message": "Exercise larger cells with at most 50 columns and 15 rows."})
    return {"engine": "terminal", "id": cap["id"], "width": width, "height": height,
            "sha256": sha(data), "tree": tree, "focus": focus, "findings": issues,
            "checks": {"cellBounds": "measured", "focus": "measured", "plainText": "measured"}}


def _read_frame(path: Path) -> bytes:
    if path.stat().st_size > MAX_FRAME:
        raise ValueError("Terminal frame too large.")
    return path.read_bytes()


def verify_frames(folder: Path, required: list) -> tuple[int, list[str]]:
    if not isinstance(required, list) or not required:
        return 0, ["The sweep has no required terminal frames."]
    issues = []
    seen = set()
    passed = 0
    for cap in required:
        try:
            frame, observation = _paths(folder, cap)
            report = read_json(observation)
            dimensions = {k: report[k] for k in ("width", "height")}
            measured = _measure(cap, _read_frame(frame), dimensions)
            if report != measured:
                raise ValueError("The frame or its observation changed after capture.")
            if report["sha256"] in seen:
                raise ValueError("Repeated frame. Exercise the requested state.")
            seen.add(report["sha256"])
            if report["findings"]:
                raise ValueError(report["findings"][0]["message"])
            passed += 1
        except (OSError, ValueError, KeyError, TypeError) as exc:
            issues.append(f"Terminal frame {cap.get('id') if isinstance(cap, dict) else '?'!r} failed. {exc}")
    return passed, issues


def collect_frames(folder: Path, source: Path, required: list, entries: dict) -> tuple[int, list[str]]:
    measured = 0
    issues = []
    for cap in required:
        key = cap["id"]
        try:
            frame, observation = _paths(folder, cap)
            data = _read_frame(destination(source, key + ".txt"))
            report = _measure(cap, data, entries.get(key, {}))
            _write_bytes(frame, data)
            _write_bytes(observation, (json.dumps(report, indent=2, ensure_ascii=False) + "\n").encode())
            measured += 1
        except (OSError, ValueError, TypeError) as exc:
            issues.append(f"{key}: {exc}")
    return measured, issues
