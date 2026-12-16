"""The general activity and original small-study profiles."""

from __future__ import annotations

import collections
import json
import math
from pathlib import Path

from .bundle import load

SYSTEM = load("spec/poise.json")
GEOMETRY = SYSTEM["geometry"]
MAX_SYMBOLS = 8
MIN_TARGET_PT = {"ios": 44, "macos": 28}


def find_first(app_dir: Path, candidates: list[str]) -> Path | None:
    for rel in candidates:
        p = app_dir / rel
        if p.is_file():
            return p
    return None


def find_triggers_manifest(app_dir: Path) -> Path | None:
    direct = find_first(
        app_dir,
        [
            "triggers.json",
            "wordless_ui/triggers.json",
            "godot/data/triggers.json",
            "first-principles/godot/data/triggers.json",
            "project/data/triggers.json",
        ],
    )
    if direct:
        return direct
    for p in sorted(app_dir.rglob("triggers.json")):
        if "archive" not in p.parts and ".build" not in p.parts:
            return p
    return None


def count_pixel_orphans(img) -> tuple[int, int]:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    opaque = {(x, y) for y in range(h) for x in range(w) if px[x, y][3] > 0}
    colors = {px[x, y][:3] for (x, y) in opaque}
    orphans = 0
    for x, y in opaque:
        has_nb = any((x + dx, y + dy) in opaque for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx, dy) != (0, 0))
        if not has_nb:
            orphans += 1
    return orphans, len(colors)


