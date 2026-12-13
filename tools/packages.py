"""Reproducible offline files, archives and release inventory."""
from __future__ import annotations

from datetime import date
import io
import json
from pathlib import Path, PurePosixPath
import re
import sys
import zipfile

from generate import ROOT, dump, require

sys.path.insert(0, str(ROOT / "cli"))
from poise_cli.bundle import COMMON, KIT_DIRS, payload_paths, sha

BOOK, KITS, TOOLS = ("Poise-Book.zip", "Poise-Kits.zip", "Poise-Tools.zip")
METADATA = ("HUB_MANIFEST.json", "POISE_MANIFEST.json", "CHANGELOG.md", "SHA256SUMS")
LICENSES = ("LICENSE", "NOTICE.md", *sorted(p for p in COMMON if p.startswith("book/vendor/")))
PDF_DATE = re.compile(rb"(/(?:CreationDate|ModDate)\s*\(D:)\d{14}([+-]\d\d'\d\d'\))")
PRINT_PAGES = {"Poise.pdf": 76, "Poise-Marks.pdf": 7}


def normalize_pdf(data, edition_date, pages):
    """Only replace the two fixed-width clock fields. Keep tagged structure and xref offsets."""
    require(data.startswith(b"%PDF-") and data.rstrip().endswith(b"%%EOF"), "Invalid print document")
    require(len(re.findall(rb"/Type\s*/Page\b", data)) == pages, f"Expected {pages} print pages")
    require(b"/StructTreeRoot" in data and b"file:///" not in data, "Missing tags or local link in PDF")
    stamp = edition_date.replace("-", "").encode() + b"000000+00'00')"
    normalized, count = PDF_DATE.subn(lambda m: m[1] + stamp, data)
    require(count == 2 and len(normalized) == len(data), "Unknown PDF clock format")
    return normalized


def files_from_printer(spec, work):
    """Use the reader's actual downloads. Check that all seven sheets and 29 SVGs agree."""
    files = {}
    for name, pages in PRINT_PAGES.items():
        files["book/" + name] = normalize_pdf((work / name).read_bytes(), spec["releaseDate"], pages)
    cover = (work / "cover.jpg").read_bytes()
    require(cover.startswith(b"\xff\xd8") and cover.endswith(b"\xff\xd9"), "Missing cover")
    files["book/cover.jpg"] = cover
    data = (work / "Poise-Drawings.zip").read_bytes()
    files["book/Poise-Drawings.zip"] = data
    with zipfile.ZipFile(io.BytesIO(data)) as pack:
        check_archive(pack)
        prefix = "Poise-Drawings/"
        names = pack.namelist()
        require(all(name.startswith(prefix) for name in names), "Drawing collection identity")
        require(len([n for n in names if n.startswith(prefix + "Poise/") and n.endswith(".svg")]) == 145,
                "Missing atlas drawings")
        for key in spec["marks"]:
            svg = ROOT / "kits/web/marks" / (key.replace(".", "_") + ".svg")
            require(pack.read(prefix + "Marks/" + key + ".svg") == svg.read_bytes(), f"Stale {key}")
        sheets = [n for n in names if n.startswith(prefix + "Sheets/") and n.endswith(".svg")]
        require(len(sheets) == 7, "Missing specimen sheets")
        for name in sorted(sheets):
            local = (work / "specimens" if work == ROOT / "book" else work) / PurePosixPath(name).name
            require(pack.read(name) == local.read_bytes(), f"Stale {name}")
            files["book/specimens/" + local.name] = pack.read(name)
        drawing_count = len(names)
    checks = {"version":spec["version"],"date":spec["releaseDate"],"chapters":20,"core_marks":len(spec["marks"]),
              "drawing_pack_files":drawing_count,"print_pages":PRINT_PAGES,"specimen_sheets":len(sheets),
              "sha256":{name.removeprefix("book/"):sha(data) for name,data in sorted({
                  **files, **records(("book/index.html","book/workbench.html"))}.items())}}
    files["book/verification.json"] = dump(checks).encode()
    if work == ROOT / "book":
        for name,data in files.items():
            require((ROOT / name).read_bytes() == data,"Stale book artifact " + name)
    return files


def check_archive(z):
    names = z.namelist()
    require(names and len(set(names)) == len(names), "Duplicate or empty archive")
    for name in names:
        p = PurePosixPath(name)
        require(not p.is_absolute() and ".." not in p.parts and "\\" not in name, f"Unsafe entry {name}")
        require(not any(part.startswith(".") or part in ("__pycache__", "node_modules") for part in p.parts),
                f"Unexpected private entry {name}")
    require(z.testzip() is None, "Archive CRC mismatch")


