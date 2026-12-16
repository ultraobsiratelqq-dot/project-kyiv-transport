// Run from the repository root with @napi-rs/canvas. Browser UI and audio are stubbed.
const vm=require('vm'),fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas')
const nodes={},noop=()=>{},el=()=>Object.assign(createCanvas(1000,620),{clientWidth:1000,clientHeight:620,previousElementSibling:{},value:50,style:{},dataset:{},addEventListener:noop,setAttribute:noop,add:noop,append:noop,appendChild:noop,replaceChildren:noop,remove:noop,querySelector:()=>({}),querySelectorAll:()=>[],classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({width:1000,height:620})})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const ctx=vm.createContext({console,performance,Path2D,Option:class{},Image:class{},localStorage:{getItem:()=>null},addEventListener:noop,devicePixelRatio:1,matchMedia:()=>({matches:false}),setTimeout:noop,requestAnimationFrame:noop,document:{createElement:el,body:el(),getElementById:id=>nodes[id]??=el(),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,head:{append(t){vm.runInContext(read(t.src),ctx);t.onload()}}}})
ctx.window=ctx
for(const [,f]of read('index.html').matchAll(/script src="([^"]+)"/g))vm.runInContext(read(f),ctx,{filename:f})
ctx.assert=require('node:assert/strict')
vm.runInContext(`
size();$('heartStart').onclick()
daySeconds=43200
assert.equal(station,7)
function act(a){
 assert(a,'no interaction at '+JSON.stringify(player))
 a[1]()
 for(let n=0;n<18;n++)update(.035)
 assert(!blocked(player.x,player.y),zone+' '+JSON.stringify(player))
}
function moveTo(x,y){assert(!blocked(x,y),[x,y].join());player={x,y}}
for(const g of Arcade.groups)for(const [i,d] of g.doors.entries()){
 enter('street',...d.at);Podil.update()
 assert(!blocked(...d.at))
 act(Podil.action())
 if(g.k===0){
  assert(venue.link)
  moveTo(340,-437);act(buildingAction());assert.equal(floorNo,2)
  moveTo(-340,-437);act(buildingAction());assert.equal(floorNo,1)
  moveTo(0,280);act(buildingAction())
 }
 if(g.k===2){
  assert.equal(zone,'hall')
  moveTo(315,352);act(interaction())
 }
 assert.equal(venue,g)
 draw(.03)
 const other=g.doors[(i+1)%g.doors.length]
 moveTo(other.x,-80);act(buildingAction())
 assert.equal(zone,'street');assert(dist(player.x,player.y,...other.at)<1)
 console.log('passage',d.osm,other.osm)
}
for(const p of Arcade.closed){
 enter('street',...p);Podil.update()
 assert(Podil.action()?.[0].includes('Зачинено'),p.join())
}
daySeconds=82800
enter('street',...Arcade.groups[0].doors[0].at);Podil.update()
act(Podil.action());assert.equal(venue.kind,'passage')
`,ctx)
for(const [w,h] of [[390,740],[1000,620]]){
 nodes.world.clientWidth=w;nodes.world.clientHeight=h
 vm.runInContext(`
 size()
 for(const hour of [12,22]){
  daySeconds=hour*3600;enter('street',...KyivGeo.world([640,1760]))
  settings44.view=.7;update(.03);draw(.03)
  const t=performance.now()
  for(let i=0;i<30;i++){update(.03);draw(.03)}
  console.log(width,hour,'cached ms',((performance.now()-t)/30).toFixed(2))
  assert(Podil.ready&&Podil.live<=10)
 }`,ctx)
}
vm.runInContext(`
enter('street',...entrances[8])
const southPath=osmRoute(Podil.net,KyivGeo.metres(...entrances[8]),[72,3150])
assert(southPath.length&&dist(...southPath.at(-1),3288,74700)<36)
for(const [x,y] of southPath){player={x,y};streamCity();assert(!blocked(x,y))}
for(const [x,y,u,v] of [[3288,74668,3288,75000],[3288,75000,2640,75000],[2640,75000,2640,79180]]){
 for(let i=0;i<=200;i++){player={x:x+(u-x)*i/200,y:y+(v-y)*i/200};streamCity();assert(!blocked(player.x,player.y),JSON.stringify(player))}
}
console.log('southern pedestrian connection OK')
`,ctx)
// Exercise the spatial mixer with instrumented AudioParams. This is not a listening test.
vm.runInContext(`
{
 const noop=()=>{},param=()=>({value:0}),pans=[]
 const node=()=>({connect:noop,frequency:param(),gain:param(),pan:param()})
 const ac={currentTime:1,sampleRate:8000,createConvolver:node,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),createStereoPanner:()=>{const p=node();pans.push(p);return p}}
 const mix=makeCityAudio(ac,node(),node(),node,node,node,node,(p,v)=>{assert(Number.isFinite(v));p.value=v},noop,noop)
 enter('street',...entrances[7]);Podil.update()
 const f=Podil.list.find(o=>o.kind==='fountain')
 for(const sign of [-1,1]){
  player={x:(f.l+f.r)/2-sign*32,y:(f.u+f.b)/2}
  ac.currentTime++;mix.tick()
  assert.equal(Math.sign(pans[4].pan.value),sign)
 }
 act(Arcade.down(Arcade.groups[1].doors[0].osm))
 ac.currentTime++;mix.tick()
 assert.equal(pans[4].pan.value,0)
 console.log('fountain panning and indoor transition OK')
}
`,ctx)
