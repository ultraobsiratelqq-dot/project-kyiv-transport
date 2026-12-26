const {ctx,run,nodes}=require('./harness.cjs')
const vm=require('vm'),fs=require('fs')
const storage=ctx.storage=new Map()
ctx.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
ctx.Worker=class{
 constructor(src){
  const self={},worker=vm.createContext({self,atob,importScripts:load})
  function load(file){vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),worker)}
  self.postMessage=data=>this.onmessage({data})
  load(src);this.postMessage=data=>self.onmessage({data})
 }
 terminate(){}
}
for(const id of ['liftPanel','cityMap']){
 nodes[id]??=ctx.document.getElementById(id)
 nodes[id].showModal=function(){this.open=true}
 nodes[id].close=function(){this.open=false}
}
ctx.legacy060=require('./ride-060.json')
ctx.capture=n=>process.env.SHOTS&&fs.writeFileSync('testing/0.6.1/'+n+'.jpg',nodes.world.toBuffer('image/jpeg',92))
ctx.photo=name=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+name+'.jpg',nodes.citySheet.toBuffer('image/jpeg',93))}
run(`
function step(dt=.25){update(.04,dt);Journey.tick()}
function moveTo(x,y){
 assert(!blocked(x,y),[zone,station,x,y,'blocked'].join())
 player={x,y};step()
}
function act(re){
 const a=interaction();assert(a,JSON.stringify([zone,station,player,Journey.indoorTarget()]))
 assert.match(a[0],re);a[1]();step(1.5)
 assert(!blocked(player.x,player.y),JSON.stringify([a[0],player]))
}
function follow(re){
 const path=Journey.indoorPath()
 assert(path.length,'no field '+[zone,station,player.x,player.y,Journey.indoorTarget()])
 for(const pt of path)assert(!blocked(...pt))
 moveTo(...path.at(-1));act(re)
}
function board(dir){
 moveTo(-135,-boardingY(station)*dir)
 for(let j=0;j<520&&!interaction()?.[0].startsWith('У вагон');j++)step(.5)
 act(/У вагон/);assert.equal(zone,'car');assert.equal(ride.dir,dir)
}
function rideTo(stop){
 const stops=[station]
 for(let j=0;j<6600;j++){
  if(doorsOpen(ride)&&station!==stops.at(-1)){
   assert.equal(Math.abs(rank(stops.at(-1))-rank(station)),1);stops.push(station)
   if(station===stop)break
  }
  step(.5)
 }
 assert.equal(station,stop);assert(doorsOpen(ride))
 moveTo(-135,20*ride.dir*doorSide(station));act(/Вийти на платформу/)
 console.log('served',stops.join(' '))
}
function reload(){
 const before=JSON.stringify(Session.snapshot())
 Session.save()
 resetGame(false)
 assert(Session.resume())
 assert.equal(JSON.stringify(Session.snapshot()),before)
}
function linkTo(to){
 const before=[money,tickets]
 follow(/Перехід/)
 assert.equal(zone,'link')
 const dir=Link.side(to)
 assert.equal(Math.sign(player.x),-dir)
 assert(blocked(155,0)&&blocked(-155,0))
 const path=Journey.indoorPath()
 assert(path.length>210)
 for(const point of path)assert(!blocked(...point))
 keys.add(dir===1?'right':'left')
 for(let j=0;j<400&&Math.abs(player.x-dir*1110)>5;j++){
  update(.05);Journey.tick()
  if(j===155){draw(.05);reload();keys.add(dir===1?'right':'left')}
 }
 keys.clear()
 assert(dir*player.x>1080,player.x+'')
 act(/На платформу/)
 assert.equal(zone,'platform');assert.equal(station,to)
 assert.deepEqual([money,tickets],before)
 console.log('walked link to',names[to],path.length)
}

size();settings44.view=.7
const alternate=indexMetro(lineCatalog,transferPlan.map(l=>({...l,open:l.id!=="centre"})))
assert.deepEqual(alternate.path(19,8).map(e=>[e.from,e.to]),[[19,39],[40,8]])
assert.deepEqual(alternate.path(8,19).map(e=>[e.from,e.to]),[[8,40],[39,19]])
assert.equal(metroIndex.path(19,8).length,1)
resetGame(false,18);const old=Session.snapshot();old.trains=old.trains.slice(0,63);const saved=JSON.stringify(old.trains)
Session.restore(old);assert.equal(JSON.stringify(Session.snapshot().trains.slice(0,63)),saved)
for(const i of greenSection){
 resetGame(false,i);step();draw(.04);capture('platform-'+i);reload()
 moveTo(100,95);act(/Ескалатор/)
 if(i===39){
  reload();step(12);assert.equal(zone,'rotunda');draw(.04);capture('rotunda');reload()
  moveTo(100,-123);act(/Ескалатор/);step(12)
 }
 assert.equal(zone,'hall');draw(.04);capture('hall-'+i);reload()
 moveTo(100,-214);act(/Ескалатор/)
 if(i===39){
  reload();step(12);assert.equal(zone,'rotunda');draw(.04);capture('rotunda');reload()
  moveTo(100,123);act(/Ескалатор/);step(12)
 }
 assert.equal(zone,'platform')
 assert(CityMap.matches(names[i]).some(v=>v.station===i))
 assert(samples['arr'+i]&&samples['next'+i])
 if(i===37){
  for(const x of [0,-225,225]){
   enter('hall',x,320)
   const a=interaction();assert.match(a[0],/Підземний перехід/);a[1]();step(.2)
   if(!x)reload()
   step(1.5);assert.equal(zone,'rotunda');draw(.04);capture('upper');reload()
   act(/До кас/);assert.equal(zone,'hall')
  }
 }else if(!surfaceOpen(i)){
  enter('hall',0,380);assert.match(interaction()[0],/зачинено/)
  const cash=money;moveTo(0,-66);act(/До кас/);act(/Назад/);assert.equal(money,cash)
 }
}
for(const e of Podil.exits.filter(e=>e.station>=38)){
 resetGame(true,e.station);enter('street',...e.at);step();draw(.04)
 console.log(e.id,e.station,e.at,blocked(...e.at),interaction()?.[0])
 assert(!blocked(...e.at));act(/Увійти/);assert.equal(zone,'hall')
 const o=objects.find(o=>o.door===e)
 moveTo(o.x,380);act(/Вийти/);assert.equal(zone,'street');assert.deepEqual([player.x,player.y],e.at)
}
for(const [a,b] of [[19,39],[39,19],[8,40],[40,8]]){
 resetGame(false,a);Journey.build(CityMap.stationsList[b],'metro');step();linkTo(b)
}
resetGame(false,36);board(1);step(40);draw(.04);reload();rideTo(41);board(-1);rideTo(36)
resetGame(false,37);board(-1);const same=ride
while(ride&&ride.s!==36)step(1)
step(26);assert(!ride&&zone==='platform')
step(8);assert.equal(same.leg.kind,'turn')
step(40);assert.equal(same.speed,0);assert.equal(same.dir,1)
step(42);assert.equal(same.leg.kind,'stop');assert(doorsOpen(same))
assert(!route.some(l=>l.kind==='turn'&&l.s===38))
for(const leg of [1,0,14,15]){
 const s=JSON.parse(JSON.stringify(legacy060))
 if(leg!==1){s.zone='platform';s.ride=null;s.at={x:-135,y:-175};s.trains[63]=[lines[2].start+leg,6,2]}
 Session.restore(s);assert.equal(station,38)
 if(leg===1){assert.equal(ride.id,63);assert.equal(ride.leg.to,39);assert(Math.abs(ride.t-48)<.001)}
 else assert.equal(trains[63].leg.kind,'stop')
 reload()
}
console.log('PASS 060 migration and Syrets reversal')
resetGame(false,19);Journey.build(CityMap.stationsList[39],'metro');step();linkTo(39)
board(1);rideTo(40);Journey.build(CityMap.stationsList[8],'metro');step();linkTo(8)
for(const [a,b] of [[19,39],[39,19],[8,40],[40,8]]){
 resetGame(false,a);moveTo(Link.portal(a),-80);act(/Сходи/);moveTo(Link.side(b)*1110,-74);act(/На платформу/);assert.equal(station,b)
}
for(const i of [39,40]){
 resetGame(true,i);step();act(/Увійти/);const balance=money
 moveTo(225,280);act(/Купити/);moveTo(0,66);act(/Прикласти/);assert.equal(money,balance-8);assert.equal(tickets,0);assert(player.y<0)
}
for(const [i,id,lon,lat] of pendingGreenDoors)assert(!KyivGeo.contains(...KyivGeo.metres(...KyivGeo.project(lon,lat))))
console.log('PASS green')
`)
