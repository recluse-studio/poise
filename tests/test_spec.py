"""Properties shared by every runtime and the private release."""
import base64
from collections import Counter
from copy import deepcopy
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import unittest
import zipfile
import zlib

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / "tools"))
import generate
import packages
from poise_cli import bundle

SPEC = generate.load("spec/poise.json")


class Projections(unittest.TestCase):
    def test_generated_material_is_current(self):
        items = list(generate.outputs(SPEC))
        self.assertEqual(len({name for name,text in items}),len(items))
        for name,text in items:
            with self.subTest(name=name):
                self.assertEqual(packages.sha((ROOT/name).read_bytes()),packages.sha(text.encode()))

    def test_invalid_sources_fail_before_projection(self):
        for path,value in [
            ("marks.sys.undo.voiceover_label",""),
            ("time.answer",139),
            ("time.breath",1024),
            ("luminance.rest",0.2),
            ("luminance.hintWash",0.12),
            ("inks.mid","#e88328"),
            ("geometry.hairline",2.1),
            ("motion.translation",True),
            ("motion.bounce",True),
            ("access.skip",""),
            ("access.states.pressed",""),
            ("curves.answer",[0.1,1.4,0.7,1]),
            ("lesson.nextHint",7000)
        ]:
            with self.subTest(path=path):
                data = deepcopy(SPEC)
                if path.startswith("marks."):
                    data["marks"]["sys.undo"]["voiceover_label"] = value
                else:
                    current = data
                    for key in path.split(".")[:-1]:
                        current = current[key]
                    current[path.split(".")[-1]] = value
                with self.assertRaises(ValueError):
                    next(generate.outputs(data))

    def test_all_three_offline_readers_match(self):
        web = (ROOT/"book/index.html").read_bytes()
        swift = (ROOT/"kits/swift/Sources/PoiseKit/Poise.html").read_bytes()
        gd = (ROOT/"kits/godot/addons/poise/chapters.gd").read_text()
        compressed = re.search(r"const DATA := (\[[\s\S]*?\n\])",gd)[1]
        chunks = json.loads(compressed.replace(",\n]","\n]"))
        godot = zlib.decompress(base64.b64decode("".join(chunks),validate=True))
        self.assertEqual(packages.sha(web),packages.sha(swift))
        self.assertEqual(packages.sha(web),packages.sha(godot))
        self.assertIn(b"data-poise-wordless",web)
        self.assertIn(b"archive/read/unified",web)
        self.assertNotIn(b"/Users/",web)
        self.assertNotIn(b"/Volumes/",web)

    def test_native_schema_follows_drawings_and_times(self):
        schema = generate.load("spec/poise.ui.schema.json")
        group = schema["properties"]["controls"]
        self.assertEqual(group["maxContains"],1)
        self.assertEqual(group["items"]["properties"]["icon"]["enum"],list(SPEC["marks"]))
        for condition in group["items"]["allOf"]:
            motion = condition["if"]["properties"]["motion"]["const"]
            self.assertEqual(condition["then"]["properties"]["duration_ms"]["const"],SPEC["time"].get(motion,0))

    def test_preserved_studies(self):
        original = generate.load("assets/ASSET_MANIFEST.json")
        self.assertEqual(len(original["assets"]),97)
        for row in original["assets"]:
            path = ROOT/"assets"/row["path"]
            self.assertEqual(packages.sha(path.read_bytes()),row["sha256"],row["path"])
        self.assertEqual(len(generate.load("evidence/DESIGN_SOURCES.json")["references"]),18)
        ledger = generate.load("evidence/MIGRATION.json")
        self.assertEqual(len({r["source"] for r in ledger["files"]}),508)
        self.assertEqual(Counter(r["role"] for r in ledger["files"]),ledger["roles"])
        for row in ledger["files"]:
            if row["role"] == "source":
                path = ROOT / row["destination"]
                self.assertEqual(packages.sha(path.read_bytes()),row["sha256"],row["source"])

    def test_reference_and_kit_inventory(self):
        names = set(bundle.payload_paths(ROOT))
        self.assertEqual(len(names),len(list(bundle.payload_paths(ROOT))))
        self.assertEqual(len([p for p in names if p.startswith("kits/web/marks/")]),29)
        self.assertFalse(any("explainer" in p or ".build" in p or "research/" in p for p in names))
        for path in bundle.COMMON:
            if path in ("baseline/BASELINE.md",) or not path.endswith(".md"):
                continue
            for link in re.findall(r"\]\(([^):]+)\)",(ROOT/path).read_text()):
                linked = (ROOT/path).parent/link.split("#")[0]
                self.assertIn(linked.resolve().relative_to(ROOT.resolve()).as_posix(),names,link)

    def test_fixed_archive_order_dates_and_permissions(self):
        first = packages.archive({"z":b"last","poise":b"cli","a":b"first"},SPEC)
        other = packages.archive({"a":b"first","poise":b"cli","z":b"last"},SPEC)
        self.assertEqual(first,other)
        with zipfile.ZipFile(io.BytesIO(first)) as z:
            packages.check_archive(z)
            self.assertEqual(z.namelist(),["a","poise","z"])
            self.assertEqual(z.getinfo("poise").external_attr >> 16,0o100755)
            self.assertEqual(z.getinfo("a").external_attr >> 16,0o100644)
            self.assertTrue(all(info.date_time[3:] == (0,0,0) for info in z.infolist()))

    def test_archive_safety(self):
        for path in ("../file","/absolute",".git/config","node_modules/foo"):
            data = packages.archive({path:b"not a release"},SPEC)
            with self.assertRaises(ValueError),zipfile.ZipFile(io.BytesIO(data)) as z:
                packages.check_archive(z)

    def test_pdf_normalization_changes_only_clock_fields(self):
        pdf = (b"%PDF-1.4\n/Type /Page\n/StructTreeRoot\n/CreationDate (D:19990101000001+00'00')\n"
               b"/ModDate (D:19990101000002+00'00')\n%%EOF\n")
        result = packages.normalize_pdf(pdf,SPEC["releaseDate"],1)
        self.assertEqual(len(result),len(pdf))
        self.assertEqual(packages.normalize_pdf(result,SPEC["releaseDate"],1),result)
        self.assertNotEqual(result,pdf)
        with self.assertRaises(ValueError):
            packages.normalize_pdf(pdf,SPEC["releaseDate"],2)