def archive(files, spec, executable=False):
    day = date.fromisoformat(spec["releaseDate"])
    stream = io.BytesIO()
    if executable:
        stream.write(b"#!/usr/bin/env python3\n")
    with zipfile.ZipFile(stream, "w") as out:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name, (day.year, day.month, day.day, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (0o100755 if name == "poise" else 0o100644) << 16
            out.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return stream.getvalue()


def records(paths):
    result = {}
    for name in paths:
        file = ROOT / name
        require(file.is_file() and not file.is_symlink() and file.resolve().is_relative_to(ROOT), name)
        result[name] = file.read_bytes()
    return result


def zipapp(spec, payload):
    programs = {p.relative_to(ROOT / "cli").as_posix(): p.read_bytes()
                for p in (ROOT / "cli/poise_cli").glob("*.py")}
    programs["__main__.py"] = b"from poise_cli.main import main\nraise SystemExit(main())\n"
    programs.update({"poise_cli/payload/" + name: data for name, data in payload.items()})
    programs["poise_cli/payload/index.json"] = dump(sorted(payload)).encode()
    return archive(programs, spec, executable=True)


def distributions(spec, printing):
    payload = records(payload_paths(ROOT))
    licenses = {name: payload[name] for name in LICENSES}
    book = {**licenses, **printing, **records(("book/index.html", "book/workbench.html", "book/README.md"))}
    kits = {**{name:payload[name] for name in COMMON}, **{name: data for name, data in payload.items()
                          if name.startswith(("kits/", "spec/"))}}
    kits.update(records(("kits/godot/project.godot", "kits/godot/tests/run.gd")))
    tools = {**licenses, "poise": zipapp(spec, payload), "skill/SKILL.md": payload["skill/SKILL.md"],
             "docs/CLI.md": payload["docs/CLI.md"], "spec/poise.ui.schema.json":payload["spec/poise.ui.schema.json"]}
    return {BOOK: book, KITS: kits, TOOLS: tools}


def description(data):
    return {"bytes": len(data), "sha256": sha(data)}


def changelog(spec):
    lines = ["# Poise " + spec["version"], "", spec["releaseDate"] + " · Recluse Studio", ""]
    lines += ["- " + item for item in spec["changes"]]
    lines += ["", "Open the book locally from \x60book/index.html\x60. Keep the release private.",
              "The three archives, inventories and this note are covered by \x60SHA256SUMS\x60."]
    return ("\n".join(lines) + "\n").encode()


def manifest(spec, bundles, archives):
    paths = {
        "design_book": {"archive": BOOK, "entry": "book/index.html"},
        "runtime_kits": {"archive": KITS, "entries": [item[0] for item in KIT_DIRS.values()]},
        "agent_and_cli": {"archive": TOOLS, "entries": ["poise", "skill/SKILL.md"]},
        "release_record": {"files": list(METADATA)}
    }
    return dump({
        "schema_version": 1, "name": spec["name"], "publisher": spec["publisher"],
        "version": spec["version"], "date": spec["releaseDate"], "visibility": "private",
        "canonical_spec": {"path": "spec/poise.json", **description((ROOT / "spec/poise.json").read_bytes())},
        "counts": {"core_marks": len(spec["marks"]), "baseline_rules": 45, "atlas": 145,
                   "working_contexts": 48, "specimens": 7, "print_pages": PRINT_PAGES["Poise.pdf"]},
        "deliverables": paths,
        "archives": {name: {**description(archives[name]),
                            "contents": {file: description(files[file]) for file in sorted(files)}}
                     for name, files in bundles.items()},
        "changelog": description(changelog(spec))
    }).encode()


def checksums(files):
    return "".join(sha(files[name]) + "  " + name + "\n" for name in sorted(files)
                   if name != "SHA256SUMS").encode()


def assemble(spec, printing):
    bundles = distributions(spec, printing)
    output = {name: archive(files, spec) for name, files in bundles.items()}
    ledger = manifest(spec, bundles, output)
    output.update({"HUB_MANIFEST.json": ledger, "POISE_MANIFEST.json": ledger, "CHANGELOG.md": changelog(spec)})
    output["SHA256SUMS"] = checksums(output)
    return output


def verify(spec, directory, printing=None):
    expected = {BOOK, KITS, TOOLS, *METADATA}
    entries = {p.name: p for p in directory.iterdir() if p.name != ".DS_Store"}
    require(set(entries) == expected and all(p.is_file() and not p.is_symlink() for p in entries.values()),
            "Unexpected release inventory")
    files = {name: path.read_bytes() for name,path in entries.items()}
    require(files["SHA256SUMS"] == checksums(files), "Release checksums do not match")
    require(files["CHANGELOG.md"] == changelog(spec), "Unexpected changelog")
    if printing is None:
        printing = files_from_printer(spec, ROOT / "book")
    bundles = distributions(spec, printing)
    for name, original in bundles.items():
        with zipfile.ZipFile(io.BytesIO(files[name])) as z:
            check_archive(z)
            require(z.namelist() == sorted(original), f"Inventory mismatch in {name}")
            for file, content in original.items():
                require(z.read(file) == content, f"Content mismatch for {name}/{file}")
            if name == TOOLS:
                require(z.getinfo("poise").external_attr >> 16 == 0o100755, "CLI must be executable")
                with zipfile.ZipFile(io.BytesIO(z.read("poise"))) as program:
                    check_archive(program)
                    index = json.loads(program.read("poise_cli/payload/index.json"))
                    require(index == sorted(payload_paths(ROOT)), "Tool payload drift")
    require(files["HUB_MANIFEST.json"] == files["POISE_MANIFEST.json"] == manifest(spec, bundles, files),
            "Manifest does not describe the release")
    return {name: sha(files[name]) for name in sorted(files)}
