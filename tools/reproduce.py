#!/usr/bin/env python3
"""Run two real releases, then compare the files and the independent test reports."""
import json
import subprocess
import sys

sys.dont_write_bytecode = True
from generate import ROOT, dump, load, require
from packages import verify
from release import write_file
from validate import QA


def build(number):
    print(f"Building release {number} of 2", flush=True)
    subprocess.run([sys.executable, "-B", "tools/release.py"], cwd=ROOT, check=True)
    spec = load("spec/poise.json")
    directory = ROOT / "releases" / spec["version"]
    hashes = verify(spec, directory)
    report = load(QA / "release.json")
    require(report["sha256"] == hashes, "Release changed after verification")
    write_file(QA / f"run-{number}.json", dump(report).encode())
    return report, {name: (directory / name).read_bytes() for name in hashes}


def main():
    first, original = build(1)
    second, rebuilt = build(2)
    changes = [name for name in sorted(original.keys() | rebuilt.keys())
               if original.get(name) != rebuilt.get(name)]
    require(not changes, "Files differ between releases: " + ", ".join(changes))
    require(first == second, "Test reports differ. See .qa/reports/run-1.json and run-2.json")
    manifest = json.loads(rebuilt["HUB_MANIFEST.json"])
    require(len(manifest["deliverables"]) == 4, "Incomplete set of deliverables")
    counts = {
        "command": "make reproduce",
        "complete_runs_compared": 2,
        "identical_files": len(rebuilt),
        "identical_test_reports": True,
        "deliverables": len(manifest["deliverables"]),
        "checksums_verified": len(rebuilt["SHA256SUMS"].splitlines()),
        "archives": {name: {"members": len(info["contents"]), "bytes": info["bytes"]}
                     for name, info in manifest["archives"].items()},
    }
    write_file(QA / "repeat.json", dump(counts).encode())
    print(dump(counts).strip())


if __name__ == "__main__":
    try:
        main()
    except (OSError, RuntimeError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit("Reproducibility check failed. " + str(exc))