class Registry(unittest.TestCase):
    def test_pixel_claim(self):
        from registry import validate_registry
        from poise_cli.profiles import pixel_claim
        for rule in validate_registry():
            if 'origin' in rule:
                self.assertFalse(pixel_claim(rule['fixture']))
                self.assertTrue(pixel_claim(dict(rule['fixture'], evidence='board/frame-1')))

    def test_counterexamples(self):
        import tempfile
        from PIL import Image
        from registry import validate_registry
        from poise_cli import audit, profiles, main
        from contextlib import redirect_stdout
        seen = set()

        def collect(result):
            seen.update(x['rule_id'] for x in result['violations'])

        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name, content in {
                'broken.html':'<svg></svg><script src="missing.js"></script>',
                'scene.html':'<style data-poise-scene></style>',
                'empty.html':'',
                'bad.txt':'',
                'poise.ui.json':'{"controls":[{"motion":"breath"},{}]}',
            }.items():
                file = root/name
                file.write_text(content)
                collect(audit.audit(file))
            (root/'link.js').symlink_to(file)
            (root/bundle.LOCK).write_text('{"name":"Poise","runtimes":[],"files":{}}')
            collect(audit.audit(root))
            out = io.StringIO()
            with redirect_stdout(out):
                main.main(['check',str(root/'missing'),'--json'])
            collect(json.loads(out.getvalue()))
            collect(profiles.audit_general(root,'ios'))
            collect(profiles.audit_app(root,'ios'))
            trigger = root/'triggers.json'
            trigger.write_text('{')
            collect(profiles.audit_app(root,'ios'))
            trigger.write_text('{}')
            collect(profiles.audit_app(root,'ios'))
            cue = dict(trigger='trig.invite_primary',movement='move.breathe',
                       simultaneous_group='same',aura='aura.inviting')
            trigger.write_text(json.dumps(dict(bindings=[cue,cue,dict(trigger='bad',movement='bad',aura='bad',icon='bad')])))
            icons = root/'assets/pixel-icons'
            icons.mkdir(parents=True)
            image = Image.new('RGBA',(19,1))
            for i in range(10):
                image.putpixel((2*i,0),(i,0,0,255))
            image.save(icons/'bad.png')
            manifest = root/'wordless_manifest.json'
            manifest.write_text(json.dumps(dict(symbols=list('abcdefghi'))))
            collect(profiles.audit_app(root,'ios'))
            manifest.write_text(json.dumps(dict(contexts=[None,{},dict(mode='live')],
                controls=[None,dict(requires_confirmation=True)], attention={})))
            collect(profiles.audit_general(root,'ios'))
        rules = validate_registry()
        self.assertEqual({r['id'] for r in rules if 'test_counterexamples' in r['tests']},seen)

    def test_host_contracts(self):
        import tempfile
        from poise_cli.unified import run_unified_audit
        with tempfile.TemporaryDirectory() as tmp:
            app = Path(tmp)
            (app / 'main.rs').write_text('fn main() {}')
            contract = app / "poise.contracts.json"
            good = {"settings": [{"sections": [{"title": "Reading", "controls": [{"label": "Wrap lines"}]}]}],
                    "menus": [{"items": [{"title": "Remove note"}]}],
                    "firstRun": [{"appName": "Notes", "summary": "Keep notes here.", "steps": ["Open notes.", "Choose a title."]}],
                    "confirmations": [{"title": "Remove note?", "confirmTitle": "Remove note",
                                      "consequence": "The note leaves this list.", "recovery": "Use Undo to restore it."}],
                    "emptyStates": [{"title": "No notes", "message": "Create a note to start."}], "buttons": ["Create note"]}
            contract.write_text(json.dumps(good))
            self.assertEqual(run_unified_audit(app)["status"], "pass")
            for group, model in (("settings", {"sections": [{"title": "Reading", "controls": [{"label":"Sound"}]*3}]}),
                                 ("menus", {"items": [{"title": "Help"}]}), ("firstRun", {"summary": "Just start!"}),
                                 ("confirmations", {"title": "Are you sure?"}), ("emptyStates", {}), ("buttons", "OK")):
                with self.subTest(group=group):
                    contract.write_text(json.dumps({**good, group: [model]}))
                    report = run_unified_audit(app)
                    self.assertEqual(report["status"], "fail")
                    self.assertEqual([item["rule_id"] for domain in report["domains"].values()
                                      for item in domain["findings"]], ["HOST_CONTRACT"])

    def test_application_failures(self):
        import tempfile
        from unittest.mock import patch
        from poise_cli.application import check_app
        with tempfile.TemporaryDirectory() as folder, patch.dict('os.environ',POISE_ANALYZER='/missing'):
            root = Path(folder)
            (root/'View.swift').write_text('Text(title)')
            (root/'trace.json').write_text(json.dumps([['still',['live','wait 60000'],{'hint':'1','moves':'0'}]]))
            result = check_app(root,{'budget':{},'traceResults':'trace.json'})
            self.assertEqual({r['rule_id'] for r in result['violations']},
                             {'ATTENTION_BUDGET','ANALYZER_UNAVAILABLE','TRACE_MISMATCH'})
            self.assertEqual(result['status'],'fail')
            (root/'play.html').write_text('<button aria-label="Go">Play</button>')
            (root/'write.html').write_text('<h1>Draft</h1>')
            result = check_app(root,{'profiles':['text-first','connected'],
                'activities':[dict(profiles=['game','live'],wordlessScopes=['play.html'])]})
            self.assertEqual([r['path'] for r in result['violations'] if r['rule_id']=='VISIBLE_PROSE'],['play.html'])

    def test_structure(self):
        from poise_cli.application import swift, ANALYZER
        if not ANALYZER.exists() and sys.platform == 'darwin':
            ANALYZER.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run([str(ROOT/'tools/swift/build'), str(ANALYZER)], check=True, timeout=900)
        if not ANALYZER.exists():
            self.skipTest('SwiftSyntax analyzer runs on macOS; the native CI job builds and runs it')
        seen = set()
        for platform in ('ios','macos'):
            seen.update(r['rule_id'] for r in swift(ROOT/'tests/fixtures/Structure.swift',platform,True))
        import tempfile
        with tempfile.TemporaryDirectory() as directory:
            view = Path(directory)/"Text.swift"
            view.write_text('Text(draft).accessibilityLabel(Text("Draft"))\n'
                            'if !reduceMotion { animate().repeatForever() }')
            self.assertEqual(swift(view,'ios',True),[])
            view.write_text('Text("Visible").accessibilityLabel(Text("Spoken"))')
            self.assertEqual([r['rule_id'] for r in swift(view,'ios',True)],['VISIBLE_PROSE'])
            self.assertEqual(swift(view,'ios',False),[])
        self.assertEqual(seen,{'VISIBLE_PROSE','MISSING_LABEL','FIXED_FRAME','TEXT_REFLOW','TYPE_CAP',
                               'REPEATING_EFFECT','SHEET_FOCUS','GESTURE_ROUTE','KEYBOARD_ROUTE','WINDOW_RESIZE'})
