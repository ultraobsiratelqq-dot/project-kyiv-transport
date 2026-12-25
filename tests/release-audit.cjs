const {run}=require('./harness.cjs')
const fs=require('node:fs')
for(const [,file]of fs.readFileSync('dist/index.html','utf8').matchAll(/(?:src|href)="([^"]+)"/g)){
 if(file.startsWith('https://')||file.startsWith('#'))continue
 if(file.startsWith('/')||!fs.existsSync('dist/'+file))throw Error(file)
}
run(`
size()
assert.equal(lines[1].order.length,18);assert.equal(lines[0].order.length,18)
assert.equal(trains.length*cars.length,315)
assert.equal(Podil.exits.length,192)
assert.equal(places.length,159)
assert.equal(CityMap.matches('інтер’єри').length,159)
const missing=[]
for(const v of places){
 const pin=CityMap.matches(v.name).find(t=>t.key===v.key&&t.kind==='Заклад')
 if(!pin||dist(...KyivGeo.world(pin.point),v.x,v.door+42)>1)missing.push([v.key,v.name])
}
console.log('Door markers',places.length,'exceptions',missing)
assert.equal(missing.length,0)
console.log('OSM',osmIndex.keys.length,osmIndex.area,osmIndex.counts.house,osmIndex.build)
for(const name of names)assert(CityMap.matches('метро '+name).some(t=>t.station===names.indexOf(name)))
console.log('PASS streets, venues, station lookup, file paths')
`)
