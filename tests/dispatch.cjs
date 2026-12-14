const fs=require('fs'),vm=require('vm')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8')
vm.runInNewContext('const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));'+read('world')+read('dispatch')+read('passengers')+`
zone='street';let arrivals={},last={},waiting=0,simultaneous=0
for(let i=0;i<36000;i++){
 for(const t of trains){
  const before=t.leg
  updateTrain(t,.1)
  if(t.wait&&waiting++<4)console.log('blocked',i/10,t.id,t.index,Array.from(locks,([k,v])=>[k,v.id]))
  if(t.leg!==before&&t.leg.kind==='stop'){
   let k=platformKey(t.s,t.dir)
   if(last[k]&&Math.abs(i-last[k]-1500)>1)throw Error('headway '+i+' '+last[k])
   if(arrivals[k]&&Math.abs(arrivals[k]-i)>1.01)throw Error('ETA')
   last[k]=i
  }
  if(t.speed&&aperture(t))throw Error('moving doors')
 }
 if(trains.filter(t=>t.speed>0).length>=2)simultaneous++
 for(const t of trains)for(const u of trains)if(t.id!==u.id&&t.dir===u.dir){
  for(const s of [0,1])if(Math.abs(offset(t,s)-offset(u,s))<5770)throw Error('collision')
 }
 if(i%10===0)for(let s of [0,1])for(let dir of [1,-1]){
   const b=boardInfo(s,dir),k=platformKey(s,dir)
   if(!b.at)arrivals[k]=i+b.eta*10
 }
}
console.log({waiting,simultaneous,last})
if(waiting)throw Error('unexpected hold')
locks.delete("P1/1");const t=trains[0];t.t=25.95;const key=route[1].blocks[1];locks.set(key,trains[2]);updateTrain(t,.1)
if(!t.wait||t.speed||t.index!==0)throw Error('signal')
locks.delete(key);updateTrain(t,.1);if(t.wait||t.index!==1)throw Error('release')
`,{console})
