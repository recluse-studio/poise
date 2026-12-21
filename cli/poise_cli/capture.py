"""Measure and verify local UI renders. Never run commands from a sweep manifest."""
from __future__ import annotations

import json
import os
from pathlib import Path
import re
import struct
import subprocess
import tempfile
from urllib.parse import urlsplit
import zlib

from .bundle import SOURCE, destination, get, sha

ID = re.compile(r"[a-z0-9][a-z0-9_-]{0,99}")
CHECKS = ("targets", "clipping", "contrast", "accessibility")
MAX_BITMAP = 160 * 1024 * 1024


def read_json(path: Path) -> dict:
    value = json.loads(path.read_bytes())
    if not isinstance(value, dict):
        raise ValueError(f"Expected a JSON object in {path.name}")
    return value


def png_size(data: bytes) -> tuple[int, int]:
    """Check the actual non-interlaced RGB(A) scanlines written by the capture adapters."""
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("not a valid image (expected PNG)")
    pos = 8
    width = height = channels = 0
    compressed = bytearray()
    while pos + 12 <= len(data):
        length, kind = struct.unpack_from(">I4s", data, pos)
        end = pos + 8 + length
        if end + 4 > len(data) or zlib.crc32(data[pos + 4:end]) != struct.unpack_from(">I", data, end)[0]:
            raise ValueError("not a valid image (bad PNG chunk)")
        block = data[pos + 8:end]
        if kind == b"IHDR":
            if pos != 8 or len(block) != 13:
                raise ValueError("invalid PNG header")
            width, height, depth, color, compression, filters, interlace = struct.unpack(">IIBBBBB", block)
            if (depth, compression, filters, interlace) != (8, 0, 0, 0) or color not in (2, 6):
                raise ValueError("use an 8-bit RGB or RGBA non-interlaced screenshot")
            channels = 3 if color == 2 else 4
            if min(width, height) < 32 or (width * channels + 1) * height > MAX_BITMAP:
                raise ValueError("invalid screenshot dimensions")
        elif kind == b"IDAT":
            compressed.extend(block)
        elif kind == b"IEND":
            if not width or not compressed or length or end + 4 != len(data):
                raise ValueError("invalid PNG ending")
            stride = 1 + channels * width
            decoder = zlib.decompressobj()
            pixels = decoder.decompress(compressed, stride * height + 1)
            if not decoder.eof or decoder.unused_data or len(pixels) != stride * height or max(pixels[::stride]) > 4:
                raise ValueError("invalid screenshot pixels")
            # A solid placeholder has one repeated scanline. The usual Up/Sub filters
            # turn subsequent copies into zeros. Reject those before accepting a tree.
            first = pixels[1:stride]
            flat = first[channels:] == first[:-channels] or not any(first[channels:])
            if flat and all(pixels[i + 1:i + stride] == first or not any(pixels[i + 1:i + stride])
                            for i in range(stride, len(pixels), stride)):
                raise ValueError("blank screenshot")
            return width, height
        pos = end + 4
    raise ValueError("not a valid image (incomplete PNG)")


def capture_paths(folder: Path, state: str) -> tuple[Path, Path]:
    if not isinstance(state, str) or not ID.fullmatch(state):
        raise ValueError(f"Invalid capture ID {state!r}")
    return destination(folder, f"screenshots/{state}.png"), destination(folder, f"observations/{state}.json")


def _state(cap: dict, entry: dict) -> dict:
    if not isinstance(entry, dict) or set(entry) - {"steps", "path", "ready", "width", "height", "scale", "touch", "fresh"}:
        raise ValueError(f"Invalid options for {cap['id']}")
    narrow = cap.get("state") == "narrow"
    large = cap.get("state") == "large-text"
    values = dict(width=390 if narrow else 1280, height=860, scale=2 if large else 1,
                  touch=False, fresh=False, steps=[], path="", ready="")
    values.update(entry)
    if (any(type(values[k]) is not int or not 240 <= values[k] <= 4096 for k in ("width", "height"))
            or type(values["fresh"]) is not bool or type(values["touch"]) is not bool or type(values["scale"]) not in (int, float)
            or not 1 <= values["scale"] <= 4 or (large and values["scale"] < 2)
            or (narrow and values["width"] > 680) or not isinstance(values["steps"], list)
            or not all(isinstance(values[k], str) for k in ("path", "ready"))):
        raise ValueError(f"Invalid viewport, text scale or actions for {cap['id']}")
    for step in values["steps"]:
        if (not isinstance(step, dict) or len(step) != 1
                or not set(step) <= {"click", "press", "context", "hover", "waitFor"}
                or not isinstance(next(iter(step.values())), str)):
            raise ValueError(f"Invalid step in {cap['id']}")
    return {"id": cap["id"], **values}


