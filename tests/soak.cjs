// node --expose-gc tests/soak.cjs [--live] from repository root
const {run}=require('./harness.cjs')
const live=process.argv.includes('--live'),start=performance.now()
run(`
resetGame(false)
let frames=0,districtIndex=-1
function sample(dt){
 const i=Math.floor(state.clock/50)%36
 if(i!==districtIndex){
  districtIndex=i;station=i%18;ride=null;venue=null
  if(i<18){enter('street',...entrances[i]);selected=(i+1)%18}
  else {selected=null;enter('platform',-135,-171)}
 }
 update(dt,dt)
 if(++frames%10===0){draw(.05);c.getImageData(0,0,1,1)}
 assert(trains.every(t=>Number.isFinite(t.distance)&&t.t>=0))
 assert(Podil.live<=10)
}
`)
let last=start,next=0
function tick(){
 const t=performance.now(),dt=live?(t-last)/1000:1
 last=t
 const seconds=run('(()=>{for(let r='+dt+';r>1e-8;r-=.05)sample(Math.min(.05,r));return state.clock})()')
 if(seconds>=next){global.gc?.();console.log(seconds.toFixed(2),Math.round((t-start)/1000),Math.round(process.memoryUsage().heapUsed/1048576),Math.round(process.memoryUsage().rss/1048576));next+=60}
 if(seconds<1800)setTimeout(tick,live?49:0)
 else console.log('PASS',run('[state.clock,frames,trains.length]'))
}
tick()
