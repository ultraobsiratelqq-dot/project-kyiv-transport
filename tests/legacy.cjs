const {run,ctx}=require('./harness.cjs')
for(let i=0;i<6;i++){
 ctx.saved=require('./ride-05'+i+'.json')
 run(`{
 resetGame(false)
 const at=saved.trains[31][1],model=saved.trains[31][2]
 Session.restore(JSON.parse(JSON.stringify(saved)))
 assert.equal(zone,'car');assert.equal(ride.id,31)
 assert.equal(ride.s,saved.order?18:21)
 assert.equal(ride.leg.to,saved.order?19:20)
 assert.equal(ride.model.id,model)
 assert(Math.abs(ride.t-at)<.001)
 assert.deepEqual(route.filter(r=>r.kind==='turn').map(r=>r.s),[17,0,28,35,41,36])
 }`)
 console.log('PASS 0.5.'+i)
}
