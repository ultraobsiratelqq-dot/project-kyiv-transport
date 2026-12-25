// Web Audio. All buffers are bundled, including the Ukrainian PA voice.
function pcmBytes(data){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(data)
 const str=atob(data),raw=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)raw[i]=str.charCodeAt(i)
 return raw
}
const soundscape=(()=>{
 let ctx,master,env,pa,speakers,railBus,hallBus,townBus,escalatorPan,noise,wind,escalator,city,rumble
 let urbanAudio;let roomNoise,bed,hiss,nextBird=0
 const adSwitch=$('audioAds')
 try{adSwitch.checked=localStorage.getItem('kyiv.audioAds')!=='off'}catch{}
 adSwitch.onchange=()=>{try{localStorage.setItem('kyiv.audioAds',adSwitch.checked?'on':'off')}catch{}}
 const buffers={},levels=[.78,.74,.96,1,1,1],engines=new Map()
 const level=(p,v,t=.055)=>p.setTargetAtTime(v,ctx.currentTime,t)
 function gain(to,v=0){
  const g=ctx.createGain();g.gain.value=v;g.connect(to);return g
 }
 function settings(){
  if(ctx){
   level(master.gain,muted||document.hidden?0:levels[0],.02)
   level(env.gain,levels[1]);level(pa.gain,levels[2]);level(railBus.gain,levels[3]);level(hallBus.gain,levels[4]);level(townBus.gain,levels[5])
  }
  $('soundWave').setAttribute('d',muted?'m16 9 5 6m0-6-5 6':'M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12')
  $('sound').setAttribute('aria-label',muted?'Увімкнути звук':'Вимкнути звук')
  try{localStorage.setItem('kyiv.audio',JSON.stringify({levels,muted}))}catch{}
 }
 try{
  const saved=JSON.parse(localStorage.getItem('kyiv.audio'))
  if(saved&&[3,6].includes(saved.levels.length)&&saved.levels.every(n=>n>=0&&n<=1)){
   levels.splice(0,saved.levels.length,...saved.levels);muted=!!saved.muted
  }
 }catch{}
 levels.forEach((v,i)=>{
  const el=$('vol'+i)
  el.value=Math.round(v*100)
  el.previousElementSibling.textContent=el.value+'%'
  el.oninput=()=>{
   levels[i]=el.value/100;el.previousElementSibling.textContent=el.value+'%'
   if(i===0&&levels[i])muted=false
   settings()
  }
  el.onchange=()=>i===2?announce('arr',station,true):tone(620,.12,0,.1)
 })
 settings()
 function source(buf,to,loop=false,rate=1,delay=0){
  const n=ctx.createBufferSource()
  n.buffer=buf;n.loop=loop;n.playbackRate.value=rate;n.connect(to)
  if(!loop)n.addEventListener("ended",()=>n.disconnect(),{once:true})
  n.start(ctx.currentTime+delay);return n
 }
 function filter(to,hz,type='lowpass'){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.connect(to);return f
 }
 function osc(to,hz,type='sine'){
  const n=ctx.createOscillator();n.type=type;n.frequency.value=hz;n.connect(to);n.start();return n
 }
 function sample(id){
   if(buffers[id])return buffers[id]
   const data=samples[id]
   const raw=pcmBytes(data),view=new DataView(raw.buffer)
   // Supplied files are mono, 16-bit PCM.
   let start=12
   while(view.getUint32(start)!==0x64617461)start+=8+view.getUint32(start+4,true)
   const buf=ctx.createBuffer(1,view.getUint32(start+4,true)/2,view.getUint32(24,true))
   const channel=buf.getChannelData(0)
   for(let j=0;j<channel.length;j++)channel[j]=view.getInt16(start+8+j*2,true)/32768
   if(!['rolling','doors','ventilation'].includes(id)){
    const prior=Object.keys(buffers).filter(k=>!['rolling','doors','ventilation'].includes(k))
    if(prior.length>=4)delete buffers[prior[0]]
   }
   return buffers[id]=buf
 }
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  const safety=ctx.createDynamicsCompressor()
  safety.threshold.value=-12;safety.ratio.value=5;safety.connect(ctx.destination)
  master=gain(safety);env=gain(master);pa=gain(master);railBus=gain(env);hallBus=gain(env);townBus=gain(env);speakers=createSpeakers(ctx,pa,sample,gain,source,filter,level)
  for(const id of ['doors','rolling','ventilation'])sample(id)
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  roomNoise=gain(hallBus);bed=filter(roomNoise,580,"bandpass");source(noise,bed,true);hiss=gain(hallBus);osc(hiss,84,"sine");wind=gain(hallBus);source(buffers.ventilation,wind,true)
  city=gain(townBus);source(noise,filter(city,740),true);source(noise,filter(gain(city,.16),2400),true,.8)
  rumble=filter(gain(city,1.3),220);source(noise,rumble,true,.75)
  escalatorPan=ctx.createStereoPanner();escalatorPan.connect(hallBus);escalator=gain(escalatorPan);source(noise,filter(escalator,460),true,.91)
  osc(gain(escalator,.14),93,'triangle')
  const chain=gain(escalator,.16)
  source(noise,filter(chain,1160,'bandpass'),true,.68)
  osc(gain(chain.gain,.075),5.25)
  const deep=roomResponse(ctx,2.52,.041)
  escalatorPan.connect(deep);deep.connect(gain(hallBus,.19))
  for(const t of [0,1]){
   const pan=ctx.createStereoPanner();pan.connect(railBus);const bus=gain(pan),motor=gain(bus),brake=gain(bus),rolling=gain(bus)
   const overtone=gain(motor),harmonic=osc(overtone,120),drive=osc(motor,60,'triangle'),wheels=source(buffers.rolling,rolling,true)
   source(noise,filter(gain(bus,.26),680),true)
   const squeak=osc(gain(brake,.15),1200)
   source(noise,filter(brake,1860,'bandpass'),true)
   const tunnel=gain(bus);osc(gain(tunnel,.085),48);source(noise,filter(tunnel,310),true)
   engines.set(t,{harmonic,overtone,pan,tunnel,bus,motor,brake,rolling,drive,wheels,squeak})
  }
  settings()
 }
 function unlock(){
  if(!ctx)init()
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 for(const evt of ['pointerdown','pointerup','touchend','keydown','click'])addEventListener(evt,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{
  settings()
  if(ctx&&!document.hidden)ctx.resume().catch(()=>{})
 })
 function tone(freq,duration,delay=0,volume=.07,end=freq,to=env){
  if(!ctx||muted)return
  const t=ctx.currentTime+delay,g=gain(to),n=ctx.createOscillator()
  n.frequency.value=freq;n.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.008)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  n.onended=()=>{n.disconnect();g.disconnect()};n.connect(g);n.start(t);n.stop(t+duration)
 }
 function burst(hz,length,volume,delay=0,to=env){
  const t=ctx.currentTime+delay,g=gain(to)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.01)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  const n=source(noise,filter(g,hz),false,.8+Math.random()*.4,delay)
  n.stop(t+length)
 }
 function step(fast){
  if(!ctx||muted)return
  const strength=(fast?1.38:1)*(.87+Math.random()*.25)
  burst(zone==='street'?(Math.abs(player.x-spine(rowId(player.y)))<80?2400:1850):insideCity()?venue.kind==='coffee'?760:1620:1280,.14,.29*strength)
  burst(430,.2,.29*strength,.036)
  if(zone==="link"){burst(850,.31,.095*strength,.118,hallBus);burst(620,.35,.052*strength,.245,hallBus)}
  tone(152,.105,.006,.12*strength,62)
 }
 function gate(ok){
  if(!ctx)return
  tone(ok?910:245,.18,0,.15,ok?910:245,hallBus)
  if(ok){tone(1260,.12,.08,.07,1260,hallBus);burst(670,.2,.6,.16,hallBus);burst(950,.12,.4,.42,hallBus)}
  else tone(210,.24,.17,.13,210,hallBus)
 }
 const falloff=(d,scale)=>1/(1+(d/scale)**2)
 function proximity(t){
  if(ride)return ride===t?1:0
  if(zone!=='platform')return 0
  const dx=Math.abs(offset(t,station)-player.x)
  return falloff(Math.hypot(Math.max(0,dx-2890),player.y+stations[station].platformY*t.dir),480)
 }
 function announce(...args){return speakers?.announce(...args)}
 function door(t,opening){
  if(!ctx||muted)return
  const nearest=Math.min(...cars.flatMap(a=>portals.map(d=>Math.abs(player.x-a-d))))
  const d=ride?Math.hypot(nearest,90-player.y*t.dir*doorSide(t.s)):Math.hypot(nearest,player.y+t.dir*(t.s===30?210:225))
  const v=falloff(d,340),m=t.model.sound
  source(buffers.doors,gain(railBus,v*.8),false,m.door*(opening?1.12:.9),0)
  burst(m.door*1500,.52,.2*v,.02,railBus)
  burst(m.door*480,.18,.7*v,opening?1:1.4,railBus)
  if(opening)announce('arr',t.s)
 }
 function update(){
  if(!ctx||document.hidden)return
  speakers.tick()
  if(!urbanAudio&&(zone==='street'||insideCity()))urbanAudio=makeCityAudio(ctx,townBus,noise,source,filter,osc,gain,level,tone,burst)
  urbanAudio?.tick()
  const street=zone==='street',platform=zone==='platform',time=state.clock
  const id=street?(Podil.active?Podil.nearest(player.y):district(player.y)):station
  const air=East.field(ride),span=ride?East.bridge(East.chain(ride)):0
  const hub=station>=32&&station<=35?[.036,.025,.048,.041][station-32]:0
  level(roomNoise.gain,street||ride||insideCity()?0:.058);level(bed.frequency,(street?[540,890,1640,360,600,1080,2250,740,490,1380,835,270,427,1930,715,1450,680,820]:[410,930,510,660,460,735,1000,345,572,705,355,855,542,634,380,708,459,889])[id%18]+34*Math.sin(time*(.51+id/16)))
  level(hiss.gain,street||ride||insideCity()?0:.013+.008*Math.sin(time*.7+id))
  level(wind.gain,air?air*(.095+span*.045):street||ride||insideCity()?0:stations[station].ambience)
  level(city.gain,air?air*(.045+.023*span+hub*(1-span)):street?.118+hub+.022*Math.sin(time*.6):insideCity()?.018:0,.23)
  level(rumble.frequency,[190,270,120,350,230,285,156,322,186,218,162,315,192,103,269,184,147,256][id%18]+85*Math.sin(time*.66))
  if(street&&darkness()<.7&&!paused&&time>nextBird){
   nextBird=time+[5,9,2,11,7,5,4,8,7,5,4,9,7,2,4,3,5,7][id%18]+Math.random()*5
   const nearest=Math.min(...objects.filter(o=>o.type==="tree").map(o=>Math.hypot(o.x-player.x,o.y-player.y)))
   const volume=.036*falloff(nearest,370)
   tone(2150,.16,0,volume,3200,townBus);tone(2890,.15,.19,volume,1920,townBus)
  }
  if(!street)nextBird=time+1
  const d=Math.hypot(player.x-100,player.y+(platform?0:310))
  level(escalatorPan.pan,clamp(((zone==='link'?Math.sign(player.x)*1170:100)-player.x)/400,-.85,.85));level(escalator.gain,station>=30&&station<=35?0:station===29&&escalatorField()>0 ? .53*escalatorField():zone==='link'?.43*escalatorField():platform||zone==='hall'?.37*falloff(d,167)+.18*escalatorField():0,.18)
  const local=ride?[ride]:zone==='platform'?trains.filter(t=>Math.abs(offset(t,station)-player.x)<6400).sort((a,b)=>proximity(b)-proximity(a)):[]
  for(const [slot,e] of engines){
   const t=local[slot]
   if(!t){if(e.live)level(e.bus.gain,0);e.live=false;continue}e.live=true
   const v=t.speed/15,m=t.model.sound
   const braking=t.braking?Math.sin(Math.PI*Math.min(1,v)):.0
   level(e.pan.pan,ride?0:clamp((offset(t,station)-player.x)/3400,-.8,.8));level(e.bus.gain,proximity(t)*(paused?0:.17+.53*Math.min(1,v*3)))
   level(e.drive.frequency,m.base+v*m.rise)
   level(e.harmonic.frequency,(m.base+v*m.rise)*[0,2,3,4,1.5,2.5][t.model.id])
   level(e.overtone.gain,[0,.24,.14,.27,.39,.2][t.model.id])
   level(e.tunnel.gain,ride===t?v*.62*(1-air)+tunnelField()*.19:0)
   level(e.motor.gain,.04+v*(!t.braking?.15:.07))
   level(e.wheels.playbackRate,(.44+v*.85)*m.wheel)
   level(e.rolling.gain,v*(.76+.19*span*Math.cos(East.chain(t)*Math.PI/(East.chain(t)>1430?5.8:8))+.14*Math.cos(t.distance*2*Math.PI/12)))
   level(e.brake.gain,braking*.48)
   level(e.squeak.frequency,m.brake+v*760+Math.sin(time*25)*8)
  }
 }
 return {urban:key=>urbanAudio?.effect(key),settings,update,step,tone,gate,door,announce,reset:()=>speakers?.reset(),warning:()=>{for(let i=0;i<3;i++)tone(640,.16,i*.28,.07,640,railBus)}}
})()
