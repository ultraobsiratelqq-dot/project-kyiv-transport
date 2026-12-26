// Run the real dispatcher in one JavaScript realm to avoid VM boundary costs.
const fs=require('node:fs')
const code=['stations','world','fleet','dispatch'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')
Function('assert','days','const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));\n'+code+';\n('+simulate.toString()+')()')(require('node:assert/strict'),Number(process.argv[2]||7))
function simulate(){
 zone='street'
 const ids=trains.slice(),initial=trains.map(t=>t.leg.start+t.t)
 assert.equal(ids.length,76)
 const data=lines.map(()=>({arr:0,dep:0,turn:0,cycles:0,wait:0,min:Infinity,max:0,sum:0,count:0,drift:0})),last=new Map()
 const strain=new Map(),dt=1
 for(let now=dt;now<=days*86400;now+=dt){
  strain.clear()
  for(const t of trains){
   const d=data[lines.indexOf(t.line)],before=t.leg,expected=nextLeg(t)
   updateTrain(t,dt)
   if(t.wait)d.wait++
   if(t!==ids[t.id]||t.speed&&aperture(t))throw Error('identity or doors')
   const r=t.leg
   if(r!==before){
    assert.equal(t.index,expected)
    if(r.kind==='stop'){
     assert.equal(t.s,before.to)
     if(before.kind==='turn')d.turn++
     else d.arr++
     const key=r.blocks[0],at=now-t.t
     if(last.has(key)){
      const gap=at-last.get(key)
      d.min=Math.min(d.min,gap);d.max=Math.max(d.max,gap);d.sum+=gap;d.count++
     }
     last.set(key,at)
     if(r.s===t.line.first&&r.dir===1)d.cycles++
    }else if(r.kind==='run')d.dep++
   }
   const phase=(initial[t.id]+now)%t.line.period
   const err=Math.abs(r.start+t.t-phase)
   d.drift=Math.max(d.drift,Math.min(err,Math.abs(err-t.line.period)))
   if(r.split&&t.t>=r.duration/2-15){
    const key=r.blocks[1]+'/B'
    assert(locks.get(key)===t&&!strain.has(key));strain.set(key,t)
   }
   for(let j=0;j<r.blocks.length;j++){
    if(j===1&&r.split&&t.t>=r.duration/2+15)continue
    if(r.kind!=='stop'&&j===0&&t.t>=18)continue
    if(r.kind==='run'&&j===2&&t.t<r.duration-35)continue
    const key=r.blocks[j]
    if(locks.get(key)!==t||strain.has(key))throw Error('block or platform collision '+key+' '+now)
    strain.set(key,t)
   }
  }
  if(now%86400===0){
   assert.equal(strain.size,locks.size);assert.equal(trains.length,76)
   console.log(now/86400,JSON.stringify(data.map(d=>({...d,mean:d.sum/d.count}))))
   for(const d of data){assert.equal(d.wait,0);assert(d.drift<1e-5)}
  }
 }
}
