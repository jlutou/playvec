import test from 'node:test'
import assert from 'node:assert/strict'
import {tasks} from './fixtures.js'
import {apply,delta} from './core.js'
test('100 unique single-declaration edits and equivalent CSS syntax',()=>{
 assert.equal(new Set(tasks.map(t=>t.id)).size,100)
 for(const t of tasks){
 assert.equal(apply(t.broken,{before:t.bad,after:t.good}),t.base)
 for(const bad of ['width:42px;opacity:0','color:url(test)','<script>','padding:0px','']){
 assert.equal(apply(t.broken,{before:t.bad,after:bad}),null)
 }
 }
})
test('reject ambiguous and partial selectors',()=>{
 assert.equal(apply('<style>a{width:32px}b{width:32px}</style>',{before:'width:32px',after:'width:30px'}),null)
 assert.equal(apply('<style>a{min-width:32px}</style>',{before:'width:32px',after:'width:30px'}),null)
})
test('delta direction, changed tree and empty result',()=>{
 const r={tag:'B',x:12,y:24}
 assert.deepEqual(delta([r],[r]),[])
 assert.deepEqual(delta([r],[{...r,y:20}]),[[0,'B',{y:[24,20]}]])
 assert.throws(()=>delta([r],[]))
 assert.throws(()=>delta([r],[{tag:'A'}]))
})
