# PlayVec

Compare layout geometry in Playwright tests. Mark the elements that matter, capture their rectangles and review changes as structured data in CSS pixels. No screenshot or external service is required for a geometry assertion.

## One regression a viewport coordinate misses

A header grows by 4 px. Its product card moves down by 4 px. Inside that card, a button moves up by 4 px. The button stays at **118 px** in the viewport. PlayVec reports both movements separately.

| Element | Field | Before | After | Change |
|---|---|---:|---:|---:|
| buy | y relative to card | 26 | 22 | −4 |
| card | y in viewport | 92 | 96 | +4 |
| header | height | 80 | 84 | +4 |

The [browser demo](demo.js) reproduces this case, fixes the button and verifies that the intended header change remains.

## Run locally

Use Node.js 22+ and a Chromium browser.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run demo
npm test
```

With desktop Chrome already installed, skip the browser download and use `CHROME=1 npm run demo` on macOS or Linux.

## Use in a Playwright test

Mark stable component boundaries in the page.

```html
<article data-pv="card">
  <button data-pv="buy">Buy</button>
</article>
```

Save an approved capture as JSON under version control. Capture after the application has loaded its data and settled. Use the same viewport, fonts, browser and scroll position.

```js
import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { capture, compare } from './playvec.js'

test('product card geometry', async ({ page }) => {
  await page.goto('/catalog')
  await expect(page.locator('[data-pv="buy"]')).toBeVisible()
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const baseline = JSON.parse(await readFile('catalog.json', 'utf8'))
  const current = await page.evaluate(capture)
  expect(compare(baseline, current, { tolerance: 0.25 })).toEqual([])
})
```

Generate the first baseline by saving `JSON.stringify(await page.evaluate(capture), null, 2)` once on a trusted build. Review intentional differences explicitly before replacing the file.

## Snapshot format v1

The [module](playvec.js) records a vector of four values per key: x, y, width and height. Coordinates use the nearest marked ancestor or the viewport. A moved subtree keeps its internal geometry. Comparison uses unique keys rather than DOM order. Additions, removals and parent changes have their own records. Invalid or empty snapshots, duplicated keys and mismatched viewports throw.

These are axis-aligned bounding boxes. The module does not reconstruct SVG paths or detect pixel-only changes such as shadows, colors, clipping or image content. Use a screenshot assertion where those properties matter. Capture is a single read of the current document and does not wait for animations or traverse frames and shadow roots.

## Evidence

[PlayVec Bench](bench/README.md) includes 100 synthetic CSS tasks and 200 model responses. The earlier OR02 experiment used DOM order and computed colors. Its scores do not measure the keyed module above. A deterministic style rule recovered all original declarations in that restricted generator. Two families failed browser controls. [Results, failures and limitations](bench/RESULTS.md).

Run `npm run bench` with Python 3.10+ to verify the archived results offline. No API key is needed.

## License

[Apache License 2.0](LICENSE) covers the original code, including the benchmark.
