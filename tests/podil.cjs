// NODE_PATH=<directory containing @napi-rs/canvas> node tests/podil.cjs
const fs=require('fs'),vm=require('vm'),assert=require('node:assert')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8')
const ctx=vm.createContext({console,fs,Path2D,createCanvas,performance,assert,Uint8Array})
const run=s=>vm.runInContext(s,ctx)
run(`
let c=createCanvas(1000,620).getContext('2d'),document={createElement:()=>createCanvas(1,1),head:{append(){}}}
const $=()=>({}),addEventListener=()=>{},rush=()=>true,zone='street',entrances=[],places=Array.from({length:16},()=>({})),player={},state={clock:0}
const byRow=new Map(),names=['','','','','','Контрактова площа'],camera={zoom:1},cam={},settings44={light:2,quality:2,traffic:2,people:2},clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),dist=(x,y,a,b)=>Math.hypot(x-a,y-b)
let night=0;const darkness=()=>night,travel=t=>[t,()=>{}],isOpen=()=>true,doorTravel=travel,venueSize=()=>[300,300]
`)
run(read('game').split('\n').slice(25,30).join('\n')+read('art').split('function room')[0])
run(read('traffic').split('\n').slice(7).join('\n'))
for(const f of ['street-art','osm/index','city-kit','obolon','osm-art','osm-traffic','geo','southern','heart','arcade'])run(read(f))
run('function go([x,y]){Object.assign(player,{x,y});Object.assign(cam,player);Podil.update()} ;go(Podil.main.at)')
run(read('osm/network'))
for(const key of run('osmIndex.keys'))run(read('osm/'+key))
run(`
assert(Podil.ready)
for(const e of Podil.exits.filter(e=>e.station===5)){
 Object.assign(player,{x:e.at[0],y:e.at[1]})
 assert(!Podil.blocked(...e.at),e.id)
 assert(Podil.action()[0].includes('Контрактова'))
 assert(osmRoute(Podil.net,KyivGeo.metres(...e.at),KyivGeo.metres(...Podil.coffee)).length)
}
Object.assign(player,{x:Podil.coffee[0],y:Podil.coffee[1]});assert(!Podil.blocked(...Podil.coffee));assert(Podil.action())
console.log(Podil.exits.filter(e=>e.station===5).length,'metro access points, cafe and foot routes OK')
`)
run(`
let carCount=0,walkerCount=0
for(let i=0;i<600;i++){
 state.clock+=.05
 geoTraffic.tick(.05)
 for(const a of motors){assert(!geoTraffic.obstructed(a,a.length));carCount++}
 for(const a of walkers){assert(!Podil.blocked(a.x,a.y));walkerCount++}
}
console.log('traffic samples',carCount,walkerCount)
assert(carCount&&walkerCount)
`)
for(const [x,y,z] of [[74,60,.75],[190,230,.38],[144,253,.85],[337,204,.85],[195,80,.85],[202,80,1],[100,275,.85]]){
 run('go(KyivGeo.world(['+x+','+y+']))')
 for(const key of run('osmIndex.keys'))run(read('osm/'+key))
 run(`
 camera.zoom=${z};c.setTransform(camera.zoom,0,0,camera.zoom,500-cam.x*camera.zoom,310-cam.y*camera.zoom)
 {
 const l=cam.x-500/camera.zoom,r=2*cam.x-l,u=cam.y-310/camera.zoom,b=2*cam.y-u
 const seen=Podil.list.filter(o=>o.r>l-145&&o.l<r+145&&o.u<b+145&&o.b>u-145)
 for(night of [0,1])for(settings44.quality of [0,1,2,3]){
 const t=performance.now()
 osmPaint(seen,l,u,r,b,false,Podil.list)
 c.getImageData(0,0,1,1)
 if(settings44.quality===2){
 const first=performance.now()
 for(let j=0;j<5;j++){osmPaint(seen,l,u,r,b,false,Podil.list);c.getImageData(0,0,1,1)}
 console.log(${x},night,Math.round(first-t),'ms cold',((performance.now()-first)/5).toFixed(2),'ms cached')
 fs.writeFileSync('/tmp/view${x}-'+night+'.jpg',c.canvas.toBuffer('image/jpeg'))
 }
 }
 }`)
}
