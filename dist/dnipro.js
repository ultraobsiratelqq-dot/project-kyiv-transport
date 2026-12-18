// Coordinates in metres along the surveyed M1 alignment, positive toward the island.
const East=(()=>{
 const deck=osmIndex.crossing
 const levels={tunnel:-2,concourse:-1,land:0,water:0,road:1,viaduct:2}
 const open=s=>s===30||s===31
 const ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1)
 function field(t){
  if(!t)return zone==='platform'&&open(station)?1:0
  if(t.leg.kind!=='run')return +open(t.s)
  if(t.s===30&&t.leg.to===31||t.s===31&&t.leg.to===30)return 1
  if(t.s!==30&&t.leg.to!==30)return 0
  return 1-ramp(t.s===30?t.distance:t.leg.m-t.distance,65,155)
 }
 function chain(t){
  if(t.s<29)return 0
  if(t.leg.kind!=='run')return t.s===31?1430+(t.distance||0):0
  return t.s===31?1430-t.distance:t.s===30?-t.dir*t.distance:t.distance-t.leg.m
 }
 const bridge=m=>ramp(m,60,205)*ramp(m,890,745)
 const night=()=>darkness()
 function river(l,r,top,bottom){
  const n=night(),g=c.createLinearGradient(0,top,0,bottom)
  g.addColorStop(0,'#7ec7dc');g.addColorStop(.58,'#478ca5');g.addColorStop(1,'#2d6c84')
  rect(l,top,r-l,bottom-top,g)
  for(let j=0;j<165;j++){
   const k=Math.sin(j*82.65),x=l+(.5+.49*k)*(r-l)
   const y=top+(bottom-top)*(j/165)+Math.sin(state.clock+j)*3
   rect(x,y,54+45*Math.sin(j*9),3,j%3?'#d1ffff4f':'#0e395738')
  }
 }
 function grove(l,r){
  rect(l,-1350,r-l,2700,'#72955b')
  for(let x=Math.floor(l/94)*94;x<r;x+=94)for(const d of [-1,1])for(let j=0;j<6;j++){
   const y=d*(452+100*j+36*Math.sin(x*5+j))
   ellipse(x+19,y+22,65,57,'#1b372a75')
   ellipse(x,y,65,63,j%2?'#376944':'#477940')
   ellipse(x-15,y-16,46,43,j%2?'#73994d':'#83a654')
  }
 }
 function rails(l,r,y){
  rect(l,y-108,r-l,216,'#504e48')
  for(let x=Math.floor(l/38)*38;x<r;x+=38)rect(x,y-92,16,184,'#302f2e')
  for(const d of [-1,1]){
   rect(l,y+d*46-6,r-l,13,'#272929')
   rect(l,y+d*46-5,r-l,6,'#bbc1bd')
  }
 }
 function road(l,r,y,d,origin){
  rect(l,y-205,r-l,410,'#58616a')
  for(const k of [-1,1])rect(l,y+190*k,r-l,6,'#e1dcc4')
  for(let x=Math.floor(l/200)*200;x<r;x+=200)rect(x,y,110,4,'#e5e5db')
  for(let j=0;j<2;j++){
   const pitch=1680+420*j,phase=origin+state.clock*d*(640+j*165)+j*630
   for(let i=Math.floor((l-phase)/pitch);i*pitch+phase<r+210;i++){
    const x=i*pitch+phase,v=y+(j?95:-95)
    if(night()>.18&&settings44.light){
    c.save();c.globalAlpha=.25*night();c.beginPath()
    c.moveTo(x+115*d,v-35);c.lineTo(x+282*d,v-82);c.lineTo(x+282*d,v+82);c.lineTo(x+115*d,v+35)
    c.fillStyle='#ffe9a7';c.fill();c.restore()
   }
   rr(x-122,v-51,250,109,24,'#1b292e80')
    rr(x-125,v-55,250,105,19,['#eee7ce','#405974','#a54e37','#c9ced3'][Math.abs(i+j)%4])
    rr(x-83,v-47,162,88,11,'#223b47');rect(x-43,v-46,87,86,'#bcc2bb')
    for(const k of [-1,1]){rect(x+116*d,v+k*35,9,13,ivoryRed);rect(x-117*d,v+k*35,8,12,'#fc5c42')}
   }
  }
 }
 function surface(){
  const [x,y]=KyivGeo.metres(cam.x,cam.y)
  if(x<2640||x>4860||y<1670||y>3280)return
  c.save()
  const origin=KyivGeo.world([0,0])
  c.translate(...origin);c.scale(16,16)
  function trace(path,col,w,dash=[]){
   c.beginPath()
   for(const p of path)c.lineTo(...p)
   c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke()
  }
  for(const path of deck.roads){
   trace(path,'#c7c6b7',9);trace(path,'#58616b',8);trace(path,ivoryRed,.17,[4,6])
  }
  if(x<3900){
   const path=deck.roads[1],a=path[0],b=path[1]
   for(let j=0;j<=6;j++){
    const u=lerp(a[0],b[0],j/6),v=lerp(a[1],b[1],j/6)
    ellipse(u+2,v+3,4,4,'#153e546b');ellipse(u,v,3,3,'#c6c3b4')
   }
  }
  const pier=deck.track.filter(p=>p[0]<=4003)
  for(const path of [pier,...deck.pair]){
   trace(path,'#302f2e66',6.8);trace(path,'#686664',5)
   trace(path,'#37363b',3,[.22,.47]);trace(path,'#a4a4a4',1.8);trace(path,'#514c4c',1.35)
  }
  for(const path of deck.tunnels){
   trace(path,'#112a39',5);trace(path,'#e6c893',.55,[1.5,1.5])
  }
  c.setLineDash([])
  c.save();c.translate(3097,2753);c.rotate(-.408)
  const under=Math.hypot(x-3097,y-2753)<48
  c.globalAlpha=under?.42:1
  for(const d of [-1,1]){
   rect(-61,d*6-3,124,6,'#7899ab')
   for(let j=-60;j<=60;j+=4)rect(j,d*6-3,.34,6,'#e1e4dc')
   ellipse(60,d*6,2,2,'#303a3e')
  }
  c.restore()
  c.restore()
 }
 function span(t){
  const amount=field(t)
  if(!amount)return
  const m=chain(t),origin=m*PX-car,half=width/camera.zoom/2+380
  const l=cam.x-half,r=cam.x+half,n=night()
  c.save();c.globalAlpha=amount
  river(l,r,-1480,1480)
  // Shoreline stations use the same metre coordinate as the map and wheel motion.
  if(origin-700*PX>l)grove(l,Math.min(r,origin-700*PX))
  if(origin-91*PX<r)grove(Math.max(l,origin-91*PX),r)
  const separation=222+428*ramp(m,860,1370)
  const middle=t.dir*separation/2
  c.translate(0,middle)
  for(let x=origin+Math.floor((l-origin)/6438)*6438;x<r+240;x+=6438){
   if(origin-x<80*PX||origin-x>790*PX)continue
   rr(x-80,-810,246,1700,105,'#153e546b')
   rr(x-112,-758,191,1516,85,'#bbb8a9')
   rect(x-75,-746,34,1492,'#e6decb')
  }
  for(const d of [-1,1]){
   const y=d*(separation/2+337)
   road(l,r,y,d,origin)
   for(const k of [-1,1])rect(l,y+k*207,r-l,9,'#bfc9c8')
   rails(l,r,d*separation/2)
  }
  rect(l,-separation/2+108,r-l,separation-216,'#867e69')
  for(let x=origin+Math.floor((l-origin)/1250)*1250;x<r;x+=1250)for(const d of [-1,1]){
   const y=d*(separation/2+121)
   rect(x-9,y-22,18,44,'#1b3544');rect(x-4,y,8,94*d,'#afb8ad')
   rect(x-14,y+88*d,28,12,ivoryRed)
   if(n>.2)glow(x,y+88*d,160,'255,199,105')
  }
  for(const d of [-1,1]){
   const edge=d*(separation/2+555)
   rect(l,edge,r-l,9,'#354759')
   rect(l,edge+17*d,r-l,6,'#a8b7b6')
   for(let x=origin+Math.floor((l-origin)/65)*65;x<r;x+=65)rect(x,edge,5,21*d,'#657484')
  }
  rect(l,-1450,r-l,2900,'rgba(6,19,49,'+n*.63+')')
  if(n>.15&&settings44.light)for(let x=origin+Math.floor((l-origin)/1250)*1250;x<r;x+=1250)for(const d of [-1,1]){
   glow(x,d*(separation/2+217),194,'255,224,139')
   ellipse(x,d*(separation/2+217),15,8,ivoryRed)
  }
  if(m>65&&m<1365)for(const other of t.line.fleet){
   if(other.dir===t.dir||other.leg.kind!=='run'||Math.min(other.s,other.leg.to)!==30)continue
   const x0=origin-chain(other)*PX
   for(const a of cars)if(Math.abs(x0+a-cam.x)<half+578){
    c.save();c.translate(x0+a,t.dir*separation/2);carriage(other,a);c.restore()
   }
  }
  c.restore()
 }
 function rotunda(){
  rect(-620,-400,1240,800,'#302822')
  for(const [a,b,col] of [[432,308,'#eadcbd'],[417,292,'#946d50'],[410,285,'#bfaa94'],[335,223,'#887361'],[328,217,'#bda795']])ellipse(0,0,a,b,col)
  for(let j=0;j<36;j++){
   const w=Math.PI*j/18,x=388*Math.cos(w),y=259*Math.sin(w)
   line(x,y,x*.85,y*.85,'#85675466',2)
   ellipse(x,y,7,7,ivoryRed);glow(x,y,44,'255,225,171')
  }
  for(const o of objects){
   c.save();c.translate(o.x,o.y);fixture(o,stations[29],'rotunda');c.restore()
   plaque(-114,o.y,192,o.y<0?'↑   До вестибюля':'↓   На платформу',o.y<0?gold:ink,o.y<0?ink:'white')
  }
  plaque(-117,0,222,'ПРОМІЖНИЙ ЗАЛ','#70473b')
 }
 function platform(s,items){
  const elevated=s.id===30,w=platformWidth,n=night()
  const l=Math.max(-w,viewX-width/camera.zoom/2-180),r=Math.min(w,viewX+width/camera.zoom/2+180)
  if(elevated)river(l,r,-1230,1230);else grove(l,r)
  for(const d of [-1,1]){
   const y=d*s.platformY,b=d*(elevated?360:107)
   rails(l,r,y)
   rect(l,b-148,r-l,296,'#adaba0')
   for(let x=Math.floor(l/60)*60;x<r;x+=60)rect(x,b-145,2,290,'#76777055')
   rect(l,d*(elevated?236:193)-5,r-l,10,gold)
   rect(l,d*(elevated?462:69)-32,r-l,65,'#30465542')
   for(let x=Math.floor(l/360)*360;x<r;x+=360){
    const v=d*(elevated?476:84)
    rect(x,v-18,350,37,elevated?'#516e82':'#d7e5df')
    for(let i=0;i<350;i+=25)rect(x+i,v-18,3,37,'#edf6ec8a')
    rect(x,v-20,21,40,s.trim);rect(x+3,v-17,6,34,s.stone)
    rect(x+55,v-3,105,6,'#fffada')
    if(n>.1)glow(x+105,v,130,'255,230,177')
    if(x%720===0)plaque(x+210,v,144,s.name.toUpperCase(),s.trim)
   }
   if(elevated){
    for(let x=Math.floor(l/90)*90;x<r;x+=90)rect(x,d*510-6,5,14,ink)
    rect(l,d*510,r-l,4,steel)
    const x=-3000
    ellipse(x,d*469,54,33,'#444a4a');ellipse(x,d*465,48,30,'#cebd9c')
    line(x,d*465,x+13,d*422,'#405957',22);ellipse(x+13,d*404,12,12,'#324842')
    line(x+8,d*440,x-27,d*392,'#374f52',9)
    line(x+8,d*438,x+41,d*(d>0?416:390),'#374f52',9)
   }
  }
  for(const o of items)if(Math.abs(o.x-viewX)<width/camera.zoom/2+150){
   c.save();c.translate(o.x,o.y);fixture(o,s,'platform');c.restore()
  }
  rect(l,-1150,r-l,2300,'rgba(5,20,45,'+n*.46+')')
  for(const d of [-1,1]){
   if(n>.2&&settings44.light)for(let x=Math.floor(l/360)*360;x<r;x+=360){
    glow(x+96,d*(elevated?433:86),148,'255,236,163')
   }
   platformDisplay(clamp(viewX,-w+145,w-145),-d*(elevated?370:121),boardInfo(s.id,d))
   if(elevated)gallery.display('pier/'+d,d>0?0:1,398,d*426,132,d<0)
   crowd(s.id,d)
  }
 }
 return {field,chain,bridge,levels,rotunda,platform,span,surface}
})()
