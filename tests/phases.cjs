const {run}=require('./harness.cjs')
run(`
size()
{
function reload(){
 const before=JSON.stringify(Session.snapshot())
 Session.save()
 resetGame(false)
 assert(Session.resume())
 assert.equal(JSON.stringify(Session.snapshot()),before)
}
function flight(from,x,y,to){
 assert.equal(zone,from)
 player={x,y};assert(!blocked(x,y))
 const a=interaction()
 assert(a&&/Ескалатор|На платформу/.test(a[0]),JSON.stringify([from,player,a?.[0]]))
 a[1]()
 const t=transfer.duration/2
 update(.02,t);reload();assert.equal(transfer.left,t)
 update(.02,t+.01);assert.equal(zone,to)
 assert(!blocked(player.x,player.y))
}
resetGame(false,29)
flight('platform',100,-86,'rotunda')
reload()
flight('rotunda',100,-123,'hall')
flight('hall',100,-214,'rotunda')
flight('rotunda',100,123,'platform')
for(const s of [7,18]){
 resetGame(false,s)
 flight('platform',Link.portal(s)-80,70,'link')
 flight('link',-Link.side(s)*1110,74,'platform')
 assert.equal(station,s===7?18:7)
}
for(const id of lines[1].order){
 resetGame(false,id);reload()
 enter('hall',0,345);reload()
 for(const o of objects.filter(o=>o.type==='landing'))assert(!o.door.inOnly)
}
resetGame(false,35)
const line=lines[1],t=line.fleet[0]
const checked=new Set()
for(let sec=0;sec<line.period;sec++){
 for(const v of trains)updateTrain(v,1)
 const {kind,s,to}=t.leg
 const terminalStop=s===28||s===35
 if(kind==='run'&&[30,31].includes(Math.min(s,to))&&East.bridge(East.chain(t))>.9){
  const k=s+'-'+to
  if(checked.has(k))continue
  station=s;ride=t;car=1156;enter('car',135,27)
  const loc=Journey.location()
  reload();assert.equal(ride,t);assert.deepEqual(Journey.location(),loc)
  ride=null;enter('platform',-135,-boardingY(s))
  checked.add(k)
 }
 if(!terminalStop||kind==='run')continue
 const stage=kind==='turn'?(t.speed===0?'reverse':t.dir===t.leg.dir?'away':'return'):terminal(s,t.dir)?(doorsOpen(t)?'alight':t.t<1.4?'arrive':'close'):(doorsOpen(t)?'board':'prepare')
 const k=s+stage
 if(checked.has(k))continue
 station=s;enter('platform',-135,-175);const stateBefore=[t.id,t.index,t.t,t.dir,t.distance,t.speed]
 reload();assert.deepEqual([t.id,t.index,t.t,t.dir,t.distance,t.speed],stateBefore)
 checked.add(k)
}
console.log(Array.from(checked))
assert.equal(checked.size,20)
for(const s of [28,35]){
 const leg=route.findIndex(r=>r.kind==='turn'&&r.s===s)
 resetGame(false,s);locks.clear()
 assert(reserve(line.fleet[0],leg));assert(!reserve(line.fleet[1],leg))
}
resetGame(false,35)
console.log('PASS phase restore, no competing turn')
}
`)
