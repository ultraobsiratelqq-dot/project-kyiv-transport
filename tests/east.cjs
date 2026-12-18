const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('fs')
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
for(const [i,key] of [[29,'44631098'],[30,'n7666743895'],[31,'n4185923122']]){
 resetGame(false,i);step();daySeconds=43200
 const sight=KyivAtlas.sights.find(t=>t[3]===key),dest=sight.slice(1,3)
 Journey.build({name:sight[0],point:dest},'walk');step()
 assert.equal(Journey.active.status,'ok')
 if(i===29){
  follow(/Ескалатор/);assert.equal(zone,'rotunda')
  draw(.03);frame('rotunda');Session.save();assert(Session.resume());assert.equal(zone,'rotunda');step()
  follow(/Ескалатор/)
 }else follow(/Сходи/)
 assert.equal(zone,'hall');follow(/Пройти/);follow(/Вийти/)
 assert.equal(zone,'street')
 settings44.view=.48;step();draw(.04);frame('exit'+i)
 const meters=walkPath(Journey.location(),dest)
 cam={...player};step();draw(.04);frame('local'+i)
 const entry=Journey.at(Journey.exit(i,dest))
 Journey.build(CityMap.stationsList[28],'metro');step()
 console.log(i,sight[0],meters,walkPath(Journey.location(),entry))
 act(/Увійти/);follow(/Купити/);follow(/Прикласти/)
 if(i===29){follow(/Ескалатор/);assert.equal(zone,'rotunda');follow(/Ескалатор/)}
 else follow(/Сходи/)
 assert.equal(zone,'platform');assert.equal(station,i)
 if(i===30){
  assert(blocked(0,0));assert(player.y<0)
  Journey.build(CityMap.stationsList[31],'metro');step()
  follow(/Сходи/);follow(/Сходи/);assert(player.y>0)
 }
}
console.log('PASS three east exits and returns')
`)
