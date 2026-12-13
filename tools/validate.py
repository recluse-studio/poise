"""Run the release gates against real browser, package and game projects."""
from __future__ import annotations

import json
import os
import platform
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile

from generate import ROOT, dump, load, require
from packages import TOOLS, sha

QA = ROOT / ".qa" / "reports"
PYTHON = sys.executable
NODE = shutil.which("node") or "node"


def run(label, *args, cwd=ROOT, env=None, timeout=1200):
    print(f"Checking {label} ...", flush=True)
    QA.mkdir(parents=True, exist_ok=True)
    log = QA / (label + ".log")
    with log.open("w",encoding="utf-8") as output:
        result = subprocess.run([str(value) for value in args], cwd=cwd, stdout=output, stderr=subprocess.STDOUT,
                                timeout=timeout, env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1", **(env or {})})
    text = log.read_text(encoding="utf-8", errors="replace")
    if result.returncode:
        print("\n".join(line[:320] for line in text.splitlines()[-19:]),file=sys.stderr)
        raise RuntimeError(f"{label} failed with exit {result.returncode}. See {log.relative_to(ROOT)}")
    return text


def setup():
    """Only fetch the pinned QA dependencies when the host lacks them."""
    npm = shutil.which("npm")
    require(npm and shutil.which("node"), "Install Node and npm for browser checks")
    for name, version in load("package.json")["devDependencies"].items():
        package = ROOT / "node_modules" / name / "package.json"
        if not package.is_file() or load(package)["version"] != version:
            run("dependencies", npm, "ci", "--ignore-scripts", "--no-audit", "--no-fund")
            break
    browser = run("browser-path", NODE, "-p", "require('playwright-core').webkit.executablePath()").strip()
    if not Path(browser).is_file():
        run("webkit-install", NODE, ROOT / "node_modules/playwright-core/cli.js", "install", "webkit",
            env={"PLAYWRIGHT_SKIP_BROWSER_GC":"1"})
    require(Path(browser).is_file(), "WebKit is unavailable")


def static_tests():
    text = run("orientation", PYTHON, "-B", "bin/poise", "check", "book", "--json")
    report = json.loads(text)
    require(report["violation_count"] == 0 and report["checks"]["kit_labels"] == 29
            and report["checks"]["transition_labels"] == 4, "Opening coverage")
    print(text.strip(), flush=True)
    native = {}
    for kit, source in (("swift", "kits/swift/Sources/PoiseKit/PoiseOrientation.swift"),
                        ("godot", "kits/godot/addons/poise/orientation.gd")):
        screen = json.loads(run(kit + "-orientation", PYTHON, "-B", "bin/poise", "check", source, "--json"))
        require(screen["violation_count"] == 0 and screen["checks"]["controls"] == 2, kit + " opening coverage")
        native[kit] = screen
    result = run("python", PYTHON, "-B", "-m", "unittest", "discover", "-s", "tests", "-v")
    tests = re.search(r"Ran (\d+) tests?", result)
    require(tests is not None and int(tests[1]) > 0 and result.strip().endswith("OK"), "Empty Python run")
    web = run("web", NODE, "--test", "--test-reporter=tap", "tests/web.test.mjs")
    web_count = re.search(r"# pass (\d+)", web)
    require(web_count is not None and int(web_count[1]) > 0 and "# fail 0" in web, "Empty web run")
    print("Python",tests[1],"passed. Web",web_count[1],"passed.",flush=True)
    return {"poise_check":report, "native_checks":native, "python":int(tests[1]), "web":int(web_count[1])}


def native_tests(work):
    """Keep the build, asset imports and editor metadata outside the source kits."""
    swift = work / "swift"
    shutil.copytree(ROOT / "kits/swift", swift, ignore=shutil.ignore_patterns(".build",".swiftpm",".DS_Store"))
    build = run("swift", "swift", "test", "-j", "2", cwd=swift)
    counts = re.findall(r"Executed (\d+) tests?, with 0 failures",build)
    require(counts and int(counts[-1]) > 0, "No Swift test results")
    for test in ("testAccessibleLesson","testAccessibleBookShortcut","testAccessibleDrawingNamesAndValues"):
        require(any(test in line and "passed" in line for line in build.splitlines()),"Unverified SwiftUI test " + test)
    print("Swift",counts[-1],"passed.",flush=True)
    target = platform.machine() + "-apple-ios17.0-simulator"
    sdk = run("ios-sdk","xcrun","--sdk","iphonesimulator","--show-sdk-path").strip()
    run("swift-ios","swift","build","--triple",target,"--sdk",sdk,"-j","2",
        "--scratch-path",work / "ios",cwd=swift)
    print("PoiseKit built for",target,flush=True)
    native = work / "offline-reader"
    run("webkit-compile","swiftc","-parse-as-library","tests/OfflineWebKit.swift","-o",native)
    result = run("webkit-native",native,swift / "Sources/PoiseKit/Poise.html")
    require("completed the lesson" in result,"The native reader failed to open its resource")
    print(result.strip(),flush=True)
    game = work / "godot"
    shutil.copytree(ROOT / "kits/godot", game, ignore=shutil.ignore_patterns(".godot","*.uid",".DS_Store"))
    host = work / "godot-user"
    host.mkdir()
    args = [os.environ.get("GODOT","godot"),"--headless","--path",game]
    env = {"HOME":str(host),"XDG_DATA_HOME":str(host / "data"),"XDG_CONFIG_HOME":str(host / "config"),
           "XDG_CACHE_HOME":str(host / "cache")}
    editor = run("godot-import", *args, "--editor", "--quit",env=env)
    scene = run("godot-scene", *args,"--quit-after","5",env=env)
    test = run("godot", *args,"-s","res://tests/run.gd","--quit-after","240",env=env)
    match = re.search(r"POISE GODOT (\d+) checks, 0 failures",test)
    require(match and int(match[1]) >= 100 and not re.search(r"(?:SCRIPT )?ERROR:", editor + scene + test),
            "Godot errors. Inspect .qa/reports/godot*.log")
    print("Godot",match[1],"passed.",flush=True)
    return {"swift":int(counts[-1]),"godot":int(match[1]),"ios_target":target,"native_webkit":"file"}


def browser_tests(work, full=False):
    """Read copies on a local volume. Check their digest against the source after every run."""
    studio = work / "web"
    (studio / "spec").mkdir(parents=True)
    (studio / "tests").mkdir()
    for name in ("book/index.html","book/workbench.html","spec/poise.json","tests/orientation.mjs"):
        (studio / name).parent.mkdir(exist_ok=True)
        shutil.copyfile(ROOT / name,studio / name)
    shutil.copytree(ROOT / "book/tests", studio / "book/tests")
    # Keep the driver, injected code and local reader on the same volume.
    # Protocol reads from a sleeping external disk can stall a fresh WebKit page.
    for lib in load("package.json")["devDependencies"]:
        shutil.copytree(ROOT / "node_modules" / lib, studio / "node_modules" / lib)
    digest = sha((ROOT / "book/index.html").read_bytes())
    reports = {}
    for engine in ("chrome","webkit"):
        run(engine, NODE, "tests/orientation.mjs", engine, cwd=studio, env={"POISE_QA":str(QA)})
        result = load(QA / (engine + ".json"))
        require(result["loader"] == "file" and result["sha256"] == digest
                and result["flows"] == 7 and result["scans"] == 38
                and result["labels"] == 56 and result["marks"] == 29 and result["hints"] == 3
                and result["skips"] == 3 and result["visibleHints"] == 4 and not result["errors"] and not result["requests"],
                f"Incomplete orientation in {engine}")
        reports[engine] = result
        print(engine,result["version"],result["flows"],"flows,",result["scans"],"axe scans.",flush=True)
        cases = [] if full else (["press","sheets","drawings","portable"] if engine == "chrome" else ["drawings"])
        out = work / engine
        log = run("book-" + engine, NODE, "book/tests/browser.mjs", *cases, cwd=studio,
                  env={"BOOK_BROWSER":engine,"BOOK_QA":str(out)},timeout=2700)
        require(f"checks {digest}" in log,"Stale reader proof")
        print(log.strip().splitlines()[-1],flush=True)
        for report in out.glob("*.json"):
            if report.name in ("Poise-system.json","Poise-Drawings.json"):
                continue
            parsed = load(report)
            if isinstance(parsed,dict) and "sha256" in parsed and "browser" in parsed:
                require(parsed["loader"] == "file" and parsed["sha256"] == digest
                        and not parsed["errors"] and not parsed["externalRequests"],
                        "Reader errors in " + report.name)
                shutil.copyfile(report,QA / (engine + "-" + report.name))
        drawings = load(out / "drawings.json")
        result["drawing_pack"] = sha((out / "Poise-Drawings.zip").read_bytes())
        require(drawings["pixels"] == 6 * 216 * 128 and drawings["zipDigest"] == result["drawing_pack"],
                f"Unexpected artwork in {engine}")
    require(reports["chrome"]["drawing_pack"] == reports["webkit"]["drawing_pack"],
            "Chrome and WebKit exported different drawings")
    require(sha((ROOT / "book/index.html").read_bytes()) == digest, "The reader changed during the build")
    return reports


def consumer_tests(directory, work, spec):
    """Exercise the released executable from a directory without a source checkout."""
    app = work / "consumer"
    app.mkdir()
    with zipfile.ZipFile(directory / TOOLS) as z:
        tool = work / "poise"
        tool.write_bytes(z.read("poise"))
    cmd = (PYTHON,"-I",tool)
    result = run("standalone",*cmd,"--version",cwd=app)
    require(result.strip() == "Poise " + spec["version"],"Wrong embedded CLI")
    run("sync",*cmd,"sync",".","--version",spec["version"],cwd=app)
    before = (app / ".poise-lock.json").read_bytes()
    again = run("sync-again",*cmd,"sync",".",cwd=app)
    require("| 0 changes |" in again and (app / ".poise-lock.json").read_bytes() == before,"Sync changed on replay")
    check = json.loads(run("consumer",*cmd,"check",".","--json",cwd=app))
    require(check["status"] == "pass" and check["checks"]["managed"] == len(json.loads(before)["files"]),
            "Synced file check")
    run("consumer-reader",*cmd,"check","poise/book/index.html",cwd=app)
    run("consumer-web",NODE,"--input-type=module","-e",
        "import {mark,poise} from './poise-ui/src/index.js';"
        "if (!mark('sys.undo').includes('aria-label') || poise.version !== process.argv[1]) process.exit(1)",
        spec["version"],cwd=app)
    for name in ("PoiseKit/Package.swift","addons/poise/Orientation.tscn",".agents/skills/poise/SKILL.md"):
        require((app / name).is_file(),"Missing installed " + name)
    return check["checks"]["managed"]
