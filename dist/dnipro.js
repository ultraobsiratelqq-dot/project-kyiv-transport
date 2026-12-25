// Coordinates in metres along the surveyed M1 alignment, positive toward the island.
const East=(()=>{
 const deck=osmIndex.crossing
 const levels={tunnel:-2,concourse:-1,land:0,water:0,road:1,viaduct:2}
 const open=s=>s>=30&&s<=35
 const ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1)
 function field(t){
  if(!t)return zone==='platform'&&open(station)?1:0
  if(t.leg.kind!=='run')return +open(t.s)
  if(open(t.s)&&open(t.leg.to))return 1
  if(t.s!==30&&t.leg.to!==30)return 0
  return 1-ramp(t.s===30?t.distance:t.leg.m-t.distance,65,155)
 }
 function chain(t){
  if(t.s<29||t.s>35)return 0
  if(t.s>=31)return eastStops[t.s-31]-t.leg.dir*t.distance
  if(t.leg.kind!=='run')return 0
  return t.s===30?-t.dir*t.distance:t.distance-t.leg.m
 }
 const bridge=m=>m>1430?ramp(m,1790,1850)*ramp(m,2210,2150):ramp(m,60,205)*ramp(m,890,745)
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
 const paths=new WeakMap()
 const pier=deck.track.filter(p=>p[0]<=4003)
 // An open island platform under a shallow, rounded, cantilevered roof.
 function hydropark(x,y){
  c.save();c.translate(4389,2209);c.rotate(-.425)
  rr(-63,-5.7,126,11.4,4,'#1a362e66')
  rr(-64,-5,128,10,4.8,'#565d54','#e8ddbb',.3)
  rr(-60,-4.55,120,9.1,4.2,'#ede7d3')
  for(let j=-57;j<=57;j+=3){
   rect(j,-4.4,.15,8.8,'#c7c0aa')
   if(!(j%9))rect(j,-3.9,.75,7.8,'#fffaf0')
  }
  rect(-54,-.54,108,1.08,'#8e9b91')
  for(const d of [-1,1])for(let j=-54;j<=54;j+=9){
   rect(j,d*4.6-.42,.62,.84,'#207673')
   rect(j+1,d*4.8,5,.16,night()>.3?'#fff5b0':'#bcbdb0')
  }
  c.restore()
  for(const [a,b,d] of [[4301.28,2212.61,1],[4320.05,2254.79,-1],[4430.95,2113.17,1]]){
   c.save();c.translate(a,b);c.rotate(-.425);c.scale(1,d)
   rect(-5,-1,10,7,'#394745')
   for(let i=0;i<11;i++)rect(-4.4,i*.51,8.8,.24,'#c6bda8')
   for(const side of [-1,1]){
    rect(side*4.9-.5,-1,1,7.1,'#be9d7c')
    rect(side*4.9-.4,-1,.27,7.1,'#fff5dc')
   }
   rect(-6,-2,12,2.4,'#af886b');rect(-6,-2,12,.44,'#fff9e4')
   rect(-3,-.55,6,.45,'#ffecac')
   for(const side of [-1,1]){
    rect(side*4.55-.42,.3,.84,4.7,'#ba9b7a')
    rect(side*4.55-.24,.3,.48,4.7,'#f3d9b6')
   }
   c.scale(1,d)
   rect(-3.85,-1.34*d-.47,7.7,.98,'#175653')
   center('Г І Д Р О П А Р К',0,-1.34*d,.63,'#fffada')
   c.restore()
  }
  // Miniature skyline inside the mapped exhibition grounds.
  if(Math.abs(x-4640)<170&&Math.abs(y-1900)<150){
   for(const o of Podil.list)if(o.kind==='park'&&o.seed===163735324){
    c.save()
    for(let i=0;i<36;i++){
     const a=4590+i%9*20,b=1872+Math.floor(i/9)*16
     if(!o.contains(...KyivGeo.world([a,b])))continue
     rect(a-3,b-2,7,5,'#c0aa94');rect(a-3,b-2,7,2,i%3?'#a44737':'#4a9370')
     if(i%3===0)ellipse(a,b,1.8,1.8,'#efca5a')
    }
    c.restore()
   }
  }
 }
 function surface(){
  const [x,y]=KyivGeo.metres(cam.x,cam.y)
  if(x<5250&&(x<2640||x>5250||y<1670||y>3280))return
  c.save()
  const origin=KyivGeo.world([0,0])
  c.translate(...origin);c.scale(16,16)
  function trace(path,col,w,dash=[]){
   let shape=paths.get(path)
   if(!shape){
    const geometry=new Path2D()
    const xs=[],ys=[]
    for(const [a,b] of path){geometry.lineTo(a,b);xs.push(a);ys.push(b)}
    shape={geometry,l:Math.min(...xs),r:Math.max(...xs),u:Math.min(...ys),b:Math.max(...ys)}
    paths.set(path,shape)
   }
   const dx=width/(32*camera.zoom)+w,dy=height/(32*camera.zoom)+w
   if(shape.l>x+dx||shape.r<x-dx||shape.u>y+dy||shape.b<y-dy)return
   c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke(shape.geometry)
  }
  if(x>=5250){localStreet(x,y,trace);c.restore();return}
  // The Rusanivska crossing has a separate northern path and two road decks.
  if(x>4520&&y<2250){
   for(const path of osmIndex.east.roads){
    trace(path,'#e1ddc6',10);trace(path,'#4e5864',9);trace(path,'#efede0',.18,[4,6])
   }
   for(const path of osmIndex.east.rails){
    trace(path,'#726f68',4.2);trace(path,'#383c40',2.8,[.26,.46])
    trace(path,'#b3b6b9',1.8);trace(path,'#534f4a',1.4)
   }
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
  for(const path of [pier,...deck.pair]){
   trace(path,'#302f2e66',6.8);trace(path,'#686664',5)
   trace(path,'#37363b',3,[.22,.47]);trace(path,'#a4a4a4',1.8);trace(path,'#514c4c',1.35)
  }
  for(const path of deck.tunnels){
   trace(path,'#112a39',5);trace(path,'#e6c893',.55,[1.5,1.5])
  }
  c.setLineDash([])
  if(x>4030&&x<4900)hydropark(x,y)
  if(x<3520){
   const shine=night()>.25
   for(const [a,b] of deck.bank){
    if(Math.abs(a-x)>105||Math.abs(b-y)>90)continue
    ellipse(a,b,.32,.32,'#d7e2db')
    if(shine)for(let k=1;k<7;k++)rect(a+k*1.25,b-k*.8+Math.sin(k+state.clock)*.49,1.6,.24,'#ffdd8e88')
   }
   trace(deck.bank,'#495f63',.22)
  }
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
 // Station chainage is shared by the two tracks. The channel bridge has
 // twin road decks on one side, with a separate low railway beam alongside.
 const eastStops=[1430]
 for(let i=32;i<=35;i++)eastStops.push(eastStops.at(-1)+stations[i].meters)
 function channel(t,m,origin,half,l,r,n){
  const west=origin-1825*PX,east=origin-2178*PX
  if(east<r&&west>l)river(l,r,-1650,1650)
  if(east>l)grove(l,Math.min(east,r))
  if(west<r)grove(Math.max(west,l),r)
  const distance=Math.min(...eastStops.map(x=>Math.abs(x-m)))
  const gauge=222+428*ramp(distance,260,55)
  c.save();c.translate(0,t.dir*gauge/2)
  const top=gauge/2+142
  if(m<3020){
   for(let x=east;x<=west+1;x+=353*PX/6){
    if(x<l-260||x>r+160)continue
    for(const [a,b] of [[-top,top*2],[top+58,862]]){
     rr(x-47,a-18,199,b+115,35,'#193d4c82')
     rr(x-89,a-32,171,b+64,32,'#acaa99','#76796d',7)
     rect(x-71,a-28,36,b+56,'#dddac8')
    }
   }
   for(let j=0;j<2;j++)road(l,r,top+268+j*422,j?-1:1,origin)
   rect(l,top+473,r-l,12,'#dadace')
  }
  rect(l,-top,r-l,top*2,'#777464')
  for(const d of [-1,1]){
   rails(l,r,d*gauge/2)
   rect(l,d*top-6,r-l,12,'#343c43')
   rect(l,d*top-4,r-l,4,'#c1caca')
   for(let x=origin+Math.floor((l-origin)/118)*118;x<r;x+=118)rect(x,d*top-9,6,18,'#879498')
  }
  for(let x=origin+Math.floor((l-origin)/1530)*1530;x<r+95;x+=1530){
   rect(x,-top,9,92,'#93968d');rect(x-12,-top+77,35,16,ivoryRed)
   if(n>.18&&settings44.light)glow(x,-top+80,162,'255,221,157')
   if(m>3060){
    rect(x,top,12,93,'#515a55');line(x,top+90,x+255,top+90,'#475648',8)
   }
  }
  rect(l,-1500,r-l,3100,'rgba(6,19,49,'+n*.57+')')
  if(distance>75)for(const other of t.line.fleet){
   if(other.dir===t.dir||other.s<31||other.s>35||other.leg.kind!=='run')continue
   const x0=origin-chain(other)*PX
   for(const a of cars)if(Math.abs(x0+a-cam.x)<half+578){
    c.save();c.translate(x0+a,t.dir*gauge/2);carriage(other,a);c.restore()
   }
  }
  c.restore()
 }
 // Cross-beams, butterfly roof and glazing in cutaway, leaving the player visible.
 function canopy(s,x,y,d){
  c.save();c.translate(x,y);c.scale(1,d)
  const lit=night()>.22?'#ffecb3':'#eaf6f3'
  if(s.id===32){
   rect(0,-16,360,32,'#64736e')
   for(let j=0;j<360;j+=60){
    line(j,-15,j+30,14,'#dcdfd2',6);line(j+30,14,j+60,-15,'#afbeb8',6)
   }
   rect(5,14,350,4,lit)
  }else if(s.id===33){
   for(let j=0;j<2;j++){
    const u=j*180
    line(u,-15,u+90,22,'#60483c',14);line(u+90,22,u+180,-15,'#917869',14)
    line(u,-19,u+90,18,'#f1e0cc',9);line(u+90,18,u+180,-19,'#fff2dc',9)
   }
   rect(115,-9,130,6,lit)
  }else if(s.id===34){
   rect(0,-20,360,45,'#a8a99d')
   for(let j=0;j<360;j+=45){
    rect(j,-21,14,46,'#737b79');rect(j+3,-21,9,46,'#faf9eb')
    rect(j+12,10,33,5,lit)
   }
  }else{
   rect(0,-20,360,41,'#243d48')
   for(let j=0;j<360;j+=30){
    rect(j+1,-18,27,36,['#517d94','#35706e','#dda358','#719bad'][j/30%4])
    line(j+3,17,j+26,-17,'#162e33',3)
    ellipse(j+12,-2,7,8,j%90?'#abd4d6':'#ffe6ae')
    if(j%90===0)rect(j,-22,8,46,'#eee8d8')
   }
  }
  c.restore()
 }
 function concourse(s,w){
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   if(s.id===31){
    // Cream stone courses, bronze seams and ceramic gulls above the stairs.
    for(let j=-410;j<410;j+=32){
     rect(w-102,j,102,31,'#ebd6b7');rect(w-102,j,102,4,'#896349')
     rect(w-102,j+4,102,2,'#f8e9d8')
    }
    rect(130,-342,w-234,94,'#187571')
    for(let i=137;i<w-105;i+=9)rect(i,-342,1,94,'#b1e6d642')
    for(let i=0;i<3;i++){
     const x=172+i*80,y=-290+14*Math.sin(i*2)
     line(x-19,y-7,x,y+7,'#f9eed1',4);line(x,y+7,x+23,y-13,'#fff9dc',5)
    }
   }else if(s.id===30){
    rect(w-55,-418,56,836,'#4d888e')
    for(let j=-405;j<418;j+=50){
     rect(w-53,j,50,5,'#d1ebed');rect(w-48,j+6,44,41,'#81afb0')
    }
   }else if(s.id===32){
    for(let i=0;i<8;i++){
     rect(w-55,-360+90*i,55,89,'#749598')
     rect(w-53,-358+90*i,50,68,'#b3d2cb')
     line(w-53,-327+i*90,w-15,-356+i*90,'#e7f6ec',4)
    }
    for(let i=0;i<4;i++)rect(200,-320+8*i,w-220,3,'#ecf7fa')
   }else if(s.id===33){
    for(let i=0;i<8;i++){
     const x=185+i*58,y=-334+Math.sin(i*.65)*32
     line(x,y,x+56,-334+Math.sin((i+1)*.65)*32,'#6a352d',32)
     line(x,y-10,x+56,-344+Math.sin((i+1)*.65)*32,'#f1e8db',12)
    }
    rect(w-37,-440,35,880,'#743627')
    for(let j=-436;j<440;j+=30)rect(w-34,j,29,25,'#934b36')
   }else if(s.id===34){
    rect(w-82,-430,82,860,'#587582')
    for(let y=-430;y<430;y+=38){
     rect(w-80,y,78,10,'#eee9d9')
     rect(w-77,y+12,68,4,'#a1cad7')
    }
    for(let x=208;x<w-86;x+=64)rect(x,-430,10,166,'#ffffe96e')
   }else{
    for(let j=-420;j<430;j+=90){
     rect(w-69,j,66,88,'#173846')
     for(let k=0;k<6;k++)line(w-62,j+8+13*k,w-13,j+19+11*k,k%2?'#679fad':'#3e7870',9)
     ellipse(w-39,j+42,13,16,'#ebb548')
     line(w-64,j+80,w-14,j+5,'#182c35',4)
    }
   }
   c.restore()
  }
 }
 function streetside(s,l,r){
  if(s.id===35)return
  for(const d of [-1,1]){
   c.save();c.scale(1,d)
   if(s.id===32){
    rect(l,442,r-l,240,'#777e82')
    rect(l,676,r-l,20,'#bbbdb8')
    for(let x=Math.floor(l/180)*180;x<r;x+=180){
     rect(x,554,87,5,'#e4e6d9');rect(x,440,14,24,ink)
     rect(x,453,180,4,steel)
    }
   }else if(s.id===33){
    rect(l,439,r-l,160,'#aeaaa0')
    for(let x=Math.floor(l/190)*190;x<r;x+=190){
     rect(x,460,180,96,'#684339');rect(x+3,467,174,64,'#829999')
     for(let j=0;j<170;j+=24)rect(x+4+j,452,11,45,'#f0d7b6')
    }
   }else{
    rect(l,435,r-l,217,'#adaca6')
    for(let x=Math.floor(l/114)*114;x<r;x+=114){
     rect(x,449,88,200,'#9b9992');rect(x+6,443,81,186,'#e6e3d6')
     rect(x+10,447,9,180,'#faf9ef')
    }
   }
   c.restore()
  }
 }
 function localStreet(x,y,trace){
  for(const path of osmIndex.east.rails){
   if(!path.some(p=>Math.abs(p[0]-x)<1200&&Math.abs(p[1]-y)<650))continue
   trace(path,'#555653',3.3);trace(path,'#282e33',2.8,[.2,.6]);trace(path,'#bec1b9',1.65);trace(path,'#575451',1.42)
  }
  c.setLineDash([])
  for(let id=32;id<=35;id++){
   // OSM platform ways 160674688, 99693127, 376990532, 1154274685.
   const [u,v,half,angle]=[[5892.9,1553,65,-.416],[6926.6,1101.7,58.4,-.409],[8163,663.2,27.7,-.403],[9272.4,120.2,65.6,-.403]][id-32]
   if(Math.hypot(u-x,v-y)>300)continue
   const s=stations[id]
   c.save();c.translate(u,v);c.rotate(angle);c.scale(half/53,1)
   rect(-53,-3.9,106,7.8,'#928f81')
   for(const d of [-1,1]){
    rect(-52,d*3.65,104,.14,gold)
    for(let i=-48;i<48;i+=8){
     const h=id===33?3+Math.cos(i*.12)*.55:3
     rect(i,0,8,d*h,s.stone);rect(i,0,.2,d*h,s.trim)
     rect(i,h*d,8,.2,s.trim)
     if(id===35)rect(i+.3,d*1.6,7.4,d*1.2,i%16?'#ce9e4f':'#5995ad')
     if(id===34)for(let k=1;k<8;k++)rect(i+k,0,.12,d*h,'#afb6b3')
    }
   }
   rect(-48,-.4,96,.8,s.trim)
   c.restore()
  }
 }
 function span(t){
  const amount=field(t)
  if(!amount)return
  const m=chain(t),origin=m*PX-car,half=width/camera.zoom/2+380
  const l=cam.x-half,r=cam.x+half,n=night()
  if(m>=1430)return channel(t,m,origin,half,l,r,n)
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
  const golden=station===39
  rect(-620,-400,1240,800,'#302822')
  for(const [a,b,col] of [[432,308,'#eadcbd'],[417,292,'#946d50'],[410,285,'#bfaa94'],[335,223,'#887361'],[328,217,'#bda795']])ellipse(0,0,a,b,col)
  for(let j=0;j<36;j++){
   const w=Math.PI*j/18,x=388*Math.cos(w),y=259*Math.sin(w)
   if(golden){c.save();c.translate(x*.79,y*.79);c.rotate(w);rect(-20,-16,40,32,"#863c26");rect(-17,-13,34,26,"#e7b650");ellipse(0,0,10,10,"#224745");c.restore()}
   line(x,y,x*.85,y*.85,'#85675466',2)
   ellipse(x,y,7,7,ivoryRed);glow(x,y,44,'255,225,171')
  }
  for(const o of objects){
   c.save();c.translate(o.x,o.y);fixture(o,stations[station],'rotunda');c.restore()
   plaque(-114,o.y,192,o.y<0?'↑   До вестибюля':'↓   На платформу',o.y<0?gold:ink,o.y<0?ink:'white')
  }
  plaque(-117,0,222,'ПРОМІЖНИЙ ЗАЛ','#70473b')
 }
 function platform(s,items){
  const elevated=s.id===30,w=platformWidth,n=night()
  const l=Math.max(-w,viewX-width/camera.zoom/2-180),r=Math.min(w,viewX+width/camera.zoom/2+180)
  if(elevated)river(l,r,-1230,1230);else grove(l,r)
  if(s.id>=32)streetside(s,l,r)
  for(const d of [-1,1]){
   const y=d*s.platformY,b=d*(elevated?360:107)
   rails(l,r,y)
   rect(l,b-148,r-l,296,s.id>=32?s.floor:'#adaba0')
   for(let x=Math.floor(l/60)*60;x<r;x+=60)rect(x,b-145,2,290,'#76777055')
   rect(l,d*(elevated?236:193)-5,r-l,10,gold)
   rect(l,d*(elevated?462:69)-32,r-l,65,'#30465542')
   for(let x=Math.floor(l/360)*360;x<r;x+=360){
    const v=d*(elevated?476:84)
    if(s.id===31){
     c.save();c.translate(x,v);c.scale(1,d)
     rect(0,-27,360,61,'#ece8d9')
     for(let i=0;i<360;i+=30){
      rect(i,-26,5,60,'#aaa99e');rect(i+4,-26,6,60,'#fffdf3')
     }
     rect(0,30,360,5,'#fcf5e3')
     for(let i=0;i<2;i++){
      const a=i*180
      rect(a-18,-26,36,51,'#155456')
      for(let j=-15;j<=12;j+=6)rect(a+j,-25,5,49,j%4?'#33877e':'#55a398')
      rect(a-9,-22,18,37,'#1c6565')
      for(let k=0;k<4;k++)ellipse(a+Math.sin(k*1.57)*5,-4+Math.cos(k*1.57)*8,3,5,'#d46553')
      ellipse(a,-4,3,3,'#ebbf60')
      rect(a+46,17,85,6,'#fffbd9')
     }
     c.restore()
    }else if(s.id>=32)canopy(s,x,v,d)
    else{
    rect(x,v-18,350,37,elevated?'#516e82':'#d7e5df')
    for(let i=0;i<350;i+=25)rect(x+i,v-18,3,37,'#edf6ec8a')
    rect(x,v-20,21,40,s.trim);rect(x+3,v-17,6,34,s.stone)
    rect(x+55,v-3,105,6,'#fffada')
    }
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
   if(s.id>=32)gallery.display('east/'+s.id+'/'+d,d>0?0:1,645,d*48,128,d<0)
   if(elevated)gallery.display('pier/'+d,d>0?0:1,398,d*426,132,d<0)
   crowd(s.id,d)
  }
 }
 return {concourse,field,chain,bridge,levels,rotunda,platform,span,surface}
})()
