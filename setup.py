"""Copy the same versioned resources into an installed wheel as the zipapp."""
import json
from pathlib import Path
import shutil
import sys

from setuptools import setup
from setuptools.command.build_py import build_py

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "cli"))
from poise_cli.bundle import payload_paths


class BuildKits(build_py):
    def run(self):
        super().run()
        base = Path(self.build_lib) / "poise_cli" / "payload"
        inventory = sorted(payload_paths(ROOT))
        for name in inventory:
            target = base / name
            target.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(ROOT / name, target)
        (base / "index.json").write_text(json.dumps(inventory) + "\n", encoding="utf-8")


setup(cmdclass={"build_py": BuildKits})
