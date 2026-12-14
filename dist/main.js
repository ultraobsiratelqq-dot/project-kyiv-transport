function resetGame(street){
 setRun(false);station=0;ride=transfer=null;money=80;tickets=state.trips=state.clock=0
 trains.forEach((t,i)=>{t.s=Math.floor(i/2);t.t=i%2?0:13})
 setHelp(false);enter(street?'street':'platform',0,street?-76:165)
 showToast('Новая поездка')
}
$('reset').onclick=()=>resetGame(false)
$('streetStart').onclick=()=>resetGame(true)
function interact(){
 const action=interaction()
 if(action){action[1]();if(!action[0].startsWith('Прикласти')&&!action[0].startsWith('Пройти'))beep(460,.08)}
}
function service(t){
 const phase=doorsOpen(t)?'open':t.t<dwellEnd?'closing':'ride'
 return {station,phase,dir:t.dir,trainAt:t.s,from:t.s,to:next(t.s,t.dir),clock:state.clock,trips:state.trips,
 time:(phase==='open'?DWELL:phase==='closing'?dwellEnd:cycle)-t.t}
}
function update(dt,elapsed=dt){
 if(paused)return
 if((toastTime-=elapsed)<=0)$('toast').classList.remove('show')
 state.clock+=elapsed
 for(const t of trains)updateTrain(t,elapsed)
 if(transfer){
  if((transfer.left-=elapsed)<=0){
   station=transfer.target;enter(transfer.place,transfer.x,transfer.y);transfer=null
   if(zone==="platform")soundscape.announce("arr",station)
  }
  return
 }
 if(seat)return
 let x=+isDown('right')-isDown('left'),y=+isDown('down')-isDown('up')
 if(!x&&!y){walk=0;footTime=0;return}
 const prev={...player}
 const speed=((isDown('run')||running)?220:138)*dt/Math.hypot(x,y)
 if(!blocked(player.x+x*speed,player.y))player.x+=x*speed
 if(!blocked(player.x,player.y+y*speed))player.y+=y*speed
 if(prev.x===player.x&&prev.y===player.y)return
 walk+=dt*13;if(y)p.side=Math.sign(y)
 if(footTime<=0){footTime=(isDown('run')||running)?.235:.37;soundscape.step((isDown('run')||running))}footTime-=dt
}
function contextHUD(info){
 const action=interaction(),outside=zone==='street'||zone==='hall'
 let hint=zone==='street'?streetHint():zone==='hall'?player.y<0?'↑ Платформа   ·   ↓ Вихід':tickets?'↑ До турнікетів':'Квитки в касі або терміналі':ride?'Знайдіть вільне місце':'Посадка біля відчинених дверей'
 $('interaction').querySelector('span').textContent=action?action[0]:hint
 $('interaction').classList.toggle('ready',!!action)
 $('action').classList.toggle('ready',!!action)
 $('action').hidden=!action
 $('actionLabel').textContent=action?action[0].split(' · ')[0]:''
 $('interaction').querySelector('kbd').hidden=!action
 $('placeType').textContent=({hall:'Вестибюль',street:'Вулиця',platform:'Платформа',car:'Вагон'})[zone]+(seat?' · Сидите':'')
 $('task').textContent='Квитки: '+tickets+'   ·   '+money+' ₴'+(state.trips?'   ·   Поїздок: '+state.trips:'')
 document.querySelector('.location').classList.toggle('outside',outside)
 $('travel').style.display=ride?'flex':'none'
 if(!ride&&!outside)$('direction').textContent='Колія '+(info.dir>0?1:2)+' · '+names[next(station,info.dir)]
 if(zone==='street')return streetHUD()
 if(outside)$('direction').textContent=zone==='street'?stations[station].street:'Разовий квиток · 8 ₴'
}
function draw(dt){
 soundscape.update()
 const z=camera.zoom=clamp(Math.min(width/1150,height/730),.78,1.75)
 let focus=ride||trains.find(t=>t.dir===(player.y<0?1:-1)&&(t.t<dwellEnd?t.s:next(t.s,t.dir))===station)
 let y=player.y
 if(zone==='platform')y*=height/z>650?.44:.86
 if(ride)y*=.25
 cam.x=lerp(cam.x,player.x,1-Math.exp(-dt*8))
 cam.y=lerp(cam.y,y,1-Math.exp(-dt*8))
 c.setTransform(dpr,0,0,dpr,0,0)
 rect(0,0,width,height,'#101d27')
 c.save();c.translate(width/2-cam.x*z,height*.52-cam.y*z);c.scale(z,z)
 if(ride&&ride.t<dwellEnd){
  c.save()
  c.translate(-car,325*ride.dir)
  room("platform",[1750,218],platformObjects)
  for(const x of cars)train(ride,x,-325*ride.dir)
  c.restore()
 }else if(ride){
  const shift=offset(ride,station)
  for(const side of [-1,1]){
   for(let x=-1600-shift%140;x<1600;x+=140){
    rect(x,side*190-70,136,140,'#263941')
    rect(x+10,side*190-64,11,128,'#405459')
    rect(x+32,side*190,67,6,'#ffe9b2')
   }
   for(let i=0;i<4;i++)rect(-1800,side*(260+i*12),3600,5,'#394e54')
  }
  center(ride.t>=dwellEnd?'ПЕРЕГІН   /   '+names[station]+'   —   '+names[next(station,ride.dir)]:names[station],0,-137,19,'#f1f8f6')
  train(ride,0,0)
 }else{
  room()
  if(zone==='platform')for(const t of trains)for(const x of cars){
   let pos=offset(t,station)+x
   if(Math.abs(cam.x-pos)<width/z/2+600)train(t,pos,-325*t.dir)
  }
 }
 person(player.x,player.y,'#ffb833',1,walk,!!seat,seat&&ride?-Math.sign(player.y):p.side)
 c.restore()
 if(transfer)rect(0,0,width,height,'rgba(9,24,34,'+Math.sin(Math.PI*transfer.left/transfer.duration)+')')
 updateHUD(service(focus),{aboard:!!ride,seated:!!seat})
}
function train(t,x,y){
 c.save();c.translate(x,y);c.scale(1,-t.dir);c.translate(-720,-495)
 drawTrain(0,service(t));c.restore()
}

let running=false
function setRun(on){
 running=on
 $('sprint').setAttribute('aria-pressed',String(on))
 $('sprint').textContent=on?'Шаг':'Бег'
}
$('sprint').onclick=()=>setRun(!running)
