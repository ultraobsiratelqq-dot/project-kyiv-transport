// Run from the repository root with @napi-rs/canvas. Browser UI and audio are stubbed.
const vm=require('vm'),fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas')
const nodes={},noop=()=>{},el=()=>Object.assign(createCanvas(1000,620),{clientWidth:1000,clientHeight:620,previousElementSibling:{},value:50,style:{},dataset:{},addEventListener:noop,setAttribute:noop,add:noop,append:noop,appendChild:noop,replaceChildren:noop,remove:noop,querySelector:()=>({}),querySelectorAll:()=>[],classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({width:1000,height:620})})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const ctx=vm.createContext({console,performance,Path2D,Option:class{},Image:class{},localStorage:{getItem:()=>null},addEventListener:noop,devicePixelRatio:1,matchMedia:()=>({matches:false}),setTimeout:noop,requestAnimationFrame:noop,document:{createElement:el,body:el(),getElementById:id=>nodes[id]??=el(),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,head:{append(t){vm.runInContext(read(t.src),ctx);t.onload()}}}})
ctx.window=ctx
for(const [,f]of read('index.html').matchAll(/script src="([^"]+)"/g))vm.runInContext(read(f),ctx,{filename:f})
ctx.assert=require('node:assert/strict')
vm.runInContext(`
size();$('southStart').onclick();daySeconds=43200
listPlaces();assert.equal(station,15)
assert.equal(entrances.length,36)
assert.equal(Podil.exits.filter(e=>e.station>=9&&e.station<18).length,47)
for(const name of ['Ocean Plaza','Respublika Park'])assert.equal(places.filter(v=>v.name===name).length,1)
for(let i=9;i<18;i++){
 enter('street',...entrances[i]);Podil.update()
 assert(Podil.ready&&Podil.live<=10)
 const destinations=Podil.exits.filter(e=>e.station===i).concat(Podil.shops.filter(e=>e.id===i),Southern.sights.filter(e=>e.id===i))
 for(const v of destinations){
  const path=osmRoute(Podil.net,KyivGeo.metres(...entrances[i]),KyivGeo.metres(...v.at))
  assert(path.length&&dist(...path.at(-1),...v.at)<35,v.name||v.id)
  for(const [x,y] of path){player={x,y};Podil.update();assert(!blocked(x,y),[i,v.name||v.id,x,y].join())}
  if(v.way){
   assert(Podil.list.some(o=>o.seed===v.way&&o.kind==='path'))
   goal=v;selected=v.id;assert(Podil.hint().includes('Ви на місці'));goal=null;selected=null
  }
  player={x:entrances[i][0],y:entrances[i][1]};Podil.update()
 }
 for(let j=0;j<175;j++){
  update(.04)
  if(j%8===0)for(const o of walkers.concat(motors))assert(!Podil.blocked(o.x,o.y))
 }
 console.log(names[i],destinations.length,'routes',motors.length,'cars',walkers.length,'pedestrians')
}
`,ctx)
for(const [w,h] of [[390,740],[1000,620]]){
 nodes.world.clientWidth=w;nodes.world.clientHeight=h
 vm.runInContext(`
 size();settings44.quality=width<500?1:2
 for(const [x,y] of [[480,3611],[-396,7786],[-2659,9565],[-4772,10354]]){
  enter('street',...KyivGeo.world([x,y]))
  for(const hour of [12,22]){
   daySeconds=hour*3600;settings44.view=.7
   const t=performance.now();draw(.03);c.getImageData(0,0,1,1);const start=performance.now()
   for(let n=0;n<16;n++){update(.03);draw(.03);c.getImageData(0,0,1,1)}
   console.log(width,x,hour,Math.round(start-t),((performance.now()-start)/16).toFixed(2))
   assert(Podil.ready&&Podil.live<=10)
  }
 }`,ctx)
}