def _observation(item: dict, report: dict, data: bytes) -> None:
    """Check state identity, tree, geometry and coverage before accepting the pair."""
    width, height = png_size(data)
    if report.get("id") != item["id"] or report.get("engine") not in {"chromium", "swiftui", "godot", "egui"}:
        raise ValueError("wrong state or unknown render engine")
    if not all(type(report.get(k)) in (int, float) and 0 < report[k] <= 65536 for k in ("width", "height", "scale")):
        raise ValueError("invalid viewport measurements")
    if width < report["width"] or height < report["height"]:
        raise ValueError("screenshot is smaller than its recorded viewport")
    if item["state"] == "narrow" and report["width"] > 680:
        raise ValueError("compact view exceeds 680 points")
    if item["state"] == "large-text" and report["scale"] < 2:
        raise ValueError("large text requires a 200% text or accessibility size run")
    tree = report.get("tree")
    if not isinstance(tree, list) or not any(isinstance(n, dict) and n.get("role") and
            str(n.get("name", "")).strip() and n.get("role") not in ("RootWebArea", "WebArea") for n in tree):
        raise ValueError("missing named accessibility content")
    if not isinstance(report.get("controls"), list) or not isinstance(report.get("findings"), list):
        raise ValueError("missing control or finding records")
    checks = report.get("checks")
    if not isinstance(checks, dict) or any(checks.get(k) != "measured" for k in CHECKS):
        raise ValueError("incomplete contrast, target, clipping or accessibility measurements")


def verify_captures(folder: Path, captures: list) -> tuple[int, list[str]]:
    issues = []
    passed = 0
    seen = {}
    if not isinstance(captures, list) or not captures:
        return 0, ["The sweep has no required captures."]
    for item in captures:
        key = item.get("id") if isinstance(item, dict) else None
        try:
            image, evidence = capture_paths(folder, key)
            if item.get("screenshot") != image.relative_to(folder).as_posix():
                raise ValueError("invalid screenshot path")
            if image.stat().st_size > MAX_BITMAP:
                raise ValueError("screenshot too large")
            data = image.read_bytes()
            png_size(data)
            report = read_json(evidence)
            digest = sha(data)
            if report.get("sha256") != digest:
                raise ValueError("screenshot changed after measurement")
            _observation(item, report, data)
            if digest in seen:
                raise ValueError(f"same screenshot as {seen[digest]}. Open the requested state")
            seen[digest] = key
            if report.get("incomplete"):
                raise ValueError("Unresolved measurements: " + ", ".join(report["incomplete"]))
            if report["findings"]:
                first = report["findings"][0]
                raise ValueError(f"{len(report['findings'])} rendered finding(s), first {first['rule']} on "
                                 f"{first.get('element', 'screen')} — {first['message']}")
            passed += 1
        except (OSError, ValueError, KeyError, TypeError, zlib.error) as exc:
            issues.append(f"Screenshot {key!r} failed. {exc}")
    return passed, issues


