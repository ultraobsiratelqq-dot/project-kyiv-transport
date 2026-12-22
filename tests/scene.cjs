// Run from the repository root with @napi-rs/canvas. Browser UI and audio are stubbed.
const vm=require('vm'),fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas')
const nodes={},noop=()=>{},el=()=>Object.assign(createCanvas(1000,620),{clientWidth:1000,clientHeight:620,previousElementSibling:{},value:50,style:{},dataset:{},addEventListener:noop,setAttribute:noop,add:noop,append:noop,appendChild:noop,replaceChildren:noop,remove:noop,querySelector:()=>({}),querySelectorAll:()=>[],classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({width:1000,height:620})})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const ctx=vm.createContext({collect:global.gc??noop,console,performance,Path2D,Option:class{},Image:class{},localStorage:{getItem:()=>null},addEventListener:noop,devicePixelRatio:1,matchMedia:()=>({matches:false}),setTimeout:noop,requestAnimationFrame:noop,document:{createElement:()=>Object.assign(el(),{width:1,height:1}),body:el(),getElementById:id=>nodes[id]??=el(),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,head:{append(t){loadScript(t.src);t.onload()}}}})
// Reuse compiled static scripts like the browser cache during this synchronous tour.
const scripts=new Map()
function loadScript(path){
 if(!scripts.has(path))scripts.set(path,new vm.Script(read(path),{filename:path}))
 scripts.get(path).runInContext(ctx)
}
ctx.window=ctx
for(const [,f]of read('index.html').matchAll(/script src="([^"]+)"/g))vm.runInContext(read(f),ctx,{filename:f})
for(const mobile of [false,true]){
 if(mobile){nodes.world.clientWidth=390;nodes.world.clientHeight=740}
 vm.runInContext("size();$('podilStart').onclick();for(let i=0;i<30;i++){update(.03);draw(.03)};console.log(width,Podil.ready,stations.length,Podil.list.length)",ctx)
 fs.writeFileSync('/tmp/game'+mobile+'.jpg',nodes.world.toBuffer('image/jpeg'))
}
vm.runInContext(`
for(let i=0;i<18;i++){
 station=i;ride=null;enter('platform',0,165);update(.03);draw(.03)
 enter('hall',0,345);update(.03);draw(.03)
}
console.log("18 halls and platforms")
$('podilStart').onclick()
daySeconds=43200;enter('street',...Podil.coffee);update(.03);draw(.03);Podil.action()[1]()
for(let j=0;j<90;j++){update(.03);draw(.03)}
if(zone!=="inside")throw Error("cafe");console.log(zone)
`,ctx)
ctx.assert=require('node:assert/strict')
ctx.capture=name=>fs.writeFileSync('/tmp/'+name+'.jpg',nodes.world.toBuffer('image/jpeg'))
nodes.world.clientWidth=1000;nodes.world.clientHeight=620
vm.runInContext(`
size()
$('streetStart').onclick()
assert.equal(Podil.nearest(player.y),0)
let loads=0
function loadAt(p){
 if(++loads%12===0)collect()
 enter('street',...p);Podil.update()
 assert(Podil.ready&&Podil.live<=10)
 assert(!blocked(...p),p.join(','))
}
function advanceTransition(){
 update(.035,.56)
}
for(const e of Podil.exits){
 loadAt(e.at);const a=Podil.action();if(e.outOnly){assert(a[0].includes('Лише вихід'));continue}assert(a&&a[0].includes(names[e.station]),e.id)
 a[1]();advanceTransition();assert.equal(zone,'hall');assert.equal(station,e.station)
 assert.deepEqual(Podil.exitFor(station),e.inOnly?Podil.exits.filter(z=>!z.inOnly&&z.station===station).sort((a,b)=>dist(...a.at,...e.at)-dist(...b.at,...e.at))[0].at:e.at)
}
console.log(Podil.exits.length,'exits OK')
daySeconds=43200
for(const v of Podil.shops){
 loadAt(v.at);const action=Podil.action();assert(action&&action[0].includes(v.name),v.name)
 action[1]();advanceTransition();assert.equal(venue,v);draw(.03)
 if(v.kind==='mall'){capture(v.name);changeFloor(2,188,'Ескалатор')[1]();advanceTransition();assert.equal(floorNo,2);changeFloor(1,188,'Ліфт')[1]();advanceTransition()}
 player={x:0,y:bounds[1]-65};buildingAction()[1]();advanceTransition();assert.equal(zone,'street');assert(!blocked(player.x,player.y))
}
console.log('interiors OK',Podil.shops.length)
for(let i=0;i<18;i++){
 loadAt(entrances[i]);daySeconds=43200;selected=null;goal=null
 for(let j=0;j<240;j++)update(.04)
 const t=performance.now();draw(.04);capture('north'+i)
 const startTime=performance.now()
 for(let n=0;n<8;n++){draw(.04);c.getImageData(0,0,1,1)}
 console.log(names[i],Podil.live,motors.length,walkers.length,Math.round(startTime-t),Math.round((performance.now()-startTime)/8))
 daySeconds=82800;draw(.03);capture('night'+i)
}
for(const [x,y] of [[-1165,-4905],[-1157,-5399],[-1200,-4530],[-1140,-6320],[-1600,-2300]]){
 daySeconds=43200;enter('street',...KyivGeo.world([x,y]));draw(.03);capture('detail'+y)
}
for(const [from,to] of [[0,5],[5,0],[5,8],[8,5],[8,17],[17,8],[0,17],[17,0]]){
 let p=entrances[from]
 for(let j=0;j<22;j++){
  loadAt(p)
  const [x,y]=KyivGeo.metres(...p),[u,v]=KyivGeo.metres(...entrances[to]),strip=Podil.strip(y)
  const end=strip===Podil.strip(v)?[u,v]:osmIndex.gates[v>y?6-strip:5-strip][v>y?1:0]
  const t=performance.now(),route= osmRoute(Podil.net,[x,y],end)
  console.log('route',strip,route.length,Math.round(performance.now()-t))
  assert(route.length);assert(dist(...route.at(-1),...KyivGeo.world(end))<38);for(const [x,y] of route){player.x=x;player.y=y;Podil.update();assert(!blocked(x,y),[x,y].join(","))};p=route.at(-1)
  if(dist(...p,...entrances[to])<38)break
 }
 assert(dist(...p,...entrances[to])<38)
}
`,ctx)
nodes.world.clientWidth=390;nodes.world.clientHeight=740
vm.runInContext(`
size();settings44.quality=1
for(let i=0;i<5;i++){
 loadAt(entrances[i]);update(.03);draw(.03)
 const startTime=performance.now()
 for(let n=0;n<12;n++){update(.03);draw(.03);c.getImageData(0,0,1,1)}
 console.log('mobile canvas',names[i],Math.round((performance.now()-startTime)/12))
 capture('mobile'+i)
}
`,ctx)
