// Local GeoJSON comparison. Run with Node 22+ or import plotReport.
import { readFileSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { inspect } from '../dist/core.js'
import { coverage } from '../overlap.mjs'

function readLayer(input) {
  const { area, warnings } = inspect(input)
  const feature = input.type === 'FeatureCollection' ? input.features[0] : input
  const polygon = feature.type === 'Feature' ? feature.geometry : feature
  return { area, warnings, ring: polygon.coordinates[0] }
}

export function plotReport(plot, layer) {
  const a = readLayer(plot)
  const b = readLayer(layer)
  // inspect() centres each outline separately. Keep their actual separation.
  const [lon, lat] = a.ring[0]
  const metres = Math.PI * 6371008.8 / 180
  const east = metres * Math.cos(lat * Math.PI / 180)
  const project = ([x, y]) => [(x - lon) * east, (y - lat) * metres]
  const A = a.ring.map(project)
  const B = b.ring.map(project)
  const span = i => {
    const values = [...A, ...B].map(p => p[i])
    return Math.max(...values) - Math.min(...values)
  }
  if (Math.hypot(span(0), span(1)) > 2000) throw Error('Combined extent exceeds 2 km')
  const fraction = coverage(A, B)
  return {
    approximate: true,
    plotM2: a.area,
    coveredM2: a.area * fraction,
    outsideM2: a.area * (1 - fraction),
    percentOfPlot: fraction * 100,
    warnings: { plot: a.warnings, layer: b.warnings }
  }
}

function example() {
  // Fictional rectangles near Bhubaneswar. One step is 0.0001 degrees.
  const box = (x, y, w, h) => ({
    type: 'Polygon',
    coordinates: [[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]
      .map(([u,v]) => [85.82 + u/10000, 20.27 + v/10000])]
  })
  const plot = box(0,0,10,10)
  const road = box(-1,-1,12,3.5)
  const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-7)
  const result = plotReport(plot, road)
  near(result.percentOfPlot, 25)
  near(result.coveredM2 + result.outsideM2, result.plotM2)
  near(plotReport(plot, box(4,0,10,10)).percentOfPlot, 60)
  near(plotReport(plot, box(10,0,1,1)).percentOfPlot, 0)
  near(plotReport(plot, box(11,0,10,10)).percentOfPlot, 0)
  near(plotReport(plot, plot).percentOfPlot, 100)
  assert.throws(() => plotReport(plot, box(500,0,1,1)), /2 km/)
  return result
}

function load(path) {
  const file = statSync(path)
  if (!file.isFile() || file.size > 1000000) throw Error('Expected a file up to 1 MB')
  return JSON.parse(readFileSync(path, 'utf8'))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2)
    if (args.length !== 0 && args.length !== 2)
      throw Error('Usage: node examples/plot-report.mjs [plot.geojson layer.geojson]')
    const report = args.length ? plotReport(load(args[0]), load(args[1])) : example()
    console.log(JSON.stringify(report, null, 2))
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid JSON' : error.message)
    process.exitCode = 1
  }
}
