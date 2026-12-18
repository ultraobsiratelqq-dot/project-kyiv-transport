// Fixture generated in a clean VM of 0.5.4 while leaving Khreshchatyk.
const {boot}=require('./harness.cjs')
const previous=require('./ride-054.json')
const store=new Map([['kyiv.m2.session.1',JSON.stringify(previous)]])
const {run,ctx}=boot(store)
ctx.previous=previous
run(`
assert(Session.resume())
assert.equal(zone,'car');assert.equal(station,18);assert.equal(ride.id,31)
assert.equal(ride.leg.to,19);assert.equal(ride.model.id,previous.trains[31][2])
assert(Math.abs(ride.t-previous.trains[31][1])<.001)
assert.equal(Journey.active.target.name,'Академмістечко')
assert.equal(money,previous.money)
assert.equal(JSON.stringify(Session.snapshot().trains.slice(0,31)),JSON.stringify(previous.trains.slice(0,31)))
assert.equal(lines[1].fleet.length,32)
assert.equal(new Set(lines[1].fleet.map(t=>t.model.id)).size,3)
{size()
for(const [a,b] of [[35,28],[28,35],[33,21],[34,20],[32,29],[35,17],[0,33],[2,34]]){
 resetGame(false,a);Journey.build(CityMap.stationsList[b],'metro');update(.04,.25);Journey.tick()
 assert.equal(Journey.active.status,'ok');assert.equal(Journey.active.to,b);assert(Journey.railPath(a,b).length>=2)
}
console.log('PASS eight routes, 054 save')
const l=lines[1],legs=route.slice(l.start,l.start+36)
console.log('west',legs[34].start-legs[0].duration,'length',legs.reduce((n,r)=>n+(r.kind==='run'?r.m:0),0))
resetGame(false,35)
assert.deepEqual(l.order,[35,34,33,32,31,30,29,18,19,20,21,22,23,24,25,26,27,28])
assert.deepEqual(route.slice(l.start).filter(r=>r.kind==='turn').map(r=>r.s),[28,35])
assert.equal(osmIndex.east.roads.length,2)
assert(osmIndex.east.water.length>0&&East.bridge(2000)===1)
assert(l.headway>=150&&l.headway<=160)
let t=l.fleet[0]
function tickEast(){for(const v of trains)updateTrain(v,.25)}
let reversalTicks=0,flips=0
for(let i=0;i<l.period*4;i++){
 let old=t.dir
 if(t.s===35&&t.leg.kind==='turn'){reversalTicks++;assert(!doorsOpen(t))}
 tickEast()
 if(old!==t.dir){assert.equal(t.speed,0);flips++}
}
assert.equal(reversalTicks,328);assert.equal(flips,2)
for(const [a,b] of [[31,32],[32,31],[32,33],[33,32],[33,34],[34,33],[34,35],[35,34]]){
 const leg=route.find(v=>v.s===a&&v.to===b&&v.kind==='run')
 ride=t;station=a;enter('car',0,0);t.leg=leg;t.s=a
 let prev,air,total=0
 for(let k=0;k<=leg.duration*4;k++){
  t.t=k/4;motion(t)
  const point=Journey.location(),sky=East.field(t)
  if(prev){
   const delta=Math.hypot(point[0]-prev[0],point[1]-prev[1]);assert(delta<6);total+=delta
   assert(Math.abs(air-sky)<.055)
  }
  if(a>=30&&b>=30){assert.equal(sky,1);assert.equal(tunnelField(),0)}
  prev=point;air=sky
 }
 assert(total>850)
 console.log(a,b,total.toFixed(1),air)
}
ride=null;resetGame(false,35)
for(let i=0;i<l.period*4&&!(t.s===35&&t.dir===-1&&doorsOpen(t));i++)tickEast()
assert(t.s===35&&t.dir===-1&&doorsOpen(t))
ride=t;car=0;enter('car',-135,25)
for(let i=0;i<110&&ride;i++)tickEast()
assert(!ride&&zone==='platform'&&doorsOpen(t)&&!blocked(player.x,player.y))
for(let i=0;i<520&&!(t.s===35&&t.dir===1&&doorsOpen(t));i++)tickEast()
assert(t.s===35&&t.dir===1&&doorsOpen(t))
console.log('PASS Lisova reversal with unloading and boarding')
console.log('PASS continuous positions and audio fields both ways')
}`)
