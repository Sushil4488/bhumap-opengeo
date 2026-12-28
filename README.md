# BhuMap OpenGeo

**What if the road gets wider?** · [Launch Plot Studio](https://sushil4488.github.io/bhumap-opengeo/)

[![Illustrative road extension on a 40 by 60 ft site](docs/studio.png)](https://sushil4488.github.io/bhumap-opengeo/)

Drag the building to rotate the view, or tap Rotate. Use the language menu for English, Hindi or Odia. Switch to 2D to inspect the footprint.

Open the demo or download `docs/index.html` and open it offline. Move the orange handle to 15 ft. On this fictional rectangular site the strip covers 600 sq ft including 140 sq ft of the house footprint. Switch between the schematic plan and isometric view. The assumed 10 ft gap is illustrative. No official map, setback rule or approval is implied.

**Two plots can have the same area and still cover different ground.**

[Try the interactive comparison](https://sushil4488.github.io/bhumap-opengeo/) · [View source](docs/index.html)

[![Synthetic comparison of two equal-area plots with 60 percent overlap](docs/compare.png)](https://sushil4488.github.io/bhumap-opengeo/)

Choose **Shifted plot**. Both outlines have the same area, but only 60% of A lies inside B. Choose **Smaller plot** to see 75% coverage. The denominator is always A.

The browser estimates coverage in a local longitude/latitude plane using signed triangle intersections. Shared square metres use that fraction times the estimated area of A. Use small nearby simple polygons only. Rounding can hide tiny differences. This cannot determine title, encroachment or survey boundaries.

For developers, run `node tests/overlap.mjs` for the comparison examples. The browser extension is separate from the TypeScript 1.0.0 API.

## Developer guide

**1.0.0 · MIT · Node 22+ · TypeScript**

Check plot geometry and planning records locally. Six functions work with supplied data. No runtime package dependencies. All examples are fictional.

## Interactive demo 1.7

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
Use npm ci --ignore-scripts then npm run verify. Run npm run preflight only in a Git checkout. Run `python tests/studio.py` with Playwright and Chromium to check the offline studio.

## Status
Copyright (c) 2026 BhuMap AI. See [MIT licence](LICENSE). To contribute, provide a minimal synthetic case, expected result and a regression test. Keep personal records and credentials out of public issues.

## Browser regression checks

Use Python 3.12 and Playwright 1.62.0. Install with python -m pip install playwright==1.62.0 and python -m playwright install chromium, then run python tests/browser.py. An existing Chromium path can be supplied through CHROMIUM. The hosted workflow covers Node tests and build reproducibility only.
