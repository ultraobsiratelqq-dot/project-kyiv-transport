// The connecting gallery has its own walkable level in the paid area.
const Link={
 portal:i=>300+2*stations[i].pitch,
 side:i=>i<18?-1:1,
 layout(add){
  bounds=[1300,154]
  for(const d of [-1,1]){
   add('landing',d*1230,0,126,262)
   for(let j=0;j<4;j++)add('pier',d*(155+j*270),0,58,66)
  }
 },
 action(){
  const {x,y}=player
  if(zone==='platform'&&interchanges[station]?.open&&Math.abs(x-this.portal(station))<154&&Math.abs(y)<94){
   const d=this.side(station)
   return travel('Перехід на '+interchanges[station].line+' · '+(y<0?'Сходи':'Ескалатор'),'link',d*1110,y<0?-74:74,y<0?.65:1.35)
  }
  if(zone==='link'&&Math.abs(x)>1080){
   const dest=x<0?7:18
   return travel('На платформу '+lineOf(dest).id+' · '+names[dest],'platform',this.portal(dest),y<0?-148:148,y<0?.65:1.35,dest)
  }
 },
 draw(){
  rect(-1310,-166,2620,332,'#342b29')
  rect(-1300,-154,2600,308,'#b7aaa0')
  for(let x=-1300;x<1300;x+=50)rect(x,-154,2,308,'#897f76')
  for(let i=-3;i<=3;i++)rect(-1300,i*40,2600,2,'#897f76')
  for(const d of [-1,1]){
   const color=d>0?'#cc3238':'#14579c'
   rect(-1300,d*138-8,2600,16,color)
   for(let x=-940;x<1100;x+=470){
    rect(x-47,d*145-4,94,8,'#fff6db')
    if(settings44.light)glow(x,d*134,123,'255,233,193')
    plaque(x,d*110,231,d>0?'М1   Хрещатик   →':'←   М2   Майдан Незалежності',color,'white',13)
   }
   for(let j=0;j<8;j++){
    const x=d*((state.clock*(82+j%3*7)+j*304)%2290-1145)
    person(x,d*(57+j%3*12),colors[j%colors.length],0,state.clock*10,false,d)
   }
  }
  for(const o of objects){
   if(o.type==='pier'){
    rr(o.x-29,-33,58,66,8,'#61544c','#e7d8bd',4)
    rect(o.x-21,-25,42,50,'#988478')
   }else{
    rect(o.x-62,-132,124,264,'#343c42')
    for(let i=-58;i<58;i+=10){
     rect(o.x+i,-125,5,120,'#bbb1a5')
     rect(o.x+i+state.clock*38%10,7,5,118,'#879aa8')
    }
    rect(o.x-63,-3,126,6,gold)
    plaque(o.x,-81,104,'Сходи',ink,ivoryRed,12);plaque(o.x,80,104,'Ескалатор',ink,ivoryRed,12)
    plaque(o.x,0,108,o.x<0?'← М2':'М1 →',o.x<0?'#14579c':'#cc3238')
   }
  }
  plaque(0,0,209,'М2  ←   Перехід   →  М1',ink)
 }
}
function redFloor(s,w,plat){
 const step=s.pitch/4
 for(const d of [-1,1]){
  const y=d*(plat?130:338)
  rect(-w,y-8,w*2,16,s.trim)
  for(let i=-w;i<w;i+=step){
   if(Math.abs(i-viewX)>width/camera.zoom/2+step)continue
   rect(i,y-4,step-8,8,s.stone)
   if(s.style==='bust'){
    for(const k of [-1,1]){
     c.save();c.translate(i,y+k*19);c.rotate(Math.PI/4)
     rect(-10,-10,20,20,'#403131');rect(-7,-7,14,14,'#bb7045');c.restore()
    }
   }else if(s.style==='medallion'){
    for(let k=0;k<4;k++)rect(i+k*step/4,y-31,step/4,21,k%2?'#98948c':'#c3bfb7')
    rr(i+9,y-6,step-18,12,3,'#514c46');rect(i+12,y-4,step-24,8,'#fffbe1')
   }else if(s.style==='curtain'){
    rect(i,y-5,step-2,10,'#604643');rect(i,y-2,step-2,4,'#e6cd91')
   }
   if(s.style==='ceramic'){c.save();c.translate(i,y);c.rotate(Math.PI/4);rect(-9,-9,18,18,'#c5722d');rect(-4,-4,8,8,ivoryRed);c.restore()}
  }
 }
 if(!plat)for(let i=-2;i<=2;i++)person(i*107+35*Math.sin(state.clock*.5+i),288+20*Math.sin(i+state.clock),colors[i+3],0,state.clock*6,false,1)
}
const ivoryRed='#fff1cc'
function redColumn(s,w,h){
 rr(-w/2,-24,w,48,s.style==='curtain'?2:16,s.stone,s.trim,3)
 for(let i=-26;i<=26;i+=13)line(i-9,-19,i+9,19,'#ffffff2b',2)
 if(s.style==='medallion'){
  for(const [r,k] of [[22,'#745027'],[19,'#efbb68'],[16,'#956033'],[11,'#ca924a']])ellipse(0,0,r,r,k)
  for(let i=-2;i<=2;i++)rect(i*4,-6,2,13,'#60442d')
  for(const k of [-1,1])for(let i=-1;i<=1;i++)ellipse(31*k,9*i,3,3,'#fffde6')
 }else if(s.style==='bust'){
  ellipse(0,0,21,21,ivoryRed);ellipse(0,0,19,19,'#673c32');ellipse(0,-6,8,10,ivoryRed)
  ellipse(0,9,13,6,ivoryRed);rect(-16,14,32,3,gold)
 }else if(s.style==='curtain'){
  for(const d of [-1,1])rect(-38,d*19-2,76,4,'#c6a567')
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(-26+j*8,13);c.quadraticCurveTo(-28+j*8,-3,6+j*8,-14)
   c.strokeStyle=j%2?'#93754c':'#c7ab73';c.lineWidth=5;c.stroke()
  }
 }else{
  for(let i=-2;i<=2;i++){c.save();c.translate(i*13,0);c.rotate(Math.PI/4);rect(-9,-9,18,18,ivoryRed);rect(-5,-5,10,10,i%2?'#a23425':'#497666');c.restore()}
 }
 return true
}
// Reuse a single relief tile for the far walls on each deep station.
const redTiles=new Map()
function redWall(s,side,l,r){
 const y=side*467
 rect(l,y-40,r-l,80,s.trim)
 let tile=redTiles.get(s.id)
 if(!tile){
  const screen=c
  tile=document.createElement('canvas');tile.width=188;tile.height=160
  try{
   c=tile.getContext('2d');c.scale(2,2);c.translate(47,40)
   rr(-45,-35,90,70,s.style==='bust'?24:5,s.stone)
   redColumn(s,80,48)
  }finally{c=screen}
  redTiles.set(s.id,tile)
 }
 for(let x=Math.floor(l/94)*94;x<r;x+=94)c.drawImage(tile,x,y-40,94,80)
}

