// Run from each checkout with its own harness and assets.
const start=performance.now()
const {run,ctx}=require(process.cwd()+'/tests/harness.cjs')
const report=(scene,values,extra={})=>{
 values.sort((a,b)=>a-b)
 const q=p=>values[Math.ceil(p*values.length)-1]
 console.log(JSON.stringify({scene,n:values.length,mean:values.reduce((a,b)=>a+b)/values.length,median:q(.5),p95:q(.95),p99:q(.99),max:values.at(-1),...extra,...process.memoryUsage()}))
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
 for(const [scene,i] of [['quay',30],['central',18],['baseina',18],['railway',21],['island',31],['avenue',32],['chernihiv',34],['mall',11],['hit',27],["residential",25],["hall",21]]){
  if(scene==='hall'&&!places.some(v=>v.central))continue
  resetGame(true,i);daySeconds=43200
  if(scene==='baseina')enter('street',...KyivGeo.world([568,2842]))
  if(scene==='hall'||scene==='hit'||scene==='mall'){
   const v=places.find(v=>v.kind===(scene==='hall'?'railHall':'mall')&&v.id===i)
   enter('street',v.x,v.door+42);interaction()[1]();update(.02,1);assert.equal(venue,v)
  }
  for(let n=0;n<40;n++)update(.05)
  const a=times(26,()=>{update(.04);draw(.04);c.getImageData(0,0,1,1)},9)
  report(scene+w,a,{chunks:Podil.live,walkers:walkers.length,motors:motors.length})
 }
}
}
`)