def audit_app(app_dir: Path, platform: str) -> dict:
    vocab = load("spec/vocabulary.json")
    icon_ids = {ic["id"] for ic in vocab["icons"]}
    move_map = {m["id"]: m for m in vocab["movements"]}
    aura_ids = {a["id"] for a in vocab["auras"]}
    trig_ids = {t["id"] for t in vocab["triggers"]}
    min_stillness = float(vocab["calm_rules"]["first_look_stillness_s"])
    min_target = MIN_TARGET_PT[platform]

    violations: list[dict] = []
    checks: dict[str, str] = {}

    def add_violation(rule_id: str, message: str, path: str = "", severity: str = "error") -> None:
        violations.append({
            "rule_id": rule_id,
            "severity": severity,
            "message": message,
            "path": path,
        })

    # 1. Trigger manifest check
    triggers_path = find_triggers_manifest(app_dir)
    manifest_data: dict = {}
    if not triggers_path:
        checks["triggers_manifest"] = "missing"
        add_violation("MISSING_TRIGGERS_MANIFEST", "No triggers.json manifest found in app directory", str(app_dir))
    else:
        rel_trig = triggers_path.relative_to(app_dir).as_posix()
        try:
            manifest_data = json.loads(triggers_path.read_text(encoding="utf-8"))
        except Exception as exc:
            checks["triggers_manifest"] = "invalid_json"
            add_violation("INVALID_TRIGGERS_JSON", f"Failed to parse triggers.json: {exc}", rel_trig)
        else:
            checks["triggers_manifest"] = "present"
            if manifest_data.get("vocabulary_version") != vocab["version"]:
                add_violation(
                    "VOCABULARY_VERSION_MISMATCH",
                    f"Expected vocabulary_version {vocab['version']!r}, got {manifest_data.get('vocabulary_version')!r}",
                    rel_trig,
                )

            still_s = float(manifest_data.get("first_look_stillness_s", 0.0))
            if still_s < min_stillness:
                add_violation(
                    "FIRST_LOOK_STILLNESS",
                    f"first_look_stillness_s={still_s} < required {min_stillness}",
                    rel_trig,
                )

            prose = manifest_data.get("visible_ui_strings")
            if prose is None or not isinstance(prose, list) or len(prose) > 0:
                add_violation(
                    "VISIBLE_UI_PROSE",
                    f"visible_ui_strings must be an empty list, got {prose!r}",
                    rel_trig,
                )

            seq = manifest_data.get("onboarding_sequence", [])
            if not seq or seq[0] != "trig.first_look":
                add_violation("ONBOARDING_SEQUENCE", "onboarding_sequence must begin with 'trig.first_look'", rel_trig)
            for t in seq:
                if t not in trig_ids:
                    add_violation("INVALID_TRIGGER_ID", f"Unknown trigger in onboarding_sequence: {t!r}", rel_trig)

            bindings = manifest_data.get("bindings", [])
            if not bindings:
                add_violation("EMPTY_BINDINGS", "triggers.json has zero bindings", rel_trig)

            inviting_by_group: dict[str, int] = collections.defaultdict(int)
            looping_by_group: dict[str, int] = collections.defaultdict(int)
            for b in bindings:
                sid = b.get("state_id", "<unnamed>")
                ic = b.get("icon", "")
                tr = b.get("trigger", "")
                mv = b.get("movement", "")
                au = b.get("aura", "")
                if ic not in icon_ids:
                    add_violation("INVALID_ICON_ID", f"Unknown icon ID '{ic}' in binding '{sid}'", rel_trig)
                if mv in move_map and move_map[mv].get("loop"):
                    add_violation("LOOPING_LESSON", f"Use a still cue for '{sid}'. Only a waiting question may breathe.", rel_trig)
                if tr in {"trig.invite_primary", "trig.demo_gesture", "trig.show_goal"} and manifest_data.get("hint_scope") != "chosen_lesson":
                    add_violation("LESSON_SCOPE", f"Limit '{sid}' to a chosen lesson", rel_trig)
                if tr not in trig_ids:
                    add_violation("INVALID_TRIGGER_ID", f"Unknown trigger ID '{tr}' in binding '{sid}'", rel_trig)
                if mv not in move_map:
                    add_violation("INVALID_MOVEMENT_ID", f"Unknown movement ID '{mv}' in binding '{sid}'", rel_trig)
                if au not in aura_ids:
                    add_violation("INVALID_AURA_ID", f"Unknown aura ID '{au}' in binding '{sid}'", rel_trig)

                grp = b.get("simultaneous_group")
                if grp:
                    if au == "aura.inviting":
                        inviting_by_group[grp] += 1
                    if mv in move_map and move_map[mv].get("loop"):
                        looping_by_group[grp] += 1

            for grp, cnt in inviting_by_group.items():
                if cnt > 1:
                    add_violation(
                        "INVITING_AURA_LIMIT",
                        f"simultaneous_group '{grp}' has {cnt} inviting auras (max 1)",
                        rel_trig,
                    )
            for grp, cnt in looping_by_group.items():
                if cnt > 1:
                    add_violation(
                        "LOOPING_CUE_LIMIT",
                        f"simultaneous_group '{grp}' has {cnt} looping cues (max 1)",
                        rel_trig,
                    )

    # 2. Optional wordless_manifest.json & provenance check (symbol budget, accessible names, target sizes, reduce motion)
    wmanifest_path = find_first(app_dir, ["wordless_manifest.json", "wordless_ui/wordless_manifest.json"])
    prov_path = find_first(app_dir, ["wordless_ui/WORDLESS_UI_PROVENANCE.json"])
    wmanifest: dict = {}
    if wmanifest_path:
        wmanifest = json.loads(wmanifest_path.read_text(encoding="utf-8"))
        rel_wm = wmanifest_path.relative_to(app_dir).as_posix()
        # Check stray prose strings in wordless_manifest.json
        for prose_key in ("visible_ui_strings", "ui_strings", "prose_strings"):
            val = wmanifest.get(prose_key)
            if isinstance(val, list) and len(val) > 0:
                add_violation("VISIBLE_UI_PROSE", f"{prose_key} must be empty, got {val!r}", rel_wm)

    # Symbol budget (<=8)
    declared_symbols: list[str] = []
    sym_source = ""
    if wmanifest.get("symbols"):
        declared_symbols = list(wmanifest["symbols"])
        sym_source = wmanifest_path.relative_to(app_dir).as_posix() if wmanifest_path else ""
    elif prov_path:
        prov = json.loads(prov_path.read_text(encoding="utf-8"))
        declared_symbols = [s["id"] if isinstance(s, dict) else str(s) for s in prov.get("symbols", [])]
        sym_source = prov_path.relative_to(app_dir).as_posix()

    if declared_symbols:
        checks["symbol_budget"] = f"{len(declared_symbols)}/{MAX_SYMBOLS}"
        if len(declared_symbols) > MAX_SYMBOLS:
            add_violation(
                "SYMBOL_BUDGET_EXCEEDED",
                f"App declares {len(declared_symbols)} symbols, exceeding A5 maximum of {MAX_SYMBOLS}",
                sym_source,
            )
        for s in declared_symbols:
            if s not in icon_ids:
                add_violation("INVALID_ICON_ID", f"Unknown declared symbol ID '{s}'", sym_source)
    else:
        checks["symbol_budget"] = "not_declared"

    # Controls: accessible names & target sizes
    controls = wmanifest.get("controls", manifest_data.get("controls", []))
    if controls:
        checks["controls_checked"] = str(len(controls))
        src_rel = wmanifest_path.relative_to(app_dir).as_posix() if wmanifest_path else (
            triggers_path.relative_to(app_dir).as_posix() if triggers_path else ""
        )
        for ctrl in controls:
            cid = ctrl.get("id", "<unnamed>")
            ic = ctrl.get("icon", "")
            if ic and ic not in icon_ids:
                add_violation("INVALID_ICON_ID", f"Unknown icon '{ic}' on control '{cid}'", src_rel)
            aname = str(ctrl.get("accessible_name", "")).strip()
            if not aname:
                add_violation("MISSING_ACCESSIBLE_NAME", f"Control '{cid}' has empty accessible_name", src_rel)
            tsz = ctrl.get("target_size_pt")
            if tsz is not None and float(tsz) < min_target:
                add_violation(
                    "TARGET_SIZE_TOO_SMALL",
                    f"Control '{cid}' target_size_pt={tsz} < minimum {min_target} for {platform}",
                    src_rel,
                )
    else:
        checks["controls_checked"] = "0"

    # Reduce motion fallback check
    rm_declared = wmanifest.get("reduce_motion_fallback")
    if rm_declared is False:
        add_violation(
            "REDUCE_MOTION_MISSING",
            "reduce_motion_fallback is explicitly false",
            wmanifest_path.relative_to(app_dir).as_posix() if wmanifest_path else "",
        )
        checks["reduce_motion"] = "fail"
    elif rm_declared is True:
        checks["reduce_motion"] = "declared_true"
    else:
        # Inspect Godot fallback declarations. Swift sources use the structural tool.
        found_rm = False
        for ext in ("*.gd",):
            for src in app_dir.rglob(ext):
                if "archive" in src.parts or ".build" in src.parts:
                    continue
                txt = src.read_text(encoding="utf-8", errors="ignore")
                if "reduce_motion" in txt:
                    found_rm = True
                    break
            if found_rm:
                break
        checks["reduce_motion"] = "code_verified" if found_rm else "unverified"
        if not found_rm:
            add_violation(
                "REDUCE_MOTION_MISSING",
                "No reduce_motion or accessibilityReduceMotion fallback found in manifest or runtime sources",
                str(app_dir),
            )

    # Pixel-icon fidelity check (if pixel-icons folder exists)
    pixel_dirs = [
        app_dir / "wordless_ui" / "assets" / "pixel-icons",
        app_dir / "assets" / "pixel-icons",
    ]
    pixel_checked = 0
    for pdir in pixel_dirs:
        if not pdir.is_dir():
            continue
        for png in sorted(pdir.glob("*.png")):
            from PIL import Image
            pixel_checked += 1
            with Image.open(png) as img:
                orphans, color_cnt = count_pixel_orphans(img)
                if orphans > 0:
                    add_violation(
                        "PIXEL_ORPHAN_DETECTED",
                        f"{png.name} has {orphans} orphan pixel(s)",
                        png.relative_to(app_dir).as_posix(),
                    )
                if color_cnt > 8:
                    add_violation(
                        "PIXEL_PALETTE_EXCEEDED",
                        f"{png.name} uses {color_cnt} opaque colors (max 8)",
                        png.relative_to(app_dir).as_posix(),
                    )
    checks["pixel_icons_checked"] = str(pixel_checked)

    return {
        "app_dir": str(app_dir),
        "app_name": manifest_data.get("app") or wmanifest.get("app") or app_dir.name,
        "platform": platform,
        "status": "pass" if not violations else "fail",
        "violation_count": len(violations),
        "checks": checks,
        "violations": violations,
    }


