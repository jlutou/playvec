import {chromium} from 'playwright'
import {tasks} from './fixtures.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {apply,delta} from './core.js'
const mode=process.argv[2], out=process.env.OUT||'run'
assert(['capture','verify'].includes(mode))
if(mode==='capture')fs.mkdirSync(out)
const records=mode==='verify'?JSON.parse(fs.readFileSync(out+'/answers.json')):{}
const hash=x=>createHash('sha256').update(x).digest('hex')
const browser=await chromium.launch(process.env.BUNDLED?{}:{channel:'chrome'})
const page=await browser.newPage({deviceScaleFactor:1})
await page.route('**/*',route=>route.abort())
async function render(source,width){
 await page.setViewportSize({width,height:600})
 await page.setContent(source)
 const rows=await page.evaluate(async()=>{
 await document.fonts.ready
 return [...document.querySelectorAll('body,body *')].map(e=>{
 const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect(),s=getComputedStyle(e)
 return {tag:e.tagName,x:r.x-p.x,y:r.y-p.y,w:r.width,h:r.height,fg:s.color,bg:s.backgroundColor}
 })})
 const png=await page.screenshot()
 return {rows,png}
}
const equal=(a,b)=>a.png.equals(b.png)&&!delta(a.rows,b.rows).length
const all=[]
try{
for(const t of tasks){
 const {id,base,broken,kind,slug}=t
 if(mode==='capture'){
 const before=await render(base,800),after=await render(broken,800)
 if(kind==='size')assert(equal(before,await render(base,800)),id+' repeat')
 assert(!before.png.equals(after.png),id+' invisible')
 const facts=delta(before.rows,after.rows)
 for(const [side,img] of [['before',before],['after',after]])fs.writeFileSync(out+'/'+id+'-'+side+'.png',img.png)
 all.push({id,kind,slug,broken,facts,before:hash(before.png),after:hash(after.png)})
 }else{
 const ref=await render(base,800),small=await render(base,620)
 if(kind==='size'){
 assert(!equal(ref,await render(broken,800)))
 assert(equal(ref,await render(apply(broken,{before:t.bad,after:t.good.replace('px','.0px')}),800)))
 assert(equal(ref,await render(apply(broken,{before:t.bad,after:t.good}),800)))
 }
 for(const arm of ['A','B']){
 const a=records[id+arm],patch=apply(broken,a.patch)
 const ok800=!!patch&&equal(ref,await render(patch,800)),ok620=!!patch&&equal(small,await render(patch,620))
 all.push({id,arm,ok800,ok620,accepted:ok800&&ok620,exact:patch===base})
 }
 }
}
const dst=out+'/'+(mode==='capture'?'cases':'checks')+'.json'
fs.writeFileSync(dst,JSON.stringify(all,null,2)+'\n',{flag:'wx'})
console.log(browser.version(),mode,all.length,all.filter(x=>x.accepted||x.facts?.length).length)
}finally{await browser.close()}
