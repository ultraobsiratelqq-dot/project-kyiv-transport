const {run}=require('./harness.cjs')
run(`
size()
{
const line=lines[2]
assert.deepEqual(line.order,[36,37,38,39,40,41])
assert.deepEqual(lines.map(l=>l.fleet.length),[31,32,13])
assert.equal(line.period,1992)
assert.equal(line.headway,1992/13)
assert.equal(line.fleet.reduce((n,t)=>n+cars.length,0),65)
assert.deepEqual([...new Set(line.fleet.map(t=>t.model.id))].sort(),[2,4,5])
assert.equal(greenPlan.filter(n=>!n.open).length,10)
assert.equal(Podil.exits.length,198)
assert.equal(places.length,159)
assert.equal(osmIndex.counts.house,18167)
assert.equal(Math.round(osmIndex.area/10),6681073)
assert(!surfaceOpen(36)&&!surfaceOpen(37))
for(const l of route.filter(l=>l.split)){
 resetGame(false,l.s)
 const t=line.fleet[0]
 // Advance the full timetable, then restore before, inside and after the overlap.
 for(const delta of [-16,0,16]){
  const target=l.start+l.split+delta
  const gap=(target-t.leg.start-t.t+line.period)%line.period
  update(.04,gap)
  assert.equal(t.leg,l)
  const snap=Session.snapshot()
  Session.restore(snap)
  assert.equal(locks.get(l.blocks[1])===t,delta<15)
  assert.equal(locks.get(secondBlock(l))===t,delta>=-15)
  if(delta===-16){
   assert(!locks.has(secondBlock(l)))
   const before=t.t
   locks.set(secondBlock(l),line.fleet[1])
   updateTrain(t,2)
   assert(t.wait&&t.t===before&&t.speed===0)
   locks.delete(secondBlock(l))
  }
 }
}
console.log('PASS northwest load, block protection, world totals')
}
`)
