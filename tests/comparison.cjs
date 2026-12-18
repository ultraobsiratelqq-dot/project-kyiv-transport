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
zone='street'
report('dispatch',times(150,()=>{for(const t of trains)updateTrain(t,.05)},100))
resetGame(false,30)
const json=JSON.stringify(Session.snapshot())
report('restore',times(40,()=>Session.restore(JSON.parse(json)),5))
for(const [w,h] of [[390,740],[1000,620],[1920,1080]]){
 cv.clientWidth=w;cv.clientHeight=h;size()
 for(const scene of ['quay','bridge','terminal']){
  if(scene==='quay'){
   resetGame(true,30);settings44.view=.7
   report('load'+w,times(1,()=>{update(.04);CityMap.centerHere();CityMap.paint($('citySheet'));CityMap.paint($('miniCanvas'),true)}))
   for(let j=0;j<90;j++)update(.05)
  }else{
   resetGame(false,28);settings44.view=.7
   if(scene==='bridge'){
    const t=lines[1].fleet.find(x=>x.leg.kind==='run'&&Math.min(x.s,x.leg.to)===30)
    ride=t;station=t.s;car=0;enter('car',-135,27)
    t.t=t.leg.duration*(t.s===30?.32:.68);motion(t)
   }
  }
  daySeconds=scene==='bridge'?82800:43200
  const a=times(35,()=>{update(.04);draw(.04);c.getImageData(0,0,1,1)},12)
  report(scene+w,a,{chunks:Podil.live,visibleSet:Podil.list.length,walkers:walkers.length,motors:motors.length,manifest:ride?manifest(ride).length:null})
 }
}
}
`)
