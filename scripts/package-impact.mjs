// From repository root, run node scripts/package-impact.mjs with Node 22+ and npm.
// Builds a local tarball in a new temporary folder. No registry uploads.
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const root = mkdtempSync(join(tmpdir(), 'opengeo-'))
const pkg = join(root, 'pkg')
const check = join(root, 'consumer')
mkdirSync(join(pkg, 'dist'), { recursive:true })
mkdirSync(check)
for (const f of ['dist/core.js','dist/core.d.ts','LICENSE','overlap.mjs'])
  copyFileSync(f, join(pkg, f))
const write = (file, data) => writeFileSync(join(pkg,file), data)
write('package.json', `{
  "name":"bhumap-opengeo","version":"2.1.0","repository":{"type":"git","url":"git+https://github.com/Sushil4488/bhumap-opengeo.git"},
  "description":"Offline plot geometry, road scenarios and GeoJSON overlap",
  "type":"module","license":"MIT","engines":{"node":">=22"},
  "exports":{".":{"types":"./index.d.ts","import":"./index.js"}},
  "types":"./index.d.ts","files":["dist","index.js","index.d.ts","impact.js","overlap.mjs","report.js"]
}
`)
write('README.md', `# BhuMap OpenGeo · 2.1.0

Install the local tarball on Node 22+ with npm install ./bhumap-opengeo-2.1.0.tgz. ESM only. No runtime dependencies.

~~~js
import {roadImpact, convertArea, plotReport} from 'bhumap-opengeo'
const r=roadImpact({frontage:40,depth:60,current:60,proposed:80,share:50,side:5})
console.log(r.covered, r.outside, r.corner) // 650, 1750, 50 sq ft
console.log(convertArea(5,'decimal','sqft')) // 2178
~~~

Use feet and a rectangular plot directly adjoining the existing front road. Share is the percentage of added width entering the plot, 0–100. Side is an additional perpendicular strip in feet. Strips stop at plot edges. Dimensions 1–10000, widths 0–10000. Proposed width must equal or exceed current width. No setbacks, gaps, compensation or planning approval inferred.

plotReport(plot, layer) accepts two parsed WGS84 GeoJSON polygons, one simple closed ring each, longitude first, up to 500 corners per polygon, combined extent up to 2 km. Returns approximate square metres, percentOfPlot and warnings. Review warnings and verify inputs. All samples are fictional.
`)
write('impact.js', `const factors={sqft:1,decimal:435.6,acre:43560,m2:1/0.09290304}
export function convertArea(value,from,to){
 if(!Object.hasOwn(factors,from)||!Object.hasOwn(factors,to)||!Number.isFinite(value)||value<0)throw RangeError('Invalid area or unit')
 const result=value*factors[from]/factors[to]
 if(!Number.isFinite(result))throw RangeError('Area out of range')
 return result
}
export function roadImpact({frontage,depth,current,proposed,share,side=0}){
 const values=[frontage,depth,current,proposed,share,side]
 if(!values.every(n=>Number.isFinite(n)&&n>=0&&n<=10000)||frontage<1||depth<1||share>100||current>proposed)throw RangeError('Invalid dimensions, road widths or share')
 const frontStrip=Math.min(depth,(proposed-current)*share/100)
 const sideStrip=Math.min(frontage,side)
 const total=frontage*depth
 const corner=frontStrip*sideStrip
 const covered=Math.min(total,frontStrip*frontage+sideStrip*(depth-frontStrip))
 return {total,frontStrip,sideStrip,corner,covered,outside:total-covered,percent:100*covered/total}
}
`)
write('report.js', `import { inspect } from './dist/core.js'
import { coverage } from './overlap.mjs'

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

`)
write('index.js', `export * from './dist/core.js'
export {plotReport} from './report.js'
export {roadImpact,convertArea} from './impact.js'
`)
write('index.d.ts', `export * from './dist/core.js'
export type Unit='sqft'|'m2'|'decimal'|'acre'
export function convertArea(value:number,from:Unit,to:Unit):number
export function roadImpact(input:{frontage:number,depth:number,current:number,proposed:number,share:number,side?:number}):{total:number,frontStrip:number,sideStrip:number,corner:number,covered:number,outside:number,percent:number}
export function plotReport(plot:unknown,layer:unknown):{approximate:boolean,plotM2:number,coveredM2:number,outsideM2:number,percentOfPlot:number,warnings:{plot:string[],layer:string[]}}
`)
writeFileSync(join(check,'test.mjs'), `import {convertArea,roadImpact,plotReport,compare,inspect} from 'bhumap-opengeo'
import assert from 'node:assert/strict'
for(let i=0;i<=100;i++)for(const side of [0,1,5,40,60]){
 const r=roadImpact({frontage:40,depth:60,current:60,proposed:80,share:i,side})
 assert(Math.abs(r.outside-(40-Math.min(40,side))*(60-i/5))<1e-8)
 assert.equal(r.total,r.outside+r.covered)
}
assert.equal(convertArea(5,'decimal','sqft'),2178)
assert.equal(convertArea(1,'acre','sqft'),43560)
assert.throws(()=>roadImpact({}))
assert.throws(()=>convertArea(-1,'acre','sqft'))
const a={type:'Polygon',coordinates:[[[85.82,20.27],[85.821,20.27],[85.821,20.271],[85.82,20.27]]]}
assert.equal(plotReport(a,a).percentOfPlot,100)
assert.equal(typeof compare,'function')
assert(inspect(a).area>0)
console.log('PASS 505 scenarios, conversion, errors, core and report')
`)
const html = readFileSync('docs/impact.html','utf8')
const engine = readFileSync(join(pkg,'impact.js'),'utf8').replaceAll('export function','function')
if (!html.includes(engine)) throw Error('Browser and package formulas differ')
const npm = (cwd,args) => execFileSync('npm', [...args,'--ignore-scripts','--offline'], {cwd,encoding:'utf8'})
const archive = join(pkg, JSON.parse(npm(pkg,['pack','--json']))[0].filename)
npm(check,['install','--no-audit','--no-fund',archive])
execFileSync(process.execPath,['test.mjs'],{cwd:check,stdio:'inherit'})
console.log('Verified archive',archive)
