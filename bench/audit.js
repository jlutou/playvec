// OR02-A: second scorer after the archived browser judge failed its positive control.
// Keep failed controls. No pixel tolerance. Analyze full source matches separately.
import {chromium} from 'playwright'
import png from 'pngjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {tasks} from './fixtures.js'
import {apply} from './core.js'
const dir=process.env.OUT||'run',answers=JSON.parse(readFileSync(dir+'/answers.json'))
const b=await chromium.launch(process.env.BUNDLED?{}:{channel:'chrome'})
const page=await b.newPage()
await page.route('**/*',r=>r.abort())
async function get(html){
 await page.setContent(html)
 const boxes=await page.evaluate(async()=>{
 await document.fonts.ready
 await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))
 return [...document.querySelectorAll('body, body *')].map(e=>{
 const r=e.getBoundingClientRect(),s=getComputedStyle(e)
 return [r.x,r.y,r.width,r.height,s.color,s.backgroundColor]
 })
 })
 return [JSON.stringify(boxes),png.PNG.sync.read(await page.screenshot()).data]
}
const eq=(a,b)=>a[0]===b[0]&&a[1].equals(b[1])
const checks=[],controls=[]
try{
for(const t of tasks){
 const {id,base,broken}=t
 const patches=['A','B'].map(arm=>apply(broken,answers[id+arm].patch))
 const rows=['A','B'].map((arm,i)=>({id,arm,exact:patches[i]===base}))
 for(const width of [800,620]){
 await page.setViewportSize({width,height:600})
 const ref=await get(base)
 if(t.kind==='size'){
 const same=await get(base),equiv=await get(base.replace(t.good,t.good.replace('px','.0px'))),wrong=await get(broken)
 controls.push({slug:t.slug,width,clean:eq(ref,same),equivalent:eq(ref,equiv),negative:!eq(ref,wrong)})
 }
 for(let i=0;i<2;i++)rows[i]['ok'+width]=!!patches[i]&&eq(ref,await get(patches[i]))
 }
 for(const r of rows)checks.push({...r,accepted:r.ok800&&r.ok620})
}
for(const [n,v] of Object.entries({checks,controls}))writeFileSync(dir+'/'+n+'.json',JSON.stringify(v,null,2)+'\n',{flag:'wx'})
console.log('failed controls',controls.filter(x=>!x.clean||!x.equivalent||!x.negative),'exact false rejects',checks.filter(x=>x.exact&&!x.accepted).map(x=>x.id))
}finally{await b.close()}
