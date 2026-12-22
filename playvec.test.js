import test from 'node:test'
import assert from 'node:assert/strict'
import { compare } from './playvec.js'

const card = {id:'card', parent:null, x:0, y:92, width:240, height:96}
const buy = {id:'buy', parent:'card', x:0, y:26, width:64, height:28}
const scene = (...nodes) => ({version:1, viewport:[800,600], nodes})
const ref = scene(card, buy)

test('an inherited shift produces one record, independent of row order', () => {
  assert.deepEqual(compare(ref, scene(buy, {...card, y:96})), [
    {id:'card', parent:null, field:'y', from:92, to:96, delta:4}
  ])
})
test('compensating movement survives a zero change in viewport position', () => {
  const diff = compare(ref, scene({...card, y:96}, {...buy, y:22}))
  assert.deepEqual(diff.map(d => [d.id, d.delta]), [['buy', -4], ['card', 4]])
})
test('reparenting does not compare coordinates in different spaces', () => {
  const diff = compare(ref, scene(card, {...buy, parent:null, y:118, width:80}))
  assert.deepEqual(diff.map(d => d.type ?? d.field), ['reparented','width'])
})
test('added and removed nodes keep their keys', () => {
  assert.deepEqual(compare(ref, scene(card))[0], {type:'removed', id:'buy', parent:'card'})
  assert.deepEqual(compare(scene(card), ref)[0], {type:'added', id:'buy', parent:'card'})
})
test('tolerance is inclusive in CSS pixels', () => {
  const current = scene(card, {...buy, y:26.25})
  assert.deepEqual(compare(ref, current, {tolerance:0.25}), [])
  assert.equal(compare(ref, current).length, 1)
  assert.throws(() => compare(ref, current, {tolerance:-1}))
})
test('invalid inputs never yield a clean result', () => {
  for (const bad of [scene(), scene(buy), scene(card,card), scene({...card,id:''}),
    scene({...card,parent:'buy'},buy), scene({...card,x:NaN}),
    {...ref, version:2}, {...ref, viewport:[620,600]}]) {
    assert.throws(() => compare(ref, bad))
  }
})
