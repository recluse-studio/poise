"""Bind the private book to the studio's existing evidence. No runtime requests."""
import base64
import hashlib
import zlib
import html
import json
from pathlib import Path
from readings import readings
import re

ROOT = Path(__file__).resolve().parent
HUB = ROOT.parent
VENDOR = ROOT / 'vendor'
SRC = ROOT / 'src'
RESEARCH = HUB / 'research'
LEDGERS = RESEARCH / 'research'


def read(file):
    return file.read_text(encoding='utf-8')


def inline(file):
    return base64.b64encode(file.read_bytes()).decode('ascii')


def data(file):
    return json.loads(read(file))


def embedded(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def volumes():
    # Keep the titles, qualifications, and both directions of each research link.
    # Machine receipts, storage paths and operational history aren't book material.
    which = {
        'S': ('sources', 'title citation access source_type creators publisher published_at retrieved_at region_context languages discipline_or_method authority_basis establishes does_not_establish limitations locators stable_url supports_claim_ids eligibility'),
        'C': ('claims', 'claim scope source_ids supported_facts researcher_inference counterevidence limitations confidence discriminating_evidence lane_ids claim_type editorial_classification reopen_if status'),
        'K': ('cases', 'title scope source_ids claim_ids factual_record analysis evidence_limit inclusion_test boundary_result classification status'),
        'G': ('glossary', 'term definition source_ids claim_ids function negative_boundary origin neighbors'),
        'Q': ('questions', 'question current_answer evidence_sought state decision_gated reopen_if depends_on lane_id closing_observation blocking_condition'),
        'I': ('research-impact', 'finding decision reason source_ids claim_ids affected_entry_ids status')
    }
    index = {}
    for family, (table, fields) in which.items():
        records = data(LEDGERS / (table + '.json'))
        for row in records:
            key = next(v for k, v in row.items() if k.endswith('_id') and
                       isinstance(v, str) and re.fullmatch('WUI-' + family + r'\d{3}', v))
            assert key[4:] not in index
            keep = {name: row[name] for name in fields.split()}
            if family == 'S' and 'linear.app/' in keep['stable_url']:
                keep['stable_url'] = ''
            index[key[4:]] = keep
    for key, record in index.items():
        for prop in ('supports_claim_ids', 'source_ids', 'claim_ids', 'affected_entry_ids', 'depends_on'):
            assert all(ref[4:] in index for ref in record.get(prop, []) if ref.startswith('WUI-')), key
    return index


def action_rows():
    rows = []
    for line in read(RESEARCH / 'system/composition-study/ACTION_MATRIX.md').splitlines():
        if re.match(r'\| \d\d \|', line):
            rows.append([s.strip().replace('**', '').replace(chr(96), '') for s in line[1:-1].split('|')])
    assert len(rows) == 24 and all(len(r) == 5 for r in rows)
    return rows


def packet():
    return {
        'chapters': data(HUB / 'spec/chapters.json'),
        'poise': data(HUB / 'kits/web/src/marks.json'),
        'system': data(HUB / 'kits/web/src/system.json'),
        'contexts': data(HUB / 'kits/web/src/contexts.json'),
        'referenceFiles': data(HUB / 'evidence/DESIGN_SOURCES.json')['references'],
        'shelf': volumes(),
        'readings': readings(),
        'kit': data(HUB / 'spec/vocabulary.json'),
        'cuts': data(SRC / 'drawings.json'),
        'roles': data(HUB / 'plans/app-adoption-matrix.json')['apps'],
        'actions': action_rows(),
        'licenses': {k: read(VENDOR / filename) for k, filename in (
            ('Rough.js 4.6.6', 'rough-LICENSE.txt'), ('Libre Bodoni', 'OFL-Libre-Bodoni.txt'),
            ('Inter', 'OFL-Inter.txt'))}
    }


def build():
    page = read(SRC / 'reader.html')
    lib = read(VENDOR / 'rough-4.6.6.js')
    script = '\n'.join(read(SRC / (name + '.js')) for name in
                       ['reader', 'engine', 'marks', 'optics', 'scenes', 'story', 'trials', 'bench', 'chapters', 'field', 'light', 'craft', 'ways', 'library', 'studio', 'specimens', 'pack', 'print', 'poise', 'land', 'scenes-live', 'practice', 'standards', 'fieldguide', 'quiet', 'parts', 'paper', 'main'])
    policy = read(HUB / "kits/web/src/attention.js").replace("export const ", "const ")
    environment = read(HUB / "kits/web/src/environment.js").replace("export const ", "const ")
    environment = environment.replace("import {poise as PoiseData} from './values.js';", "const PoiseData = PACKET.system;")
    script = policy + "\n" + environment + "\n" + script
    assert '</script' not in script.lower() and '</script' not in lib.lower()
    assert len(lib) > 20000
    sheet = '\n'.join(read(SRC / (f + '.css')) for f in ['book', 'plates', 'interaction', 'shelf', 'trials', 'studio', 'compact', 'press', 'poise'])
    sheet += read(HUB / "kits/web/src/tokens.css") + read(HUB / "kits/web/src/environment.css")
    sheet += read(HUB / "kits/web/src/surfaces.css")
    sheet += read(SRC / 'system.css') + read(SRC / 'practice.css') + read(SRC / 'edition.css')
    web = HUB / 'kits/web/src'
    # Static frame one is also what a reader with scripting paused sees.
    system = data(web / 'system.json')
    def mark(name):
        return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' + system['art'][name] + '</svg>'
    substitutions = {
        'OPENING_CSS': read(web / 'orientation.css'),
        'OPENING_JS': read(web / 'orientation.js').replace('export function ', 'function '),
        'FIRST_NAME': html.escape(system['opening'][0]['label']),
        'FIRST_MARK': mark(system['opening'][0]['mark']),
        'BOOK_NAME': html.escape(system['access']['skip']),
        'LANDMARK': html.escape(system['access']['landmark']),
        'BOOK_MARK': mark('index'),
        'INLINE_CSS': sheet,
        'MARK': 'data:image/png;base64,' + inline(VENDOR / 'recluse-spider-mark.png'),
        'BODONI': inline(VENDOR / 'LibreBodoni-Variable.ttf'),
        'ITALICS': inline(VENDOR / 'LibreBodoni-Italic-Variable.ttf'),
        'LIBRARY': lib,
        'PACKET': embedded(packet()),
        'SCRIPTS': script
    }
    for name, content in substitutions.items():
        assert '@@' + name + '@@' in page
        page = page.replace('@@' + name + '@@', content)
    assert not re.search(r'@@[A-Z_]+@@', page)
    assert '/Users/' not in page and '/Volumes/' not in page
    out = ROOT / 'index.html'
    body = page.encode()
    swift = HUB / 'kits/swift/Sources/PoiseKit/Poise.html'
    godot = HUB / 'kits/godot/addons/poise/chapters.gd'
    # A GDScript resource survives export without a non-resource include rule.
    encoded = base64.b64encode(zlib.compress(body, 9)).decode()
    chunks = [encoded[n:n+8000] for n in range(0,len(encoded),8000)]
    script = ('# Generated by book/build.py. Open this copy without a network connection.\n'
              'extends RefCounted\n\nconst PAGES := ' + embedded(data(HUB / 'spec/chapters.json')) +
              '\nconst DATA := [\n' + ''.join('\t"' + chunk + '",\n' for chunk in chunks) + ']\n\n'
              'static func html() -> PackedByteArray:\n'
              '\treturn Marshalls.base64_to_raw("".join(DATA)).decompress(' +
              str(len(body)) + ', FileAccess.COMPRESSION_DEFLATE)\n')
    for path, content in [(out,body), (swift,body), (godot,script.encode())]:
        if not path.exists() or path.read_bytes()!=content:
            path.write_bytes(content)
    # Keep the original five backgrounds local. The desk viewer needs no server.
    bench = read(SRC / 'workbench.html')
    marks = {m['id']: {'label':m['voiceover_label'], 'meaning':m['meaning'], 'svg':mark(m['id'])}
             for m in data(HUB / 'spec/vocabulary.json')['icons']}
    images = {f.stem:'data:image/png;base64,' + inline(f) for f in sorted((HUB / 'assets/backdrops').glob('*.png'))}
    assert len(images) == 5 and len(marks) == 29
    bench = bench.replace('@@CSS@@',read(web / 'tokens.css') + read(web / 'environment.css'))
    bench = bench.replace('@@DATA@@',embedded({'marks':marks})).replace('@@IMAGES@@',embedded(images))
    (ROOT / 'workbench.html').write_bytes(bench.replace('@@VERSION@@', system['version']).encode())
    print(out.name, len(page.encode()), 'bytes', hashlib.sha256(out.read_bytes()).hexdigest())


if __name__ == '__main__':
    build()
