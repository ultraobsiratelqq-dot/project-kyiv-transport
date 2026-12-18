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
 moveTo(-135,-171*dir)
 for(let j=0;j<470&&!interaction()?.[0].startsWith('У вагон');j++)step(.5)
 act(/У вагон/);assert.equal(zone,'car');assert.equal(ride.dir,dir)
}
function rideTo(stop){
 const stops=[station]
 for(let j=0;j<6600;j++){
  if(doorsOpen(ride)&&station!==stops.at(-1)){
   assert.equal(Math.abs(stops.at(-1)-station),1);stops.push(station)
   if(station===stop)break
  }
  step(.5)
 }
 assert.equal(station,stop);assert(doorsOpen(ride))
 moveTo(-135,20*ride.dir);act(/Вийти на платформу/)
 console.log('served',stops.join(' '))
}
function reload(){
 const before=JSON.stringify(Session.snapshot())
 Session.save()
 resetGame(false)
 assert(Session.resume())
 assert.equal(JSON.stringify(Session.snapshot()),before)
}
resetGame(true,2);daySeconds=43200;settings44.rate=1;step()
const ocean=CityMap.catalog.find(t=>t.name==='Ocean Plaza')
CityMap.open();CityMap.choose(ocean);$('pinFav').onclick()
$('mode').value='metro';$('toFloor').value='2';$('startRoute').onclick();step()
assert.equal(Journey.active.status,'ok');assert.equal(Journey.active.from,2);assert.equal(Journey.active.to,11)
assert.equal(JSON.parse(storage.get('m2.fav'))[0].name,ocean.name)
assert.equal(JSON.parse(storage.get('m2.recent'))[0].floor,2)
reload();step()
CityMap.open();$('fit').onclick();CityMap.render();photo('M2-line');$('cityClose').onclick()
act(/Увійти/);assert.equal(zone,'hall')
follow(/Купити/);follow(/Прикласти/);follow(/Ескалатор/)
assert.equal(zone,'platform');followBoard()
function followBoard(){
 const path=Journey.indoorPath()
 assert(path.length);moveTo(...path.at(-1));board(1)
}
step(40);reload();step()
CityMap.open();CityMap.render();photo('M2-car');$('cityClose').onclick()
rideTo(11);follow(/Ескалатор/);follow(/Пройти/);follow(/Вийти в місто/)
assert.equal(zone,'street');step()
const oldId=Journey.active.serial
const origin=Journey.location()
for(let i=0;i<32;i++){
 const a=i*Math.PI/16,pt=[origin[0]+35*Math.cos(a),origin[1]+35*Math.sin(a)]
 if(blocked(...KyivGeo.world(pt))||Journey.active.paths[0].some(p=>Math.hypot(p[0]-pt[0],p[1]-pt[1])<20))continue
 moveTo(...KyivGeo.world(pt));step(1.4);break
}
assert(Journey.active.serial>oldId);assert.equal(Journey.active.status,'ok')
CityMap.open();CityMap.render();photo('M2-Lybidska');$('cityClose').onclick()
for(const v of Journey.active.paths[0]){const [x,y]=KyivGeo.world(v);player={x,y};Podil.update();moveTo(x,y)}
act(/Ocean Plaza/);assert.equal(zone,'inside')
follow(/Ліфт/);$('liftPanel').close();changeFloor(2,0,'Ліфт')[1]();step(.6)
assert.equal(floorNo,2);assert(Journey.active.arrived)
reload();step();assert.equal(venue.name,'Ocean Plaza')
changeFloor(1,0,'Ліфт')[1]();step(.6);moveTo(0,bounds[1]-65);act(/Вийти/);assert.equal(zone,'street')
console.log('Obolon to Ocean Plaza, floor 2, checkpoint and rerouting OK')
Session.save();Session.save()
storage.set('kyiv.m2.session.1','{');resetGame(false)
assert(Session.resume());assert(zone==='inside'||zone==='street')
storage.clear()
resetGame(false,0);board(1)
const freeSeat=seats.find(s=>!occupied(ride,car,s)&&!blocked(s.x,26*Math.sign(s.y)))
if(freeSeat){moveTo(freeSeat.x,26*Math.sign(freeSeat.y));assert.match(interaction()[0],/Сісти/);interact();assert(seat);interact();assert(!seat)}
rideTo(17);board(-1);rideTo(0);assert.equal(state.trips,34)
console.log('round trip',state.clock,'seated',!!freeSeat)
const counts={}
for(let i=0;i<10000;i++){const id=dispatchFleet(1,'M2',(i+.5)/10000)[0].id;counts[id]=(counts[id]||0)+1}
assert.deepEqual(counts,{2:3400,3:3300,4:3300});console.log('model distribution',counts)
resetGame(true,7);step();CityMap.open();CityMap.render();photo('M2-Maidan');$('cityClose').onclick()
for(const e of Podil.exits){
 enter('street',...e.at);assert(!blocked(...e.at));if(e.outOnly){assert.match(interaction()[0],/Лише вихід/);continue}act(/Увійти/)
 assert.equal(station,e.station);moveTo(0,384);act(/Вийти/)
 assert.equal(zone,'street');const out=e.inOnly?Podil.exits.filter(z=>z.outOnly&&z.station===e.station).sort((a,b)=>dist(...e.at,...a.at)-dist(...e.at,...b.at))[0]:e;assert.equal(player.x,out.at[0]);assert.equal(player.y,out.at[1])
}
console.log('checked doors including one-way pair',Podil.exits.length)
daySeconds=43200
for(const v of places){
 enter('street',v.x,v.door+42);act(/Увійти/);assert.equal(venue,v)
 for(let i=2;i<=v.floors;i++){
  changeFloor(i,0,'Ліфт')[1]();step(.6);assert(!blocked(player.x,player.y))
 }
 if(floorNo>1){changeFloor(1,0,'Ліфт')[1]();step(.6)}
 moveTo(0,bounds[1]-65);act(/Вийти/);assert.equal(zone,'street')
}
console.log('venues',places.length,'PASS')
`)
