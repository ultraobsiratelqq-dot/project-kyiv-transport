const {run}=require('./harness.cjs')
const {PerformanceObserver}=require('node:perf_hooks')
const gc=[]
const obs=new PerformanceObserver(list=>gc.push(...list.getEntries().map(e=>e.duration)))
obs.observe({entryTypes:['gc']})
run(`
size()
{
 let seed=556;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function measure(name,count,f){
  const values=[]
  for(let i=0;i<count;i++){const t=performance.now();f(i);values.push(performance.now()-t)}
  values.sort((a,b)=>a-b)
  console.log(name,count,...[values.reduce((a,b)=>a+b)/count,values[Math.floor(count/2)],values.at(-1)].map(n=>n.toFixed(4)))
 }
 resetGame(false,30)
 measure('fleet',1000,()=>{for(const t of trains)updateTrain(t,.04)})
 measure('route',200,i=>Journey.build(CityMap.stationsList[i%18],'metro'))
 Journey.cancel()
 measure('district',18,i=>{resetGame(true,i+18);update(.04);assert(Podil.live)})
 measure('collision',2000,()=>blocked(player.x,player.y))
 measure('traffic',200,()=>geoTraffic.tick(.04))
 measure('draw',60,()=>{draw(.04);c.getImageData(0,0,1,1)})
 measure('wavBytes',24,i=>pcmBytes(samples['arr'+(i%18)]))
}
`.replace('pcmBytes(',run('typeof pcmBytes')==='function'?'pcmBytes(':'(data=>Uint8Array.from(atob(data),c=>c.charCodeAt(0)))('))
setImmediate(()=>setImmediate(()=>{console.log('gc count/max',gc.length,Math.max(0,...gc));obs.disconnect()}))
