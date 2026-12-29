# OpenGeo Plot Studio 2.0.0 · automated review

Nine suites passed. No independent user sessions or physical device trials have been conducted.

- The first-use suite checks 360, 412, 800 (landscape) and 1440 px in three languages. It checks the 25% example, keyboard panning, dialog focus return, clearing, importing the L-shaped plot and road, the 33.33% result and twelve additional PDF downloads.
- 965 original checks plus 1,000 fractions for 250 generated polygon pairs. The second suite uses an independent column-area calculation and checks reversed orientation, transformation and denominator changes.
- Chromium offline simulations at 320, 390, 768 and 1366 px checked touch editing, two drawing modes, language switching, custom geometry, exports, rotation, grid and studio examples. File round trips included GeoJSON and KML.
- Twelve one-page PDFs generated, parsed and rendered with Poppler. This checks file readability and page count. It does not verify every label.
- At 320, 390 and 1366 px the extra edge suite checked 12 invalid inputs per width, full overlap, touching edges, duplicate entry, over-limit extent, undo and mixed inputs. No HTTP requests observed in those sessions.

## Changes since RC1

RC1 allowed a sample road to be compared with a user's plot. RC2 tracks example status per layer and blocks mixed results and PDF generation on the satellite map. Importing both user layers clears the example flag. Third-party metadata edits can remove the marker.

The independent comparison previously displayed its own percentage on the same page. It now starts collapsed. The sample button no longer reveals the answer. Start empty and duplicate-coordinate feedback help first-time users. Real-device file handling, comprehension and terminology still require independent feedback.

## Run the browser checks

Use Python with Playwright and Chromium installed. Run from the repository root. CHROMIUM can specify a local executable. These scripts write synthetic screenshots and PDF files to the current directory. Keep those outputs out of commits.

```sh
node tests/overlap.mjs
node tests/independent.mjs
python tests/check.py
python tests/map.py
python tests/custom.py
python tests/model.py
python tests/edge.py
python tests/studio.py
python tests/first_use.py
```

The complete editor source is in docs/index.html. Its inline script uses a SHA-256 Content Security Policy. Recompute the script hash after editing. The hosted Node checks and manual browser tests run separately.
