"""Make a Poise checkout discoverable without replacing existing commands or skills."""
from pathlib import Path
import sys


def install(root: Path, home: Path) -> list[Path]:
    links = {home / ".local/bin/poise": root / "bin/poise"}
    for agent in (".agents", ".claude", ".codex", ".copilot", ".gemini"):
        if agent == ".agents" or (home / agent).is_dir():
            links[home / agent / "skills/poise"] = root / "skill"
    for dest, source in links.items():
        if not source.exists():
            raise FileNotFoundError(source)
        if (dest.exists() or dest.is_symlink()) and dest.resolve() != source.resolve():
            raise FileExistsError(f"Existing entry retained at {dest}")
    for dest, source in links.items():
        if not dest.exists():
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.symlink_to(source.resolve(), target_is_directory=source.is_dir())
    return list(links)


if __name__ == "__main__":
    try:
        for path in install(Path(__file__).resolve().parents[1], Path.home()):
            print(path)
    except OSError as error:
        sys.exit(f"Poise installation failed. {error}")
