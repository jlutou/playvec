// OR02-S: post hoc, offline control. No model. Restore a unique declaration
// using its computed value only if that value maps unambiguously to the source.
import {chromium} from 'playwright'
import {tasks} from './fixtures.js'
import {apply} from './core.js'
import pngjs from 'pngjs'
import {readFileSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch(process.env.BUNDLED?{}:{channel:'chrome'})
const p=await browser.newPage()
const fields=['color','background-color','width','height','font-size','line-height','margin-left','margin-top','padding-left','padding-top','border-top-left-radius']
async function measure(html,width){
 await p.setViewportSize({width,height:600})
 await p.setContent(html)
 await p.waitForTimeout(150)
 const rows=await p.evaluate(async fields=>{
 await document.fonts.ready; await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))
 return [...document.querySelectorAll('body,body *')].map(e=>{
 const s=getComputedStyle(e),r=e.getBoundingClientRect()
 return {style:Object.fromEntries(fields.map(k=>[k,s.getPropertyValue(k)])),box:[r.x,r.y,r.width,r.height]}
 })
 },fields)
 return {rows,png:pngjs.PNG.sync.read(await p.screenshot()).data}
}
function value(v){
 const rgb=v.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
 return rgb?'#'+rgb.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join(''):v
}
function propose(before,after,source){
 const options=new Map()
 let hits=0
 before.forEach(({style},i)=>{
 for(const field of fields){
 const left=style[field],right=after[i].style[field]
 if(left===right)continue
 hits++
 const property=({'background-color':'background','border-top-left-radius':'border-radius'})[field]||field
 const patch={before:property+':'+value(right),after:property+':'+value(left)}
 if(apply(source,patch))options.set(JSON.stringify(patch),patch)
 }
 })
 return {hits,patch:options.size===1?[...options.values()][0]:null,candidates:options.size}
}
const rows=[]
try{
 for(const {id,base,broken,kind} of tasks){
 const ref=await measure(base,800),a=await measure(broken,800)
 const result=propose(ref.rows,a.rows,broken)
 const matches=(side,v)=>v.png.equals(pngjs.PNG.sync.read(readFileSync((process.env.OUT||'run')+'/'+id+'-'+side+'.png')).data)
 const stable=matches('before',ref)&&matches('after',a)
 let control=null
 if(kind==='size'){
 const clean=await measure(base,800)
 control={differentChannels:ref.png.reduce((n,c,i)=>n+(c!==clean.png[i]),0),changedStyles:propose(ref.rows,clean.rows,base).hits}
 }
 const fix=apply(broken,result.patch)
 let accepted=!!fix
 if(fix)for(const w of [800,620]){
 const expected=w===800?ref:await measure(base,w),got=await measure(fix,w)
 if(!got.png.equals(expected.png)||JSON.stringify(got.rows)!==JSON.stringify(expected.rows))accepted=false
 }
 rows.push({id,stable,control,...result,accepted,exact:fix===base})
 }
 writeFileSync((process.env.OUT||'run')+'/styles.json',JSON.stringify(rows,null,2)+'\n',{flag:'wx'})
 console.log('style detector, proposed, accepted',rows.filter(x=>x.hits).length,rows.filter(x=>x.patch).length,rows.filter(x=>x.accepted).length)
}finally{await browser.close()}
