const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('fs')
ctx.eastTest=!!process.env.EAST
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
 const path=Journey.active.paths[0]
 assert(path,JSON.stringify([a,b]))
 routes.push(path.map(([x,y,,jump])=>[x,y,jump]))
 let meters=0,samples=0
 for(const [x,y,,jump] of path){
  if(jump){
   const [g,a,b]=jump,doors=Arcade.groups[g].doors
   assert(dist(player.x,player.y,...doors[a].at)<4)
   const action=g===1?interaction():Arcade.down(doors[a].osm)
   assert.match(action[0],/Спуститися/);action[1]();step(1)
   assert.equal(venue,Arcade.groups[g])
   for(const [tx,ty] of [[doors[b].x,22],[doors[b].x,-90]]){
    while(player.x!==tx||player.y!==ty){
     player.x+=clamp(tx-player.x,-5,5);player.y+=clamp(ty-player.y,-5,5)
     assert(!blocked(player.x,player.y))
    }
   }
   act(/Вийти/);assert.equal(zone,'street')
   assert(dist(player.x,player.y,...doors[b].at)<4)
   meters+=dist(...doors[a].at,...doors[b].at)/16
   console.log('Arcade',g,a,b)
   continue
  }
  const [u,v]=KyivGeo.world([x,y]),dx=u-player.x,dy=v-player.y
  const n=Math.ceil(Math.hypot(dx,dy)/6)
  meters+=Math.hypot(dx,dy)/16
  for(let i=0;i<n;i++){
   player.x+=dx/n;player.y+=dy/n
   assert(!blocked(player.x,player.y),JSON.stringify([station,x,y,player]))
  }
  if((n>0)&&++samples%8===0)Podil.update()
 }
 Podil.update();step()
 return Math.round(meters)
}
const door=i=>Journey.at(Journey.exit(i,Journey.stops[i]))
function startAt(i){
 resetGame(true,i);daySeconds=43200;enter('street',...KyivGeo.world(door(i)));step()
}

const legs=eastTest?[[30,31],[31,32],[29,30],[31,-2],[31,-3],[31,-4],[32,33],[33,34],[34,35],[32,35],[33,-5]]:[[22,21],[21,20],[20,19],[19,18],[18,29],[18,7],[28,18],[28,29],[28,-1],[28,17]]
if(eastTest){assert.equal(KyivGeo.component(door(30)),KyivGeo.component(door(31)));assert.equal(KyivGeo.component(door(31)),KyivGeo.component(door(32)))}
for(const [i,j] of legs){
 startAt(i)
 const target=j<-1?CityMap.matches(['Дитячий','Венеція пляж','Молодіжний','Гашека'][-j-2]).find(t=>t.kind===(j===-5?'Вулиця':'Пляж')):j===-1?CityMap.matches('Басейна вулиця').find(t=>t.kind==='Вулиця'):{station:j,name:names[j],point:door(j)}
 assert(target)
 Journey.build(target,'walk')
 assert(!Journey.active.rail);assert.equal(Journey.active.status,'ok')
 const length=walkPath(Journey.location(),target.point)
 assert(dist(...Journey.location(),...target.point)<3)
 console.log('WALK',i,j,length)
}
assert.equal(CityMap.matches('доступні інтер’єри').length,159)
assert.equal(CityMap.matches('станції метро').length,36)
for(const term of ['вокзали','театри','музеї','кафе','аптеки','супермаркети','ресторани','торгові центри']){
 const items=CityMap.matches(term)
 assert(items.length&&items.every(t=>t.category))
}
$('citySearch').value=''
$('localPlaces').onclick()
assert.equal($('citySearch').value,'Заклади')
$('localPlaces').onclick()
for(const v of places.filter(t=>eastTest?t.eastern:t.central)){
 startAt(v.id)
 const t=CityMap.matches(v.name).find(t=>t.key===v.key)
 assert(t&&t.category,v.name)
 Journey.build(t,'walk');assert(!Journey.active.rail)
 console.log("CHECK",v.key,v.name);const length=walkPath(Journey.location(),t.point)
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
