const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('fs')
const routes=ctx.routes=[]
ctx.frame=name=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+name+'.jpg',nodes.world.toBuffer('image/jpeg',92))}
run(fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
class Worker{
 postMessage(req){this.onmessage({data:solve(req)})}
 terminate(){}
}
function step(n=.25){update(.04,n);Journey.tick()}
function act(re){
 const a=interaction()
 assert(a&&re.test(a[0]),JSON.stringify([station,zone,player,a?.[0],re.source,Journey.indoorTarget()]))
 a[1]();if(transfer?.duration>=10){const duration=transfer.duration;step(duration/2);draw(.03);frame('escalator');assert(transfer);step(duration/2+.1)}else step(1.6);assert(!blocked(player.x,player.y))
}
function follow(re){
 const path=Journey.indoorPath()
 assert(path.length,JSON.stringify([station,zone,player,Journey.indoorTarget()]))
 for(const [x,y] of path){assert(!blocked(x,y));player={x,y}}
 step();act(re)
}
assert.equal(redScheme.map(n=>n.name).join('|'),'Лісова|Чернігівська|Дарниця|Лівобережна|Гідропарк|Дніпро|Арсенальна|Хрещатик|Театральна|Університет|Вокзальна|Політехнічний інститут|Шулявська|Берестейська|Нивки|Святошин|Житомирська|Академмістечко')
assert.equal(redScheme.filter(n=>!n.open).length,0)
for(const n of redScheme)assert.equal(names.includes(n.name),n.open)
size()
settings44.rate=1
function walkPath(a,b){
 const path=solve({pairs:[[a,b]]}).paths?.[0]
 assert(path,JSON.stringify([a,b]))
 routes.push(path.map(([x,y])=>[x,y]))
 let meters=0
 for(const [x,y,,jump] of path){
  assert(!jump)
  const [u,v]=KyivGeo.world([x,y]),dx=u-player.x,dy=v-player.y
  const n=Math.ceil(Math.hypot(dx,dy)/6)
  meters+=Math.hypot(dx,dy)/16
  for(let i=0;i<n;i++){
   player.x+=dx/n;player.y+=dy/n
   assert(!blocked(player.x,player.y),JSON.stringify([station,x,y,player]))
  }
  Podil.update()
 }
 step()
 return Math.round(meters)
}
const door=i=>Journey.at(Journey.exit(i,Journey.stops[i]))
function startAt(i){
 resetGame(true,i);daySeconds=43200;enter('street',...KyivGeo.world(door(i)));step()
}
startAt(28)
let walked=0
for(let i=28;i>22;i--){
 const from=Journey.location(),to=door(i-1)
 Journey.build({name:names[i-1],station:i-1,point:to},'walk')
 assert(!Journey.active.rail);assert.equal(Journey.active.status,'ok')
 const length=walkPath(from,to)
 assert(dist(...Journey.location(),...to)<3)
 console.log(names[i],names[i-1],length)
 walked+=length
}
console.log('Via all seven entrances',walked)
startAt(28)
console.log('Direct walk',walkPath(Journey.location(),door(22)))
assert.equal(CityMap.matches('доступні інтер’єри').length,159)
assert.equal(CityMap.matches('станції метро').length,36)
for(const term of ['кафе','аптеки','супермаркети','ресторани','торгові центри']){
 const items=CityMap.matches(term)
 assert(items.length&&items.every(t=>t.category))
}
$('citySearch').value=''
$('localPlaces').onclick()
assert.equal($('citySearch').value,'Заклади')
$('localPlaces').onclick()
for(const v of places.filter(t=>t.building&&!t.central&&!t.eastern)){
 startAt(v.id)
 const t=CityMap.matches(v.name).find(t=>t.key===v.key)
 assert(t&&t.category,v.name)
 Journey.build(t,'walk');assert(!Journey.active.rail)
 const length=walkPath(Journey.location(),t.point)
 act(/Увійти/);assert.equal(venue,v)
 for(let level=1;level<=v.floors;level++){
  assert.equal(floorNo,level)
  draw(.03)
  const at={...player}
  Session.save();resetGame(false);assert(Session.resume())
  assert.equal(venue,v);assert.deepEqual(player,at);assert.equal(floorNo,level)
  for(let j=0;j<20;j++){assert(!blocked(player.x,player.y-2));player.y-=2}
  if(level<v.floors){
   const f=objects.find(o=>o.type==='flight'&&o.to===level+1)
   player={x:f.x,y:f.y+f.h/2+28}
   assert(!blocked(player.x,player.y));act(/Сходи|Ескалатор/)
  }
 }
 while(floorNo>1){
  const f=objects.find(o=>o.type==='flight'&&o.to===floorNo-1)
  player={x:f.x,y:f.y+f.h/2+28}
  assert(!blocked(player.x,player.y));act(/Сходи|Ескалатор/)
 }
 player={x:0,y:bounds[1]-64};act(/Вийти/)
 assert.equal(zone,'street');assert(dist(...Journey.location(),...t.point)<1)
 console.log('PASS',v.id,v.name,v.floors,length)
}
`)
if(process.env.ROUTES)fs.writeFileSync(process.env.ROUTES,JSON.stringify(routes))
