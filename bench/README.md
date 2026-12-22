# PlayVec Bench

Research preview · package 0.2.0 · dataset OR02

Can a small DOM diff replace two screenshots when a coding model repairs one CSS declaration? This repository contains the OR02 experiment, including browser fixtures, paired inputs, replies and checks. It is a research harness, not a released Playwright plugin.

**Key limitation:** a tailored computed-style rule recovered every original declaration. Two layout families failed clean browser controls. Of the other 90 tasks, image prompts passed 39, DOM prompts passed 47, and the rule passed all 90.

See [measured results](RESULTS.md), [protocol](PROTOCOL.md) and [per-task evidence](run/checks.json). The gallery in the results page uses local files.

## Reproduce without API credits

From this directory, with Python 3.10+ and Node.js 22+:

```sh
python3 score.py --test
node --test test.js
node counts.js
```

The Python command checks the 200 request fingerprints against the saved inputs, recomputes scores, checks the stored summary and runs negative controls. It does not execute browser tests or contact OpenRouter. The JS tests cover matching and patch validation.

To run a new browser check of the saved answers on macOS with Google Chrome installed:

```sh
npm --prefix .. ci --ignore-scripts
mkdir scratch-check
cp run/answers.json scratch-check/
OUT=scratch-check node audit.js
```

For another system, use `npx playwright install chromium` and set `BUNDLED=1` for all browser commands. Font rendering, native controls and environment can change results. The browser rebuilds the reference from source and checks both viewports locally. Compare accepted IDs rather than encoded screenshots across machines.

To regenerate a separate input set and the exploratory style control:

```sh
OUT=scratch-input node browser.js capture
OUT=scratch-input node styles.js
```

Each command uses a new directory or creates new output files. Do not point a browser replay at the archived run. Use a new scratch name for another attempt.

## Optional paid reproduction

Review the generated HTML, PNGs, pricing, protocol and request.py first. Only use synthetic inputs. With OPENROUTER_API_KEY set in the environment, the following commands send 200 requests and may incur charges. No npm lifecycle script calls the API. Set a provider-side spending cap. The local guard checks cumulative reported cost between batches and cannot impose a hard billing limit. An interrupted run preserves attempts and refuses to overwrite them.

```sh
OUT=scratch-input python3 request.py --paid-200
OUT=scratch-input node audit.js
OUT=scratch-input node counts.js --write
OUT=scratch-input python3 score.py --write
```

## Scope

One deliberately edited element per static HTML page. All five mutations within each family target the same bold element. The 20 families share a CSS scaffold. Identifying the right component in a large codebase is outside this benchmark. B compares elements by DOM order and tag. Its report omits unchanged dimensions and does not include text runs, radii or shadows. Empty output means no measured change. It cannot certify visual equality. Every task is presented to the model as defective. No result here measures autonomous discovery or repeated debugging.

The policy labelled fallback is a retrospective selection from the paired calls. It assumes a defect is already known and both reference assets exist. It cannot be triggered by a DOM-only CI check that silently passed. The separate computed-style control was designed after inspecting coverage. It uses the editable properties of this generator and is not an independent holdout.

## Contributing

Please send minimal synthetic cases with deterministic, self-contained CSS. Include an expected clean pair, one localized regression, a second width, a reason simple CSS comparison could fail, and a clear statement of redistribution rights. Do not submit customer screenshots, real user data or secrets. Freeze new tasks before tuning a comparator. Use separate cohorts for new evaluation runs.

## License and data

PlayVec and its benchmark use [Apache-2.0](../LICENSE). The bundled synthetic inputs, browser captures and model replies document the experiment. No third-party application code or model weights are bundled. The license applies only to rights the project can grant. Dependencies retain their respective licenses.
