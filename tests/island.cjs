const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('node:fs')
ctx.shot=key=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+key+'.jpg',nodes.world.toBuffer('image/jpeg',90))}
run(`
size()
assert.equal(places.filter(v=>v.eastern).length,34)
assert.equal(new Set(places.filter(v=>v.eastern).map(v=>v.osm)).size,34)
assert(CityMap.matches('пляжі').length>=3)
assert(CityMap.matches('Гашека').some(v=>v.kind==='Вулиця'))
assert(CityMap.matches('ринки').length>0)
for(const i of [30,31,32,33,34,35]){
 resetGame(true,i);daySeconds=43200;settings44.view=.58
 const d=Journey.at(Journey.exit(i,Journey.stops[i]))
 assert.equal(KyivGeo.component(d),KyivGeo.component(Journey.stops[i]))
 enter('street',...KyivGeo.world(d))
 for(let j=0;j<90;j++){
  update(.05)
  for(const a of motors)assert(!geoTraffic.obstructed(a,a.length))
 }
 draw(.04);shot('street'+i)
 assert(Podil.live<=10)
 console.log(i,Podil.live,walkers.length,motors.length)
 if(i===30||i===31)for(const z of ['platform','hall']){
  enter(z,0,z==='platform'?i===30?360:0:-225)
  for(const t of [43200,82800]){
   daySeconds=t;for(let k=0;k<8;k++)update(.05)
   draw(.04);shot(z+i+'-'+t)
  }
 }
}
for(const v of places.filter(v=>v.eastern&&['hotel','bazaar','mall'].includes(v.kind))){
 resetGame(true,v.id);daySeconds=43200
 enter('street',v.x,v.door+42);update(.05);interaction()[1]();update(.04,1)
 assert.equal(venue,v);for(let n=0;n<22;n++)update(.04);draw(.04);shot('indoor'+v.key)
}
`)
