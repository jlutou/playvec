# PlayVec Bench · OR02 · 2026-12-22

**The generated suite is solvable without a language model.** A post hoc rule comparing 11 computed properties mapped changed values to unique source declarations. It recovered 100/100 original declarations and passed 90/90 stable browser checks. This uses knowledge of the generator and a reference DOM. The model never received these additional style fields. With reference CSS in version control, a direct revert is even simpler.

## Outcome of 200 one-shot requests

| Metric | A · two PNGs | B · DOM diff | Route on empty diff¹ |
|---|---:|---:|---:|
| Same CSS source, all 100 |42|52|66|
| Browser pass, stable 90 |39|47|60|
| Response hit generation cap, all 100 |10|34|11|
| Input tokens |136,027|27,558|68,702|
| Output tokens |18,727|28,477|19,119|
| Reported API cost, USD |0.05646415|0.03968400|0.03919160|
| USD per exact source recovery |0.00134438|0.00076315|0.00059381|
| Median API seconds |4.23|4.01|3.62|

¹ Simulated by using the A answer on the 37 empty B reports and B otherwise. This adds no calls to the experiment. The policy presumes a known defect. It requires a separate visual signal or scheduled capture to catch blind spots. No full CI timing was measured.

The two paid arms cost $0.09614815 in total. A and B were both exact 28 times, only A 14, only B 24 and neither 34. B used 79.7% fewer input tokens and **more** output tokens. API cost per exact recovery fell 43.2% (40.9–45.7% when leaving out one of the 20 families at a time). That range is a sensitivity check, not a confidence interval. The threshold in the original protocol concerned browser acceptance on all 100 tasks. It is unresolved because the primary browser control failed. Reported timings include concurrent request latency, not the cost of creating fixtures, detection, review or retries.

| Fault · 20 each | Nonempty DOM report | Exact A | Exact B | Simulated | Style rule |
|---|---:|---:|---:|---:|---:|
| Width or height |20|19|20|20|20|
| Spacing |13|14|12|17|20|
| Font size or line height |10|0|1|1|20|
| Text or background color |20|0|19|19|20|
| Border radius |0|9|0|9|20|

The exact-source lead depends on color. Excluding that category, A recovered 42/80 and B recovered 33/80. B received computed RGB values. The screenshot model had no pixel sampler. All radius regressions were invisible to the DOM report. A single property under test can change the conclusion. Aggregate savings do not establish that a DOM-only workflow is superior.

## Failure log and revised analysis

* Before inference the end-aligned terminal layout hid the change to margin-left. Changed to start alignment. The final 100 captures all differed in PNG bytes at 800 × 600. No inference was done on the discarded version.
* The original browser.js verify stopped at a positive control with equivalent decimal CSS. Two preliminary style checks failed on clean repeats (article, then checkout). No primary score is claimed. No paid calls were repeated. The current styles.js adds a 150 ms wait and records mismatches. We did not identify the underlying cause.
* The subsequent audit.js rebuilds references and compares decoded RGBA plus DOM on both 800 and 620 without a pixel tolerance. It retains clean, equivalent and intentionally wrong controls. Checkout and account had unstable positive controls at 800. These families also showed fresh capture differences versus archived PNGs. We removed **both entire families** from the exploratory browser comparison. Exact text recovery retains all tasks and is computed separately. It can reject equivalent CSS.
* For transparency, before removing those families raw browser passes were 41, 50 and 65, respectively. Five exact-source patches across A and B failed the browser check. See [controls](run/controls.json), [render comparisons](run/checks.json) and [style control](run/styles.json). Scoring labels in summary.json use the field accepted for the criterion named by the enclosing section. Only browserStable and rawBrowserAll use browser acceptance.
* No attempt to pool these measurements with OR01. Fixed model openai/gpt-5.6-luna, reasoning low, limit 512, OpenRouter, eight concurrent requests in each batch. A/B submission order alternated. Chrome 159.0.8154.113 on macOS, Playwright 1.61.1. No model tools or follow-up turns.

## Two example cases

| Stock / color | Reference | Broken |
|---|---|---|
| Computed color exposed to B | ![expected](run/stock-color-before.png) | ![actual](run/stock-color-after.png) |
| Unmeasured border radius | ![expected](run/stock-paint-before.png) | ![actual](run/stock-paint-after.png) |

## Next experiment

Freeze independent component stories before tuning. Include unrelated CSS edits in the same change, generated class names, wrapping, missing keys, dynamic data, breakpoint-specific defects, intentionally changed designs and unchanged controls. Compare a direct Playwright assertion, the computed-style rule, image tools and a hybrid. Measure total time and cost to a reviewed fix, including unsuccessful attempts.
