function center(t,x,y,size=14,color='#f7fbf7'){txt(t,x,y,size,color,750,'center')}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+color+',.4)');g.addColorStop(1,'rgba('+color+',0)')
 rect(x-r,y-r,2*r,2*r,g)
}
const ink='#152835',gold='#ffd260',steel='#8e9da1'
function plaque(x,y,w,t,bg=ink,fg='white',size=14){
 rr(x-w/2,y-14,w,31,4,'#10202a70')
 rr(x-w/2,y-16,w,29,4,bg,'#ffffff60')
 center(t,x,y-2,size,fg)
}
function room(area=zone,size=bounds,items=objects,stationId=station){
 const station=stationId
 const s=stations[station],[w,h]=size,plat=area==='platform',street=area==='street'
 if(plat&&(station>=30&&station<=35))return East.platform(s,items)
 if(street){
  if(Podil.active){Podil.draw();return}
  streetBase()
  for(const o of items)if(Math.abs(o.y-cam.y)<height/camera.zoom/2+360&&Math.abs(o.x-cam.x)<width/camera.zoom/2+o.w/2+90){
   c.save();c.translate(o.x,o.y);if(!extraFixture(o,s))fixture(o,stations[o.id??station],area);c.restore()
  }
  if(!Podil.active)drawStreetLife();Podil.draw();return
 }
 const left=Math.max(-w,Math.floor((viewX-width/camera.zoom/2-90)/40)*40)
 const right=Math.min(w,viewX+width/camera.zoom/2+90)
 rect(-w-12,-h-12,w*2+24,h*2+24,s.trim)
 rect(-w,-h,w*2,h*2,street?'#9ca8a8':s.floor)
 if(!street){
  const shade=c.createLinearGradient(0,-h,0,h)
  shade.addColorStop(0,s.trim+'66');shade.addColorStop(.5,'#ffffff14');shade.addColorStop(1,s.trim+'66')
  rect(-w,-h,w*2,h*2,shade)
 }
 c.save();c.beginPath();c.rect(-w,-h,w*2,h*2);c.clip()
 const tile=[44,64,48,72,48,70,60,84,38,64][station-8]??(station?56:44)
 for(let y=-h;y<h;y+=tile)for(let x=Math.floor(left/tile)*tile;x<right;x+=tile){
  const n=Math.sin(x*13+y*7)
  rect(x,y,tile-1,tile-1,n<0?'#34435910':'#ffffff21')
  rect(x,y,tile,1,'#32425121');rect(x,y,1,tile,'#32425115')
  if(!street&&s.style==="mosaic"&&n>.3){c.save();c.translate(x,y);c.rotate(.785);rect(-5,-5,10,10,s.trim);c.restore()}
 }
 stationBands(s,w,plat)
 if(area==="hall"&&s.id>=30&&s.id<=35)East.concourse(s,w)
 c.restore()
 if(plat){
  for(const side of [-1,1]){
   c.save();c.scale(1,side)
   for(let x of [-3600,-2160,-720,720,2160]){if(Math.abs(x+720-viewX)>width/camera.zoom/2+920)continue;c.save();c.translate(x,0);drawTrack(218);c.restore()}
   rect(-w,194,w*2,24,'#535451')
   rect(-w,196,w*2,14,gold)
   for(let i=left;i<right;i+=8){rect(i,199,4,3,'#af792b80');rect(i,205,4,3,'#af792b80')}
   for(const a of cars)for(const d of portals){
    const x=a+d
    rect(x-32,211,64,5,'#fff')
    for(let i of [-1,1])line(x,187,x+9*i,178,ink,3)
   }
   c.restore()
   if(station>=8)centralWall(s,side,left,right)
   const info=boardInfo(station,-side)
   for(let x=-2880;x<=2880;x+=720){
    if(Math.abs(x-viewX)>width/camera.zoom/2+160)continue

    plaque(x,side*465,330,s.name.toUpperCase(),s.trim,'white',18)
   }
   for(let x of [-3020,3020]){
    rr(x-10,side*183-25,20,50,5,ink)
    ellipse(x,side*183-11,6,6,info.signal?'#442828':'#ff6756')
    ellipse(x,side*183+11,6,6,info.signal?'#49ed9f':'#143737')
   }

  }
  if(station>=8&&station<12)for(const sign of [-1,1])for(let k=0;k<9;k++){const x=sign*(300+s.pitch*(k+.5));if(k!==0&&k!==3&&Math.abs(viewX-x)<width/camera.zoom/2+65&&Math.abs(x)<3000)centralLights(s,x)}
  for(let x of [-515,515,-1235,1235]){
   plaque(x,-51,s.id===8?304:262,s.name.toUpperCase(),s.trim,'white',s.id===8?14:16)
   if(interchanges[station]?.open&&x===515)plaque(x,52,228,interchanges[station].line+'  '+interchanges[station].to+'  →',interchanges[station].color,'white',13)
   else plaque(x,52,170,x<0?'Вихід    →':'←    Вихід',gold,ink)
  }
 }else{
  plaque(0,-423,388,s.name.toUpperCase(),s.trim,'white',19)
  for(const sign of [-1,1])plaque(440*sign,382,310,surfaceOpen(station)?'↓   '+s.street:'Вихід у місто закрито',gold,ink)
  for(const side of [-1,1])gallery.display('hall/'+stationId,side<0?2:3,side*350,-197,210,side===1)
  if(interchanges[station])plaque(410,-346,318,'→   '+interchanges[station].line+' · '+interchanges[station].to+(interchanges[station].open?'   /   На платформі':'   /   Зачинено'),interchanges[station].color)
  plaque(0,-153,225,'↑   До поїздів   ·   '+lineOf(station).id,lineOf(station).color)
  plaque(0,156,246,'Квитки   ·   8 ₴',s.trim)
  for(let side of [-1,1]){
   plaque(side*446,-53,164,surfaceOpen(station)?'↓    Вихід у місто':'Місто зачинено',gold,ink)
   plaque(side*446,53,164,'↑    Вхід','#176550')
  }
 }
 for(const o of items){
  if(Math.abs(o.x-viewX)>width/camera.zoom/2+Math.max(145,o.w/2+12))continue
  c.save();c.translate(o.x,o.y);fixture(o,s,area);c.restore()
 }
 if(plat)for(const dir of s.tracks){
  const info=boardInfo(station,dir)
  if(width/camera.zoom<650&&!ride){
   platformDisplay(clamp(viewX,-w+145,w-145),-dir*92,info)
  }else for(let x=-2880;x<=2880;x+=720)if(Math.abs(x-viewX)<width/camera.zoom/2+160)platformDisplay(x,-dir*92,info)
  crowd(station,dir)
 }
}
function fixture({type,w,h,x,y,i},s,area){
 const a=-w/2,b=-h/2
 if(type!=='pass')rr(a+5,b+8,w,h,6,'#162a3945')
 if(centralFixture(type,s,x,y,w,h,i))return
 switch(type){
 case 'quay':rect(a,b,w,h,'#42646b');rect(a,b,5,h,'#e8e2c6');for(let j=b;j<h/2;j+=40)rect(a,j,14,10,ink);break
 case 'landmark':landmark(s.id);break
 case 'building':
  building(w,h,i)
  if(h>196&&w>340)gallery.display('facade/'+x+'/'+y,i,0,-h/2+39,129,i%3===0)
  break
 case 'wayfinding':
  plaque(0,0,w,x===0?'Тараса Шевченка   →':x===6000?'←   Контрактова площа':'←  М2   •   Поділ   •   М2  →','#115583')
  break
 case 'column':
  glow(0,0,133,s.light);if(featureColumn(s,w,h))break
  if(s.style==="mosaic"){
   for(let r of [33,28,21,17])ellipse(0,0,r,r,[ink,s.stone,'#e5e2c6',s.trim][[33,28,21,17].indexOf(r)])
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);rect(-3,-25,6,6,gold)}
  }else{
   rr(a,b,w,h,4,s.trim,ink,2);rect(a+4,b+3,w-8,h-12,s.stone)
   for(let i=-16;i<20;i+=8)rect(i,b+3,3,36,'#ffdea752')
   rect(a,b,w,5,'#ffffdd');rect(a,14,w,4,'#f8cb85')
  }break
 case 'bench':
  rr(a,b,w,h,5,ink)
  for(let i=-14;i<=10;i+=8){rect(a+3,i,w-6,6,'#a55931');rect(a+3,i,w-6,2,'#efaa64')}
  for(let i of [-47,43])rect(i,b,5,h,steel)
  break
 case 'board':
  gallery.display('board/'+s.id,(x>0?1:0)+(Math.abs(x)>750?2:0),0,0,Math.min(110,(s.pitch||360)-124),Math.abs(x)<750)
  break
 case 'stairs':case 'escalator':{
  const moving=type==='escalator',up=area==='platform'
  rr(a,b,w,h,6,ink)
  for(let i=0;i<10;i++){
   let yy=b+4+i*8+(moving?(up?1:-1)*state.clock*38%8:0)
   rect(a+10,yy,w-20,6,moving?steel:'#dad3bc')
   rect(a+10,yy,w-20,2,moving?'#cedbda':'#fff9e6')
  }
  const four=moving&&(s.id===36||s.id===37)
  for(let i of four?[a+3,a/2,-3,-a/2-5,-a-9]:[a+3,-3,-a-9]){rr(i,b,7,h,3,ink);rect(i,b+3,3,h-6,'#d7e3de')}
  for(let i of four?[-50,-17,17,50]:[-32,32])center(i<0?'↑':'↓',i,0,27,ink)
  plaque(0,b+2,w+2,s.id===37&&y>0?(area==='rotunda'?'До кас':'Перехід'):area==='rotunda'?(y<0?'↑ Вихід':'↓ Платформа'):s.id===30&&!up?(x>0?'1 · Захід':'2 · Гідропарк'):s.id===29?'Проміжний зал':up?(surfaceOpen(s.id)?'Вихід у місто':'Вестибюль'):'До поїздів',up?gold:'#145686',up?ink:'white')
  center(moving?'ЕСКАЛАТОР':'СХОДИ',0,43,11)
  break
 }
 case 'rail':
  rect(a,b,w,h,steel);rect(a,b+3,w,9,'#def0f0')
  for(let i=a;i<w/2;i+=70)rect(i,b,6,h,ink)
  break
 case 'gate':
  rr(a,b,w,h,8,ink);rr(a+2,b+2,w-4,h-6,6,steel)
  rect(-8,-27,16,24,ink);center('↓',0,-16,16,'#69ffd4')
  rect(-8,8,16,22,ink);center('↑',0,18,16,tickets?'#69ffd4':gold)
  break
 case 'pass':
  if(gateEffect?.x===x&&gateEffect.until>state.clock){glow(0,0,50,'42,255,170');center('✓',0,0,22,'#137046');break}
  rect(a,-3,w,6,'#506c77');rect(a,-3,w,2,'#e1f3f6');break
 case 'kiosk':
  rr(a,b,w,h,6,s.trim);rect(a+7,b+8,w-14,h-22,'#5596a9')
  for(let i of [-47,47]){person(i,9,'#385878',0,0,true,1);rect(i-39,22,78,12,ink);rect(i-12,22,24,5,gold)}
  rect(-3,b,6,h,s.trim);plaque(0,-36,w,'КАСА   •   КВИТКИ')
  break
 case 'machine':
  rr(a,b,w,h,6,'#106399',ink,3);rect(-26,-25,52,36,ink);rect(-21,-20,42,24,'#85e2d6');center('8 ₴',0,-8,14,ink)
  rect(-19,18,38,5,gold);plaque(0,-43,92,'Квитки');break
 case 'landing':plaque(0,0,w,'↓ Вихід '+i,ink,gold,13);break
 case 'exit':plaque(0,0,w,surfaceOpen(s.id)?'↓   '+s.street:'Вихід до міста зачинено',gold,ink,15);break
 case 'entry':
  rr(a,b,w,h,10,s.trim);rect(a+10,b+10,w-20,h-20,s.stone)
  for(let i=-3;i<=3;i++){
   rect(i*55-26,-16,52,115,ink);rect(i*55-23,-12,46,89,'#6da1ae')
   rect(i*55-20,-9,7,80,'#ade0df');rect(i*55-17,47,34,5,'white')
  }
  plaque(0,-37,490,s.name.toUpperCase(),'#125787','white',20)
  ellipse(0,-106,40,40,'#faffed');center('М',0,-108,50,'#13855c')
  gallery.display('entry/'+s.id,2,-157,-77,98,true)
  gallery.display('entry/'+s.id,3,157,-77,98)
  plaque(0,91,178,'↑   ВХІД   /   М2','#16745a');break
 case 'tree':case 'flowers':
  rr(a,b,w,h,12,'#364c42','#eee3c5',4)
  for(let i=0;i<44;i++){
   const r=type==='tree'?23:7
   ellipse(Math.sin(i*3.1)*w*.41,Math.cos(i*13)*h*.38,r,r,['#315b46','#407353','#588952',type==='tree'?'#86a653':'#fa995b'][i%4])
  }break
 case 'lamp':ellipse(0,0,16,16,ink);ellipse(0,0,11,11,steel)
 }
}
