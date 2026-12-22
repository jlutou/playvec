"""Offline audit. Run python3 score.py from this directory, no API key needed."""
import os,json,sys,statistics,hashlib
from pathlib import Path
from request import payload
D=Path(os.getenv('OUT','run'))
def load(file):
    return json.loads((D/(file+'.json')).read_text())
def index(rows,keys):
    ret={''.join(x[k] for k in keys):x for x in rows}
    assert len(ret)==len(rows),'duplicate row'
    return ret
def validate(tasks,answers,checks,styles):
    ids={s+a for s in tasks for a in 'AB'}
    assert len(ids)==200 and ids==answers.keys()==checks.keys()
    assert tasks.keys()==styles.keys()
    assert len({x['slug'] for x in tasks.values()})==20
    for slug in {x['slug'] for x in tasks.values()}:
        assert {x['kind'] for x in tasks.values() if x['slug']==slug}=={'size','spacing','type','color','paint'}
    for k,a in answers.items():
        t=tasks[k[:-1]]
        q=payload(t,k[-1],D)
        assert a['request_sha256']==hashlib.sha256(json.dumps(q).encode()).hexdigest(),k
        assert a['model']==q['model'] and a['cost']>0 and a['seconds']>0
        try:patch=json.loads(a['raw'])
        except ValueError:patch=None
        assert patch==a['patch']
        c=checks[k]
        assert c['accepted']==(c['ok800'] and c['ok620'])


def rollup(ids,arm):
    keys=[i+(('B' if tasks[i]['facts'] else 'A') if arm=='fallback' else arm) for i in ids]
    totals={f:round(sum(answers[k][f] for k in keys),10) for f in ['cost','input','output','cached']}
    passed=sum(checks[k][criterion] for k in keys)
    return dict(n=len(keys),**totals,accepted=passed,
        truncated=sum(answers[k]['finish']=='length' for k in keys),
        costPer=totals['cost']/passed if passed else None,
        medianSeconds=statistics.median(answers[k]['seconds'] for k in keys))
def compare(ids,arm):
    a,b=(rollup(ids,x) for x in ['A',arm])
    return {'advantage':b['accepted']-a['accepted'],'savingsPct':100*(1-b['costPer']/a['costPer']) if a['costPer'] and b['costPer'] else None}
def outcomes(ids):
    res={k:rollup(ids,k) for k in ['A','B','fallback']}
    res.update(detected=sum(bool(tasks[i]['facts']) for i in ids),
               styleDetected=sum(bool(styles[i]['hits']) for i in ids),
               stylePatches=sum(bool(styles[i]['patch']) for i in ids),
               styleAccepted=sum(styles[i][criterion] for i in ids))
    return res
tasks=index(load('cases'),['id'])
answers=load('answers')
checks=index(load('checks'),['id','arm'])
styles=index(load('styles'),['id'])
validate(tasks,answers,checks,styles)
ids=sorted(tasks)
if '--test' in sys.argv:
    import copy
    for key in ['accepted','request_sha256','missing','raw']:
        x,y=copy.deepcopy(answers),copy.deepcopy(checks)
        if key=='accepted':y[ids[0]+'A'][key]=not y[ids[0]+'A'][key]
        elif key=='missing':x.pop(ids[1]+'A')
        else:x[ids[0]+'B'][key]='{}'
        try:validate(tasks,x,y,styles)
        except AssertionError:continue
        raise RuntimeError('corruption passed: '+key)
    validate(tasks,dict(reversed(list(answers.items()))),checks,styles)
    print('4 corruptions rejected, row reordering accepted')
criterion='exact'
summary={'all':outcomes(ids),'byKind':{},'sensitivity':{}}
for kind in ['size','spacing','type','color','paint']:
    summary['byKind'][kind]=outcomes([i for i in ids if tasks[i]['kind']==kind])
for arm in ['B','fallback']:
    loo=[compare([i for i in ids if tasks[i]['slug']!=slug],arm) for slug in sorted({t['slug'] for t in tasks.values()})]
    summary['sensitivity'][arm]=dict(compare(ids,arm),ranges={f:[min(r[f] for r in loo),max(r[f] for r in loo)] for f in loo[0]})
summary['pairs']={k:sum(''.join(str(int(checks[i+a][criterion])) for a in 'AB')==k for i in ids) for k in ['00','01','10','11']}
summary['nonempty']=outcomes([i for i in ids if tasks[i]['facts']])
summary['empty']=outcomes([i for i in ids if not tasks[i]['facts']])
criteria=load('controls')
assert len(index([dict(x,width=str(x['width'])) for x in criteria],['slug','width']))==40
bad={x['slug'] for x in criteria if not all(x[k] for k in ('clean','equivalent','negative'))}
for i in ids:
    x=styles[i]
    if not x['stable'] or (x['control'] and any(x['control'].values())) or (x['exact'] and not x['accepted']) or any(checks[i+a]['exact'] and not checks[i+a]['accepted'] for a in 'AB'):
        bad.add(tasks[i]['slug'])
stable=[i for i in ids if tasks[i]['slug'] not in bad]
summary['excluded']=sorted(bad)
summary['exactStable']=outcomes(stable) if stable else None
criterion='accepted'
summary['rawBrowserAll']=outcomes(ids)
summary['browserStable']=outcomes(stable) if stable else None
if '--write' in sys.argv:(D/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
else:assert load('summary')==summary,'summary mismatch'
print(json.dumps(summary['all'],indent=2),summary['sensitivity'],summary['pairs'])
