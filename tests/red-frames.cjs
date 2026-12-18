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
 for(let id=18;id<=31;id++){
  resetGame(false,id)
  update(.03);draw(.03);frame('platform'+id)
  enter('hall',0,0);draw(.03);frame('hall'+id)
 }
 station=7;enter('platform',Link.portal(7),80);draw(.03);frame('transfer')
 enter('link',0,78);draw(.03);frame('passage')
 for(const t of lines[1].fleet){
  ride=t;station=t.s;car=0;enter('car',-135,27)
  for(let i=0;i<13;i++){update(.04);draw(.04)}
  frame('car'+t.model.id)
 }
 ride=null
 for(const [w,h] of [[390,740],[1000,620]]){
  cv.clientWidth=w;cv.clientHeight=h;size()
  for(const z of ['platform','link','terminus']){
    station=z==='terminus'?28:21;enter(z==='terminus'?'platform':z,0,85)
   const times=[]
   for(let j=0;j<90;j++){
    const t=performance.now();update(.033);draw(.033);c.getImageData(0,0,1,1)
    if(j>=20)times.push(performance.now()-t)
   }
   console.log(w,h,z,(times.reduce((a,b)=>a+b)/70).toFixed(2),times.sort((a,b)=>a-b)[66].toFixed(2))
  }
 }
 `)
}
test().catch(e=>{console.error(e);process.exitCode=1})
