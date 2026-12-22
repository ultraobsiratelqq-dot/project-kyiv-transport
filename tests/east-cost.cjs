// Run from each checkout with its own harness and assets.
const start=performance.now()
const {run,ctx}=require(process.cwd()+'/tests/harness.cjs')
const report=(scene,values,extra={})=>{
 values.sort((a,b)=>a-b)
 const q=p=>values[Math.ceil(p*values.length)-1]
 console.log(JSON.stringify({scene,n:values.length,mean:values.reduce((a,b)=>a+b)/values.length,median:q(.5),p95:q(.95),p99:q(.99),...extra,...process.memoryUsage()}))
}
ctx.report=report
report('boot',[performance.now()-start])
run(`
{
const times=(n,f,warm=0)=>{let a=[];for(let i=-warm;i<n;i++){const t=performance.now();f();if(i>=0)a.push(performance.now()-t)}return a}
let seed=556
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
size()

settings44.view=.7
for(const [w,h] of [[390,740],[1000,620]]){
 cv.clientWidth=w;cv.clientHeight=h;size()
 for(const [scene,i] of [['quay',30],['island',31],['avenue',32],['market',35],['mall',11],['prospekt',34],['bazaar',35]]){
  if(['prospekt','bazaar'].includes(scene)&&!places.some(v=>v.eastern))continue
  resetGame(true,i);daySeconds=43200
  let enterMs=null
  if(['mall','prospekt','bazaar'].includes(scene)){
   const v=places.find(v=>v.kind===(scene==='bazaar'?'bazaar':'mall')&&v.id===i)
   enter('street',v.x,v.door+42);update(.04)
   const start=performance.now()
   interaction()[1]();update(.02,1);assert.equal(venue,v)
   enterMs=performance.now()-start
  }
  for(let n=0;n<40;n++)update(.05)
  const a=times(35,()=>{update(.04);draw(.04);c.getImageData(0,0,1,1)},12)
  report(scene+w,a,{enterMs,chunks:Podil.live,walkers:walkers.length,motors:motors.length,indoor:scene==='mall'||scene==='prospekt'?4:scene==='bazaar'?2:0})
 }
}
}
`)
