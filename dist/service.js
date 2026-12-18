let viewX=0
function drawTrainAt(t,s){
 warmStock(t,s)
 const dx=offset(t,s)
 for(const x of cars){
  if(Math.abs(x+dx-viewX)>width/camera.zoom/2+595)continue
  c.save();c.translate(x+dx,-stations[s].platformY*t.dir)
  carriage(t,x);c.restore()
 }
}
function alighting(t,s){
 if(t.s===s&&t.leg.kind==='stop')
  for(const r of manifest(t))if(r.destination===s)alight(t,r)
}
function drawScene(){
 viewX=cam.x
 if(zone==='rotunda')return East.rotunda()
 if(zone==='link')return Link.draw()
 if(insideCity())return drawInterior()
 if(!ride){
  room()
  if(zone==='hall'&&station===8)plaque(315,352,232,'↘ Підземний перехід','#24547d')
  if(zone==='platform')for(const t of lineOf(station).fleet){drawTrainAt(t,station);alighting(t,station)}
  return
 }
 const t=ride,r=t.leg
 const s=r.kind==='run'&&t.distance>r.m/2?r.to:r.s
 const dx=offset(t,s),half=width/camera.zoom/2
 viewX=cam.x+dx+car
 const start=Math.floor((viewX-half-150)/160)*160
 for(let x=start;x<viewX+half+160;x+=160){
  const u=x-dx-car
  rect(u,-590,159,1180,'#1c303c')
  rect(u,-585,15,1170,'#334753')
  for(const side of [-1,1]){
   rect(u+32,side*217,76,6,'#ffe9b2')
   for(let i=0;i<4;i++)rect(u,side*(260+i*12),160,5,'#394e54')
  }
 }
 East.span(t)
 if(Math.abs(viewX)<platformWidth+half+160){
  c.save();c.translate(-dx-car,stations[s].platformY*t.dir)
  c.beginPath();c.rect(-platformWidth,-680,platformWidth*2,1360);c.clip()
  room('platform',[platformWidth,218],nearbyPlatform(s),s)
  for(const other of t.line.fleet)if(other!==t){drawTrainAt(other,s);alighting(other,s)}
  c.restore()
 }
 for(const x of cars)if(Math.abs(x-car-cam.x)<half+595){
  c.save();c.translate(x-car,0);carriage(t,x);c.restore()
 }
 c.save();c.translate(-dx-car,stations[s].platformY*t.dir);alighting(t,s);c.restore()
 c.save();c.translate(cam.x,0)
 const scale=Math.min(1,(width-24)/(470*camera.zoom))
 c.scale(scale,scale);c.translate(0,-105*(1/scale-1))
 if(t.dir>0&&height/camera.zoom>=700)c.translate(0,-62)
 lineMap(t);c.restore()
}
function updateHUD(){
 const dir=ride?ride.dir:player.y<0?1:-1
 const info=boardInfo(station,dir),t=ride||info.at
 const moving=ride&&ride.leg.kind!=='stop'
 const r=t?.leg
 const warn=t&&!moving&&t.t>=r.duration-4.6
 const seconds=t?r.duration-t.t:info.eta
 const label=!t?'До прибуття':t.wait?'Очікування':moving?r.kind==='turn'?'Оборот':'У дорозі':warn?'Зачинення':t.t<1.4?'Відчинення':info.end?'Висадка':'Посадка'
 $('phaseText').textContent=label
 $('countdown').textContent=timeText(seconds)
 $('timerFill').style.width=100*clamp(seconds/(r?.duration||lineOf(station).headway),0,1)+'%'
 $('timerFill').style.background=$('liveDot').style.background=$('countdown').style.color=warn?'#ffb964':moving||!t?'#73ceff':'#71efbc'
 $('station').textContent=names[station]
 $('direction').textContent=moving&&r.kind==='turn'?'Оборот за станцією':info.end?(station===31?'Тимчасова кінцева':'Кінцева станція'):'Наступна · '+names[along(station,dir)]+(ride?' · До '+info.dest:'')
 $('clock').textContent=new Date(daySeconds*1000).toISOString().slice(11,16)
 const current=zone==='street'?cityPosition():station
 const line=lineOf(Math.floor(current)),pos=line.first?(stations[Math.round(current)].number-1+(moving&&r.kind==='run'?dir*t.distance/r.m:0))/17:(current+(moving&&r.kind==='run'?dir*t.distance/r.m:0))/lastStop
 $('lineBadge').textContent=line.id;$('lineBadge').style.background=line.color
 $('lineName').textContent=line.first?'СВЯТОШИНСЬКО-БРОВАРСЬКА · ДІЛЯНКА':'ОБОЛОНСЬКО-ТЕРЕМКІВСЬКА · СХЕМА'
 $('fromLabel').textContent=line.first?'Лісова · Незабаром':names[line.first];$('toLabel').textContent=names[line.last]
 document.body.classList.toggle('redLine',!!line.first)
 $('routeProgress').style.width=pos*100+'%'
 $('routeTrain').style.left='calc('+pos*100+'% - '+pos*21+'px)'
 $('speed').innerHTML=Math.round(ride?ride.speed*3.6:0)+' <small>км/год</small>'
 $('distance').innerHTML=Math.round(ride?ride.distance:0)+' <small>м</small>'
 document.body.classList.toggle('aboard',!!ride)
 refreshMap(current);contextHUD(info)
}
enter('platform',-135,-171)
