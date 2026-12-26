let station=0,zone='platform',ride=null,car=0,objects=[],bounds,seat=null,walk=0
let player={x:0,y:95},cam={...player},money=Math.max(80,stations.length*8),tickets=0,transfer=null
let gateEffect=null
function enter(place,x,y){

 if(zone==='street'&&place!=='street')clearStreet()
 if(zone==='inside')roomLayer=null
 if(place!=='inside'&&zone==='inside')venue=null
 if(typeof Comfort!=='undefined')Comfort.reset()
 zone=place;seat=null;player={x,y};cam={x,y};objects=[]
 function add(type,x,y,w,h,extra={}){objects.push({type,x,y,w,h,...extra})}
 function access(y){
  if(!twinIncline(station))add('stairs',-100,y,160,100)
  add((station>=30&&station<=35)?'stairs':'escalator',100,y,146,100)
 }
 if(zone==='link'){Link.layout(add)
 }else if(zone==='rotunda'&&station===37){
  bounds=[680,205]
  for(const x of [-225,0,225])add(x?'stairs':'escalator',x,120,146,100)
 }else if(zone==='rotunda'){
  bounds=[410,285];add('escalator',100,-205,144,82);add('escalator',100,205,144,82)
 }else if(zone==='platform'){
  bounds=[platformWidth,station===30?508:218];objects=nearbyPlatform(station)
 }else if(zone==='hall'){
  bounds=[880,455];access(-310)
  for(let side of [-1,1]){
   add('rail',side*571,0,618,20)
   add('kiosk',side*435,219,206,100)
   add('machine',side*225,215,68,72)
   add('bench',side*630,-248,112,36)
   for(let y of [-155,340])add('column',side*720,y,52,48)
  }
  for(let x=-250;x<=250;x+=100)add('gate',x,0,24,76)
  for(let x=-200;x<=200;x+=100)add('pass',x,0,76,15)
  if(station>=8)centralHall(station,add)
  if(station===37){
   for(const x of [-225,0,225])add(x?'stairs':'escalator',x,390,146,100)
  }else add('exit',0,434,286,42)
  // Unpaid concourse. Keep the central sign for the routed or return exit.
  if(station>=25){
   const doors=Podil.exits.filter(e=>e.station===station&&!e.inOnly).sort((a,b)=>a.number-b.number)
   doors.forEach((door,i)=>{
    const side=i<doors.length/2?-1:1
    const slot=side<0?i:doors.length-i-1
    add('landing',side*(812-99*slot),434,90,42,{door,i:door.number})
   })
  }
 }else if(zone==='inside'){interiorLayout(add)
 }else if(zone==='street'){
  streetLayout(add);Podil.update()
 }else{
  bounds=[544,84]
  for(let [a,b] of spans)for(let y of [-64,64])add('cushion',(a+b)/2,y,b-a,28)
  for(let x of [-270,0,270])for(let y of [-24,24])add('pole',x,y,8,8)
  for(let side of [-1,1]){
   if(car===side*2312)add('cab',side*512,0,114,174)
   else for(let y of [-54,54])add('box',side*488,y,46,26)
  }
 }
}
function blocked(x,y){
 if(zone==='platform'&&station===30&&Math.abs(y)<229)return true
 if(zone==='rotunda'&&station!==37&&Math.hypot(x/396,y/272)>1)return true
 if(zone==="street")return !Podil.inBand(y)||Podil.blocked(x,y)
 return (zone==="street"?x< -2650||x>7200||y< -400||y>cityEnd+385:Math.abs(x)>bounds[0]-13)||Math.abs(y)>bounds[1]-13||objects.some(o=>Math.abs(o.x-x)<o.w/2+13&&Math.abs(o.y-y)<o.h/2+13)
}
// The same four directed flights are used for travel and checkpoint validation.
function deepFlight(from,y){
 const middle=from==='rotunda',up=from==='platform'||middle&&y<0
 return {label:middle?(up?'До вестибюля':'На платформу'):'Проміжний зал',
  place:middle?(up?'hall':'platform'):'rotunda',y:middle?(up?-214:95):(up?112:-112),duration:middle===up?10:12}
}
function travel(label,place,x,y,duration=.32,target=station){
 return [label,()=>{transfer={left:duration,duration,place,x,y,target}}]
}
function interaction(){
 if(transfer||paused||mapPanel.open||$("liftPanel").open)return
 if(seat)return ['Встати',()=>{player=seat;seat=null}]
 const local=Link.action()||Arcade.lobby()||buildingAction();if(local)return local
 const {x,y}=player
 if(zone==='platform'||ride){
  for(let t of trains){
   if(ride?ride!==t||y*t.dir*doorSide(station)<4:-y*t.dir<(station===30?229:159))continue
   if(t.s!==station||!doorsOpen(t)||(!ride&&terminal(t.s,t.dir)))continue
   for(let c of ride?[car]:cars)for(let d of portals){
    if(Math.abs(x-d-(ride?0:c))>42)continue
    if(ride)return ['Вийти на платформу',()=>{const old=cam;ride=null;enter('platform',c+d,-boardingY(station)*t.dir);cam={x:old.x+c,y:old.y-stations[station].platformY*t.dir}}]
    return ['У вагон · '+names[endOf(t.s,t.dir)],()=>{const old=cam;ride=t;car=c;enter('car',d,20*t.dir*doorSide(station));cam={x:old.x-c,y:old.y+stations[station].platformY*t.dir}}]
   }
  }
 }
 if(zone==='hall'&&Math.abs(x)<248&&Math.abs(y)<80&&Math.abs(x-Math.round(x/100)*100)<34){
  const out=y<0
  if(!surfaceOpen(station))return [out?'До кас · Вихід у місто закрито':'Назад до поїздів',()=>{player.y=out?66:-66;soundscape.gate(true)}]
  return [out?'Пройти до виходу':'Прикласти квиток',()=>{
   if(!out&&!tickets)return soundscape.gate(false),showToast('Купіть квиток у касі або терміналі')
   if(!out)tickets--
   soundscape.gate(true);player.y=out?66:-66;gateEffect={x:Math.round(x/100)*100,until:state.clock+.65}
  }]
 }
 if(ride){
  const free=seats.filter(s=>!occupied(ride,car,s)).sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y))[0]
    if(free&&dist(x,y,free.x,free.y)<58)return ['Сісти',()=>{seat=player;player={...free};beep(370,.06)}]
 }
 const distanceTo=o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w/2),Math.max(0,Math.abs(y-o.y)-o.h/2))
 for(let o of objects.filter(o=>["bench","entry","exit","landing","machine","kiosk","stairs","escalator"].includes(o.type)).sort((a,b)=>distanceTo(a)-distanceTo(b))){
  if(station===37&&o.y>0&&['stairs','escalator'].includes(o.type)&&distanceTo(o)<=53){
   const up=zone==='hall'
   return travel((o.x?'Сходи':'Ескалатор')+(up?' · Підземний перехід':' · До кас'),up?'rotunda':'hall',o.x,up?20:320,o.x?.65:1.35)
  }
  if((station<29||station>=36)&&((o.type==="stairs"&&x>0)||(o.type==="escalator"&&x<=0)))continue
  if(distanceTo(o)>53)break
  switch(o.type){
   case 'seat':case 'bench':return ['Сісти',()=>{seat=player;player={x:o.x,y:o.y}}]
   case 'entry':if(y>o.y+107&&Math.abs(x-o.x)<163)return travel('Увійти · '+names[o.id],'hall',0,345,.32,o.id);break
   case 'landing':return travel('Вийти в місто · '+o.i,'street',...o.door.at,.65)
   case 'exit':if(!surfaceOpen(station))return ['Вихід зачинено',()=>showToast('За межами відкритої частини міста')]
    return travel('Вийти в місто','street',...Journey.preferredExit(station))
   case 'machine':case 'kiosk':return ['Купити квиток · 8 ₴',()=>{
    if(money<8)return showToast('Недостатньо коштів')
    money-=8;tickets++;chime();showToast('Квиток придбано')
   }]
   case 'stairs':case 'escalator':{
    if(twinIncline(station)){
     const leg=deepFlight(zone,o.y)
     return travel('Ескалатор · '+leg.label,leg.place,100,leg.y,leg.duration)
    }
    if(station===30){
     if(zone==='platform')return travel('Сходи · До вестибюля','hall',Math.sign(y)*-100,-214,1)
     return travel('Сходи · До '+names[endOf(30,Math.sign(o.x))],'platform',100,-325*Math.sign(o.x),1)
    }
    const up=zone==='platform',es=o.type==='escalator'
    return travel((es?'Ескалатор':'Сходи')+(up?' · До виходу':' · На платформу'),up?'hall':'platform',o.x,up?-214:95,es?1.35:.55)
   }
  }
 }
}
