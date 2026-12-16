// Run from a checkout with tests/harness.cjs. Includes blocking pixel readback, not a display FPS test.
const {run,nodes,ctx}=require('./harness.cjs')
const profiles=[[390,740,0],[390,740,1],[1000,620,3],[1440,900,3]]
ctx.measure=values=>{
 const sorted=values.slice().sort((a,b)=>a-b)
 const total=values.reduce((a,b)=>a+b,0)
 return [total/values.length,sorted[Math.floor(.95*values.length)],sorted.at(-1),1000*values.length/total].map(n=>n.toFixed(2)).join(' ')
}
run(`
function bench(w,h,q){
 let seed=410
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 cv.clientWidth=w;cv.clientHeight=h;size()
 $('miniCanvas').clientWidth=w<500?116:182
 $('miniCanvas').clientHeight=w<500?83:123
 resetGame(true,7);settings44.quality=q;settings44.rate=1
 settings44.people=settings44.traffic=q===0?1:q===1?2:3;settings44.light=Math.min(q,2)
 const frame=()=>{update(.033);draw(.033);c.getImageData(0,0,1,1)}
 for(const hour of [12,22]){
  daySeconds=hour*3600
  for(let n=0;n<31;n++)frame()
  const values=[]
  for(let n=0;n<120;n++){
   const start=performance.now();frame();values.push(performance.now()-start)
  }
  console.log(w,h,q,hour,measure(values),motors.length,walkers.length)
 }
}
`)
for(const profile of profiles){global.gc?.();run('bench('+profile.join(',')+')')}
run(`
if(typeof CityMap!=='undefined'){
const atlasValues=[]
const target=$('citySheet')
target.clientWidth=1000;target.clientHeight=620
for(let n=0;n<160;n++){
 Object.assign(CityMap.view,{x:620-n*1.35,y:1700+n*4,s:1.04})
 const t=performance.now();CityMap.paint(target);target.getContext('2d').getImageData(0,0,1,1);atlasValues.push(performance.now()-t)
}
console.log('map pan',measure(atlasValues))
}
`)
