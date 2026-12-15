// One public-address channel per listener. Safety events take priority over reminders.
function createSpeakers(ctx,pa,sample,gain,source,filter,level){
 const spatial=ctx.createStereoPanner(),volume=gain(spatial)
 const high=filter(volume,210,'highpass'),low=filter(high,5200)
 spatial.connect(pa)
 const wet=gain(pa,0),echo=ctx.createConvolver()
 const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.78),ctx.sampleRate)
 for(let channel=0;channel<2;channel++){
  const data=ir.getChannelData(channel)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3)
 }
 echo.buffer=ir;spatial.connect(echo);echo.connect(wet)
 let active=null,busy=0,location='',due=0,trip=null,announced=false,reminded=false,finish=0
 const pools={escalator:['right','rail','kids','care','exit'],gate:['gate','ticket','rules'],hall:['rules','kids','order'],platform:['line','order','alert']}
 const indices={},random=(a,b)=>a+Math.random()*(b-a)
 function points(){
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
  const atSource=active.preview||active.zone===zone
  level(volume.gain,atSource?(p ? .91*strength(p) : .97):0,.12)
  level(spatial.pan,p?clamp((p[1]-player.x)/385,-.88,.88):0,.09)
 }
 function play(id,priority=1,point=null,preview=false){
  if(muted||!samples[id]||(!preview&&paused))return false
  const now=ctx.currentTime
  if(active&&now<busy&&priority<=active.priority&&!preview)return false
  const buf=sample(id)
  if(active)active.node.stop()
  const interior=zone==='car'||preview
  level(low.frequency,interior?6200:3900,.02)
  level(high.frequency,interior?125:290,.02)
  level(wet.gain,interior?.055:.29,.02)
  const node=source(buf,low,false,1,.08)
  active={node,point,priority,zone,preview}
  busy=now+buf.duration+.38
  position()
  return true
 }
 function announce(key,id,preview=false){
  const name=key+id
  return play(name,preview?5:key==='warn'?4:key==='next'?3:2,null,preview)
 }
 function tick(){
  const time=state.clock
  if(paused)return
  const here=zone+'/'+station
  if(location!==here){
   location=here;due=time+random(3,6)
   if(active&&active.zone!==zone&&!active.preview){active.node.stop();active=null;busy=0}
  }
  position()
  if(muted||zone==='street'){trip=null;return}
  if(ride){
   const t=ride,r=t.leg
   if(trip!==t){trip=t;announced=false;reminded=false;finish=0}
   if(r.kind==='turn'){announced=false;reminded=false;finish=0;return}
   if(r.kind==='stop'){
    if(terminal(t.s,t.dir)){
     if(!finish&&t.t>3.7&&t.t<14&&play('last'))finish=1
     if(finish===1&&t.t>10&&t.t<17&&play('thanks'))finish=2
    }else if(!announced&&t.t>4&&t.t<13)announced=play(t.dir>0?'route7':'route0')
   }else{
    if(!announced&&t.t>6)announced=play(t.dir>0?'route7':'route0')
    if(!reminded&&t.t>22&&t.t<52)reminded=play('lean')
   }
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
  if(active)active.node.stop()
  active=trip=null;location='';busy=0
 }
 return {announce,tick,reset}
}
