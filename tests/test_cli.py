"""The published commands must reject broken surfaces and preserve local work."""
from contextlib import redirect_stderr, redirect_stdout
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / "cli"))
from poise_cli import __version__
from poise_cli.audit import audit, SPEC
from poise_cli.main import main

MARK = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 1L2 2" stroke="currentColor" stroke-width="1.5"/></svg>'
BUTTON = '<button aria-label="Undo">' + MARK + '</button>'


def command(*args):
    out,err = io.StringIO(),io.StringIO()
    with redirect_stdout(out), redirect_stderr(err):
        code = main(list(map(str,args)))
    return code,out.getvalue(),err.getvalue()


class Project(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)

    def write(self,name,data):
        target = self.root / name
        target.parent.mkdir(exist_ok=True,parents=True)
        target.write_text(data,encoding="utf-8")
        return target

    def codes(self,html,name="scene.html"):
        result = audit(self.write(name,html))
        self.assertEqual(result["violation_count"],len(result["violations"]))
        return {item["rule_id"] for item in result["violations"]}

    def test_published_reader_is_strict(self):
        code,out,_ = command("check",ROOT / "book","--json")
        self.assertEqual(code,0,out[:500])
        result = json.loads(out)
        self.assertEqual(result["violation_count"],0)
        self.assertEqual(result["checks"],dict(files=1,controls=2,marks=2,managed=0,kit_labels=29,transition_labels=4))

    def test_catch_real_opening_regressions(self):
        original = (ROOT/"book/index.html").read_text()
        for before,after,rule in (
            ("data-poise-tile aria-label=", "data-poise-tile title=\"Press\" aria-label=", "VISIBLE_PROSE"),
            ('aria-label="Try the tile"', 'aria-label=""', "MISSING_LABEL"),
            ('stroke-width="1.5"', 'stroke-width="3"', "STROKE"),
            ('--poise-answer: 140ms;', '--poise-answer: 280ms;', "TOKEN_DRIFT"),
            ('--poise-settleCurve);', '--poise-settleCurve); color: red;', "COLOR_STATE"),
            ('"Placement undone. The diamond is back above the tray."', '"Unknown."', "STATE_DRIFT"),
            ('data-phase="rest"', 'style="color: #f20" data-phase="rest"', "COLOR_STATE"),
            ('function advance() {','function advance() { button.textContent = "Start";',"SCENE_DRIFT")
        ):
            with self.subTest(rule=rule):
                self.assertIn(before,original)
                source = original.replace(before,after,1)
                self.assertIn(rule,self.codes(source))

    def test_natural_text_can_surround_the_wordless_scope(self):
        self.assertEqual(self.codes("<h1>Budget</h1><section data-poise-wordless>"+BUTTON+"</section>"),set())
        self.assertIn("VISIBLE_PROSE",self.codes("<section data-poise-wordless>"+BUTTON+"Try</section>"))

    def test_visible_words_and_tooltips(self):
        for tag in (BUTTON+"Start",BUTTON.replace("button ","button title='Try' "),
                    '<input aria-label="Undo" placeholder="Start">',BUTTON+'<style>b::after{content:"Tap"}</style>'):
            self.assertIn("VISIBLE_PROSE",self.codes(tag))

    def test_names_are_required(self):
        for tag in ("<button>"+MARK+"</button>",MARK,BUTTON.replace("aria-label","aria-labelledby"),
                    BUTTON.replace("aria-label","aria-labelledby")+'<div id="Undo"></div>',
                    '<div role="button"></div>'):
            self.assertIn("MISSING_LABEL",self.codes(tag))
        self.assertFalse(self.codes(BUTTON.replace("aria-label","aria-labelledby")+'<div id="Undo" hidden>Undo</div>'))

    def test_hue(self):
        for value in ("red","#f00","#00ff00","rgb(1 200 50)","hsl(0 55% 75%)","oklch(0.8 0.2 173)"):
            self.assertIn("COLOR_STATE",self.codes(BUTTON+'<style>.done{color:'+value+'}</style>'))
        self.assertFalse(self.codes(BUTTON+'<style>.done{color:#ecebe6;opacity:.7}</style>'))

    def test_timing_and_ownership(self):
        for text,rule in (("transition: opacity .3s","TIMING"),("animation: wiggle 4s infinite","LOOP_OWNER"),
                          ("transform: translateY(2px)","MOTION"),("animation: bounce 140ms","MOTION"),
                          ("transition:opacity var(--delay)","TIMING")):
            self.assertIn(rule,self.codes(BUTTON+"<style>button{"+text+"}</style>"))
        self.assertFalse(self.codes(BUTTON+"<style>button[data-waiting]{animation: poise 4s infinite}</style>"))

    def test_strokes_and_grid(self):
        for invalid in ('stroke-width="1.2"', 'stroke-width="3"', 'stroke-linecap="square"'):
            self.assertIn("STROKE",self.codes(BUTTON.replace('stroke-width="1.5"',invalid)))
        self.assertIn("GRID",self.codes(BUTTON.replace("24 24","20 20")))

    def test_referenced_sources_and_exit_codes(self):
        entry = self.write("index.html",'<link rel="stylesheet" href="ui.css">'+BUTTON+'<script src="scene.js"></script>')
        self.write("scene.js","document.body.innerText = 'Click here'")
        self.write("ui.css","button { stroke-width: 3; }")
        output = self.root / "report.json"
        code,out,_ = command("check",entry,"--json","--output",output)
        self.assertEqual(code,1)
        self.assertEqual(out,output.read_text())
        self.assertEqual({i["rule_id"] for i in json.loads(out)["violations"]},{"VISIBLE_PROSE","STROKE"})
        self.assertIn("MISSING_RESOURCE", self.codes('<script src="../outside.js"></script>'+BUTTON))

    def test_native_source(self):
        self.assertTrue({"VISIBLE_PROSE","MISSING_LABEL","COLOR_STATE","TIMING"} <= self.codes(
            'Button("Save") { save() }.tint(.green).animation(.linear(duration: 0.45))',"example.swift"))
        self.assertIn("MOTION",self.codes("t.set_trans(Tween.TRANS_BOUNCE)","example.gd"))
        self.assertIn("STROKE",self.codes("paint.strokeWidth = 3","example.ts"))

    def test_swift_label_is_spoken(self):
        label = 'Button(action: undo) { PoiseMark("sys.undo") }.accessibilityLabel(Text("Undo placement"))'
        self.assertFalse(self.codes(label,"undo.swift"))
        self.assertIn("COLOR_STATE",self.codes(label+".foregroundColor(.red)","bad.swift"))
        self.assertIn("MISSING_LABEL",self.codes('Button(action: undo) {}.accessibilityLabel("")',"unnamed.swift"))

    def test_jsx_and_dynamic_buttons(self):
        self.assertIn("MISSING_LABEL",self.codes('<button><svg/></button>',"component.tsx"))
        self.assertIn("STROKE",self.codes('<button aria-label="Tap"><svg strokeWidth={3}/></button>',"weight.tsx"))
        self.assertIn("MISSING_LABEL",self.codes('const tap = document.createElement("button")',"example.js"))
        self.assertIn("TIMING",self.codes("tile.style.transition = 'opacity 900ms'","example.js"))
        self.assertIn("COLOR_STATE",self.codes("tile.style.backgroundColor = 'orange'","example.js"))

    def test_godot_scene_and_tween(self):
        source = '[node name="Act" type="Button"]\ntext = "Press"\nmodulate = Color(1, 0, 0, 1)'
        self.assertTrue({"MISSING_LABEL","VISIBLE_PROSE","COLOR_STATE"} <= self.codes(source,"intro.tscn"))
        self.assertTrue({"MOTION","TIMING"} <= self.codes(
            't.tween_property(tile, "position", point, 0.7)',"move.gd"))

    def test_native_declarations(self):
        control = dict(icon="sys.undo",role="button",accessible_name="Undo",stroke=1.5,state_channel="brightness",
                       motion="answer",duration_ms=140)
        data = dict(version=__version__,visible_ui_strings=[],reduce_motion_fallback=True,controls=[control],
                    transitions=[dict(announcement="The diamond is back.")])
        self.assertFalse(self.codes(json.dumps(data),"poise.ui.json"))
        control.update(stroke=2,accessible_name="",state_channel="tint",duration_ms=222)
        data.update(visible_ui_strings=["Start"],transitions=[{}])
        rules = self.codes(json.dumps(data),"poise.ui.json")
        self.assertTrue({"MISSING_LABEL","COLOR_STATE","STROKE","TIMING","VISIBLE_PROSE"} <= rules)
        control.update(motion="breath",duration_ms=4000,waiting=True)
        data["controls"].append(control)
        self.assertIn("LOOP_OWNER",self.codes(json.dumps(data),"poise.ui.json"))

    def test_empty_or_invalid_input_fails(self):
        self.assertEqual(command("check",self.root)[0],1)
        self.assertEqual(command("check",self.write("poise.ui.json","{"))[0],1)
        self.assertIn("EMPTY_SURFACE",self.codes("<section></section>"))
        self.assertEqual(command("check",self.root / "absent")[0],1)

    def test_sync_dry_run_and_version(self):
        self.assertEqual(command("sync",self.root,"--version","0.0.1")[0],2)
        self.assertEqual(command("sync",self.root,"--runtime","web","--dry-run")[0],0)
        self.assertEqual(list(self.root.iterdir()),[])

    def test_sync_stability_and_integrity(self):
        self.assertEqual(command("sync",self.root,"--runtime","web")[0],0)
        lock = self.root / ".poise-lock.json"
        before = lock.read_bytes()
        self.assertIn("| 0 changes |",command("sync",self.root,"--runtime","web")[1])
        self.assertEqual(before,lock.read_bytes())
        self.assertEqual(command("sync",self.root,"--runtime","godot")[0],0)
        self.assertEqual(json.loads(lock.read_bytes())["runtimes"],["godot","web"])
        self.assertFalse((self.root/"PoiseKit").exists())
        self.assertEqual(command("check",self.root)[0],0)
        self.write("poise-ui/marks/act_tap.svg","Changed")
        self.assertIn("KIT_DRIFT",command("check",self.root)[1])
        self.assertEqual(command("sync",self.root,"--runtime","swift")[0],2)
        self.assertFalse((self.root/"PoiseKit").exists())
        self.assertIn("Changed",(self.root/"poise-ui/marks/act_tap.svg").read_text())
        self.assertEqual(command("sync",self.root,"--runtime","swift","--force")[0],0)
        self.assertEqual(command("check",self.root)[0],0)

    def test_sync_extras_and_no_overwrite(self):
        keeper = self.write("keep","Keep")
        self.assertEqual(command("sync",self.root,"--include-hints","--include-retention","--include-pixels")[0],0)
        for folder in ("hint-cues","retention","pixel-icons"):
            self.assertTrue(any((self.root / "poise/assets" / folder).iterdir()))
        self.assertEqual(keeper.read_text(),"Keep")
        self.assertEqual(command("check",self.root)[0],0)

    def test_sync_symlinks(self):
        link = self.root / "poise-ui"
        link.symlink_to(self.root,target_is_directory=True)
        self.assertEqual(command("sync",self.root,"--force")[0],2)
        self.assertEqual(list(self.root.iterdir()),[link])

    def test_compatibility_profiles(self):
        fixtures = ROOT / "tests/fixtures"
        self.assertEqual(command("check",fixtures/"shared_editor","--profile","general")[0],0)
        for name in ("valid_godot_app","bad_icon_id","missing_accessible_name","multiple_looping_cues",
                     "over_symbol_budget","small_target_and_prose"):
            code,out,_ = command("check",fixtures/name,"--profile","microapp")
            self.assertEqual(code,0 if name.startswith("valid") else 1,out)
