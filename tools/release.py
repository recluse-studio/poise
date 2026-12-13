#!/usr/bin/env python3
"""Build, check and assemble one private edition of Poise."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys
import tempfile

sys.dont_write_bytecode = True
from generate import ROOT, dump, generate, load, require
from packages import assemble, files_from_printer, verify, sha
import validate


def write_file(path, data):
    if path.is_symlink():
        raise ValueError(f"Refusing to replace link {path}")
    if path.is_file() and path.read_bytes() == data:
        return
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as out:
        out.write(data)
    os.chmod(out.name,0o644)
    os.replace(out.name,path)


def gate_working_copy():
    require(__debug__, "Use Python without -O to retain the book checks")
    for name in ("book","book/specimens","releases","kits","spec","cli",".qa"):
        require(not (ROOT / name).is_symlink(), "Refusing linked project directory " + name)


def deliver(spec, work, reports, destination):
    printing = files_from_printer(spec, work / "chrome")
    output = assemble(spec, printing)
    # Nothing under releases/ changes until the staged programs and documents pass.
    stage = work / "candidate"
    stage.mkdir()
    for name, data in output.items():
        (stage / name).write_bytes(data)
    hashes = verify(spec,stage,printing)
    reports["sync_files"] = validate.consumer_tests(stage,work,spec)
    reports["sha256"] = hashes
    if destination.exists():
        require(destination.is_dir() and not destination.is_symlink(), "Release target is not a directory")
        unrelated = {p.name for p in destination.iterdir()} - set(output) - {".DS_Store"}
        require(not unrelated, "Unexpected files in this edition " + ", ".join(sorted(unrelated)))
    for name, data in printing.items():
        write_file(ROOT / name,data)
    for name, data in output.items():
        write_file(destination / name,data)
    require(verify(spec,destination) == hashes,"The installed release changed")
    write_file(validate.QA / "release.json", dump(reports).encode())
    print("Verified all four deliverables in",destination.relative_to(ROOT))
    print(output["SHA256SUMS"].decode().strip())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--setup",action="store_true",help="Install locked browser test dependencies")
    group.add_argument("--build-only",action="store_true",help="Generate the runtime values and offline readers")
    group.add_argument("--verify",action="store_true",help="Recheck the existing release against source and sums")
    group.add_argument("--test",action="store_true",help="Run all tests, including the full reader matrix")
    options = parser.parse_args()
    gate_working_copy()
    if options.setup:
        validate.setup()
        return
    spec = generate(check=options.verify)
    destination = ROOT / "releases" / spec["version"]
    if options.verify:
        verified = verify(spec,destination)
        print("Four deliverables and",len(verified),"files verified.")
        print(dump(verified).strip())
        return
    print(validate.run("build",sys.executable,"-B","book/build.py").strip())
    generate(check=True)
    if options.build_only:
        return
    validate.setup()
    reports = validate.static_tests()
    with tempfile.TemporaryDirectory(prefix="poise-release-") as scratch:
        work = Path(scratch)
        reports.update(validate.native_tests(work))
        reports["browsers"] = validate.browser_tests(work, full=options.test)
        generate(check=True)
        if options.test:
            files_from_printer(spec,work / "chrome")
            print("All kit and book checks passed.")
        else:
            deliver(spec,work,reports,destination)


if __name__ == "__main__":
    try:
        main()
    except (OSError,RuntimeError,ValueError) as exc:
        sys.exit("Poise release failed. " + str(exc))
