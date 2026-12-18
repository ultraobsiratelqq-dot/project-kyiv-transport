// Diagnostic only. Toggle one paint pass in an isolated VM. Never save these settings.
const {run}=require('./harness.cjs')
run(`
{
 size()
 let seed=556
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 resetGame(true,30);daySeconds=43200
 for(let j=0;j<90;j++)update(.05)
 const old={traffic:geoTraffic.draw,deck:East.surface,paint:osmPaint,clip:KyivGeo.visibleBoundary,fill:c.fill}
 const variants={
  standard(){},
  wholeOutline(){KyivGeo.visibleBoundary=()=>KyivGeo.boundary},
  noTraffic(){geoTraffic.draw=()=>{}},
  noDeck(){East.surface=()=>{}},
  noMapPaint(){osmPaint=()=>{}},
  noWater(){c.fill=function(...args){if(this.fillStyle!=='#538ea6')old.fill.apply(this,args)}},
  night(){daySeconds=82800}
 }
 for(const [key,f] of Object.entries(variants)){
  geoTraffic.draw=old.traffic;East.surface=old.deck;osmPaint=old.paint
  KyivGeo.visibleBoundary=old.clip;c.fill=old.fill;daySeconds=43200
  f()
  const a=[]
  for(let i=-6;i<25;i++){
   const start=performance.now();draw(.04);c.getImageData(0,0,1,1)
   if(i>=0)a.push(performance.now()-start)
  }
  console.log(key,a.sort((a,b)=>a-b)[12].toFixed(3))
 }
 const dx=width/camera.zoom/2+245,dy=height/camera.zoom/2+245
 console.log('objects',Podil.list.length,Podil.list.filter(o=>o.r>cam.x-dx&&o.l<cam.x+dx&&o.b>cam.y-dy&&o.u<cam.y+dy).length)
 for(const [key,f] of [['collision',()=>blocked(player.x,player.y)],['resident',()=>Podil.update()],['traffic',()=>geoTraffic.tick(.04)]]){
  const t=performance.now()
  for(let i=0;i<500;i++)f()
  console.log(key,((performance.now()-t)/500).toFixed(4))
 }
}
`)
