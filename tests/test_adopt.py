from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import tempfile
import unittest

import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"cli"))
from poise_cli.main import main


class Adoption(unittest.TestCase):
    def test_platforms(self):
        with tempfile.TemporaryDirectory() as parent, redirect_stdout(StringIO()):
            for platform,route in [('ios','touch'),('macos','keyboard')]:
                root = Path(parent)/platform
                self.assertEqual(main(['adopt',str(root),'--platform',platform]),0)
                config = json.loads((root/'poise.app.json').read_text())
                self.assertIn(route,config['inputRoutes'])
                self.assertEqual(config['baseline'],[])
                self.assertTrue((root/'PoiseKit/Package.swift').exists())

    def test_ratchet(self):
        with tempfile.TemporaryDirectory() as folder, redirect_stdout(StringIO()):
            root = Path(folder)
            page = root/'intro.html'
            page.write_text('<button aria-label="Play">Start</button>')
            args = ['adopt',folder,'--platform','web','--wordless','intro.html']
            self.assertEqual(main(args),0)
            profile = root/'poise.app.json'
            config = json.loads(profile.read_text())
            self.assertEqual(len(config['baseline']),1)
            self.assertEqual(main(['check',folder]),0)
            page.write_text(page.read_text()+'<button></button>')
            self.assertEqual(main(['check',folder]),1)
            self.assertEqual(main(args),1)
            self.assertEqual(json.loads(profile.read_text()),config)

    def test_reports_and_expiry(self):
        from poise_cli.application import BUDGET
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            profile = root/'poise.app.json'
            config = dict(profiles=['game','live'], observations='samples.json')
            profile.write_text(json.dumps(config))
            (root/'samples.json').write_text(json.dumps([dict(BUDGET,owners=2)]))

            def check(option, expected):
                with redirect_stdout(StringIO()) as stream:
                    self.assertEqual(main(['check',folder,option]),expected)
                    return json.loads(stream.getvalue())

            result = check('--json',1)
            self.assertEqual(result['evidence']['runtime'],'failed')
            self.assertEqual(check('--sarif',1)['runs'][0]['results'][0]['ruleId'],'ATTENTION_BUDGET')
            key = result['violations'][0]['fingerprint']
            config['exceptions'] = [dict(reason='Transition fixture',expiry='2099-01-01',fingerprint=key)]
            profile.write_text(json.dumps(config))
            self.assertEqual(check('--json',0)['categories']['exempt'],1)
            config['exceptions'][0]['expiry'] = '2000-01-01'
            profile.write_text(json.dumps(config))
            self.assertEqual(check('--json',1)['regressions'],1)

    def test_compact_decisions(self):
        from poise_cli.application import check_app
        from poise_cli import __version__
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            config = dict(profiles=['macos','text-first','connected'],version=__version__,
                contexts=[['connected','Editor','Draft','Save','Pending','Retry','Offline',
                           'Keep text','Keyboard','New draft']],
                targets={'Tabs':['Open draft']},reduce_motion_fallback=True,
                attention=dict(loop_owner='none',protect_input=True,sound_on_start=False,
                               haptics_on_start=False,notifications_on_start=False,idle_hints=False))
            result = check_app(root,config)
            self.assertEqual([r['rule_id'] for r in result['violations']],['TARGET_SIZE_TOO_SMALL'])
            self.assertEqual(result['checks']['target_geometry'],{'Tabs':'unmeasured'})
            (root/'Tabs.swift').write_text('Button("Open draft") { open() }\n'
                '    .frame(minWidth: target, minHeight: target)\n'
                '    .contentShape(Rectangle())\n'
                'private var target: CGFloat {\n    #if os(iOS)\n    60\n    #else\n    20\n    #endif\n}\n')
            result = check_app(root,config)
            self.assertEqual([r['rule_id'] for r in result['violations']],['TARGET_SIZE_TOO_SMALL'])
            self.assertEqual(result['checks']['target_geometry'],{'Tabs':20.0})
            (root/'Tabs.swift').write_text('Button("Open draft") { open() }\n'
                '    .frame(minWidth: 44, minHeight: 44)\n'
                '    .contentShape(Rectangle())\n')
            result = check_app(root,config)
            self.assertEqual(result['violations'],[])
            self.assertEqual(result['checks']['target_geometry'],{'Tabs':44.0})
            self.assertEqual(result['checks']['controls_checked'],1)
            config['targets']['Tabs']=['']
            self.assertEqual(check_app(root,config)['status'],'fail')

    def test_text_buttons_name_themselves(self):
        from poise_cli.application import check_app
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root/'editor.html').write_text('<button><span>Save draft</span></button><p>Words</p>')
            self.assertEqual(check_app(root,{})['violations'],[])
            (root/'empty.html').write_text('<button></button>')
            self.assertEqual([r['path'] for r in check_app(root,{})['violations']],['empty.html'])
