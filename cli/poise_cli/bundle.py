"""One payload definition for source checkouts, wheels and the portable executable."""
from __future__ import annotations

import hashlib
from importlib.resources import files
import json
import os
from pathlib import Path
import tempfile

LOCK = ".poise-lock.json"
KIT_DIRS = {"web": ("kits/web", "poise-ui"), "swift": ("kits/swift", "PoiseKit"),
            "godot": ("kits/godot/addons/poise", "addons/poise"),
            "rust": ("kits/rust", "poise-rust")}
COMMON = ("spec/traces.json", "spec/rules.json", "spec/poise.json", "spec/poise.ui.schema.json", "spec/vocabulary.json", "spec/contexts.json", "spec/crosswalk.json",
          "docs/REFERENCE.md", "docs/WEBSITE.md", "docs/WRITING.md", "docs/COMPLEXITY.md", "docs/ORIENTATION.md", "docs/ORIENTATION_AND_STORY.md", "docs/APP_ENFORCEMENT.md", "docs/AUDIT_CHECKLIST.md", "docs/CLI.md", "UNIFIED_SPEC.md", "spec/SPEC.md", "LICENSE", "NOTICE.md",
          "book/index.html", "gallery/index.html", "tools/capture.mjs", "baseline/BASELINE.md", "evidence/DESIGN_SOURCES.json",
          "book/vendor/OFL-Inter.txt", "book/vendor/OFL-Libre-Bodoni.txt", "book/vendor/rough-LICENSE.txt")
SOURCE = Path(__file__).resolve().parents[2]
EMBEDDED = files("poise_cli").joinpath("payload")
BASE = EMBEDDED if EMBEDDED.is_dir() else SOURCE


def source_files(root, runtime):
    """Select public kit sources. Never walk build outputs, local tests or caches."""
    if runtime == "swift":
        return [*root.glob("Package.swift"), *root.glob("README.md"),
                *root.glob("Sources/PoiseKit/*.swift"), *root.glob("Sources/PoiseKit/Poise.html"),
                *root.glob("Sources/PoiseKit/Fonts/*.ttf"), *root.glob("Sources/PoiseKit/Fonts/*.txt"),
                *root.glob("Tests/PoiseKitTests/*.swift")]
    if runtime == "rust":
        return [*root.glob("Cargo.toml"), *root.glob("Cargo.lock"), *root.glob("README.md"),
                *root.glob("src/*.rs"), *root.glob("examples/*.rs"), *root.glob("examples/common/*.rs"), *root.glob("tests/*.rs")]
    if runtime == "web":
        return [*root.glob("package.json"), *root.glob("README.md"), *root.glob("marks/*.svg"),
                *(p for p in root.glob("src/*") if p.suffix in (".js",".json",".css",".ts"))]
    return [p for p in root.glob("*") if p.suffix in (".gd", ".cfg", ".tscn", ".md")]


def payload_paths(source):
    for path in (*COMMON, "skill/SKILL.md"):
        yield path
    for runtime, (src, _) in KIT_DIRS.items():
        for file in sorted(source_files(source / src, runtime)):
            if file.is_symlink() or not file.is_file():
                raise ValueError(f"Unsafe payload path {file}")
            yield file.relative_to(source).as_posix()
    for group in ("pixel-icons","hint-cues","retention"):
        for file in sorted((source / "assets" / group).iterdir()):
            if file.is_symlink():
                raise ValueError(f"Unsafe asset path {file}")
            if file.is_file() and not file.name.startswith("."):
                yield file.relative_to(source).as_posix()


def get(path):
    return BASE.joinpath(*path.split("/")).read_bytes()


def load(path):
    return json.loads(get(path))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def available():
    if BASE == SOURCE:
        return sorted(payload_paths(SOURCE))
    return json.loads(EMBEDDED.joinpath("index.json").read_bytes())


def mapping(runtimes, extras=()):
    if not set(runtimes) <= KIT_DIRS.keys() or not set(extras) <= {"pixel-icons","hint-cues","retention"}:
        raise ValueError("Unknown Poise runtime or asset group")
    plan = {f"poise/{name}":name for name in COMMON}
    plan[".agents/skills/poise/SKILL.md"] = "skill/SKILL.md"
    for name in available():
        if name.startswith("kits/web/marks/"):
            plan["poise/" + name] = name  # The reference shows the drawings even in native-only projects.
        for runtime in runtimes:
            src, dst = KIT_DIRS[runtime]
            if name.startswith(src + "/"):
                plan[dst + name[len(src):]] = name
        if any(name.startswith("assets/"+group+"/") for group in extras):
            plan["poise/" + name] = name
    return dict(sorted(plan.items()))


def destination(root, name):
    path = root
    for part in Path(name).parts:
        if part in ("..",".","") or Path(part).is_absolute():
            raise ValueError(f"Invalid destination {name}")
        path = path / part
        if path.is_symlink():
            raise ValueError(f"Refusing a symbolic link at {path}")
        if path.exists() and path != root / name and not path.is_dir():
            raise ValueError(f"A file blocks {path}")
    if path.exists() and not path.is_file():
        raise ValueError(f"Expected a file at {path}")
    return path