def _write_bytes(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as draft:
        draft.write(data)
    os.replace(draft.name, path)


def capture_sweep(folder: Path, *, url: str | None = None, states: Path | None = None,
                  native: Path | None = None, terminal: Path | None = None) -> dict:
    """Capture a local web app, or collect measured PNG/tree pairs from a native test run."""
    if sum(bool(value) for value in (url, native, terminal)) != 1:
        raise ValueError("Choose one source with --url, --native or --terminal.")
    folder = folder.resolve(strict=True)
    manifest_path = destination(folder, "sweep-manifest.json")
    manifest = read_json(manifest_path)
    tui = manifest.get("interface", "gui") == "tui"
    if tui != bool(terminal):
        raise ValueError("Use --terminal for a TUI pack and --url or --native for a GUI pack.")
    required = list(manifest.get("required_captures", []))
    entries = read_json(states) if states else {}
    existing = {c["id"] for c in required}
    if not required or len(existing) != len(required):
        raise ValueError("Missing or duplicate required states")
    for key in entries.keys() - existing:
        capture_paths(folder, key)
        path = {"frame": f"frames/{key}.txt"} if tui else {"screenshot": f"screenshots/{key}.png"}
        required.append({"id": key, "state": "extra", "title": key, **path})
    required[len(existing):] = sorted(required[len(existing):], key=lambda c: c["id"])
    def save(errors, pending):
        manifest["required_captures"] = required
        manifest["capture_errors"] = list(errors)
        manifest["capture_review"] = pending
        _write_bytes(manifest_path, (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode())

    # A failed retry must never leave old evidence marked as the latest success.
    save(["Capture interrupted. Run capture again."], {})
    if terminal:
        from .terminal import collect_frames, verify_frames
        measured, issues = collect_frames(folder, terminal.resolve(strict=True), required, entries)
        save(issues, {})
        passed, failures = verify_frames(folder, required)
        issues.extend(failures)
        return {"status": "fail" if issues else "pass", "measured": measured, "verified_captures": passed,
                "total_captures": len(required), "issues": issues, "review": {}, "sweep_dir": str(folder)}
    jobs = []
    for cap in required:
        capture_paths(folder, cap["id"])
        jobs.append(_state(cap, entries.get(cap["id"], {})))
    if url:
        if "://" not in url:
            url = Path(url).resolve(strict=True).as_uri()
        parsed = urlsplit(url)
        if not ((parsed.scheme == "file" and not parsed.netloc) or
                (parsed.scheme in ("http", "https") and parsed.hostname in ("127.0.0.1", "localhost", "::1")
                 and not parsed.username and not parsed.password)):
            raise ValueError("Use a local file or a loopback test URL.")
    else:
        native = native.resolve(strict=True)
        if not native.is_dir():
            raise ValueError("Expected a native capture directory")
    issues = []
    measured = 0
    review = {}
    with tempfile.TemporaryDirectory(prefix="poise-capture-") as tmp:
        scratch = Path(tmp)
        source = native or scratch
        errors = {}
        if url:
            script = scratch / "capture.mjs"
            script.write_bytes(get("tools/capture.mjs"))
            plan = {"url": url, "app": manifest["target"], "checkout": str(SOURCE), "states": jobs}
            plan_path = scratch / "plan.json"
            plan_path.write_text(json.dumps(plan), encoding="utf-8")
            try:
                process = subprocess.run(["node", script, plan_path, scratch], capture_output=True, text=True,
                                         timeout=max(60, sum(45 + 12 * len(j["steps"]) for j in jobs)))
            except subprocess.TimeoutExpired as exc:
                raise ValueError("Browser capture timed out. Check the ready selectors.") from exc
            if process.returncode:
                raise ValueError(f"Browser capture failed. {process.stderr[:1400]}")
            errors = read_json(scratch / "errors.json")
        for cap in required:
            key = cap["id"]
            image, evidence = capture_paths(folder, key)
            try:
                if key in errors:
                    raise ValueError(errors[key])
                raw = destination(source, key + ".png")
                if raw.stat().st_size > MAX_BITMAP:
                    raise ValueError("screenshot too large")
                data = raw.read_bytes()
                report = read_json(destination(source, key + ".json"))
                report["sha256"] = sha(data)
                _write_bytes(image, data)
                _write_bytes(evidence, (json.dumps(report, indent=2, ensure_ascii=False) + "\n").encode())
                _observation(cap, report, data)
                measured += 1
                if report.get("incomplete"):
                    review[key] = report["incomplete"]
            except (OSError, ValueError, KeyError, TypeError, zlib.error) as exc:
                # Keep the last screenshot for inspection. An unsuccessful retry can never reuse its pass.
                issues.append(f"{key}: {exc}")
    save(issues, review)
    passed, failures = verify_captures(folder, required)
    issues.extend(failures)
    return {"status": "fail" if issues else "pass", "measured": measured, "verified_captures": passed,
            "total_captures": len(required), "issues": issues, "review": review, "sweep_dir": str(folder)}
