"""Keep coverage, outstanding failures and the regression exit code distinct."""
from urllib.parse import quote

CATEGORIES = ('passed','failed','declared','exempt','untested','analyzer-unavailable')


def summarize(result):
    counts = dict.fromkeys(CATEGORIES,0)
    checks = result['checks']
    for row in result['violations']:
        counts[row.setdefault('category','analyzer-unavailable' if row['rule_id']=='ANALYZER_UNAVAILABLE' else 'failed')] += 1
    evidence = result.setdefault('evidence',{})
    evidence.setdefault('declaration','declared' if checks.get('profile') else 'untested')
    evidence.setdefault('source','passed' if checks.get('files') or checks.get('managed') else 'untested')
    evidence.setdefault('runtime','passed' if checks.get('runtime') else 'untested')
    evidence.setdefault('comprehension','untested')
    for row in result['violations']:
        kind = row.get('evidence','source' if checks.get('files') else 'declaration')
        if row['category'] != 'exempt' and evidence[kind] != 'analyzer-unavailable':
            evidence[kind] = row['category']
    for category in evidence.values():
        if category not in ('failed','analyzer-unavailable'):
            counts[category] += 1
    result['categories'] = counts
    result['regressions'] = sum(not r.get('inherited') and r['category']!='exempt'
                                for r in result['violations'])


def sarif(result):
    items = []
    for row in result['violations']:
        path = row['path'].split('#')[0] or '.'
        item = dict(ruleId=row['rule_id'], level='note' if row.get('inherited') or
                    row['category']=='exempt' else 'error', message=dict(text=row['message']),
                    properties=dict(category=row['category'],inherited=row.get('inherited',False)))
        location = dict(artifactLocation=dict(uri=quote(path)))
        if 'line' in row:
            location['region'] = dict(startLine=row['line'])
        item['locations'] = [dict(physicalLocation=location)]
        items.append(item)
    return dict(version='2.1.0',runs=[dict(tool=dict(driver=dict(name='Poise',version=result['version'])),
                results=items,properties=dict(categories=result['categories'],evidence=result['evidence']))])
