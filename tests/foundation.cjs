const fs=require('node:fs'),strict=require('node:assert/strict')
const {run}=require('./harness.cjs')
run(`
{
 assert.equal(stations.filter(Boolean).length,40)
 assert.equal(lines.length,3)
 assert.equal(greenPlan.length,16)
 for(const s of greenPlan){
  assert.equal(s.id,35+s.number)
  if(s.number>=3&&s.number<=6){assert(lineOf(s.id)&&mapNodes[s.id]);continue}
  assert(!surfaceOpen(s.id)&&!lineOf(s.id)&&!metroIndex.path(18,s.id))
  assert.equal(Journey.build({station:s.id,kind:"М3"},"metro"),false)
  assert(!CityMap.stationsList[s.id]&&!mapNodes[s.id])
 }
 assert.equal(interchanges[19].to,'Золоті ворота')
 assert.equal(interchanges[8].to,'Палац спорту')
 assert(interchanges[19].open&&interchanges[8].open)
 assert.equal(metroIndex.path(35,0)[0].from,18)
 assert.equal(metroIndex.path(0,35)[0].from,7)
 assert.throws(()=>indexMetro([{id:'X',order:[1,1]}],[]))
 assert.throws(()=>indexMetro(lineCatalog,[{id:'bad',ends:[8,42],open:true,length:1}]))
 assert.equal(new Set(trains.map(t=>t.key)).size,68)
 for(const value of Object.values(samples)){
  const decoded=pcmBytes(value),expected=atob(value)
  assert.equal(decoded.length,expected.length)
  for(let i=0;i<decoded.length;i++)if(decoded[i]!==expected.charCodeAt(i))throw Error('audio')
 }
 console.log('PCM payloads',Object.keys(samples).length,new Set(Object.values(samples)).size)
 FrameStats.frame(0)
 for(let i=1;i<=600;i++)FrameStats.frame(i*20)
 assert(FrameStats.report().includes('1% low 50.0'))
 FrameStats.frame(12567)
 assert(FrameStats.report().includes('Пік 567.0'))
 assert(FrameStats.report().includes('1% low 9.0'))
 resetGame(false,30)
 assert(Comfort.details().includes('Потяги 68'))
 console.log('PASS closed registry, audio identity and stalls')
}
`)
// Test-only fictitious line, outside the reserved ID range. Never included in dist.
const read=f=>fs.readFileSync('dist/'+f+'.js','utf8')
const fixture=`
for(let i=72;i<76;i++)stations[i]={id:i,name:'Fixture '+i,meters:i===73?3400:1500,dwell:26}
lineCatalog.push({id:'TEST',turn:80,order:[72,73,74,75]})
transferPlan.forEach(l=>l.open=false)
transferPlan.push({id:'testA',ends:[19,72],open:true,length:2000},{id:'testB',ends:[8,75],open:true,length:1500})
`
Function('assert','const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));\n'+read('stations').replace('const metroIndex=',fixture+'const metroIndex=')+'\n'+read('world')+'\n'+read('fleet')+'\nmetroPlans.TEST=metroPlans.M3;\n'+read('dispatch')+`
zone='street'
assert.equal(lines.length,4)
assert.equal(metroIndex.path(18,0).length,2)
assert.equal(nextGoal(18,0),19)
assert.equal(nextGoal(0,18),8)
assert.equal(new Set(trains.map(t=>t.key)).size,trains.length)
assert.equal(lines[2].fleet[0].id,63)
assert.equal(lines[1].period,4978);assert.equal(lines[0].period,4768)
for(let i=0;i<7200;i++)for(const t of trains){
 updateTrain(t,1)
 assert(!t.wait&&lineOf(t.s)===t.line)
}
console.log('PASS fixture',trains.length,lines[2].period,lines[2].headway)
`)(strict)
