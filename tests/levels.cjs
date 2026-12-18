const {run,ctx,nodes}=require('./harness.cjs')
const fs=require('fs'),{loadImage}=require('@napi-rs/canvas')
async function test(){
 for(const i of [1,2,3,4]){
  ctx.pair=await Promise.all(['roof','inside'].map(x=>loadImage('dist/stock/'+i+'/'+x+'.webp')))
  run('textures.set(metroModels.get('+i+'),pair)')
 }
 ctx.frame=name=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+name+'.jpg',nodes.world.toBuffer('image/jpeg',90))}
 run(`
 size()
 {
 resetGame(false,30)
 assert(blocked(0,0)&&!blocked(0,-255)&&!blocked(0,255))
 assert(East.levels.land!==East.levels.viaduct)
 for(const t of trains)if(t.s<29)assert(!East.bridge(East.chain(t)))
 for(const i of [30,31]){
  resetGame(false,i)
  for(const time of [43200,82800]){
   daySeconds=time;draw(.033);frame('open'+i+'-'+time)
  }
  resetGame(true,i);daySeconds=43200
  for(let n=0;n<170;n++){
   update(.05)
   for(const a of [...walkers,...motors])assert(KyivGeo.contains(...KyivGeo.metres(a.x,a.y)))
  }
  assert(Podil.live<=10)
  if(i===31){
   assert(Podil.blocked(...KyivGeo.world([4386,2203])))
   assert(!Podil.blocked(...KyivGeo.world([4313,2240])))
  }
  if(i===30){
   assert(!KyivGeo.contains(3500,2590))
   assert(Podil.blocked(...KyivGeo.world([3500,2590])))
  }
  console.log(i,motors.length,walkers.length)
 }
 resetGame(false,30)
 const train=lines[1].fleet.find(t=>t.leg.kind==='run'&&Math.min(t.s,t.leg.to)===30)
 assert(train)
 ride=train;station=ride.s;car=0;enter('car',-135,27)
 for(const [w,h] of [[1000,620],[390,740]]){
  cv.clientWidth=w;cv.clientHeight=h;size()
  for(const time of [43200,82800]){
   daySeconds=time;ride.t=ride.leg.duration*(ride.s===30?.32:.68);motion(ride)
   const times=[]
   for(let j=0;j<52;j++){
    const start=performance.now();ride.t+=.033;state.clock+=.033;motion(ride);draw(.033);c.getImageData(0,0,1,1)
    if(j>=12)times.push(performance.now()-start)
   }
   console.log(w,h,time,(times.reduce((a,b)=>a+b)/40).toFixed(2),times.sort((a,b)=>a-b)[37].toFixed(2))
   frame('river'+w+'-'+time)
  }
 }
 }
 `)
}
test().catch(e=>{console.error(e);process.exitCode=1})
