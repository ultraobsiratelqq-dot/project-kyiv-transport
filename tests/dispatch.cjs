const fs=require('fs'),vm=require('vm'),assert=require('node:assert')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8')
vm.runInNewContext(`
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
`+['stations','world','fleet','dispatch','passengers'].map(read).join('\n')+`
zone='street'
const keys=stations.flatMap(s=>s.tracks.map(d=>[s.id,d]))
let events=0,held=0,prev={},endTimes={},prediction={}
console.log(period,lines.map(l=>[l.headway,l.fleet.length]))
for(const [s,d] of keys){
 const g=groups.get(s+'/'+d)
 console.log(s,d,g.boarding.length,g.leaving.length,g.through.length)
 assert(terminal(s,d)?g.through.length===0:g.through.length>=Math.round(20*stations[s].load))
 assert(new Set(g.through.map(x=>x.id)).size===g.through.length)
}
const tick=.25
for(let i=1;i<=36000;i++){
 for(const t of trains){
  const before=t.leg
  updateTrain(t,tick)
  if(t.wait){held++;if(held<4)console.log(t.id,t.leg,t.t)}
  if(t.leg!==before&&t.leg.kind==='stop'){
   events++
   let k=platformKey(t.s,t.dir)
   if(prev[k])assert(Math.abs(i*tick-prev[k]-t.line.headway)<=tick+.001)
   if(prediction[k])assert(Math.abs(prediction[k]-i*tick)<=tick+.001)
   prev[k]=i*tick
  }
  if(t.speed)assert(!aperture(t))
  assert(!doorsOpen(t)||t.speed===0)
 }
 const blocks=new Set()
 for(const t of trains){
  for(const s of stations){if(!s)continue
   if(Math.abs(offset(t,s.id))>5850)continue
   const key=platformKey(s.id,t.dir)
   assert(!blocks.has(key),'collision '+key)
   blocks.add(key)
  }
 }
 if(i%20===0)for(let [s,d] of keys){
  const info=boardInfo(s,d)
  if(!info.at)prediction[platformKey(s,d)]=i*tick+info.eta
 }
}
console.log({events,held})
assert.equal(held,0)
resetDispatch()
let t=trains[0];t.t=25.95;const key=route[1].blocks[1];locks.set(key,trains[2]);updateTrain(t,.1)
assert(t.wait&&!t.speed&&!t.index)
locks.delete(key);updateTrain(t,.1);assert(!t.wait&&t.index===1)
`,{console,assert})
