import {coverage} from '../overlap.mjs'
import assert from 'node:assert/strict'
// Independent oracle. Each histogram is the union of adjacent columns.
// Exact intersection is the sum of the smaller heights at each column.
let seed=123
const rnd=()=> (seed=seed*16807%2147483647)%12+1
function outline(v){
 const p=[[0,0],[v.length,0]]
 for(let i=v.length-1;i>=0;i--)p.push([i+1,v[i]],[i,v[i]])
 p.push([0,0])
 return p.filter((x,i)=>!i||String(x)!==String(p[i-1]))
}
const sum=v=>v.reduce((x,y)=>x+y,0)
for(let i=0;i<250;i++){
 const a=Array.from({length:10},rnd),b=a.map(rnd)
 const shared=sum(a.map((x,j)=>Math.min(x,b[j])))
 const r=outline(a),s=outline(b)
 const transform=v=>v.map(([x,y])=>[85.84+(2*x-y)*.00001,20.27+(x+2*y)*.00001])
 for(let [u,v,t] of [[r,s,shared/sum(a)],[s,r,shared/sum(b)],[r.slice().reverse(),s,shared/sum(a)],[transform(r),transform(s),shared/sum(a)]])assert(Math.abs(coverage(u,v)-t)<1e-7)
}
console.log('PASS 1000 checked fractions for 250 synthetic polygon pairs')
