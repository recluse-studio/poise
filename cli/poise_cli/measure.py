"""Measure declared target sizes from SwiftUI source.

A compact declaration may list target names per component without sizes
("targets": {"StudioRail": ["Files and Folders", ...]}). The sizes are still
in the component source, so this module reads them instead of leaving target
geometry untested. Every result is computed programmatically.

A hit area is a frame that sets both dimensions and is either followed by
.contentShape(...) or sets both minimum dimensions. Named sizes such as
AdaptiveWorkspacePolicy.railWidth are resolved, including #if os(iOS) branches
and computed properties such as inspectorTarget. The smallest hit area in the
component is the component's target size.
"""
from __future__ import annotations

import re
from pathlib import Path

SKIP = {".git", ".build", ".qa", ".godot", "node_modules", ".venv", "Archive"}
NUMBER = r"\d+(?:\.\d+)?"
IDENT = r"[A-Za-z_]\w*"


def _sources(root: Path):
    for path in sorted(root.rglob("*.swift")):
        if path.is_file() and not (set(path.relative_to(root).parts) & SKIP):
            yield path


def _split(args: str):
    parts, depth, current = [], 0, ""
    for ch in args:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(current)
            current = ""
        else:
            current += ch
    parts.append(current)
    out = {}
    for part in parts:
        if ":" in part:
            key, value = part.split(":", 1)
            out[key.strip()] = value.strip()
    return out


def _calls(text: str):
    """Yield (arguments, end offset) for every .frame(...) call."""
    for match in re.finditer(r"\.frame\(", text):
        depth, i = 1, match.end()
        while i < len(text) and depth:
            depth += {"(": 1, ")": -1}.get(text[i], 0)
            i += 1
        yield text[match.end():i - 1], i


def _constant(name: str, platform: str, texts, depth: int):
    index = 0 if platform == "ios" else 1
    decl = re.compile(r"(?:let|var)\s+" + re.escape(name) + r"\s*:\s*CGFloat\s*(=|\{)")
    # Stored constants declared twice under #if os(iOS) / #else: keep each
    # platform's own value, and fall back to the smallest if unsure.
    found_values = {0: [], 1: []}
    for text in texts:
        for found in decl.finditer(text):
            if found.group(1) == "=":
                value = re.match(r"\s*(" + NUMBER + r")", text[found.end():])
                if not value:
                    continue
                branch = _branch_of(text, found.start())
                for i in ((0,) if branch == "ios" else (1,) if branch == "other" else (0, 1)):
                    found_values[i].append(float(value.group(1)))
                continue
            level, i = 1, found.end()
            while i < len(text) and level:
                level += {"{": 1, "}": -1}.get(text[i], 0)
                i += 1
            body = text[found.end():i - 1]
            branch = re.search(r"#if\s+os\(iOS\)\s*(" + NUMBER + r")\s*#else\s*(" + NUMBER + r")\s*#endif", body)
            if branch:
                return float(branch.group(1 + index))
            values = []
            for line in body.splitlines():
                line = line.split("//")[0]
                if "case" in line or "default" in line or "return" in line or re.fullmatch(r"\s*" + NUMBER + r"\s*", line):
                    expr = line.split(":", 1)[1] if ":" in line else line.replace("return", "")
                    for token in re.findall(IDENT + r"(?:\." + IDENT + r")*|" + NUMBER, expr):
                        value = _resolve(token, platform, texts, depth + 1)
                        if value is not None:
                            values.append(value)
            if values:
                for i in (0, 1):
                    found_values[i].append(min(values))
    index = 0 if platform == "ios" else 1
    return min(found_values[index]) if found_values[index] else None


def _branch_of(text: str, position: int):
    """Which side of an enclosing #if os(iOS) holds this position, if any."""
    stack = []
    for line in text[:position].splitlines():
        stripped = line.strip()
        if stripped.startswith("#if"):
            stack.append(["ios" if re.match(r"#if\s+os\(iOS\)", stripped) else None, False])
        elif stripped.startswith("#elseif") and stack:
            stack[-1] = [None, False]
        elif stripped.startswith("#else") and stack:
            stack[-1][1] = True
        elif stripped.startswith("#endif") and stack:
            stack.pop()
    for kind, in_else in reversed(stack):
        if kind == "ios":
            return "other" if in_else else "ios"
    return None


def _resolve(expr: str, platform: str, texts, depth: int = 0):
    expr = expr.strip()
    if re.fullmatch(NUMBER, expr):
        return float(expr)
    if depth > 4 or not re.fullmatch(IDENT + r"(?:\." + IDENT + r")*", expr):
        return None
    return _constant(expr.split(".")[-1], platform, texts, depth)


def measure(root: Path, component: str, platform: str):
    """Return (smallest hit size or None, component source or None)."""
    sources = {p: p.read_text(encoding="utf-8", errors="replace") for p in _sources(root)}
    matches = [p for p in sources if p.stem == component]
    if not matches:
        return None, None
    sizes = []
    for path in matches:
        text = sources[path]
        texts = [text, *(t for p, t in sources.items() if p != path)]
        for args, end in _calls(text):
            dims = _split(args)
            width = dims.get("width", dims.get("minWidth"))
            height = dims.get("height", dims.get("minHeight"))
            if width is None or height is None:
                continue
            shaped = ".contentShape" in text[end:end + 160].split(".frame(")[0]
            minimum = "minWidth" in dims and "minHeight" in dims
            if not (shaped or minimum):
                continue
            w = _resolve(width, platform, texts)
            h = _resolve(height, platform, texts)
            if w is not None and h is not None:
                sizes.append(min(w, h))
    return (min(sizes) if sizes else None), matches[0]
