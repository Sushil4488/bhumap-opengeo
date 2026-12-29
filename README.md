# BhuMap OpenGeo

**How much of your plot falls inside a road outline?**

[Open Plot Studio 2.0.0](https://sushil4488.github.io/bhumap-opengeo/) · [Give feedback](https://github.com/Sushil4488/bhumap-opengeo/issues/new) · [Test notes](QA.md)

Draw a plot and a road, see their overlap in 2D or 3D, and save a one-page English PDF. Works offline after downloading [docs/index.html](docs/index.html). English, हिन्दी and ଓଡ଼ିଆ controls. No sign-in or API key.

[![Two fictional outlines with one third overlap, shown in the 3D viewer](docs/plot-beta.png)](https://sushil4488.github.io/bhumap-opengeo/)

### Try it in a minute

1. Select **Try example** on the satellite map to see a fictional road cover 25% of a plot. Choose **Draw a site** for a 40 × 60 ft example. The road covers 600 of 2,400 sq ft. The 140 sq ft of house footprint is already included.
2. Move a road corner. Choose **View in 3D** and rotate the model or save the PDF.
3. Choose **Satellite map → Start empty** for a separate drawing. Import [the sample plot](docs/plot.geojson) and [the sample road](docs/road.kml) with the two upload buttons. About one third of the L-shaped plot should overlap.

[![Local grid with editable plot, house and road](docs/grid-beta.png)](https://sushil4488.github.io/bhumap-opengeo/)

### What the map can tell you

You supply both boundaries. The percentage uses the plot area as denominator. Results are approximate. The satellite map covers a crop around Bhubaneswar. It cannot identify property lines, approved roads, title or compensation. Heights are illustrative. The separate 3D example uses a fixed rectangular site.

- Import one closed WGS84 polygon per file, no holes, up to 100 corners and 500 KB per layer. Keep both outlines within a 2 km combined diagonal. File order is longitude then latitude. The typed map field takes latitude then longitude.
- Draw the full road width. Select a layer before exporting. File properties and styling are discarded. Download your work before reloading.
- Contains modified Copernicus Sentinel data (2026) via Element 84 Earth Search, S2B_45QUC_20261212_0_L2A, 12 December 2026. Approximate 20 m imagery is for context. MIT covers code. Imagery retains its attribution.

### Report a problem

Try the examples on your phone. In a [GitHub issue](https://github.com/Sushil4488/bhumap-opengeo/issues/new), tell us your device, browser, language, steps, expected result and what happened. Only share fictional examples. Public issues should contain no personal records, real coordinates or identifying screenshots.

### Compare two GeoJSON files

Expand **More tools** for the independent comparison. Try **Shifted plot**. Two equal-area plots share only 60% of A. This view has its own inputs and a 500-corner, 1 MB per-file limit. It estimates coverage using signed triangle intersections.



## Developer guide

**1.0.0 · MIT · Node 22+ · TypeScript**

Check plot geometry and planning records locally. Six functions work with supplied data. No runtime package dependencies. All examples are fictional.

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

## Rebuild the TypeScript core
Use npm ci --ignore-scripts then npm run verify. Run npm run preflight only in a Git checkout. Run `python tests/studio.py` with Playwright and Chromium to check the offline studio.

## Status
Copyright (c) 2026 BhuMap AI. See [MIT licence](LICENSE). To contribute, provide a minimal synthetic case, expected result and a regression test. Keep personal records and credentials out of public issues.

## Browser regression checks

Use Python 3.12 and Playwright 1.62.0. Install with python -m pip install playwright==1.62.0 and python -m playwright install chromium, then run python tests/browser.py. An existing Chromium path can be supplied through CHROMIUM. The hosted workflow covers Node tests and build reproducibility only.

