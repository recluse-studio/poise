from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import tempfile
import unittest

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
