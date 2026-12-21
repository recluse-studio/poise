"""Shared .poiseignore and --exclude matching for Poise CLI scanners."""
from __future__ import annotations

import fnmatch
from pathlib import Path
from typing import Iterable


def load_ignore_patterns(root: Path, excludes: Iterable[str] | None = None) -> tuple[str, ...]:
    """Read ignore patterns from root/.poiseignore and combine with CLI excludes."""
    patterns: list[str] = []
    base = root if root.is_dir() else root.parent
    # Match only paths owned by the installed kit. A host can add source beside it.
    from .bundle import LOCK, mapping, parse_lock
    if (base / LOCK).exists():
        lock = parse_lock(base)
        if lock:
            owned = mapping(lock["runtimes"], lock.get("extras", []))
            patterns.extend(key for key in owned if key in lock["files"])
    if (base / "Cargo.toml").is_file():
        patterns.append("target")
    ignore_file = base / ".poiseignore"
    if ignore_file.is_file() and not ignore_file.is_symlink():
        try:
            for raw in ignore_file.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw.strip()
                if not line or line.startswith("#"):
                    continue
                patterns.append(line.rstrip("/"))
        except OSError:
            pass
    if excludes:
        for item in excludes:
            cleaned = item.strip().rstrip("/")
            if cleaned:
                patterns.append(cleaned)
    return tuple(dict.fromkeys(patterns))


def is_ignored(rel_posix: str, name: str, patterns: tuple[str, ...]) -> bool:
    """Return True when a relative POSIX path or basename matches any ignore pattern."""
    if not patterns:
        return False
    for pattern in patterns:
        if "/" in pattern:
            if fnmatch.fnmatch(rel_posix, pattern) or rel_posix.startswith(pattern + "/"):
                return True
        else:
            if fnmatch.fnmatch(name, pattern) or fnmatch.fnmatch(rel_posix, pattern):
                return True
    return False
