"""Verify the private film inputs, optionally unpacking the 30 original frame sequences."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import tarfile

HERE = Path(__file__).resolve().parent
LEDGER = HERE.parents[1] / "evidence/EXPLAINER.json"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, name):
    if not ok:
        raise ValueError(f"Unexpected study material {name}")


def restore(destination=None):
    record = json.loads(LEDGER.read_bytes())
    for name, expected in record["files"].items():
        source = HERE / name
        require(source.resolve().is_relative_to(HERE) and not source.is_symlink(), name)
        require(digest(source.read_bytes()) == expected, name)
    if destination:
        destination.mkdir(parents=True, exist_ok=False)
        for folder in ("film","icons"):
            shutil.copytree(HERE / folder, destination / folder)
        (destination / "footage").mkdir()
        shutil.copyfile(HERE / "footage/manifest.json", destination / "footage/manifest.json")
    count = 0
    for name, clip in record["clips"].items():
        require(re.fullmatch("[A-Za-z0-9_-]+",name),name)
        archive = HERE / "footage" / (name + ".tar.xz")
        require(digest(archive.read_bytes()) == clip["archive_sha256"], name)
        if destination:
            (destination / "footage" / name).mkdir()
        digests = []
        with tarfile.open(archive, "r:xz") as src:
            for n, frame in enumerate(src, 1):
                require(frame.isfile() and frame.name == f"{n:05d}.png", frame.name)
                data = src.extractfile(frame).read()
                digests.append(digest(data))
                if destination:
                    with (destination / "footage" / name / frame.name).open("xb") as output:
                        output.write(data)
        require(len(digests) == clip["frames"],name)
        require(digest("".join(digests).encode()) == clip["ordered_png_digests_sha256"],name)
        count += len(digests)
    require(count == record["frames"],"frame count")
    print(f"Historical film verified. {len(record['clips'])} sequences, {count} frames.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination",nargs="?",type=Path,help="New directory for a working copy")
    restore(parser.parse_args().destination)
