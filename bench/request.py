"""Explicit paid run only. Input files are synthetic and must be reviewed first."""
import base64,concurrent.futures,hashlib,json,os,pathlib,sys,time,urllib.request
def payload(x,arm,d):
    prompt='Fix one CSS declaration in this broken HTML. Return only JSON {"before":"property:current","after":"property:correct"} using a unique full declaration from the style block, same property, px or 6-digit hex, no semicolon. Viewport 800x600 DPR 1.\n'+x['broken']+'\n'
    if arm=='A':
        prompt+='Images: expected, actual.'
    else:
        prompt+='DOM preorder index, tag, delta [expected,actual]. x,y relative to parent, w,h in CSS px, fg,bg computed colors. Other styles not measured. '+json.dumps(x['facts'],separators=(',',':'))
    content=[dict(type='text',text=prompt)]
    if arm=='A':
        for side in ('before','after'):
            raw=(d/(x['id']+'-'+side+'.png')).read_bytes()
            assert hashlib.sha256(raw).hexdigest()==x[side]
            content.append(dict(type='image_url',image_url={'url':'data:image/png;base64,'+base64.b64encode(raw).decode()}))
    return dict(model='openai/gpt-5.6-luna',max_tokens=512,reasoning={'effort':'low'},messages=[dict(role='user',content=content)])
def send(x,arm,d):
    body=json.dumps(payload(x,arm,d)).encode()
    req=urllib.request.Request('https://openrouter.ai/api/v1/chat/completions',body,headers={'Authorization':'Bearer '+os.environ['OPENROUTER_API_KEY'],'Content-Type':'application/json'})
    start=time.monotonic()
    with urllib.request.urlopen(req,timeout=120) as f:
        a=json.load(f)
    seconds=time.monotonic()-start
    choice=a['choices'][0]
    text=choice['message']['content'] or ''
    try: patch=json.loads(text)
    except ValueError:patch=None
    u=a['usage']
    return dict(seconds=seconds,model=a['model'],provider=a.get('provider'),finish=choice['finish_reason'],raw=text,patch=patch,cost=float(u['cost']),input=u['prompt_tokens'],output=u['completion_tokens'],cached=u.get('prompt_tokens_details',{}).get('cached_tokens',0),request_sha256=hashlib.sha256(body).hexdigest())
if __name__=='__main__':
    if sys.argv[1:]!=['--paid-200']:sys.exit('Requires --paid-200. Sends data to OpenRouter and spends credits.')
    d=pathlib.Path(os.environ.get('OUT','run'))
    cases=json.loads((d/'cases.json').read_text())
    assert len(cases)==len({x['id'] for x in cases})==100
    jobs=[(x,a) for i,x in enumerate(cases) for a in ('AB' if i%2==0 else 'BA')]
    assert not (d/'answers.json').exists()
    answers={}
    with (d/'attempts.jsonl').open('x') as f,concurrent.futures.ThreadPoolExecutor(8) as pool:
        for i in range(0,len(jobs),8):
            if sum(x['cost'] for x in answers.values())>.89:sys.exit('budget stop')
            futures={pool.submit(send,x,a,d):x['id']+a for x,a in jobs[i:i+8]}
            for future in concurrent.futures.as_completed(futures):
                key=futures[future]
                try: answers[key]=future.result()
                except Exception as exc: answers[key]={'error':type(exc).__name__,'status':getattr(exc,'code',None)}
                f.write(json.dumps([key,answers[key]])+'\n');f.flush()
            if any('error' in x for x in answers.values()):sys.exit('Stopped. Check attempts.jsonl.')
            print(len(answers),round(sum(x['cost'] for x in answers.values()),6),flush=True)
    (d/'answers.json').write_text(json.dumps(answers,indent=2,sort_keys=True)+'\n')