// Landmark roofs in local metres. The source polygon supplies both the mask and the collision hull.
const redRoofs=new Map([
 [182584465,[-1816,2826,.852,'terminal']],
 [115192077,[-1912,2678,.852,'rotunda']],
 [133789065,[-649,2410,.27,'garden']],
 [43383147,[-446,2326,.13,'cathedral']],
 [27830097,[-188,2128,.235,'opera']],
 [30601076,[251,2356,.23,'theatre']]
])
function redBuilding(o,q,night){
 const spec=redRoofs.get(o.seed)
 if(!spec)return false
 const [x,y,angle,type]=spec
 c.save();c.clip(o.path,'evenodd')
 c.translate(...KyivGeo.world([x,y]));c.rotate(angle);c.scale(16,16)
 const light=night>.32?'#ffe5a0':'#72a2b3',ivory='#f4e3bf',shadow='#443736'
 const ribs=(w,h,step,color)=>{for(let a=-w;a<w;a+=step)rect(a,-h,.16,h*2,color)}
 const dome=(x,y,r,dark,pale)=>{
  ellipse(x+.9,y+1.4,r+.5,r+.5,'#30242d6b')
  const g=c.createRadialGradient(x-r*.36,y-r*.45,0,x,y,r)
  g.addColorStop(0,pale);g.addColorStop(1,dark)
  ellipse(x,y,r,r,g)
  for(let j=0;j<16;j++)line(x,y,x+r*Math.cos(j*Math.PI/8),y+r*Math.sin(j*Math.PI/8),'#ffffff42',.11)
  ellipse(x,y,r*.16,r*.16,ivory)
 }
 rect(-125,-100,250,200,'#887c71');ribs(110,90,2,'#aea293')
 if(type==='terminal'){
  // Long side wings, axial train hall, high glazed arch facing the station square.
  for(const d of [-1,1]){
   rect(-95,d*15-4,190,8,'#dec69e')
   for(let j=-88;j<=88;j+=3.8)rect(j,d*15-2.8,2.4,5.6,light)
   rect(-95,d*10,190,1,shadow)
  }
  for(let i=-85;i<90;i+=6){
   rect(i,-10,.6,20,'#675d53')
   rect(i+.6,-10,.22,20,'#ddc6a9')
   if(Math.abs(i)>28)rect(i+1,-4,4,8,'#465156')
   if(Math.abs(i)>28)rect(i+1.3,-3.6,3.4,7.2,light)
  }
  rect(-26,-35,52,70,'#efd2a3');rect(-22,-29,44,55,'#534947')
  rect(-20,-26,40,50,'#82919a');ribs(20,25,2,'#c7c9bd')
  rect(-19,-24,38,19,'#cdad84')
  ellipse(0,-14,14,9,shadow);ellipse(0,-14,13,8,light)
  rect(-13,-14,26,8,light)
  for(let j=-12;j<=12;j+=3)rect(j-.31,-14-Math.sqrt(169-j*j)*.6,.62,8+Math.sqrt(169-j*j)*.6,ivory)
  rect(-16,-7,32,1,ivory)
  ellipse(0,-14,2.8,2.8,shadow);ellipse(0,-14,2.4,2.4,ivory)
  line(0,-14,0,-15.8,ink,.23);line(0,-14,1.3,-13.7,ink,.23)
  for(let j=0;j<4;j++){
   rect(-17,5+j*4,34,2.4,'#405363')
   for(let i=-16;i<17;i+=2)rect(i,5.25,1.7,1.9,light)
  }
  rect(-15,-6,30,6,'#554536');center('К И Ї В',0,-3,3.8,ivory)
 }else if(type==='cathedral'){
  rect(-13,-35,26,70,'#e1ae4c');rect(-28,-9,56,18,ivory)
  for(const d of [-1,1])for(const v of [-1,1])dome(d*10,v*10,5,'#15416c','#92bae0')
  for(const d of [-1,1])dome(d*5,20,4,'#16498a',light)
  dome(0,0,9,'#174071','#73a3d8');dome(0,0,2,'#be7815','#fff481')
 }else if(type==='garden'||type==='rotunda'){
  const park=type==='garden'
  ellipse(0,0,22,22,ivory);ellipse(0,0,20,20,'#455560')
  for(let i=0;i<24;i++)ellipse(18*Math.cos(i*Math.PI/12),18*Math.sin(i*Math.PI/12),1.2,1.2,ivory)
  dome(0,0,16,park?'#829899':'#918577',park?'#f8fffe':'#fff3c9')
  if(park)rect(-16,-18,32,3,'#ecf0e2')
 }else if(type==='opera'){
  rect(-46,-17,94,34,'#516660');dome(6,0,22,'#425f5a','#acc6ac')
  for(const d of [-1,1])dome(28,d*17,7,'#35615e','#afc6af')
  for(let i=-5;i<=5;i++)rect(29,i*3,10,1.4,ivory)
 }else{
  rect(-40,-39,80,78,'#765553');ribs(39,40,2,'#946d60')
  rect(-38,-31,76,62,'#af8768');rect(-34,-29,68,58,'#554744')
  for(let j=-30;j<31;j+=2)rect(j,-28,.17,56,'#846860')
  for(const d of [-1,1]){
   rect(d*23-5,-19,10,46,'#956854')
   for(let j=-16;j<=18;j+=7){
    rect(d*23-3,j,6,4,'#453532')
    rect(d*23-2.6,j+.4,5.2,3.2,light)
   }
  }
  rect(-13,-14,26,34,'#987560');rect(-12,-13,24,32,'#64473f')
  for(let j=-10;j<=14;j+=4){
   rect(-9,j,18,2.8,'#a58468');rect(-8.8,j+.33,17.6,2.1,light)
  }
  for(let i=-6;i<=6;i++){rect(i*5,-28,3,7,light);rect(i*5,-21,3,1,ivory)}
  rect(-13,-33,26,13,ivory);center('ТЕАТР',0,-26,3.7,shadow)
 }
 c.restore()
 return true
}
