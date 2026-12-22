import {readFileSync,writeFileSync} from 'node:fs'
import {tasks} from './fixtures.js'
import {apply} from './core.js'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'run'
const read=f=>JSON.parse(readFileSync(dir+'/'+f+'.json'))
const a=read('answers'),cases=read('cases'),checks=read('checks'),styles=read('styles')
const counts=[]
for(const t of tasks){
 const c=cases.find(x=>x.id===t.id)
 assert.equal(c.broken,t.broken)
 const s=styles.find(x=>x.id===t.id)
 assert.equal(s.exact,apply(t.broken,s.patch)===t.base)
 for(const arm of ['A','B']){
 const r=checks.find(x=>x.id===t.id&&x.arm===arm)
 const patch=apply(t.broken,a[t.id+arm].patch)
 assert.equal(r.exact,patch===t.base)
 counts.push([t.id,arm,t.good,t.bad,a[t.id+arm].patch?.after||'',+r.exact,+r.accepted,+!!c.facts.length])
 }
}
const body=[['task','arm','expected','defect','replacement','exact','strict','domSignal'],...counts].map(r=>r.map(v=>JSON.stringify(String(v))).join(',')).join('\n')+'\n'
if(process.argv.includes('--write'))writeFileSync(dir+'/cases.csv',body)
else assert.equal(readFileSync(dir+'/cases.csv','utf8'),body)
