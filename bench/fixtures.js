// Each layout has a local target and a distinct surrounding tree.
const layouts = [
['stock','<h2>Inventory</h2><main><aside>Stock<br>Returns</aside><section><b>New deliveries</b><p>West warehouse</p><p>East warehouse</p></section></main>','main{display:grid;grid-template-columns:140px 1fr}aside{padding:14px;background:#d6eee5}'],
['thread','<h2>Activity</h2><article><i>LN</i><div><b>Design review</b><p>Switch to compact rows</p></div></article><footer>2 replies</footer>','article{display:flex;align-items:center}i{padding:20px;border-radius:50%;background:#fbc}'],
['checkout','<form><h2>Delivery</h2><fieldset><legend>Address</legend><label>City</label><b>Portland</b><label>Zip code</label><span>97000</span></fieldset></form>','fieldset{display:grid;grid-template-columns:120px 1fr;align-items:center}'],
['compare','<nav>Plans / Team</nav><main><article>Starter<p>1 seat</p></article><article>Plus<b>12 seats</b><p>Shared inbox</p></article></main>','main{display:flex;gap:16px}article{flex:1;padding:16px;background:white}'],
['terminal','<header>Build 32</header><pre>install ... ok\ncompile ... ok</pre><aside><b>Deploy pending</b></aside>','pre{background:#122330;color:#eee;padding:22px}aside{display:grid;justify-items:start}'],
['map','<h2>Locations</h2><div><b>Depot 09</b><span>Station</span></div>','div{height:350px;background:#cee;position:relative}b{position:absolute;left:12%;top:24%}span{position:absolute;bottom:50px;right:50px}'],
['event','<time>06:30</time><main><h2>Standup</h2><b>Room 04</b><small>45 minutes</small></main>','body{display:grid;grid-template-columns:100px 1fr}time{border-right:3px solid teal}main{padding-left:28px}'],
['account','<header>My profile</header><details open><summary>Devices</summary><b>New device</b><p>Last login today</p></details>','details{margin:20px auto;max-width:420px;background:white;padding:16px}'],
['board','<h2>Sprint 8</h2><main><div>Queue<b>Fix export</b></div><div>Active<p>Audit</p></div><div>Done</div></main>','main{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px}div{padding:8px;background:#dee}'],
['audio','<article><h2>Album</h2><ol><li>Opening</li><li><b>Second track</b></li><li>Encore</li></ol></article>','ol{line-height:2}li{border-bottom:1px solid silver}'],
['settings','<h2>Settings</h2><dl><dt>Language</dt><dd>English</dd><dt>Time zone</dt><dd><b>UTC +7</b></dd></dl>','dl{display:grid;grid-template-columns:1fr 2fr;align-items:center}dd{margin:0}'],
['modal','<main><section><h2>Archive project?</h2><footer><span>Cancel</span><b>Archive</b></footer></section></main>','main{display:grid;place-items:center;height:400px;background:#ccd}section{padding:20px;background:white}footer{display:flex;align-items:center}'],
['article','<h2>Design notes</h2><article><p>A short introduction to grid systems.</p><blockquote><b>Keep the rhythm</b></blockquote><p>Chapter two</p></article>','article{max-width:540px;margin:auto}blockquote{border-left:5px solid orange;padding-left:14px}'],
['search','<header>Results</header><ul><li><h3>Documentation</h3><b>Install guide</b><small>Updated Friday</small></li></ul>','li{list-style:none;display:flex;flex-direction:column;align-items:center}'],
['mail','<main><nav>Inbox<br>Starred<br>Sent</nav><article><h2>New messages</h2><b>Team meeting</b><p>Tomorrow at noon</p></article></main>','main{display:flex}nav{flex:0 0 120px;background:#bdd;padding:20px}article{flex:1;padding-left:24px}'],
['invoice','<h2>Invoice</h2><table><tr><th>Seats</th><td>42</td></tr><tr><th>Subtotal</th><td><b>840 USD</b></td></tr></table>','table{width:100%;border-collapse:collapse}th,td{border:1px solid #abc;padding:10px}'],
['player','<main><h2>Lesson 7</h2><footer><b>Resume</b><time>12:30</time></footer></main>','main{display:flex;flex-direction:column;justify-content:space-between;height:340px;background:#cce;padding:16px}footer{display:flex;justify-content:space-between;align-items:center}'],
['gallery','<h2>Collection</h2><figure><div></div><figcaption><b>Winter series</b></figcaption></figure>','figure{max-width:400px;margin:auto}div{height:180px;background:#bcd}figcaption{display:flex;justify-content:center}'],
['report','<main><h2>Overview</h2><section><small>Active users</small><b>12,420</b><span>Weekly</span></section><footer>Last 30 days</footer></main>','section{display:grid;justify-items:start;border:1px solid #789;padding:14px}footer{margin-top:20px}'],
['status','<h2>Service health</h2><main><aside><b>Operational</b><small>Updated now</small></aside><article>All regions available.</article></main>','aside{float:right;background:#def;padding:10px}article{padding:12px}']
]
export const tasks=layouts.flatMap(([slug,body,style],i)=>{
 const fields=[
 ['size',i%2?'height':'width',i%2?54+i*2:214+i*3,i%2?84+i:292+i],
 ['spacing',['margin-left','padding-left','margin-top','padding-top'][i%4],8+i,34+i%7],
 ['type',i%2?'line-height':'font-size',i%2?24+i%5:15+i%6,i%2?34+i%4:21+i%3],
 ['color',i%2?'background':'color',i%2?['#cceedd','#ffeebb','#ccddee'][i%3]:['#114433','#331155','#441122'][i%3],i%2?'#eebbaa':'#993322'],
 ['paint','border-radius',4+i%6,18+i%8]]
 const decl=(p,x)=>p+':'+x+(typeof x==='number'?'px':'')
 const common='<!doctype html><style>*{box-sizing:border-box}body{margin:26px;background:#f5f7fa;font:16px Arial;color:#183042}'+style+'b{display:block;background:#cfe8f2;padding:6px;'+fields.map(([,p,g])=>decl(p,g)).join(';')+'}</style><body>'+body+'</body>'
 return fields.map(([kind,p,g,w],j)=>{
 const good=decl(p,g),bad=decl(p,w),broken=common.replace(good,bad)
 if(common.split(good).length!==2||broken.split(bad).length!==2)throw Error(slug+kind)
 return {id:slug+'-'+kind,slug,kind,base:common,broken,good,bad}
 })
})