def review_brief(brief: dict, add_violation, path: str) -> None:
    """Check the fields a person can export from the reader, never their meaning."""
    spec = SYSTEM
    if not isinstance(brief, dict):
        add_violation("INVALID_BRIEF", "Expected one decision as an object", path)
        return
    if brief.get("version") not in (spec["version"], *spec["compatibility"]["briefVersions"]):
        add_violation("BRIEF_VERSION", f"Expected edition {spec['version']}", path)
    if not isinstance(brief.get("mode"), str) or brief["mode"] not in spec["modes"]:
        add_violation("ACTIVITY_MODE", f"Choose one of {', '.join(spec['modes'])}", path)
    for key in ("name", "opening", "action", "feedback", "recovery", "breakpoint", "language", "input", "transfer"):
        if not isinstance(brief.get(key), str) or not brief[key].strip():
            add_violation("INCOMPLETE_BRIEF", f"Missing {key}", path)


def audit_general(path: Path, platform: str, single: bool = False, declaration=None) -> dict:
    """Check declared design decisions separately from source and simulated play."""
    issues = []
    checks = {"profile": "brief" if single else "general"}
    source = path.name if single else "wordless_manifest.json"

    def issue(rule_id, message, where=source):
        issues.append({"rule_id": rule_id, "severity": "error", "message": message, "path": where})

    manifest = path if single else path / source
    try:
        data = declaration if declaration is not None else json.loads(manifest.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("Expected a JSON object")
    except (OSError, ValueError) as exc:
        issue("INVALID_MANIFEST", str(exc))
        data = {}

    if single:
        review_brief(data, issue, source)
    else:
        contexts = data.get("contexts")
        if isinstance(contexts, list):
            keys = "mode name opening action feedback recovery breakpoint language input transfer".split()
            contexts = [dict(zip(keys, c), version=data.get("version"))
                        if isinstance(c, list) and len(c) == len(keys) else c for c in contexts]
        if not isinstance(contexts, list) or not contexts:
            issue("MISSING_BRIEF", "Include at least one decision under contexts")
            contexts = []
        for i, brief in enumerate(contexts):
            review_brief(brief, issue, f"{source}#contexts/{i}")
        checks["activities"] = len(contexts)
        if data.get("reduce_motion_fallback") is not True:
            issue("REDUCE_MOTION_MISSING", "Declare the still alternative")
        controls = data.get("controls")
        targets = data.get("targets")
        if controls is None and isinstance(targets,dict) and targets:
            from .measure import measure
            checks["target_names"] = 0
            measured = {}
            controls = []
            base = path.parent if single else path
            for surface, labels in targets.items():
                where = source+"#targets/"+surface
                if not isinstance(labels,list) or not labels:
                    issue("NO_CONTROLS", "Missing target names", where)
                    continue
                for label in labels:
                    if not isinstance(label,str) or not label.strip():
                        issue("MISSING_ACCESSIBLE_NAME", "Empty target name", where)
                    checks["target_names"] += 1
                size, origin = None, None
                # Look in the app, then in enclosing folders up to the app's
                # repository root. Never scan above it or a home folder.
                folders = [base]
                if not (base/".git").exists():
                    for folder in base.parents:
                        folders.append(folder)
                        if (folder/".git").exists():
                            break
                    else:
                        folders = [base]
                for folder in folders:
                    size, origin = measure(folder, surface, platform)
                    if origin is not None:
                        break
                if size is None:
                    issue("TARGET_SIZE_TOO_SMALL",
                          f"Target size for {surface} could not be measured from its source", where)
                    measured[surface] = "unmeasured"
                    continue
                measured[surface] = size
                minimum = MIN_TARGET_PT.get(platform, GEOMETRY["control"])
                if size < minimum:
                    issue("TARGET_SIZE_TOO_SMALL",
                          f"{surface} target size {size:g} is below {minimum} logical units", where)
            checks["target_geometry"] = measured
            pass
        elif not isinstance(controls, list) or not controls:
            issue("NO_CONTROLS", "Include the controls under review")
            controls = []
        ids = set()
        for i, control in enumerate(controls):
            where = f"{source}#controls/{i}"
            if not isinstance(control, dict):
                issue("INVALID_CONTROL", "Expected a control", where)
                continue
            ident = control.get("id")
            if not isinstance(ident, str) or not ident.strip() or ident in ids:
                issue("CONTROL_ID", "Give each control a distinct identifier", where)
            else:
                ids.add(ident)
            for key in ("accessible_name", "role"):
                if not isinstance(control.get(key), str) or not control[key].strip():
                    issue("MISSING_" + key.upper(), f"Supply {key}", where)
            # Non-spatial bindings (e.g. a switch or controller) have no hit rectangle.
            if control.get("target_size_pt") is not None or platform in ("ios", "macos", "web"):
                size = control.get("target_size_pt")
                minimum = MIN_TARGET_PT.get(platform, GEOMETRY["control"])
                if type(size) not in (int, float) or not math.isfinite(size) or size < minimum:
                    issue("TARGET_SIZE_TOO_SMALL", f"Expected at least {minimum} logical units", where)
            if control.get("requires_confirmation") and (not isinstance(control.get("consequence"), str) or not control["consequence"].strip()):
                issue("UNNAMED_CONSEQUENCE", "Name the object and effect before confirmation", where)
        checks["controls_checked"] = checks.get("target_names", len(controls))
        attention = data.get("attention")
        if not isinstance(attention, dict):
            issue("ATTENTION_MISSING", "Declare the attention settings")
        else:
            for key in ("sound_on_start", "haptics_on_start", "notifications_on_start", "idle_hints"):
                if attention.get(key) is not False:
                    issue("UNREQUESTED_ATTENTION", f"Set {key} to false", source+"#attention")
            if attention.get("loop_owner") not in ("none", "oldest_question"):
                issue("ATTENTION_OWNER", "Only the oldest question may breathe")
            if attention.get("protect_input") is not True:
                issue("INTERRUPTS_INPUT", "Protect active input from service events")
            for brief in contexts:
                if isinstance(brief, dict) and brief.get("mode") in ("practice", "live") and attention.get("game_notices") is not False:
                    issue("GAME_NOTICE", "Keep background notices out of play")
                    break
    return {
        "app_dir": str(path.parent if single else path),
        "app_name": data.get("name" if single else "app") or path.name,
        "platform": platform, "status": "fail" if issues else "pass",
        "violation_count": len(issues), "checks": checks, "violations": issues,
        "scope": "Declaration only. Inspect the live activity and test transfer separately."
    }


def pixel_claim(claim):
    return (claim.get("applies") is True and isinstance(claim.get("evidence"), str)
            and bool(claim["evidence"].strip()))
