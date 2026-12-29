# BhuMap OpenGeo

**How much of your plot falls inside a road outline?**

[Open Plot Studio 2.1.0](https://sushil4488.github.io/bhumap-opengeo/) · [Share test feedback](https://github.com/Sushil4488/bhumap-opengeo/issues/new?title=Plot%20Studio%20feedback&body=Use%20fictional%20samples%20only.%20Omit%20private%20details%20and%20real%20locations.%0A%0ADevice%20and%20browser%20%E2%80%93%20%0ALanguage%20%E2%80%93%20%0AExample%20%E2%80%93%20%0AWhat%20I%20tried%20%E2%80%93%20%0AWhat%20I%20expected%20%E2%80%93%20%0AWhat%20happened%20%E2%80%93%20%0AWhat%20was%20confusing%20%E2%80%93%20) · [Node.js guide](#compare-two-geojson-files-in-nodejs) · [Test notes](QA.md)

Draw a plot and a road, see their overlap in 2D or 3D, and save a one-page English PDF. Works offline after downloading [docs/index.html](docs/index.html). English, हिन्दी and ଓଡ଼ିଆ controls. No sign-in or API key.

[![Two fictional outlines with one third overlap, shown in the 3D viewer](docs/plot-beta.png)](https://sushil4488.github.io/bhumap-opengeo/)

### Road widening calculator · [Open in a browser](https://sushil4488.github.io/bhumap-opengeo/impact.html)

Try the **60 → 80 ft** example. With a 40 ft frontage, a 60 ft depth and half the widening on your side, the front strip covers 400 sq ft. The corner preset adds a 5 ft side strip. Its 50 sq ft intersection counts once, so the total is 650 sq ft. The 600 sq ft preset in Draw a site uses a different strip.

Change the share to model a different alignment. The coloured strips assume a rectangular plot directly against the roads. The street symbols are illustrative. Use Print / Save PDF for your figures or Save offline for a fresh copy. This tool does not determine an official alignment, acquisition or permitted building area.

### Three questions to try

| Question | Open this example | Expected result |
|---|---|---|
| How much land would a wider road cover? | Draw a site | 600 of 2,400 sq ft overlap. 1,800 sq ft lie outside the road. |
| Can two plots have equal areas and different boundaries? | More tools → Compare boundaries → Shifted plot | Only 60% of A lies inside B. |
| What happens at a bend in a plot? | Import the L-shaped plot and road below | About 33.33% of the plot overlaps the road. |

These examples use fictional outlines. The user supplies the road and plot. The app does not look up official road proposals.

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

### Test on your phone

Choose your language, open **Try example**, then find the overlap percentage and save the PDF. Can you explain which outline the percentage refers to? [Share what was clear or confusing](https://github.com/Sushil4488/bhumap-opengeo/issues/new?title=Plot%20Studio%20feedback&body=Use%20fictional%20samples%20only.%20Omit%20private%20details%20and%20real%20locations.%0A%0ADevice%20and%20browser%20%E2%80%93%20%0ALanguage%20%E2%80%93%20%0AExample%20%E2%80%93%20%0AWhat%20I%20tried%20%E2%80%93%20%0AWhat%20I%20expected%20%E2%80%93%20%0AWhat%20happened%20%E2%80%93%20%0AWhat%20was%20confusing%20%E2%80%93%20). GitHub issues are public.

### Report a problem

Try the examples on your phone. In a [GitHub issue](https://github.com/Sushil4488/bhumap-opengeo/issues/new), tell us your device, browser, language, steps, expected result and what happened. Only share fictional examples. Public issues should contain no personal records, real coordinates or identifying screenshots.

### Compare two GeoJSON files

Expand **More tools** for the independent comparison. Try **Shifted plot**. Two equal-area plots share only 60% of A. This view has its own inputs and a 500-corner, 1 MB per-file limit. It estimates coverage using signed triangle intersections.



## Compare two GeoJSON files in Node.js

[Download the main branch](https://github.com/Sushil4488/bhumap-opengeo/archive/refs/heads/main.zip) and extract it. From the project root with Node 22+, run the [offline report](examples/plot-report.mjs). It uses the built library included here. No API key or package installation is needed.

~~~sh
node examples/plot-report.mjs
node examples/plot-report.mjs docs/plot.geojson docs/plot.geojson
~~~

The first command runs seven checks and prints a fictional road example with approximately **25%** coverage. The second checks a file against itself and returns **100%**. Replace the second path with a different GeoJSON polygon to compare two outlines. The first file is always the denominator.

To call it from your own .mjs file in the project root, pass parsed GeoJSON objects.

~~~js
import { plotReport } from './examples/plot-report.mjs'
import { readFileSync } from 'node:fs'
const plot = JSON.parse(readFileSync('docs/plot.geojson', 'utf8'))
const layer = JSON.parse(JSON.stringify(plot))
for (const p of layer.coordinates[0]) p[0] += 0.0001
const r = plotReport(plot, layer)
console.log(r.percentOfPlot.toFixed(2), r.coveredM2.toFixed(2), r.warnings)
~~~

The shifted L retains its area but shares about two thirds of the original plot. The result includes plot, covered and outside areas in square metres. Both outlines use one origin so their relative positions are preserved. Passing two separately centred arrays from `inspect()` directly to `coverage()` would lose that separation.

Use one closed 2D WGS84 Polygon per file, longitude first, without holes. The command accepts up to 1 MB per file, 500 corners per polygon and a 2 km combined diagonal. Invalid input exits with a nonzero status. Estimates depend on your outlines and cannot establish a legal boundary or a road approval.

## Portable npm package · 2.1.0

From the repository root with Node 22+ and npm on Linux or macOS, run `node scripts/package-impact.mjs`. It builds a separate tarball, installs it offline in a temporary folder and checks 505 road scenarios and the geometry API. Use `npm install ./bhumap-opengeo-2.1.0.tgz` from the folder containing your downloaded tarball. The root manifest stays private.

~~~js
import { roadImpact, convertArea } from 'bhumap-opengeo'
const result = roadImpact({ frontage:40, depth:60, current:60, proposed:80, share:50, side:5 })
console.log(result.covered, result.outside) // 650, 1750 sq ft
console.log(convertArea(5, 'decimal', 'sqft')) // 2178
~~~

Run `python scripts/test-impact.py` with Playwright and Chromium for browser checks on the calculator.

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
