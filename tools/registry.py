"""Check the edition against the checker entry points and executable counterexamples."""
import ast
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


APP_AUDIT_MODULES = frozenset({'budget.py', 'support.py', 'congruence.py', 'copy_rewrite.py'})


def emitters():
    found = {}
    for path in sorted((ROOT/'cli/poise_cli').glob('*.py')):
        if path.name in APP_AUDIT_MODULES:
            continue
        for call in ast.walk(ast.parse(path.read_text())):
            if isinstance(call, ast.Dict):
                for key, value in zip(call.keys, call.values):
                    if getattr(key, 'value', None) == 'rule_id' and isinstance(value, ast.Constant):
                        found[value.value] = path.name
            if isinstance(call, ast.Call):
                for keyword in call.keywords:
                    if keyword.arg == 'rule_id' and isinstance(keyword.value,ast.Constant):
                        found[keyword.value.value] = path.name
            if not isinstance(call, ast.Call) or not call.args:
                continue
            if ast.unparse(call.func).split('.')[-1] not in ('issue','add_violation','report','finding'):
                continue
            code = call.args[0]
            if isinstance(code, ast.Constant):
                found[code.value] = path.name
            elif isinstance(code, ast.BinOp):
                assert ast.unparse(code) == "'MISSING_' + key.upper()"
                found.update(MISSING_ACCESSIBLE_NAME=path.name, MISSING_ROLE=path.name)
    for code in re.findall(r'flag\((?:mac \? )?"([A-Z_]+)"| : "([A-Z_]+)", "Tap', (ROOT/"tools/swift/Analyze.swift").read_text()):
        found.setdefault(code[0] or code[1],"Analyze.swift")
    return found


def validate_registry():
    registry = json.loads((ROOT/'spec/rules.json').read_text())
    pixels = json.loads((ROOT/'spec/crosswalk.json').read_text())['rules']['pixel_baseline']
    codes = emitters()
    ids = [rule['id'] for rule in registry]
    if len(ids) != len(set(ids)) or set(ids) != set(codes) | set(pixels) or len(pixels)!=45:
        raise ValueError(f'Rule coverage mismatch {set(ids) ^ (set(codes) | set(pixels))}')
    suite = (ROOT/'tests/test_spec.py').read_text()
    for rule in registry:
        key = rule['id']
        if not all(rule.get(k) for k in ('source','conditions','kinds','severity','method','tests','fixture','evidence','exceptions')):
            raise ValueError(key)
        if not all('def '+test+'(' in suite for test in rule['tests']):
            raise ValueError(f'Missing test for {key}')
        if key not in pixels:
            source = ROOT/('tools/swift' if rule['source']=='Analyze.swift' else 'cli/poise_cli')/rule['source']
            fixture = rule['fixture'].split('#')[0]
            if not (ROOT/fixture).is_file() or rule['method'] not in source.read_text():
                raise ValueError(f'Missing implementation or fixture for {key}')
        if (rule['status'] not in ('automated','declared') or
            not set(rule['conditions']) <= {'practice','live','local','connected'} or
            rule['severity'] != 'error' or
            rule['source'] != codes.get(key,'spec/crosswalk.json') or
            (key in pixels and rule['origin'] != pixels[key])):
            raise ValueError(key)
    return registry
