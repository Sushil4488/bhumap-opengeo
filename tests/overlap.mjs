import {coverage} from '../overlap.mjs'
import assert from 'node:assert/strict'
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]
const a=rect(0,0,10,10)
for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
 const b=rect(i,j,10,10),expected=Math.max(0,10-Math.abs(i))*Math.max(0,10-Math.abs(j))/100
 assert(Math.abs(coverage(a,b)-expected)<1e-9)
}
const L=[[0,0],[10,0],[10,5],[5,5],[5,10],[0,10],[0,0]]
assert.equal(coverage(a,L),.75)
assert.equal(coverage(L,a),1)
assert.equal(coverage(a,L.reverse()),.75)
assert.equal(coverage(L,L),1)
console.log('965 checks passed')
