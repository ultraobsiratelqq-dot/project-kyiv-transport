function resetGame(street,start=0){
 Session.reset();Journey.reset();$('welcome').hidden=true;Podil.reset();clearStreet();goal=venue=null;daySeconds=28800;floorNo=1;soundscape.reset();setRun(false);selected=null;station=0;ride=transfer=null;money=Math.max(80,stations.length*8);tickets=state.trips=state.clock=0
 resetDispatch()
 setHelp(false);station=start;enter(street?'street':'platform',...(street?entrances[start]:[-135,-boardingY(start)]))
 showToast('Нова поїздка')
}
$('reset').onclick=()=>resetGame(false)
$('podilStart').onclick=()=>{resetGame(true,5);showToast('Контрактова площа · Поділ')}
$('southStart').onclick=()=>{resetGame(true,15);showToast('Виставковий центр · М2')}
$('heartStart').onclick=()=>{resetGame(true,7);showToast('Майдан Незалежності · М2')}
$('streetStart').onclick=()=>resetGame(true)
function interact(){
 if($('cityMap').open||paused)return
 const action=interaction()
 if(action){hudAt=-1;action[1]();if(!action[0].startsWith('Прикласти')&&!action[0].startsWith('Пройти'))beep(460,.08)}
}
function update(dt,elapsed=dt){
 if(paused)return
 if((toastTime-=elapsed)<=0)$('toast').classList.remove('show')
 daySeconds=(daySeconds+elapsed*settings44.rate)%86400
 state.clock+=elapsed
 const delta=elapsed
 while(elapsed>0){const step=Math.min(.1,elapsed);for(const t of trains)updateTrain(t,step);elapsed-=step}
 if(transfer){
  if((transfer.left-=delta)<=0){
   if('venue' in transfer){
    venue=transfer.venue;floorNo=transfer.next;roofTime=transfer.sound==='door'?state.clock:-1
    if(venue===goal)goal=null
   }
   station=transfer.target;enter(transfer.place,transfer.x,transfer.y);transfer=null
   if(zone==="platform")soundscape.announce("arr",station)
  }
  return
 }
 if(zone==='street'){streamCity();if(Podil.active)geoTraffic.tick(dt);else advanceStreet(dt)}
 if(seat||$('cityMap').open||mapPanel.open||$("liftPanel").open)return
 let x=+isDown('right')-isDown('left'),y=+isDown('down')-isDown('up')
 if(!x&&!y){Comfort.idle();walk=0;footTime=0;return}
 Journey.turn(Math.atan2(y,x))
 const prev={...player}
 const speed=((isDown('run')||running)?220:zone==="street"?Comfort.values.pace:138)*dt/Math.hypot(x,y)
 const clear=(x,y)=>!blocked(x,y)&&(zone!=="street"||!motors.some(a=>!(a.level<0)&&!a.elevated&&nearBody(a,x,y)))
 const slices=Math.ceil(speed/9)||1,dx=x*speed/slices,dy=y*speed/slices
 for(let n=0;n<slices;n++){
  if(dx&&clear(player.x+dx,player.y))player.x+=dx
  if(dy&&clear(player.x,player.y+dy))player.y+=dy
 }
 Comfort.track(prev,dt)
 if(prev.x===player.x&&prev.y===player.y)return
 walk+=dt*13;if(y)p.side=Math.sign(y)
 if(footTime<=0){footTime=(isDown('run')||running)?.235:.37;soundscape.step((isDown('run')||running))}footTime-=dt
}
function contextHUD(info){
 const action=interaction(),outside=zone==='street'||zone==='hall'||insideCity()
 let hint=zone==='rotunda'?(station===37?'↓ До кас':'↑ Вестибюль · ↓ Платформа'):zone==='platform'&&interchanges[station]?.open&&!seat?(player.x<Link.portal(station)?'→ ':'← ')+'Перехід на '+interchanges[station].line+' · '+interchanges[station].to:zone==='link'?'← '+names[Link.end(-1)]+' · '+names[Link.end(1)]+' →':venue?.kind==='passage'?'↑ Виходи на поверхню':insideCity()?(floorNo===1?'↓  Вихід на вулицю':'↑  Ліфт і сходи'):zone==='street'?streetHint():zone==='hall'?player.y<0?'↑ Платформа   ·   ↓ Вихід':tickets?'↑ До турнікетів':'Квитки в касі або терміналі':ride?'Знайдіть вільне місце':info.end?(station===lineOf(station).first?'Посадка на колії 1 ↑':'Посадка на колії 2 ↓'):'Посадка біля відчинених дверей'
 $('interaction').querySelector('span').textContent=action?action[0]:routeAdvice()||hint
 $('interaction').classList.toggle('ready',!!action)
 $('action').classList.toggle('ready',!!action)
 $('action').hidden=!action
 $('actionLabel').textContent=action?action[0].split(' · ')[0]:''
 $('interaction').querySelector('kbd').hidden=!action
 $('placeType').textContent=({rotunda:station===37?'Підземний перехід':'Проміжний зал',link:'Пересадка '+Link.label,inside:venue?.kind==='passage'?'Підземний перехід':'Поверх '+floorNo,hall:'Вестибюль',street:'Вулиця',platform:'Платформа',car:'Вагон'})[zone]+(seat?' · Сидите':'')
 $('task').textContent='Квитки: '+tickets+'   ·   '+money+' ₴'+(state.trips?'   ·   Поїздок: '+state.trips:'')
 document.querySelector('.location').classList.toggle('outside',outside)
 $('travel').style.display=ride?'flex':'none'
 if(!ride&&!outside)$('direction').textContent='Колія '+(info.dir>0?1:2)+' · '+info.dest
 if(insideCity()){
  $('station').textContent=venue.name
  $('direction').textContent=statusOf(venue)
  return
 }
 if(zone==='link'){$('direction').textContent='← '+Link.label+' →';$('phaseText').textContent='Перехід';$('countdown').textContent='↔';return}
 if(zone==='street')return streetHUD()
 if(outside)$('direction').textContent=zone==='street'?stations[station].street:'Разовий квиток · 8 ₴'
}
let hudAt=-1,hudZone=null
function draw(dt){
 if(zone!=="street")Podil.update()
 Podil.stats();FrameStats.start();soundscape.update()
 // Keep the train clock, traffic, navigation and audio live behind the modal map.
 if($('cityMap').open){Journey.tick();Session.tick();CityMap.tick();return}
 const base=clamp(Math.min(width/1150,height/730),.78,1.75)
 const factor=Podil.active?1+(settings44.view-1)*clamp((player.y-33000)/840,0,1):1
 // Never expose the edge of the resident three-by-three tile window.
 const z=camera.zoom=Podil.active?Math.max(base*factor,Math.max(width,height)/7400):base*(ride?1-.63*East.bridge(East.chain(ride)):1)
 viewX=cam.x
 let y=player.y
 if(zone==='platform')y*=height/z>650?.44:.86
 if(insideCity()){
  const edge=Math.max(bounds[1]-height/z*(width<540?.215:.32),0)
  y=clamp(y,-edge,edge)
 }
 if(ride)y*=.25
 // Settle at subpixel precision so the terrain projection cache can be reused.
 const blend=Comfort.values.ease?1-Math.exp(-dt*8):1
 cam.x=Math.abs(cam.x-player.x)<.04?player.x:lerp(cam.x,player.x,blend)
 cam.y=Math.abs(cam.y-y)<.04?y:lerp(cam.y,y,blend)
 c.setTransform(dpr,0,0,dpr,0,0)
 rect(0,0,width,height,'#101d27')
 c.save();c.translate(width/2-cam.x*z,height*.52-cam.y*z);c.scale(z,z)
 Journey.tick();gallery.begin();drawScene()
 Journey.trail()
 person(player.x,player.y,'#ffb833',1,walk,!!seat,seat&&ride?-Math.sign(player.y):p.side)
 c.restore()
 Session.tick();CityMap.tick()
 if(transfer?.duration===1.35||transfer?.duration>=10){gallery.begin();drawIncline()}
 else if(transfer)rect(0,0,width,height,'rgba(9,24,34,'+Math.sin(Math.PI*transfer.left/transfer.duration)+')')
 if(hudZone!==zone||hudAt<0||state.clock>=hudAt||state.clock<hudAt-.09){
  updateHUD();hudAt=state.clock+.06;hudZone=zone
 }
}
let running=false
function setRun(on){
 running=on
 $('sprint').setAttribute('aria-pressed',String(on))
 $('sprint').textContent=on?'Крок':'Біг'
}
$('sprint').onclick=()=>setRun(!running)
