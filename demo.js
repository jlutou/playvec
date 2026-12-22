import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { capture, compare } from './playvec.js'

const browser = await chromium.launch(process.env.CHROME ? {channel: 'chrome'} : {})
try {
  const page = await browser.newPage({ viewport: {width: 800, height: 600} })
  await page.setContent(`
    <style>
      body { margin: 0 }
      header { height: 80px }
      article { margin: 12px; height: 96px; position: relative }
      button { position: absolute; top: 26px }
    </style>
    <header data-pv="header">Shop</header>
    <article data-pv="card"><button data-pv="buy">Buy</button></article>
  `)
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const baseline = await page.evaluate(capture)
  const buttonY = () => page.locator('button').evaluate(el => el.getBoundingClientRect().y)
  const start = await buttonY()
  await page.addStyleTag({content: 'header { height: 84px } button { top: 22px }'})
  assert.equal(await buttonY(), start)
  const diff = compare(baseline, await page.evaluate(capture))
  console.table(diff)
  const expected = [
    {id:'card', parent:null, field:'y', from:92, to:96, delta:4},
    {id:'header', parent:null, field:'height', from:80, to:84, delta:4}
  ]
  assert.deepEqual(diff, [
    {id:'buy', parent:'card', field:'y', from:26, to:22, delta:-4}, ...expected
  ])
  await page.addStyleTag({content: 'button { top: 26px }'})
  assert.deepEqual(compare(baseline, await page.evaluate(capture)), expected)
  console.log('PASS: the local regression is fixed and the planned header change remains.')
} finally {
  await browser.close()
}
