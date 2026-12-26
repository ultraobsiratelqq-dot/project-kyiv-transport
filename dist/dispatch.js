// A train advances through station, line and reversing blocks in route order.
const cars=[-2312,-1156,0,1156,2312],portals=[-405,-135,135,405]
const spans=[[-354,-186],[-84,84],[186,354]]
const seats=spans.flatMap(([a])=>Array.from({length:6},(_,i)=>[-1,1].map(side=>({x:a+14+28*i,y:side*64,side:-side}))).flat())
const PX=58,platformWidth=3100,route=[]
const terminal=(s,d)=>s===endOf(s,d)
const platformKey=(s,d)=>'P'+s+'/'+d
const trains=[]
for(const line of lines){
 line.start=route.length
 let clock=0
 for(const dir of [1,-1]){
 for(const s of dir>0?line.order:line.order.slice().reverse()){
  const cfg=stations[s],turn=terminal(s,dir),to=turn?s:along(s,dir)
  const platform=platformKey(s,dir)
  route.push({kind:'stop',dir,s,to,duration:cfg.dwell,blocks:[platform]})
  const m=turn?180:stations[dir>0?s:to].meters
  const duration=turn?line.turn:Math.round(m/15)+23
  const dest=platformKey(to,turn?-dir:dir)
  // Long M3 runs have two directional blocks with a 30 s overlap.
  const split=line.id==='M3'&&!turn&&duration>150?duration/2:0
  route.push({kind:turn?'turn':'run',dir,s,to,m,duration,split,
   blocks:[platform,turn?'T'+s:'L'+s+'/'+dir,dest]})
 }
}
 line.end=route.length
 const legs=route.slice(line.start)
 for(const leg of legs){leg.start=clock;clock+=leg.duration}
 line.period=clock
 const count=Math.floor(clock/Math.max(line.interval??150,...legs.map(r=>(r.split?r.split+15:r.duration)+1)))
 if(!count)throw Error('Invalid schedule '+line.id)
 line.offset=route[line.start+2*rank(line.origin??line.first)].start
 line.headway=clock/count
 line.fleet=dispatchFleet(count,line.id).map((model,slot)=>({id:trains.length+slot,key:line.id+'/'+slot,model,slot,line}))
 trains.push(...line.fleet)
}
const period=metroIndex.byId.get('M2').period
const nextLeg=t=>t.index+1===t.line.end?t.line.start:t.index+1
const locks=new Map()
function entryKeys(r){return r.kind==='run'?r.blocks.slice(0,2):r.blocks}
const secondBlock=r=>r.blocks[1]+'/B'
function reserve(t,index,elapsed=0){
 const r=route[index],keys=entryKeys(r).filter((_,i)=>i!==0||elapsed<18||r.kind==="stop")
 if(r.split){
  if(elapsed>=r.split+15)keys.splice(keys.indexOf(r.blocks[1]),1)
  if(elapsed>=r.split-15)keys.push(secondBlock(r))
 }
 if(r.kind==="run"&&elapsed>=r.duration-35)keys.push(r.blocks[2])
 if(keys.some(k=>locks.has(k)&&locks.get(k)!==t))return false
 for(const [k,owner] of locks)if(owner===t)locks.delete(k)
 for(const k of keys)locks.set(k,t)
 t.index=index;t.leg=route[index];t.s=t.leg.s;t.t=0;t.wait=false
 return true
}
function resetDispatch(){
 locks.clear()
 for(const t of trains){
  let elapsed=(3+t.slot*t.line.headway+t.line.offset)%t.line.period,i=t.line.start
  while(elapsed>=route[i].duration)elapsed-=route[i++].duration
  if(!reserve(t,i,elapsed))throw Error('Недостатній інтервал руху')
  t.cut=null;t.swaps=new Set();t.party=null;t.t=elapsed;motion(t)
 }
}
function profile(time,duration,length,ramp){
 const max=length/(duration-ramp)
 const edge=Math.min(time,duration-time)
 const speed=max*clamp(edge/ramp,0,1)
 const d=edge<ramp?max*edge*edge/(2*ramp):max*(edge-ramp/2)
 return {speed,distance:time>duration/2?length-d:d}
}
function motion(t){
 const {kind,duration,dir,m}=t.leg
 t.dir=dir;t.speed=t.distance=0;t.braking=false
 // Release the departure platform once the last car clears the points.
 const origin=t.leg.blocks[0]
 if(kind!=="stop"&&t.t>=18&&locks.get(origin)===t)locks.delete(origin)
 if(kind==='stop')return
 if(kind==='run'){
  if(t.leg.split&&t.t>=t.leg.split+15&&locks.get(t.leg.blocks[1])===t)locks.delete(t.leg.blocks[1])
  const dest=t.leg.blocks[2]
  if(t.t>=duration-35&&!locks.has(dest))locks.set(dest,t)
  Object.assign(t,profile(t.t,duration,m,23));t.braking=t.t>duration-23
 }else{
  const returning=t.t>=duration/2
  const a=returning?duration-t.t:t.t
  Object.assign(t,profile(Math.min(a,30),30,m,12))
  if(returning)t.dir=-dir
  t.braking=returning?a<12:a>18
 }
}
function offset(t,s){
 const r=t.leg
 if(s===r.s)return t.dir*(r.kind==='turn'&&t.dir!==r.dir?-1:1)*t.distance*PX
 return r.kind==='run'&&s===r.to?t.dir*(t.distance-r.m)*PX:Infinity
}
function doorsOpen(t){return t.leg.kind==='stop'&&t.t>=1.4&&t.t<t.leg.duration-1.6}
function aperture(t){
 return t.leg.kind==='stop'?clamp(Math.min(t.t/1.4,(t.leg.duration-t.t-.2)/1.4),0,1):0
}
function audible(t){return ride?ride===t:zone==='platform'&&station===t.s}
function updateTrain(t,dt){
 const r=t.leg,old=t.t
 if(r.split&&old+dt>=r.split-15){
  const key=secondBlock(r)
  if(locks.has(key)&&locks.get(key)!==t){t.wait=true;t.speed=0;return}
  locks.set(key,t);t.wait=false
 }
 // Keep the entire train outside the receiving platform if its block is held.
 if(r.kind==="run"&&old+dt>=r.duration-35){
  const destination=r.blocks[2]
  if(locks.has(destination)&&locks.get(destination)!==t){
   t.wait=true;t.speed=0;return
  }
  locks.set(destination,t);t.wait=false
 }
 // Clear the last riders before the doors close for the non-passenger move.
 if(ride===t&&(r.s===28&&r.dir===1||r.s===35&&r.dir===-1||t.line.id==="M3"&&terminal(r.s,r.dir))&&r.kind==='stop'&&old+dt>=r.duration-5){
  const door=portals.reduce((a,b)=>Math.abs(a-player.x)<Math.abs(b-player.x)?a:b)
  ride=null;enter('platform',car+door,-175*r.dir)
  showToast(names[r.s]+' · Кінцева. Посадка на протилежній колії')
 }
 t.t=Math.min(r.duration,old+dt)
 if(r.kind==='stop'&&old<r.duration-4.6&&t.t>=r.duration-4.6&&audible(t)){
  showToast('Обережно, двері зачиняються!')
  soundscape.announce('warn',0);closeChime()
 }
 if(r.kind==='stop'&&old<r.duration-1.6&&t.t>=r.duration-1.6&&audible(t))soundscape.door(t,false)
 if(t.t>=r.duration-1e-8){
  const extra=old+dt-r.duration
  if(!reserve(t,nextLeg(t))){
   t.wait=true;motion(t);return
  }
  t.t=Math.max(0,extra)
  motion(t)
  if(t.leg.kind==='stop'){
   if(r.kind==="turn")t.swaps.clear()
   t.party=null
   if(ride===t){
    station=t.s
    if(r.kind==='run')state.trips++
   }
   if(audible(t)){soundscape.door(t,true);showToast('Станція «'+names[t.s]+'»')}
  }else if(ride===t){
   if(t.leg.kind==='run'){
    soundscape.announce('next',t.leg.to)
    showToast('Наступна станція — '+names[t.leg.to])
   }else showToast('Оборот поїзда · Залишайтеся у вагоні')
  }
 }else motion(t)
}
// An arrival belongs to a position on the cycle, independent of the listener.
const runIndex=new Map(route.filter(r=>r.kind==='run').map(r=>[r.blocks[0],r]))
const cycleStart=[]
for(const r of route)cycleStart.push(r.start)
const arrivals=new Map(route.flatMap((r,i)=>r.kind==='stop'?[[r.blocks[0],cycleStart[i]]]:[]))
function boardInfo(s,dir){
 const arrival=arrivals.get(platformKey(s,dir))
 let eta=Infinity,at=null
 for(const t of lineOf(s).fleet){
  if(t.leg.kind==='stop'&&t.s===s&&t.dir===dir)at=t
  const delta=arrival-cycleStart[t.index]-t.t
  eta=Math.min(eta,delta>0?delta:delta+lineOf(s).period)
 }
 const end=terminal(s,dir)
 return {stationId:s,at,eta,end,dir,dest:end?('Висадка'):names[endOf(s,dir)],signal:!!at&&!at.wait&&entryKeys(route[nextLeg(at)]).every(k=>!locks.has(k)||locks.get(k)===at)}
}
function timeText(seconds){
 const n=Math.ceil(Math.max(0,seconds-1e-7))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
resetDispatch()
