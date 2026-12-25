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
assert.equal(stations.filter(Boolean).length,40)
assert.equal(lines[0].fleet.length,31);assert.equal(lines[1].fleet.length,32)
assert.equal(Podil.exits.filter(e=>e.station<18).length,110)
assert.equal(Podil.exits.filter(e=>e.station>=18&&e.station<36).length,82)
assert.equal(cars.length,5)
const counts={}
for(let i=0;i<10000;i++){const id=dispatchFleet(1,'M1',(i+.5)/10000)[0].id;counts[id]=(counts[id]||0)+1}
assert.deepEqual(counts,{1:3300,2:3400,4:3300})
console.log('fleet',counts,lines.map(l=>[l.id,l.period,l.headway]))
const initialModels=trains.map(t=>t.model.id)
resetGame(false,35);for(let lap=0;lap<2;lap++){board(1);rideTo(28);board(-1);rideTo(35)}
resetGame(false,18)
board(1);step(40);reload();rideTo(28);board(-1);rideTo(18)
assert.deepEqual(trains.map(t=>t.model.id),initialModels)
for(const i of lines[1].order){
 resetGame(false,i);step();draw(.04)
 const dir=i===28?-1:1
 board(dir);draw(.04);rideTo(along(i,dir))
 enter('hall',0,380);draw(.04)
 if(!surfaceOpen(station))assert.match(interaction()[0],/зачинено/)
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
resetGame(false,0);Journey.build(CityMap.stationsList[28],'metro');step()
assert.equal(Journey.active.status,'ok');assert.equal(Journey.active.to,28)
console.log($('guideTime').textContent,$('guideText').textContent)
board(1);rideTo(7);linkTo(18);board(1);rideTo(28);step()
assert(Journey.active.arrived)
Journey.build(CityMap.stationsList[0],'metro');step()
board(-1);rideTo(18);linkTo(7);board(-1);rideTo(0);step()
assert(Journey.active.arrived)
resetGame(true,20);const initialMoney=money;step();Journey.build(CityMap.stationsList[18],'metro');step()
act(/Увійти/);follow(/Купити/);follow(/Прикласти/);follow(/Ескалатор/)
assert.equal(station,20);assert.equal(money,initialMoney-8)
const legacy={...Session.snapshot(),station:5,trains:Session.snapshot().trains.slice(0,31)}
delete legacy.line;delete legacy.direction
storage.set('kyiv.m2.session.1',JSON.stringify(legacy))
assert(Session.resume());assert.equal(station,5)
assert.deepEqual(Session.snapshot().trains.slice(0,31),legacy.trains)
console.log('PASS legacy checkpoint and M1 payment')
`)
run(`
$('redTrip').onclick();assert.equal(station,18);assert.equal(zone,'platform')
assert.equal(CityMap.matches('метро Хрещатик')[0].station,18)
assert.equal(CityMap.matches('вул. Хрещатик')[0].kind,'Вулиця')
Journey.build(CityMap.stationsList[0],'metro')
CityMap.open();CityMap.choose(CityMap.stationsList[18]);CityMap.render()
assert(!$('mode').disabled);$('cityClose').onclick()
for(const i of [7,18]){
 resetGame(false,i)
 moveTo(Link.portal(i),-80);act(/Сходи/)
 assert.equal(zone,'link')
 moveTo(-Link.side(i)*1110,-74);act(/На платформу/)
 assert.equal(station,i===7?18:7)
}
assert.equal(interchanges[19].open,true)
assert.equal(interchanges[8].open,true)
console.log('PASS M1 launch, map and stairs, open exits and central M3')
`)
