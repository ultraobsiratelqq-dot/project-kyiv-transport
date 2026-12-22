// Use the full game instead of the prototype's partial module list.
const {run,ctx}=require('./harness.cjs')
ctx.fs=require('fs')
run(`size();resetGame(true,5);daySeconds=43200
function go([x,y]){Object.assign(player,{x,y});Object.assign(cam,player);Podil.update()}
enter('street',...Podil.main.at);go(Podil.main.at)`)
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

 run(`
 camera.zoom=${z};c.setTransform(camera.zoom,0,0,camera.zoom,500-cam.x*camera.zoom,310-cam.y*camera.zoom)
 {
 const l=cam.x-500/camera.zoom,r=2*cam.x-l,u=cam.y-310/camera.zoom,b=2*cam.y-u
 const seen=Podil.list.filter(o=>o.r>l-145&&o.l<r+145&&o.u<b+145&&o.b>u-145)
 for(const night of [0,1])for(settings44.quality of [0,1,2,3]){
 daySeconds=night?82800:43200;const t=performance.now()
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
