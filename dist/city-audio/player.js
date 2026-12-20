// No eager audio fetches. Keep only the four most recently decoded sources.
function cityMix(a,s){
 const [start,end]=a.hours,h=s.hour
 if(s.paused||!(start<end?h>=start&&h<end:h>=start||h<end))return null
 if(a.street?s.zone!=='street':s.zone!=='inside'||!a.building||a.building!==s.building||
   a.door!=null&&a.door!==s.door||a.floor!=null&&a.floor!==s.floor)return null
 const dx=a.x-s.x,d=Math.hypot(dx,a.y-s.y)
 if(!(d<a.radius))return null
 return {gain:Math.max(0,Math.min(1,a.volume))*(1-d/a.radius)**2,pan:Math.max(-1,Math.min(1,dx*2/a.radius))}
}
function makeRecordingPlayer(ctx,bus,hall,clips=cityRecordings){
 const cache=new Map(),voices=new Map()
 const ramp=(p,v,seconds)=>p.setTargetAtTime(v,ctx.currentTime,Math.max(.01,seconds/3))
 async function start(a,v){
  try{
   if(!cache.has(a.file)){
    if(!/^[\w.-]+$/.test(a.file)||!a.source||!a.license)throw Error('Missing local file or rights metadata')
    const response=await fetch('city-audio/'+a.file)
    if(!response.ok)throw Error(response.status)
    const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
    if(cache.size>=4)cache.delete(cache.keys().next().value)
    cache.set(a.file,buffer)
   }
   if(voices.get(a.id)!==v)return
   const src=ctx.createBufferSource(),amp=ctx.createGain(),pan=ctx.createStereoPanner()
   src.buffer=cache.get(a.file);src.loop=a.loop
   amp.gain.value=0;pan.pan.value=v.mix.pan
   src.connect(amp);amp.connect(pan);pan.connect(a.profile==='hall'?hall:bus)
   Object.assign(v,{src,amp,pan})
   src.onended=()=>{
    src.disconnect();amp.disconnect();pan.disconnect()
    v.src=null;v.at=ctx.currentTime+(a.interval||60)
   }
   ramp(amp.gain,v.mix.gain,a.fade);src.start()
  }catch(e){v.at=ctx.currentTime+90;console.warn('City audio',a.id,e.message)}
 }
 return s=>{
  for(const a of clips){
   let v=voices.get(a.id)
   const mix=cityMix(a,s)
   if(!mix){
    if(v?.src){ramp(v.amp.gain,0,a.fade);v.src.stop(ctx.currentTime+2*a.fade)}
    voices.delete(a.id);continue
   }
   if(!v){v={at:ctx.currentTime+(a.delay||0)};voices.set(a.id,v)}
   v.mix=mix
   if(v.src){ramp(v.amp.gain,mix.gain,a.fade);ramp(v.pan.pan,mix.pan,.15)}
   else if(v.at<=ctx.currentTime){v.at=Infinity;start(a,v)}
  }
 }
}
