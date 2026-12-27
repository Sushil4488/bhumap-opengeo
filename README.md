# BhuMap OpenGeo Core

**1.0.0 · MIT · Node 22+ · TypeScript**

Check plot geometry and planning records locally. Six functions work with supplied data. No runtime package dependencies. All examples are fictional.

## Interactive demo 1.5 RC2

[Open the boundary tools](https://sushil4488.github.io/bhumap-opengeo/) or open docs/index.html offline. The TypeScript package remains at 1.0.0.

Choose **English → Compare boundaries → Shifted plot**. The two examples have equal area but different outlines. Orange marks A only, teal marks B only and dark blue marks both. **Smaller plot** shows a 25% decrease. The report uses B minus A and divides by A for percentage change. The overlay does not measure disputed land.

For a file test, resize a fictional plot on the Map tab and save GeoJSON. Open it under GeoJSON to validate it. Use one small, closed WGS84 polygon per file with no holes, longitude first, 3–500 corners and at most 1 MB. Results are approximate. Processing is local. Reports may expose filenames. Use synthetic inputs for public bug reports.

## Original browser demo

Open [the offline lab](dist/BhuMap_OpenGeo_Core_v1.0.html) locally. Change the second road width to 15 and run the check. Expect a 6 m difference. Use fictional records only. The output can repeat any data you paste. No server or Node installation is required for this demo.

## Try it in two minutes

From the extracted project root, run these commands. The built library is included.

~~~sh
npm test
npm run examples
~~~

To see why a proposed width should stay separate from an observed width, save this snippet as demo.mjs at the project root and run node demo.mjs.

~~~js
import { compare } from './dist/core.js'
const plan = {authority:'Example', scope:'East', road:'A',
  date:'2024-02-03', stage:'notified', width:9, unit:'m', ref:'1',
  source:'https://example.org/plan'}
const proposed = {...plan,date:'2025-03-04',stage:'draft',width:12,ref:'2'}
console.log(compare(plan, proposed))
~~~

Expect a 3 m difference and a draft warning. Construction and current legal effect remain unknown.

| Functions | Example | Limits |
|---|---|---|
| inspect, evidence | [Area and references](examples/geometry.mjs) | Single small WGS84 polygon without holes. The Bhubaneswar window is a rough warning only. |
| matchLocality | [Names and aliases](examples/locality.mjs) | Requires explicit alias evidence. No automatic translation. |
| findSheets, review, compare | [Notice and road cases](examples/plans.mjs) | Label and field comparisons only. Use the same scope and cycle. |

Use [type declarations](dist/core.d.ts) for input shapes. No boundary certification, authentication, official directory or real land records included. Review [trial tasks](PILOT.md) before testing.

## Rebuild
Use npm ci --ignore-scripts then npm run verify. Run npm run preflight only in a Git checkout. CI is a draft configuration. No hosted runs claimed.

## Status
Copyright (c) 2026 BhuMap AI. See [MIT licence](LICENSE). To contribute, provide a minimal synthetic case, expected result and a regression test. Send sensitive findings privately to the person who gave you this trial.

## Browser regression checks

Use Python 3.12 and Playwright 1.62.0. Install with python -m pip install playwright==1.62.0 and python -m playwright install chromium, then run python tests/browser.py. An existing Chromium path can be supplied through CHROMIUM. The hosted workflow covers Node tests and build reproducibility only.
