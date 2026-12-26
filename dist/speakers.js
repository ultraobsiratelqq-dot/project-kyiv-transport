// One public-address channel per listener. Safety events take priority over reminders.
function createSpeakers(ctx,pa,sample,gain,source,filter,level){
 const spatial=ctx.createStereoPanner(),volume=gain(spatial)
 const high=filter(volume,210,'highpass'),low=filter(high,5200)
 // Keep Chrome's filter chain awake through gaps between clips.
 const anchor=ctx.createConstantSource();anchor.offset.value=1e-8;anchor.connect(low);anchor.start()
 const space=voiceSpace(ctx,spatial,pa,gain,level,low,high)
 let active=null,busy=0,location='',due=0,trip=null,announced=false,reminded=false,finish=0
 const toggle=typeof document==='undefined'?null:document.getElementById('audioAds')
 let promos=!!toggle,nextPromo=state.clock+42,promo=0
 function stopPromo(){
  if(active?.priority===0){fade();active=null;busy=0}
 }
 if(toggle){
  try{promos=localStorage.getItem('kyiv.audioAds')!=='off'}catch{}
  toggle.checked=promos
  toggle.onchange=()=>{
   promos=toggle.checked
   if(!promos)stopPromo()
   try{localStorage.setItem('kyiv.audioAds',promos?'on':'off')}catch{}
  }
 }
 const pools={escalator:['right','rail','kids','care','exit'],gate:['gate','ticket','rules'],hall:['rules','kids','order'],platform:['line','order','alert']}
 const indices={},random=(a,b)=>a+Math.random()*(b-a)
 function points(){
  if(zone==='rotunda')return [['escalator',100,player.y<0?-205:205,280]]
  if((station>=30&&station<=35)&&zone==='platform')return [['platform',player.x,player.y,430]]
  if((station>=30&&station<=35)&&zone==='hall')return [['hall',0,320,305]]
  if(zone==='link')return [['escalator',Math.sign(player.x)*1110,0,320]]
  if(zone==='hall')return [['escalator',100,-310,235],['gate',clamp(player.x,-210,210),0,146],['hall',0,320,305]]
  if(zone==='platform')return [['escalator',100,0,240],['platform',Math.round(player.x/450)*450,player.y<0?-135:135,420]]
  return []
 }
 function strength(p){
  const d=Math.hypot(p[1]-player.x,p[2]-player.y)
  return 1/(1+(d/p[3])**2)
 }
 function position(){
  if(!active)return
  const p=active.point
  const es=p?.[0]==='escalator'
  const linked=es&&(zone==='hall'||zone==='platform')
  const near=active.preview||active.zone===zone||linked
  const dx=p?p[1]-player.x:0
  const dy=p?(linked?(zone==='hall'?-310:0):p[2])-player.y:0
  const dist=p?Math.hypot(dx,dy)/p[3]:0
  space(dist,active.preview)
  level(volume.gain,near?(p?.91/(1+dist*dist):.97):0,near?.115:.41)
  level(spatial.pan,clamp(dx/385,-.88,.88),.12)
 }
 function fade(){
  if(!active)return
  const now=ctx.currentTime
  active.fader.gain.setTargetAtTime(0,now,.014)
  active.node.stop(now+.074)
 }
 function play(id,priority=1,point=null,preview=false){
  if(muted||!samples[id]||(!preview&&paused))return false
  const now=ctx.currentTime
  if(!preview&&now<busy&&priority<=(active?.priority??1))return false
  const buf=sample(id)
  fade()
  const fader=gain(low,1),node=source(buf,fader,false,1,.08)
  node.onended=()=>{fader.disconnect();if(active?.node===node)active=null}
  active={node,fader,point,priority,zone,preview}
  busy=now+buf.duration+.38
  position()
  return true
 }
 function announce(key,id,preview=false){
  // The recorded clips retain the 0.5.0 station identifiers.
  const name=key==='arr'&&(id===8||id===19)?'green'+id:key+((key==='arr'||key==='next')&&id>=18&&id<=21?39-id:id)
  if(active?.priority!==0&&!preview&&key==='arr'&&active?.point?.[0]==='escalator'&&!ride&&id<18&&id!==7)return false
  return play(name,preview?5:key==='warn'?4:key==='next'?3:2,null,preview)
 }
 function tick(){
  const time=state.clock
  if(!promos||muted||ride||transfer||paused||active?.zone!==zone)stopPromo()
  if(paused)return
  const here=zone+'/'+station
  if(location!==here){
   location=here;due=time+(active?.point?.[0]==='escalator'?random(15,26):random(3,6))
  }
  position()
  if((transfer?.duration===1.35||transfer?.duration>=10)&&!active&&!muted){
   const n=indices.escalator??0
   if(play(pools.escalator[n],1,points()[0]))indices.escalator=(n+1)%pools.escalator.length
  }
  if(muted||zone==='street'){trip=null;return}
  if(ride){
   const t=ride,r=t.leg
   if(trip!==t){trip=t;announced=false;reminded=false;finish=0}
   if(r.kind==='turn'){announced=false;reminded=false;finish=0;return}
   if(r.kind==='stop'){
    if(terminal(t.s,t.dir)){
     if(!finish&&t.t>3.7&&t.t<14&&play(t.s===36?'syretsEnd':t.s===41?'greenEnd':t.s===28?'akEnd':t.s===35?'forestEnd':t.s>=18?'redEnd':t.s===17?'end17':'last'))finish=1
     if(finish===1&&t.s<18&&t.t>10&&t.t<17&&play('thanks'))finish=2
    }else if(!announced&&t.t>4&&t.t<13)announced=play('route'+endOf(t.s,t.dir))
   }else{
    if(!announced&&t.t>6)announced=play('route'+endOf(t.s,t.dir))
    if(!reminded&&t.t>22&&t.t<52)reminded=play('lean')
   }
   return
  }
  // A passenger can step out during the first sentence at the terminus.
  if(zone==='platform'&&(station===28||station===35||station===36||station===41)&&trip?.s===station&&terminal(station,trip.dir)&&trip.leg.kind==='stop'&&!finish&&trip.t<14){
   if(trip.t>3.7&&play(station===36?'syretsEnd':station===41?'greenEnd':station===35?'forestEnd':'akEnd',2))finish=1
   return
  }
  trip=null
  if(zone==='platform'){
   for(const t of trains){
    const r=t.leg,left=r.duration-t.t
    if(r.kind==='stop'||r.to!==station||left>9||left<6.4)continue
    if(t.warnedAt!==r||time-t.warnedTime>15){
     const x=Math.round(player.x/450)*450
     if(play('approach',2,['platform',x,-t.dir*185,515])){
      t.warnedAt=r;t.warnedTime=time;due=time+random(14,24)
     }
    }
   }
  }
  // Fit between reminders without ever pushing their deadlines back.
  if(promos&&time>=nextPromo&&due-time>13&&!transfer&&!active&&zone==='hall'){
   const point=points().sort((a,b)=>strength(b)-strength(a))[0]
   if(play('sponsor'+promo,0,point)){
    promo=(promo+1)%3
    nextPromo=time+80
   }
  }
  if(time<due)return
  const options=points()
  if(!options.length)return
  const weight=p=>strength(p)*(p[0]==='escalator'?1.22:1)
  options.sort((a,b)=>weight(b)-weight(a))
  const point=options[0],key=point[0],list=pools[key]
  const index=indices[key]??0
  if(play(list[index],1,point)){
   indices[key]=(index+1)%list.length
   due=time+random(16,34)
  }
 }
 function reset(){
  fade()
  active=trip=null;location='';busy=0;nextPromo=42
 }
 return {announce,tick,reset}
}
