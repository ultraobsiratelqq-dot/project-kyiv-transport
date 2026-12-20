// Fixture generated in a clean VM of 0.5.2 while leaving Khreshchatyk.
const {boot}=require('./harness.cjs')
const previous=require('./ride-052.json')
const store=new Map([['kyiv.m2.session.1',JSON.stringify(previous)]])
const {run,ctx}=boot(store)
ctx.previous=previous
run(`
assert(Session.resume())
assert.equal(zone,'car');assert.equal(station,18);assert.equal(ride.id,31)
assert.equal(ride.leg.to,19);assert.equal(ride.model.id,previous.trains[31][2])
assert(Math.abs(ride.t-previous.trains[31][1])<.001)
assert.equal(Journey.active.target.name,'Берестейська')
assert.equal(money,previous.money)
assert.equal(JSON.stringify(Session.snapshot().trains.slice(0,31)),JSON.stringify(previous.trains.slice(0,31)))
assert.equal(lines[1].fleet.length,32)
assert.equal(new Set(lines[1].fleet.map(t=>t.model.id)).size,3)
for(const n of redScheme)assert.equal(n.open,n.number>=1&&n.number<=18)
for(let i=18;i<=28;i++){
 assert.equal(stations[i].number,i-10)
 for(const dir of [1,-1]){
  const t=boardInfo(i,dir)
  assert.equal(t.end,dir>0?i===28:i===35)
  if(!t.end)assert.equal(t.dest,dir===1?'Академмістечко':'Лісова')
 }
}
for(let i=21;i<=28;i++){
 const all=Podil.exits.filter(e=>e.station===i)
 const region=KyivGeo.component(Journey.stops[i])
 assert.equal(region,0)
 for(const e of all)assert.equal(KyivGeo.component(Journey.at(e)),region)
 for(let j=18;j<i;j++)assert.equal(KyivGeo.component(Journey.stops[j])===region,true)
}
console.log('PASS 0.5.2 ride, rolling stock, signs, surface components')
`)
run(`
size()
for(const [a,b] of [[28,18],[25,21],[28,0],[17,27],[26,2]]){
 resetGame(false,a);Journey.build(CityMap.stationsList[b],'metro');update(.04,.25);Journey.tick()
 assert.equal(Journey.active.status,'ok');assert.equal(Journey.active.to,b)
}
let count=0
for(let i=25;i<=28;i++){
 resetGame(false,i);enter('hall',0,345)
 for(const o of objects.filter(o=>o.type==='landing')){
  player={x:o.x,y:385};assert(!blocked(player.x,player.y))
  const action=interaction();assert(action[0].endsWith(' '+o.i),action[0]);action[1]()
  assert.equal(transfer.x,o.door.at[0]);assert.equal(transfer.y,o.door.at[1]);transfer=null;count++
 }
}
assert.equal(count,35)
resetGame(false,28)
const t=lines[1].fleet[0]
function advance(){for(const v of trains)updateTrain(v,.25)}
for(let i=0;i<12000&&!(t.s===28&&t.dir===1&&doorsOpen(t));i++)advance()
assert(doorsOpen(t)&&t.s===28&&t.dir===1)
ride=t;car=2312;enter('car',360,0)
for(let i=0;i<110&&ride;i++)advance()
assert(!ride&&zone==='platform'&&doorsOpen(t)&&!blocked(player.x,player.y))
while(t.leg.kind==='stop')advance()
let ticks=0,flips=0
while(t.leg.kind==='turn'&&ticks<400){
 assert(!doorsOpen(t))
 const before=t.dir
 advance();ticks++
 if(t.dir!==before){assert(offset(t,28)>10000&&t.speed===0);flips++}
}
assert.equal(flips,1);assert.equal(ticks,328)
for(let i=0;i<7;i++)advance()
assert(t.s===28&&t.dir===-1&&doorsOpen(t))
console.log('PASS 5 routes, 35 landings, unload and return',ticks/4)
const west=route.slice(lines[1].start,lines[1].start+36)
console.log('Westbound seconds',west[34].start-west[0].duration,'run',west.filter(x=>x.kind==='run').map(x=>x.duration))
`)