def parse_lock(root):
    path = destination(root, LOCK)
    lock = json.loads(path.read_bytes()) if path.exists() else {}
    if not isinstance(lock,dict) or not isinstance(lock.get("files",{}),dict):
        raise ValueError("Invalid Poise lock")
    if lock and (lock.get('name') != 'Poise' or not isinstance(lock.get('runtimes'),list)
                 or not isinstance(lock.get('extras',[]),list)):
        raise ValueError('Unrecognized Poise lock')
    return lock


def inspect_lock(root, spec, issue):
    lock = parse_lock(root)
    if lock.get("name") != "Poise" or lock.get("version") != spec["version"]:
        issue("VERSION", "Sync the kit and the checker from the same edition", LOCK)
    runtimes = lock.get("runtimes",[])
    if not runtimes:
        issue("EMPTY_SYNC", "No kit is recorded", LOCK)
    refs = mapping(runtimes,lock.get("extras",[]))
    for path, src in refs.items():
        file = destination(root,path)
        digest = sha(get(src))
        if lock.get("files",{}).get(path) != digest or not file.is_file() or sha(file.read_bytes()) != digest:
            issue("KIT_DRIFT", "Managed file differs from the Poise release", path)
    if set(lock.get("files",{})) != set(refs):
        issue("INVENTORY", "The recorded file list differs from the release", LOCK)
    return len(refs)


def sync(root, runtimes, extras, version, dry, force):
    if root.is_symlink():
        raise ValueError(f"Refusing a symbolic link at {root}")
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise ValueError(f"Missing project directory {root}")
    old = parse_lock(root)
    runtimes = sorted(set(runtimes) | set(old.get("runtimes",[])))
    extras = sorted(set(extras) | set(old.get("extras",[])))
    plan = mapping(runtimes,extras)
    data = {name:get(src) for name,src in plan.items()}
    hashes = {name:sha(raw) for name,raw in data.items()}
    lock = {"name":"Poise","version":version,"runtimes":runtimes,"extras":extras,"files":hashes}
    data[LOCK] = (json.dumps(lock,indent=2,sort_keys=True)+"\n").encode()
    changes, conflicts, actions = {}, [], []
    # Preflight the whole install before writing any kit files.
    for name, raw in data.items():
        path = destination(root,name)
        existing = path.read_bytes() if path.is_file() else None
        action = "keep" if raw==existing else "add" if existing is None else "replace"
        if action == "replace" and name != LOCK and sha(existing) != old.get("files",{}).get(name):
            conflicts.append(name)
            if not force:
                action = "conflict"
        if action != "keep":
            changes[path] = raw
        actions.append((action,name))
    if dry:
        for action,name in actions:
            print(action, name)
    if conflicts and not force:
        raise ValueError("Local changes would be overwritten in " + ", ".join(conflicts))
    if not dry:
        for path,raw in changes.items():
            path.parent.mkdir(parents=True,exist_ok=True)
            destination(root,path.relative_to(root))
            with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as temp:
                temp.write(raw)
            os.replace(temp.name,path)
    print(f"Poise {version} | {len(plan)} managed files | {len(changes)} changes | dry run {dry}")
    return 0


def adopt(root, platform, version, profiles, scopes):
    """Install once and capture inherited diagnostics without suppressing tool failures."""
    from .application import BUDGET, check_app
    if root.is_symlink():
        raise ValueError("Refusing a symbolic link")
    root.mkdir(parents=True,exist_ok=True)
    root = root.resolve()
    profile = destination(root, "poise.app.json")
    config = json.loads(profile.read_text()) if profile.exists() else {}
    if "baseline" in config:
        raise ValueError("Existing baseline retained")
    routes = {
        "ios": ("swift", ["touch","switch","dynamic-type","sheet-dismissal"]),
        "macos": ("swift", ["keyboard","pointer","window-resize","focus-return"]),
        "web": ("web", ["keyboard","pointer"]),
        "godot": ("godot", ["controller","touch"]),
        "rust": ("rust", ["keyboard","pointer","window-resize","focus-return"]),
        "gui": ("rust", ["keyboard","pointer","window-resize","focus-return"]),
        "tui": ("rust", ["keyboard","terminal-resize","focus-return"]),
    }
    runtime, inputs = routes[platform]
    config["profiles"] = sorted(set(config.get("profiles",[]) + profiles + [platform]))
    config.setdefault("inputRoutes", inputs)
    config.setdefault("activities",[])
    config.setdefault("surfaces",[])
    config.setdefault("hostOwnedText",[])
    config.setdefault("exceptions",[])
    config.setdefault("budget",BUDGET)
    config.setdefault("wordlessScopes",[]).extend(scopes)
    if "decisions" not in config and "contexts" not in config:
        for candidate in ("validation/decisions.json","Documentation/poise/validation/decisions.json"):
            if (root/candidate).is_file():
                config["decisions"] = candidate
                break
    result = check_app(root,config,platform)
    config["baseline"] = [r["fingerprint"] for r in result["violations"]
                          if r["category"]=="failed" and r["rule_id"] not in
                          ("KIT_DRIFT","INVENTORY","EMPTY_SYNC","VERSION")]
    sync(root,[runtime],[],version,False,False)
    with tempfile.NamedTemporaryFile(dir=root,delete=False) as draft:
        draft.write((json.dumps(config,indent=2)+"\n").encode())
    os.replace(draft.name,profile)
    return check_app(root,config,platform)
