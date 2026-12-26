import {inspect, evidence} from '../dist/core.js'
import assert from 'node:assert/strict'

// Fictional outline near Bhubaneswar. Positions are longitude first.
const parcel = {
  type: 'Feature',
  properties: {stage:'draft'},
  geometry: {type:'Polygon', coordinates:[[
    [85.82,20.27],[85.8202,20.27],[85.8202,20.2702],[85.82,20.2702],[85.82,20.27]
  ]]}
}
const result = inspect(parcel)
assert(result.area > 460 && result.area < 470)
assert.equal(result.points.length, 5)
assert(evidence(parcel.properties).some(note=>note.includes('Draft')))
console.log('Approximate square metres', result.area.toFixed(2))
console.log(evidence(parcel.properties))
