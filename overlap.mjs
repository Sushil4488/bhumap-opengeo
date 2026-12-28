// MIT • BhuMap AI. Inputs are validated closed 2D simple rings.
// Signed triangles partition each ring algebraically. Clip each pair
// to a convex intersection before summing the signed contributions.
export function coverage(a,b){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
 const fan=p=>p.slice(2,-1).map((r,i)=>[p[0],p[i+1],r]).filter(t=>cross(...t)!==0)
 const A=fan(a),B=fan(b)
 const denom=A.reduce((s,t)=>s+cross(...t),0)
 let sum=0
 for(const t of A)for(const u of B){
  let poly=t,sign=Math.sign(cross(...u))
  for(let i=0;i<3&&poly.length;i++){
   const side=p=>sign*cross(u[i],u[(i+1)%3],p),out=[]
   let p=poly.at(-1),d=side(p)
   for(const q of poly){
    let e=side(q)
    if((d<0)!==(e<0))out.push(p.map((v,j)=>v+(q[j]-v)*d/(d-e)))
    if(e>=0)out.push(q)
    p=q;d=e
   }
   poly=out
  }
  for(let j=2;j<poly.length;j++)sum+=sign*cross(poly[0],poly[j-1],poly[j])
 }
 const f=Math.abs(sum/denom)
 if(!Number.isFinite(f)||f>1.000001)throw Error('Unstable geometry')
 return Math.min(1,f)
}
