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
 a[1]();step(1.6);assert(!blocked(player.x,player.y))
}
function follow(re){
 const path=Journey.indoorPath()
 assert(path.length)
 for(const [x,y] of path){assert(!blocked(x,y));player={x,y}}
 step();act(re)
}
assert.equal(redScheme.map(n=>n.name).join('|'),'Лісова|Чернігівська|Дарниця|Лівобережна|Гідропарк|Дніпро|Арсенальна|Хрещатик|Театральна|Університет|Вокзальна|Політехнічний інститут|Шулявська|Берестейська|Нивки|Святошин|Житомирська|Академмістечко')
assert.equal(redScheme.filter(n=>!n.open).length,7)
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
for(let i=18;i<=28;i++){
 const key=['27830597','30601076','43383147','182584465','r189398','150632557','park','1363146133','n9688798834','151583167','690517555'][i-18]
 const sight=i===24?CityMap.matches('Парк «Нивки»').filter(t=>t.kind==='Парк').map(t=>[t.name,...t.point])[0]:KyivAtlas.sights.find(v=>v[3]===key)
 assert(sight,key)
 const dest=sight.slice(1,3)
 resetGame(false,i);step();daySeconds=43200
 Journey.build({name:sight[0],point:dest},'walk');step()
 assert.equal(Journey.active.status,'ok')
 follow(/Ескалатор/);follow(/Пройти/);follow(/Вийти/)
 assert.equal(zone,'street')
 settings44.view=.32;step();draw(.04);frame('exit'+i)
 const meters=walkPath(Journey.location(),dest)
 cam={...player};step();draw(.04);frame('local'+i)
 assert(Podil.ready&&Podil.live<=10)
 const entry=Journey.at(Journey.exit(i,dest))
 Journey.build(CityMap.stationsList[i===21?18:21],'metro');step()
 assert.equal(Journey.active.status,'ok')
 console.log(i,sight[0],meters,walkPath(Journey.location(),entry))
 act(/Увійти/);follow(/Купити/);follow(/Прикласти/);follow(/Ескалатор/)
 assert.equal(zone,'platform');assert.equal(station,i)
}
resetGame(true,21);step()
Journey.build(CityMap.stationsList[20],'walk');step()
assert(Journey.active.rail);assert.equal(Journey.active.mode,'metro')
CityMap.choose(CityMap.matches('Старовокзальна вулиця')[0])
assert($('startRoute').disabled)
CityMap.choose(CityMap.stationsList[20])
assert(!$('startRoute').disabled&&$('mode').disabled)
assert(!KyivGeo.contains(-1350,2650))
console.log('PASS isolated surface, eleven districts')
`)
