// A checkpoint contains identities and positions, never terrain, audio or graphics.
const Session=(()=>{
 const key='kyiv.m2.session.1'
 let due=0,pending=null,warned=false
 const safeIndex=i=>Number.isInteger(i)&&!!stations[i]
 // Only persist the remaining time. Rebuild endpoints from trusted station layout.
 function incline(){
  if(!transfer)return
  if(twinIncline(station)&&['hall','platform','rotunda'].includes(zone)&&transfer.duration>=10)return transfer.left
  if((station<29||station>=36)&&['hall','platform','link','rotunda'].includes(zone)&&transfer.duration===1.35)return transfer.left
 }
 function restoreIncline(left){
  if(left===undefined)return
  if(!Number.isFinite(left)||left<=0||(station>=30&&station<=35)||!['platform','hall','rotunda','link'].includes(zone))throw Error('incline')
  if(station===37&&(zone==='rotunda'||zone==='hall'&&player.y>0)){
   const up=zone==='hall'
   if(left>1.35||Math.abs(player.x)>86)throw Error('upper passage')
   transfer={left,duration:1.35,x:0,y:up?20:320,place:up?'rotunda':'hall',target:37}
   return
  }
  const link=Link.action()
  if(link){
   link[1]()
   if(transfer.duration!==1.35||left>transfer.duration)throw Error('link phase')
   transfer.left=left
   return
  }
  if(zone==='link')throw Error('link landing')
  const up=zone==='platform'
  const leg=twinIncline(station)?deepFlight(zone,player.y):{place:up?'hall':'platform',y:up?-214:95,duration:1.35}
  if(left>leg.duration||zone==='hall'&&player.y>=0)throw Error('incline phase')
  transfer={left,duration:leg.duration,x:100,y:leg.y,place:leg.place,target:station}
 }
 function snapshot(){
  const target=Journey.active?.target
  return {version:1,lift:transfer?.sound==='lift'?[transfer.next,transfer.left]:null,sitting:seat?[player.x,player.y]:null,incline:incline(),order:1,line:lineOf(station).id,direction:ride?.dir,station,zone,at:seat||player,angle:Journey.facing,clock:state.clock,daySeconds,trips:state.trips,money,tickets,
   ride:ride?.id,car:ride?car:0,venue:venue?.key,passage:venue?.k,floorNo,exit:Podil.lastId(),
   trains:trains.map(t=>[t.index,t.t,t.model.id]),selected,target,mode:Journey.active?.mode}
 }
 function save(){
  if((transfer&&transfer.sound!=="lift"&&incline()===undefined)||pending||!$('welcome').hidden)return
  try{
   const json=JSON.stringify(snapshot())
   const last=localStorage.getItem(key)
   if(last&&last!==json){try{if(JSON.parse(last)?.version===1)localStorage.setItem(key+'.previous',last)}catch{}}
   localStorage.setItem(key,json)
  }catch{if(!warned){warned=true;showToast('Автозбереження недоступне у цьому браузері')}}
 }
 function safe(i){
  ride=null;venue=null;floorNo=1;transfer=null;station=safeIndex(i)?i:0
  enter('platform',-135,-boardingY(station))
  showToast('Позицію відновлено на платформі · '+names[station])
 }
 function check(){
  if(!pending)return
  if(zone!==pending.zone){pending=null;return}
  if(zone==='street'&&!Podil.ready)return
  const point=pending;pending=null
  if(blocked(player.x,player.y)){
   Comfort.record('Позиція в перешкоді · '+zone+' '+player.x+' / '+player.y)
   if(zone==='street'){
    const e=Journey.exit(Podil.nearest(player.y),Journey.location())
    station=e.station;enter('street',...e.at)
   }else safe(station)
  }
  if(zone==='street'&&Array.isArray(point.sitting)){
   const bench=Podil.list.find(o=>o.kind==='bench'&&o.l===point.sitting[0]&&o.u===point.sitting[1])
   if(bench&&dist(player.x,player.y,bench.l,bench.u)<44){seat=player;player={x:bench.l,y:bench.u}}
  }
  if(zone!=='street'&&Array.isArray(point.sitting)){
   if(ride){
    const place=seats.find(s=>s.x===point.sitting[0]&&s.y===point.sitting[1])
    if(place&&!occupied(ride,car,place)&&dist(player.x,player.y,place.x,place.y)<58){
     seat=player;player={...place}
    }
   }else{
   const chair=objects.find(o=>['chair','bench'].includes(o.type)&&o.x===point.sitting[0]&&o.y===point.sitting[1])
   if(chair&&dist(player.x,player.y,chair.x,chair.y)<180){seat=player;player={x:chair.x,y:chair.y}}
   }
  }
  if(point.target)Journey.build(point.target,point.mode==='metro'?'metro':'walk')
 }
 function validTarget(t){
  return !t||typeof t.name==='string'&&Array.isArray(t.point)&&t.point.length===2&&t.point.every(Number.isFinite)&&
   (t.station==null||safeIndex(t.station))&&(t.floor==null||[1,2,3].includes(t.floor))
 }
 function restore(s){
  if(!s||!Array.isArray(s.trains)||s.version!==1||!safeIndex(s.station)||!['inside','platform','hall','street','car','rotunda','link'].includes(s.zone)||
    ![s.at?.x,s.at?.y,s.clock,s.daySeconds,s.money,s.tickets,s.trips].every(Number.isFinite)||
    s.clock<0||s.daySeconds<0||s.daySeconds>=86400||![metroIndex.byId.get('M2').fleet.length,36,43,50,56,63,68,trains.length].includes(s.trains?.length)||!validTarget(s.target))throw Error('checkpoint')
  if(s.zone==='rotunda'&&s.station!==37&&!twinIncline(s.station))throw Error('level')
  if(!s.order&&s.trains.length===36){
   // 0.5.0 numbered the four platforms west to east. Rotate the train cycle half a period.
   const reverse=i=>i>=18&&i<=21?39-i:i
   s.station=reverse(s.station);s.selected=reverse(s.selected)
   if(s.target?.station>=18)s.target.station=reverse(s.target.station)
   const {start}=metroIndex.byId.get('M1'),size=16,end=start+size
   for(const t of s.trains.slice(metroIndex.byId.get('M2').fleet.length)){
    if(t[0]<start||t[0]>=end)throw Error('legacy train')
    t[0]=start+(t[0]-start+size/2)%size
   }
   if(s.zone==='car'&&s.station>=18)s.at.y*=-1
   s.order=1
  }
  if([36,43,50,56].includes(s.trains.length)){
   const oldHalf=s.trains.length===56?28:s.trains.length===36?8:s.trains.length===43?14:22,extension=22-oldHalf
   // Anchor the new timetable to the occupied consist. Retain the existing liveries.
   const line=metroIndex.byId.get('M1'),base=metroIndex.byId.get('M2').fleet.length
   const slot=s.zone==='car'&&s.ride>=base?s.ride-base:0
   const [old,seconds]=s.trains[base+slot],leg=old-line.start
   if(!Number.isInteger(leg)||leg<0||leg>=2*oldHalf||!Number.isFinite(seconds)||seconds<0)throw Error('legacy phase')
   // The former reversal at the old western terminus now becomes the inbound boarding stop.
   const formerTurn=extension>0&&leg===oldHalf-1
   const shifted=8+(s.trains.length===56?leg:formerTurn?28+extension:leg>=oldHalf?leg+6+2*extension:leg+6)
   const anchor=route[line.start+shifted]
   const phase=anchor.start+(formerTurn?0:Math.min(seconds,anchor.duration-.001))
   for(const train of line.fleet){
    let elapsed=(phase+(train.slot-slot)*line.headway+line.period)%line.period
    let i=line.start
    while(elapsed>=route[i].duration)elapsed-=route[i++].duration
    s.trains[train.id]=[i,elapsed,s.trains[train.id]?.[2]??train.model.id]
   }
  }
  if(s.zone==='street'&&!KyivGeo.contains(...KyivGeo.metres(s.at.x,s.at.y)))throw Error('bounds')
  if(s.zone==='inside'&&!Number.isInteger(s.passage??s.venue))throw Error('interior id')
  const interior=s.passage==null?places[s.venue]:Arcade.groups[s.passage]
  if(s.zone==='inside'&&(!interior||!Number.isInteger(s.floorNo)||s.floorNo<1||s.floorNo>interior.floors))throw Error('venue')
  if(s.zone==='car'&&(!trains[s.ride]||!cars.includes(s.car)))throw Error('car')
  if(s.zone==='link'&&!transferPlan.some(l=>l.open&&l.ends.includes(s.station)))throw Error('link')
  if(s.trains.length===metroIndex.byId.get('M2').fleet.length){
   resetDispatch()
   s.trains.push(...metroIndex.byId.get('M1').fleet.map(t=>[t.index,t.t,t.model.id]))
  }
  if(s.trains.length===68){
   // The old 16-leg timetable starts at Lukianivska. Preserve the occupied
   // train's phase and ID, then space all M3 slots around it.
   const l=metroIndex.byId.get('M3'),base=l.fleet[0].id
   const slot=s.zone==='car'&&s.ride>=base?s.ride-base:0
   if(slot>=5)throw Error('legacy M3 slot')
   const [index,elapsed]=s.trains[base+slot],leg=index-l.start
   if(!Number.isInteger(leg)||leg<0||leg>=16||!Number.isFinite(elapsed)||elapsed<0)throw Error('legacy M3 phase')
   const anchor=route[l.start+(leg===15?4:leg+4)]
   const phase=anchor.start+(leg===15?0:Math.min(elapsed,anchor.duration-.001))
   for(const t of l.fleet){
    let sec=(phase+(t.slot-slot)*l.headway+l.period)%l.period,i=l.start
    while(sec>=route[i].duration)sec-=route[i++].duration
    s.trains[t.id]=[i,sec,s.trains[t.id]?.[2]??t.model.id]
   }
  }
  if(s.trains.length===63){
   resetDispatch()
   s.trains.push(...metroIndex.byId.get('M3').fleet.map(t=>[t.index,t.t,t.model.id]))
  }
  locks.clear()
  for(const t of trains){
   const [i,elapsed,model]=s.trains[t.id]
   if(!Number.isInteger(i)||!route[i]||!Number.isFinite(elapsed)||elapsed<0||elapsed>route[i].duration+.001||
      i<t.line.start||i>=t.line.end||!metroPlans[t.line.id].some(([id])=>id===model)||!reserve(t,i,elapsed))throw Error('train')
   t.t=elapsed;t.model=metroModels.get(model);t.party=t.cut=null;t.swaps=new Set();motion(t)
  }
  station=s.station;state.clock=s.clock;state.trips=s.trips;daySeconds=s.daySeconds;money=s.money;tickets=s.tickets
  Podil.restoreExit(s.exit);selected=safeIndex(s.selected)?s.selected:null
  if(Number.isFinite(s.angle))Journey.turn(s.angle)
  ride=s.zone==='car'?trains[s.ride]:null;car=ride?s.car:0
  if(ride)station=ride.s
  venue=s.zone==='inside'?interior:null;floorNo=venue?s.floorNo:1
  transfer=null;seat=null;goal=null;hudAt=-1;roofTime=-1
  enter(s.zone,s.at.x,s.at.y);restoreIncline(s.incline)
  if(venue&&Array.isArray(s.lift)){
   const [to,left]=s.lift
   if(Number.isInteger(to)&&to>=1&&to<=venue.floors&&to!==floorNo&&Number.isFinite(left)&&left>0&&left<=.42&&objects.some(o=>o.type==='lift')){
    changeFloor(to,0,'Ліфт')[1]();transfer.left=left
   }
  }
  pending=s;check()
 }
 function resume(){
  let candidate,found=false
  for(const suffix of ['', '.previous']){
   try{
    const raw=localStorage.getItem(key+suffix)
    if(!raw)continue
    found=true;candidate=JSON.parse(raw);restore(candidate);return true
   }catch{resetDispatch();transfer=pending=null}
  }
  if(found)safe(candidate?.station)
  return found
 }
 function tick(){
  check()
  if(!paused&&performance.now()>=due){due=performance.now()+5000;save()}
 }
 const launch=$('welcome')
 $('bootNotice').hidden=true;launch.hidden=false;paused=true
 const saved=resume()
 $('continueGame').textContent=saved?'Продовжити гру':'Почати гру'
 $('continueGame').onclick=()=>{launch.hidden=true;setHelp(false);last=performance.now()}
 $('greenTrip').onclick=()=>{
  if(saved&&!confirm('Почати нову гру замість поточного збереження?'))return
  pending=null;resetGame(false,36);save()
 }
 $('redTrip').onclick=()=>{pending=null;resetGame(false,18);save()}
 $('newTrip').onclick=()=>{pending=null;resetGame(false);save()}
 $('coverage').textContent=(osmIndex.area/1e6).toFixed(2).replace('.',',')+' км² міста'
 $('eastBuild').textContent='Карта '+osmIndex.keys.length+' секторів · '+osmIndex.counts.house+' будівель · '+(osmIndex.build||'оновіть сторінку')
 $('eastTrip').onclick=()=>{
  const id=Number($('eastStop').value)
  if(!Number.isInteger(id)||id<30||id>35)return
  if(saved&&!confirm('Почати нову гру замість поточного збереження?'))return
  pending=null;resetGame(true,id);save();showToast(names[id]+' · М1')
 }
 $('setOptions').onclick=()=>{launch.hidden=true;setHelp(true)}
 for(const id of ['redTrip','newTrip','reset','podilStart','southStart','heartStart','streetStart']){
  const start=$(id).onclick
  $(id).onclick=()=>{
   if((saved||launch.hidden)&&!confirm('Почати нову гру замість поточної поїздки?'))return
   start()
  }
 }
 addEventListener('pagehide',save)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 return {portable:()=>!pending&&(!transfer||transfer.sound==="lift"||incline()!==undefined),tick,snapshot,restore,save,resume,reset(){pending=null}}
})()
