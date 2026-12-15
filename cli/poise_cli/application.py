"""Compose declarations, scoped source checks and observed session evidence."""
from datetime import date
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess

from . import bundle
from .audit import audit
from .profiles import audit_general, audit_app, pixel_claim, SYSTEM

BUDGET = dict(owners=1, focusChanges=0, interruptions=0, outsideHints=0,
              sounds=0, haptics=0, notices=1, quietMs=2000, reducedLoops=0, lostDecisions=0)
PROFILES = set("game text-first productivity connected live practice local ios macos web godot controller microapp pixel".split())
ANALYZER = bundle.SOURCE/'.qa/validation/analyze'


def swift(file, platform, wordless):
    executable = os.getenv('POISE_ANALYZER', str(ANALYZER))
    try:
        run = subprocess.run([executable, 'wordless' if wordless else 'general', platform, str(file)],
                             capture_output=True, timeout=30, check=True)
        rows = json.loads(run.stdout)
        if not isinstance(rows, list) or any(not row.get('rule_id') or not row.get('message') for row in rows):
            raise ValueError('Invalid analyzer output')
        return rows
    except (OSError, subprocess.SubprocessError, ValueError, AttributeError) as exc:
        return [dict(rule_id="ANALYZER_UNAVAILABLE", message=str(exc))]


def check_app(root, config, platform=None, only=None):
    rows = []
    checks = {}
    def issue(code, message, path="poise.app.json"):
        rows.append(dict(rule_id=code, message=message, path=path))

    def names(group):
        values = group.get('profiles', [])
        if not isinstance(values, list) or not set(values) <= PROFILES:
            raise ValueError('Unknown profiles')
        return set(values)

    def local(name):
        path = root/name
        if Path(name).is_absolute() or '..' in Path(name).parts or path.resolve() != root.resolve()/name:
            raise ValueError(f'Unsafe application path {name}')
        return path

    def patterns(group, key):
        values = group.get(key, [])
        if not isinstance(values,list):
            raise ValueError(key)
        for value in values:
            local(value)
        return values

    base = names(config)
    activities = config.get('activities', [])
    groups = [config, *activities, *config.get('surfaces', [])]
    for activity in activities:
        for surface in activity.get('surfaces', []):
            groups.append(dict(surface, profiles=sorted(names(activity) | names(surface))))
    contexts = set.union(base, *(names(g) for g in groups))
    platform = platform or next((p for p in ('ios','macos','godot','controller') if p in contexts),'web')
    if 'decisions' in config or 'contexts' in config:
        data = json.loads(local(config['decisions']).read_text()) if 'decisions' in config else config.copy()
        keys = 'mode name opening action feedback recovery breakpoint language input transfer'.split()
        data['contexts'] = [dict(zip(keys,c,strict=True),version=data.get('version')) if isinstance(c,list) else c
                            for c in data.get('contexts',[])]
        result = audit_general(root,platform,declaration=data)
        checks.update(result['checks'])
        for row in result['violations']:
            row['path'] = row['path'].replace('wordless_manifest.json',config.get('decisions','poise.app.json'))
            rows.append(row)
    elif (root/'wordless_manifest.json').exists():
        result = audit_general(root,platform)
        checks.update(result['checks'])
        rows.extend(result['violations'])
    if 'microapp' in contexts:
        rows.extend(audit_app(root,platform if platform in ('ios','macos') else 'ios')['violations'])
    if 'pixel' in contexts:
        claims = config.get('pixelClaims',{})
        for rule in bundle.load('spec/rules.json'):
            if 'origin' in rule and not pixel_claim(claims.get(rule['id'],{})):
                issue(rule['id'],'Missing pixel evidence')
    def budget(values, path, limits=BUDGET):
        for key, limit in limits.items():
            value = values.get(key)
            if type(value) != int or value < 0 or (value < limit if key=='quietMs' else value > limit):
                issue('ATTENTION_BUDGET',key,path)
    for group in groups:
        patterns(group,'wordlessScopes')
        patterns(group,'hostOwnedText')
        if 'budget' in group:
            budget(group['budget'],group.get('name','poise.app.json'))
    if 'observations' in config:
        samples = json.loads(local(config['observations']).read_text())
        if not isinstance(samples,list) or not samples:
            raise ValueError('Expected session observations')
        for i,sample in enumerate(samples):
            budget(sample,config['observations']+'#'+str(i),config.get("budget",BUDGET))
        checks['runtime'] = len(samples)
    managed = set()
    if (root/bundle.LOCK).exists():
        checks['managed'] = bundle.inspect_lock(root,SYSTEM,issue)
        managed = set(bundle.parse_lock(root)['files'])
    files = 0
    matched = set()
    for file in ([only] if only else sorted(root.rglob("*"))):
        rel = file.relative_to(root)
        if set(rel.parts) & {'.git','.godot','.qa','.build','node_modules','.venv'} or str(rel) in managed:
            continue
        if not file.is_file() or file.suffix not in '.swift .html .htm .js .ts .tsx .jsx .mjs .gd .tscn .css .svg'.split():
            continue
        local(str(rel))
        files += 1
        applicable = [g for g in groups if g is config or rel.match(g.get('path','*'))]
        active = set.union(base, *(names(g) for g in applicable))
        scopes = {s for g in applicable for s in g.get('wordlessScopes',[]) if rel.match(s)}
        matched.update(scopes)
        quiet = bool(scopes) and not any(rel.match(p) for g in applicable for p in g.get('hostOwnedText',[]))
        if file.suffix == '.swift':
            findings = swift(file, next((p for p in ('macos','ios') if p in active),platform), quiet)
        elif quiet or file.suffix in ('.html','.htm'):
            findings = audit(file, scoped=True)['violations']
            if not quiet:
                findings = [r for r in findings if r['rule_id']=='MISSING_LABEL' and 'Unnamed' in r['message']]
        else:
            continue
        for row in findings:
            rows.append(dict(row,path=str(rel)))
    for group in groups:
        for missing in set(group.get('wordlessScopes',[]))-matched:
            issue('EMPTY_SURFACE','Unmatched scope',missing)
    checks['files'] = files
    if not files and not checks.get('managed') and not config and 'activities' not in checks:
        issue('EMPTY_SURFACE','No supported input')
    return classify(rows,checks,config)


def classify(rows,checks,config):
    exceptions = set()
    for entry in config.get('exceptions',[]):
        if set(entry) != {'fingerprint','reason','expiry'} or not entry['reason'].strip():
            raise ValueError('Exception requires fingerprint, reason and expiry')
        if date.fromisoformat(entry['expiry']) >= date.today():
            exceptions.add(entry['fingerprint'])
    baseline = set(config.get('baseline',[]))
    occurrences = {}
    for row in rows:
        identity = json.dumps([row[k] for k in ('rule_id','path','message')])
        occurrences[identity] = occurrences.get(identity,0)+1
        key = sha256((identity+str(occurrences[identity])).encode()).hexdigest()
        row['fingerprint'] = key
        row['inherited'] = key in baseline and row['rule_id'] != 'ANALYZER_UNAVAILABLE'
        row['category'] = ('analyzer-unavailable' if row['rule_id']=='ANALYZER_UNAVAILABLE'
                           else 'exempt' if key in exceptions else 'failed')
    failed = any(not r['inherited'] and r['category']!='exempt' for r in rows)
    return dict(status='fail' if failed else 'pass',checks=checks,violations=rows,violation_count=len(rows))
