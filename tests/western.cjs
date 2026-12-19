// Fixture generated in a clean VM of 0.5.1 while leaving Khreshchatyk.
const {boot}=require('./harness.cjs')
const previous=require('./ride-051.json')
const store=new Map([['kyiv.m2.session.1',JSON.stringify(previous)]])
const {run,ctx}=boot(store)
ctx.previous=previous
run(`
assert(Session.resume())
assert.equal(zone,'car');assert.equal(station,18);assert.equal(ride.id,31)
assert.equal(ride.leg.to,19);assert.equal(ride.model.id,previous.trains[31][2])
assert(Math.abs(ride.t-previous.trains[31][1])<.001)
assert.equal(Journey.active.target.name,'Вокзальна')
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
 assert(region)
 for(const e of all)assert.equal(KyivGeo.component(Journey.at(e)),region)
 for(let j=18;j<i;j++)assert.equal(KyivGeo.component(Journey.stops[j])===region,j>=22&&i>=22)
}
console.log('PASS 0.5.1 ride, rolling stock, signs, surface components')
`)
