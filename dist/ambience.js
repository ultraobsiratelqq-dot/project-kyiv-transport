// Pool limited to four nearby engines. Reuse emitters, release one-shots.
function makeCityAudio(ctx,bus,noise,source,filter,osc,gain,level,tone,burst){
 const room=gain(bus),street=gain(bus),voices=gain(bus),send=gain(room),echo=roomResponse(ctx,2.1,.033)
 const direct=gain(room,.76),wet=gain(room)
 direct.connect(echo);echo.connect(wet)
 const stepper=gain(direct),trees=gain(street)
 source(noise,filter(stepper,660),true,.8);osc(gain(stepper,.12),93,'triangle')
 const murmur=filter(voices,510,'bandpass')
 source(noise,murmur,true,.67);source(noise,filter(trees,1750,'bandpass'),true,.82)
 source(noise,filter(gain(street,.1),229),true,.38)
 source(noise,filter(gain(direct,.08),390),true,.7)
 const cars=Array.from({length:4},()=>{
  const pan=ctx.createStereoPanner();pan.connect(street)
  const out=gain(pan),engine=osc(gain(out,.14),74,'triangle'),tires=gain(out)
  source(noise,filter(tires,1180,'bandpass'),true,.69)
  return {pan,out,engine,tires}
 })
 const spray=ctx.createStereoPanner(),feet=ctx.createStereoPanner(),hallSteps=ctx.createStereoPanner()
 spray.connect(street);feet.connect(street);hallSteps.connect(direct)
 const water=gain(spray)
 source(noise,filter(water,2140,'bandpass'),true,1.12)
 source(noise,filter(gain(water,.6),720,'bandpass'),true,.92)
 const grove=ctx.createStereoPanner()
 grove.connect(street)
 let birdsAt=0
 let footAt=0
 let next=0,horn=0,beat=0,note=0,was=false,check=0
 function effect(key){
  if(key==='lift'){tone(792,.6,0,.13,792,direct);tone(528,.7,.21,.11,528,direct)}
  else if(key==='steps'){burst(800,.85,.39,0,direct)}
  else {burst(1100,.38,.26,.01,bus);tone(222,.14,.27,.12,80,bus)}
 }
 const recordings=makeRecordingPlayer(ctx,bus,direct)
 let detailAt=0
 let sourceList,nature=[],fountains=[],arteries=[]
 function tick(){
  const outside=zone==='street',inside=insideCity(),time=state.clock
  if(!outside&&!inside&&!was)return
  if(ctx.currentTime<check)return
  check=ctx.currentTime+.048
  was=outside||inside
  level(room.gain,inside?1:0,.23);level(street.gain,outside?1:inside?.055:0,.24)
  const kind=inside?venue.kind:''
  const [x,y]=outside?KyivGeo.metres(player.x,player.y):[player.x,player.y]
  recordings({zone,x,y,building:venue?.building,door:venue?.osm,floor:floorNo,paused,hour:daySeconds/3600%24})
  const railway=inside&&railwayRoom(venue)
  const cafe=['coffee','food','burger'].includes(kind)
  if(inside&&!paused&&time>detailAt){
   if(railway){
    for(let i=0;i<5;i++)burst(440+i*70,.1,.036,i*.17,direct)
   }else if(cafe){
    burst(1520,.6,.026,0,direct)
    tone(1780,.12,.43,.018,1610,direct)
    tone(2220,.09,.55,.013,2050,direct)
   }
   detailAt=time+5+Math.random()*9
  }
  const southern=outside&&Podil.active&&player.y>74700
  const coast=outside&&x>2600&&x<5030
  const west=outside&&Podil.active&&(x<-2600||x<2670&&y>1100&&y<3600||x>=2670)
  if(outside&&Podil.active&&sourceList!==Podil.list){
   sourceList=Podil.list
   nature=sourceList.filter(o=>o.kind==='park'||o.kind==='tree')
   fountains=sourceList.filter(o=>o.kind==='fountain')
   arteries=sourceList.filter(o=>o.kind==='road'&&o.lanes>=3)
  }else if(!outside&&sourceList){sourceList=null;nature=[];fountains=[];arteries=[]}
  const park=(west||southern)&&nature.some(o=>o.kind==='park'&&o.contains(player.x,player.y))
  const avenue=(west||southern)&&!park&&arteries.some(o=>o.kind==='road'&&o.lanes>=3&&o.distance(player.x,player.y)<340)
  const hub=outside&&x>9050&&Math.abs(y-150)<320||southern&&dist(player.x,player.y,...KyivGeo.world([330,6610]))<2200
  const crowd=coast&&x>3600?.032:hub?.085:park?.013:avenue?.063:southern?.026:.051
  level(voices.gain,inside?({railHall:.076,southHall:.072,hotel:.026,bazaar:.071,food:.057,museum:.014,theatre:.029,home:.008,library:.012,post:.031,terminal:.065,mall:.049,expo:.024}[kind]??.038):outside?Math.min(crowd,walkers.length*.004):0,.29)
  if((park||coast&&x>3650)&&!paused&&darkness()<.58&&time>birdsAt){
   level(grove.pan,Math.sin(time*1.6)*.82)
   const f=1700+560*Math.random()
   tone(f,.14,0,.044,f*1.52,grove);tone(f*1.34,.19,.16,.031,f*.91,grove)
   birdsAt=time+2.7+Math.random()*3.8
  }
  level(murmur.frequency,510+95*Math.sin(time*4))
  level(wet.gain,railway?(Math.abs(y)<400?.17:.64):kind==='passage'?.78:kind==='terminal'?.53:kind==='expo'?.68:kind==='mall'?.61:kind==='home'?.41:kind==='coffee'?.09:.22)
  level(stepper.gain,kind==='mall'?.45/(1+Math.pow(Math.hypot(Math.abs(player.x)-188,player.y+bounds[1]-66)/181,2)):0)
  if(paused)return
  const centre=outside&&Podil.active&&player.y>32000
  let range=920,dx=0
  if(centre)for(const o of fountains){
   const x=(o.l+o.r)/2-player.x,d=Math.hypot(x,(o.u+o.b)/2-player.y)
   if(d<range){range=d;dx=x}
  }
  level(water.gain,range<920?.57/(1+(range/212)**2):0,.14)
  level(spray.pan,clamp(dx/290,-.93,.93))
  if(time>footAt&&(centre||kind==='passage')){
   let distance=185,offset=0
   function hear(x,y){
    const d=Math.hypot(x-player.x,y-player.y)
    if(d<distance){distance=d;offset=x-player.x}
   }
   if(centre){for(const p of walkers)hear(p.x,p.y)}
   else for(let i=0;i<settings44.people*2;i++)hear(Math.sin(time*.21+i*2.7)*(bounds[0]-45),i%2?-28:54)
   const dest=centre?feet:hallSteps
   level(dest.pan,clamp(offset/160,-.9,.9))
   if(distance<185)burst(490+Math.random()*240,.095,.15*(1-distance/185),.02,dest)
   footAt=time+.32
  }
  if(outside){
   let foliage=900
   for(const o of Podil.active?nature:objects){
    if(!Podil.active&&o.type!=='tree')continue
    const x=o.l??o.x,y=o.u??o.y
    if(Math.abs(player.x-x)<foliage&&Math.abs(player.y-y)<foliage)foliage=Math.min(foliage,dist(player.x,player.y,x,y))
   }
   level(trees.gain,park?.21:(.13+.055*Math.sin(time*2))/(1+(foliage/327)**2))
   const nearest=motors.map(a=>[a,dist(player.x,player.y,a.x,a.y)]).filter(p=>p[1]<890).sort((a,b)=>a[1]-b[1])
   cars.forEach(({pan,out,engine,tires},i)=>{
    const [a,d]=nearest[i]||[]
    if(!a){level(out.gain,0);return}
    const k=a.speed/155
    level(out.gain,(park?.37:hub||avenue?1.14:southern?.79:1)*(.22+.42*k)/(1+(d/235)**2),.12)
    level(pan.pan,clamp((a.x-player.x)/363,-.95,.95));level(engine.frequency,47+12*a.kind+k*77)
    level(tires.gain,.04+k*.27)
    if(d<455&&time>horn&&a.blocked>2.7){
     for(const f of [360,448])tone(f,.28,0,.069,f,out)
     horn=time+14
    }
   })
  }else if(inside&&time>next){
   if(['market','mall','tech','pharmacy'].includes(kind))tone(970,.105,0,.028,970,direct)
   next=time+4+Math.random()*5
  }
  if((cafe||kind==='mall')&&time>=beat){
   const f=[293.66,349.23,440,523.25,392,329.63,261.63,329.63][note%8]*(venue.id===2?1.12:1)
   const volume=typeof Comfort==='undefined'?1:Comfort.values.music/100
   if(volume)tone(f,.83,0,volume*(kind==='mall'?.016:.041),f,direct);if(volume&&note%2===0)tone(f/2,1.3,0,.029*volume,f/2,direct)
   note++;beat=time+.51
  }
 }
 return {effect,tick}
}
