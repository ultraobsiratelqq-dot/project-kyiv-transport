// The connecting gallery has its own walkable level in the paid area.
const Link={
 portal:i=>300+2*stations[i].pitch,
 get ends(){return transferPlan.find(l=>l.open&&l.ends.includes(station))?.ends||[7,18]},
 get label(){return this.ends.map(lineLabel).join(' ↔ ')},
 end(x){return this.ends[+(x>0)]},
 side(i){return this.end(-1)===junction(i)?-1:1},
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
   const dest=this.end(x)
   return travel('На платформу '+lineOf(dest).id+' · '+names[dest],'platform',this.portal(dest),y<0?-148:148,y<0?.65:1.35,dest)
  }
 },
 draw(){
  rect(-1310,-166,2620,332,'#342b29')
  rect(-1300,-154,2600,308,'#b7aaa0')
  for(let x=-1300;x<1300;x+=50)rect(x,-154,2,308,'#897f76')
  for(let i=-3;i<=3;i++)rect(-1300,i*40,2600,2,'#897f76')
  for(const d of [-1,1]){
   const dest=this.end(d),color=lineOf(dest).color
   rect(-1300,d*138-8,2600,16,color)
   for(let x=-940;x<1100;x+=470){
    rect(x-47,d*145-4,94,8,'#fff6db')
    if(settings44.light)glow(x,d*134,123,'255,233,193')
    plaque(x,d*110,278,(d<0?'← ':'')+lineLabel(dest)+'  '+names[dest]+(d>0?' →':''),color,'white',12)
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
    plaque(o.x,0,108,(o.x<0?'← ':'')+lineLabel(this.end(o.x))+(o.x>0?' →':''),lineOf(this.end(o.x)).color)
   }
  }
  plaque(0,0,209,this.label,ink)
 }
}
function redFloor(s,w,plat){
 if(s.id===29){
  for(const d of [-1,1]){
   const y=d*(plat?130:338)
   rect(-w,y-7,2*w,14,'#713c30')
   for(let x=-w;x<w;x+=153)if(Math.abs(x-viewX)<width/camera.zoom/2+165){
    rect(x,y-5,149,10,'#b5765c');rect(x+29,y-4,86,8,ivoryRed);glow(x+70,y,52,s.light)
   }
  }
 }else if(s.id>=22)westBands(s,w,plat)
 const step=s.pitch/4
 if(s.id<22)for(const d of [-1,1]){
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
 if(s.id===29){
  rr(-w/2,-h/2,w,h,14,'#633833');rr(-w/2+2,-h/2+3,w-4,h-9,11,'#ebdec9')
  for(let x=14-w/2;x<w/2;x+=16)rect(x,-h/2+5,1,h-14,'#af987b68')
  if(w>200){
   rect(-99,-65,198,130,'#a16a54');rect(-82,-54,164,108,'#342c29')
   for(let x=-78;x<81;x+=7)rect(x,-54,2,108,'#b99f74')
   for(const d of [-1,1]){ellipse(d*51,0,14,14,'#ddc492');ellipse(d*51,0,9,9,'#694631')}
  }
  return
 }
 if(s.id>=22)return westPier(s,w,h)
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
   if(s.id===29){
    rect(-47,-40,94,80,'#f1e7d6')
    for(let i=-47;i<47;i+=12)rect(i,-40,1,80,'#968e8550')
    for(let i=-40;i<40;i+=12)rect(-47,i,94,1,'#968e8550')
    rect(-47,24,94,16,'#8e5a49')
   }else if(s.id>=25)terminusWall(s)
   else if(s.id>=22){
    const terra=s.style==='steel'
    rect(-47,-40,94,80,terra?'#c98661':'#e8e0cd')
    for(let x=-47;x<47;x+=13)rect(x,-40,1,80,'#60453653')
    for(let y=-40;y<40;y+=13)rect(-47,y,94,1,'#60453653')
    rect(-47,26,94,14,terra?'#392728':s.trim)
    rect(-47,-38,94,7,terra?'#6d564f':s.stone)
    if(terra)westPier(s,16,56)
    else if(s.style==='science'){
     for(let j=-18;j<=16;j+=6){line(-14,j,0,j+5,'#b3895f',2);line(0,j+5,14,j,'#b3895f',2)}
    }else rect(-47,-32,94,3,'#e1aa37')
   }else redColumn(s,80,48)
  }finally{c=screen}
  redTiles.set(s.id,tile)
 }
 for(let x=Math.floor(l/94)*94;x<r;x+=94)c.drawImage(tile,x,y-40,94,80)
}

// Landmark roofs in local metres. The source polygon supplies both the mask and the collision hull.
const redRoofs=new Map([
 [45041666,[5408,1499,-.446,'МВЦ']],
 [298139211,[8584,1205,.24,'ПРОСПЕКТ']],
 [107096702,[9028,502,.02,'ДАРИНОК']],
 [35486454,[5909,1379,-.455,'КОМОД']],
 [997873200,[5798,1682,-.606,'ТУРИСТ']],
 [23650489,[7010,808,-.39,'ДИТЯЧИЙ СВІТ']],
 [44631098,[2082,2617,.05,'KYIV FOOD MARKET']],
 [32554448,[2152,2381,.12,'АРСЕНАЛЬНА']],
 [50805939,[2021,2612,.04,'АРСЕНАЛ']],
 [1363146133,[-7844,921,-.18,'GENESIS']],
 [105072496,[-8989,1036,-.12,'МІНІМАРКЕТ']],
 [23694675,[-4175.43,1810.23,.246,'library']],
 [579231083,[-3316.51,1605.13,.263,'SMART PLAZA']],
 [146488012,[-4913.99,1143.28,-.35,'ТОЧКА']],
 [151583167,[-10738,1031,-.1,'ХІТ MALL']],
 [690517555,[-11406,38,-.16,'БАУЛ']],
 [189398,[-3831,1803,.244,'college']],
 [27881626,[-3480,1675,.244,'institute']],
 [38453427,[-4933,1201,.243,'canopy']],
 [150632557,[-4595,1144,.247,'cinema']],
 [165774319,[-1991,2995,.855,'southernStation']],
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
 const accent={'КОМОД':'#ad4536','ТУРИСТ':'#256282','ДИТЯЧИЙ СВІТ':'#a47821','АРСЕНАЛ':'#953e29','АРСЕНАЛЬНА':'#174d69','KYIV FOOD MARKET':'#823729','GENESIS':'#346b8b','МІНІМАРКЕТ':'#b32c32','ХІТ MALL':'#cd5823','БАУЛ':'#208263'}[type]
 if(type==='МВЦ'){
  rect(-240,-240,480,480,'#9babb0')
  for(let n=-4;n<=4;n++){
   const j=n*52
   rect(-164,j-22,328,44,'#e1e2d9')
   for(let a=-152;a<161;a+=16)rect(a,j-21,2.4,42,'#afb6b6')
   rect(-143,j-4,286,8,light)
  }
  rect(-37,-10,74,20,'#255176');center('М В Ц',0,0,8,'#fbfff4')
 }else if(type==='ПРОСПЕКТ'||type==='ДАРИНОК'){
  const mall=type==='ПРОСПЕКТ'
  rect(-260,-185,520,370,mall?'#7b888c':'#b0a393')
  for(let i=-240;i<237;i+=16){
   rect(i,-181,14,362,mall?'#bec9ce':i%32?'#e1af77':'#a35a3a')
   for(let j=-150;j<166;j+=36)rect(i+3,j,8,25,light)
  }
  rect(-72,-18,144,36,mall?'#475461':'#7f3024')
  for(let j=0;j<7;j++)rect(-72+j*20,-18,19,4,['#ffac29','#d85334','#a5b958'][j%3])
  center(type,0,1,9,ivory)
  if(mall){
   rect(-124,-13,82,26,'#eee8df')
   for(let i=0;i<5;i++){
    c.save();c.translate(-103+i*8,0);c.rotate(.54)
    rect(-4,-10,7,20,['#e03d39','#7a246c','#e59128','#8fb040','#4baad1'][i]);c.restore()
   }
  }
 }else if(type==='library'){
  rect(-31,-44,62,88,'#d4cfc3')
  for(let i=-38;i<=38;i+=7){
   rect(-25,i,32,5.6,'#adaca1')
   rect(8,i,20,5.6,'#e6e1d4')
   for(let j=0;j<4;j++)rect(9+j*4.8,i+.4,3.8,4.7,light)
  }
  rect(21,-10,9,20,'#97958a')
  for(let j=-9;j<10;j+=5)rect(22,j,7,3.8,shadow)
  rect(-19,-18,20,36,'#868c89')
  for(let i=-15;i<17;i+=6)rect(-17,i,16,4,'#c7d7d2')
  c.rotate(-Math.PI/2);center('БІБЛІОТЕКА КПІ',0,-9,2.4,ink)
 }else if(type==='SMART PLAZA'||type==='ТОЧКА'){
  const smart=type==='SMART PLAZA',w=smart?75:12,h=smart?32:30
  rect(-w,-h,2*w,2*h,smart?'#455b62':'#946254')
  for(let i=-w;i<w-3;i+=4)rect(i,h-7,3.5,6,light)
  for(let i=-w+3;i<w-5;i+=8){
   rect(i,-h+4,6,9,shadow)
   rect(i,-h+3,6,9,'#b9bfc2')
   ellipse(i+3,-h+7,2.1,2.1,'#686d72')
  }
  if(!smart)c.rotate(-Math.PI/2)
  rect(-21,-4,42,8,smart?'#167e8e':'#772f31');center(type,0,0,3.2)
 }else if(accent){
  rect(-60,-40,120,80,'#848987');ribs(60,40,2,'#b4b1a6')
  for(const d of [-1,1]){
   rect(-55,d*16-3,110,6,shadow)
   for(let j=-54;j<54;j+=3)rect(j,d*16-2.7,2.7,5.4,light)
   for(let j=7;j<46;j+=8){
    rect(d*j-3,7,6,4,'#535358');rect(d*j-3,6,6,4,'#c7c5be')
    ellipse(d*j,8,1.5,1.5,'#505562')
   }
  }
  rect(-45,-5,90,10,accent);center(type,0,0,3.8)
 }else if(type==='college'){
  rect(-145,-80,290,160,'#657c77');ribs(142,70,2.8,'#849994')
  for(const d of [-1,1]){
   rect(-140,d*41-6,280,12,'#d4ac78')
   for(let j=-135;j<135;j+=4){
    rect(j,d*41-4,2.5,8,shadow);rect(j+.25,d*41-3.5,2,7,light)
   }
  }
  for(const x of [-124,-66,0,66,124])for(const d of [-1,1]){
   const y=d*41
   rect(x-10,y-13,20,26,'#d4b481')
   rect(x-8,y-11,16,22,'#47635f')
   for(let j=-7;j<=7;j+=2)rect(x+j,y-10,.35,20,'#91aaa1')
   for(const a of [-1,1])dome(x+a*8,y+d*9,2.5,'#304d4a','#a7bbab')
  }
  // Central brick frontage and the clock on the entrance axis.
  rect(-68,9,131,12,'#cf9d65')
  for(let j=-64;j<59;j+=4){
   rect(j,10,2.7,8,'#473930');rect(j+.25,10.4,2.2,6.8,light)
  }
  rect(-26,5,27,17,'#eed0a3')
  for(let j=-24;j<=-4;j+=4)rect(j,10,2,9,'#544635')
  for(const j of [-26,1])dome(j,8,3,'#314845','#88b2a2')
  ellipse(-13,10,4,4,shadow);ellipse(-13,10,3.4,3.4,ivory)
  line(-13,10,-13,7,ink,.28);line(-13,10,-11,11,ink,.28)
 }else if(type==='institute'){
  rect(-23,-19,46,38,'#bcb8ac')
  for(let j=-14;j<=14;j+=4){
   rect(-21,j,41,2.7,'#444955')
   for(let a=-20;a<20;a+=3)rect(a,j+.2,2.6,2.1,light)
  }
  rect(13,-14,9,28,'#535857');rect(14,-13,7,26,'#aaa9a1')
  for(let y=-10;y<12;y+=5)rect(17,y,3,4,'#475459')
 }else if(type==='canopy'){
  ellipse(0,0,22,18,'#c7c1aa');ellipse(0,0,20,16,'#293c3d')
  for(let j=0;j<28;j++)ellipse(19*Math.cos(j*.2244),15*Math.sin(j*.2244),.84,.84,light)
  ellipse(0,-2,18,14,'#859187');ellipse(0,-2,16,12,'#acb8a8')
  for(let i=-12;i<=12;i+=4)rect(i,8,2,4,'#4c7776')
 }else if(type==='cinema'){
  rect(-130,-70,260,140,'#935849');ribs(130,70,2,'#b56b50')
  for(let x=-110;x<112;x+=26){
   rect(x,-48,21,96,'#684744');rect(x+1,-47,19,94,'#b27b61')
   for(let y=-43;y<=40;y+=9){rect(x+3,y,15,6,'#42393c');rect(x+4,y+1,13,4,light)}
  }
 }else if(type==='southernStation'){
  rect(-62,-45,124,90,'#464f5a')
  for(let i=-54;i<55;i+=5){
   rect(i,-34,4.7,66,night>.32?'#e7cd94':'#59859b')
   rect(i,-34,.44,66,'#ddd8c9')
  }
  for(const d of [-1,1]){
   rect(-59,d*25-2,118,4,ivory)
   for(let j=-50;j<56;j+=10)rect(j,d*21,2.4,11,'#e1ddc6')
  }
  dome(0,0,20,'#284854','#a8e1ea')
  rect(-26,12,52,7,'#213143')
  center('ПІВДЕННИЙ ВОКЗАЛ',0,15,2.5,ivory)
 }else if(type==='terminal'){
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

// M1 west. Draw reliefs in platform space, keeping the passenger lane clear.
function westBands(s,w,platform){
 if(s.id>=25)return terminusBands(s,w,platform)
 const y=platform?135:338
 if(!platform){
  for(const d of [-1,1]){
   c.save();c.translate(d*348,225)
   if(s.style==='steel'){
    for(let i=0;i<4;i++)ellipse(0,0,85-i*7,58-i*5,['#895849','#deb296','#b47e65','#e6bd9f'][i])
    for(let j=-3;j<=3;j++)line(14*j,-30,14*j,30,'#815f5066',2)
   }else if(s.style==='science'){
    c.rotate(Math.PI/4);rect(-53,-53,106,106,'#755436');rect(-48,-48,96,96,'#e3ce99')
    for(let j=-3;j<=3;j++){line(-40,10*j,0,10*j+12,'#946541',4);line(0,10*j+12,40,10*j,'#946541',4)}
   }else{
    for(let j=-3;j<=3;j++){
     const col=['#9c4941','#d7b85b','#d8dfc7','#537569'][Math.abs(j)]
     rect(-87,12*j,174,11,col)
     for(let a=-80;a<84;a+=8)rect(a,j*12,1,11,'#4e343b44')
    }
   }
   c.restore()
  }
 }
 for(const sign of [-1,1]){
  c.save();c.scale(1,sign)
  if(s.style==='steel'){
   rect(-w,y-8,w*2,16,'#754735')
   for(let x=-w;x<w;x+=34)rect(x,y-6,32,12,'#d59370')
   for(let j=-13;j<=13;j++){
    const x=j*s.pitch
    if(Math.abs(x-viewX)>width/camera.zoom/2+80)continue
    for(const [a,b,color] of [[54,15,'#654945'],[51,13,'#fff6dc'],[43,10,'#c29d82'],[38,8,'#fff7e2']])ellipse(x,y,a,b,color)
    for(let i=-2;i<=2;i++)line(x,y,x+i*16,y+7,'#ad8e75',1)
    if(settings44.light)glow(x,y,92,s.light)
   }
  }else if(s.style==='stripe'){
   const bands=['#492e33','#e88242','#f9c754','#c8d8ae','#ac413a','#fff3c3']
   bands.forEach((v,i)=>rect(-w,y-12+i*4,w*2,4,v))
   for(let i=-w;i<w;i+=24)rect(i,y-12,1,24,'#59302870')
   for(let i=-w;i<w;i+=s.pitch/2)rect(i+4,y-15,s.pitch/2-8,3,'#ecfff7')
  }else{
   rect(-w,y-10,w*2,20,'#854426')
   rect(-w,y-7,w*2,14,'#ebe2cc')
   for(let x=-w;x<w;x+=22)rect(x,y-6,1,12,'#978566')
   for(let x=-w;x<w;x+=s.pitch/2){
    rect(x+10,y-17,s.pitch/2-20,6,'#fffae5')
    if(settings44.light)glow(x+s.pitch/4,y,75,s.light)
   }
  }
  c.restore()
 }
 // Bronze relief and an atom mosaic at the ends of the deep halls.
 if(s.style!=='steel')for(const d of [-1,1]){
  const x=d*(platform?3015:605)
  if(Math.abs(x-viewX)>width/camera.zoom/2+110)continue
  c.save();c.translate(x,platform?0:245)
  const atom=s.style==='stripe'
  rr(-64,-60,128,120,21,atom?'#353647':'#e6d5ab',s.trim,4)
  for(let i=-55;i<60;i+=7)for(let j=-50;j<56;j+=7)if((i*j)%5)rect(i,j,5,5,(i+j)%3?'#ffffff19':'#2e14211c')
  if(atom){
   for(let i=0;i<3;i++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(0,0,50,16,0,0,Math.PI*2);c.strokeStyle='#ffddb7';c.lineWidth=3;c.stroke()}
   ellipse(0,0,10,10,'#f35844')
  }else{
   c.beginPath();c.arc(0,0,46,-2.5,2.1);c.strokeStyle='#84613b';c.lineWidth=6;c.stroke()
   ellipse(0,-22,8,8,'#8b552f')
   for(const [a,b,u,v] of [[0,-11,-35,-38],[0,-11,33,-43],[0,-11,-4,12],[-4,12,25,19],[25,19,17,36],[-4,12,-11,40]])line(a,b,u,v,'#80512f',7)
  }
  c.restore()
 }
}
function westPier(s,w,h){
 if(s.id>=25)return terminusPier(s,w,h)
 if(s.style==='science'){
  const a=w/2
  c.beginPath();c.moveTo(-a,-22);c.lineTo(a,-22);c.lineTo(a-9,22);c.lineTo(9-a,22);c.closePath()
  c.fillStyle='#efe5cb';c.fill();c.strokeStyle='#76543c';c.lineWidth=2;c.stroke()
  for(let i=-3;i<=3;i++)line(i*4,-19,i*2.7,19,i%2?'#362a26':'#674f43',4)
  for(const d of [-1,1])line(d*(a-6),-20,d*(a-14),20,'#c19569',4)
 }else if(s.style==='stripe'){
  rr(-w/2,-24,w,48,4,'#602f30')
  const rows=['#acd3c6','#a04347','#ffddb6','#7c4638','#b9ce82','#ebbb36','#c06c36']
  rows.forEach((v,i)=>rect(-w/2+2,-22+6*i,w-4,6,v))
  for(let i=-w/2+8;i<w/2;i+=8)rect(i,-22,1,42,'#4c373349')
  rect(-w/2+1,-22,4,42,'#fff8df55')
 }else{
  const a=w/2,b=h/2,g=c.createLinearGradient(-a,0,a,0)
  ;['#574944','#c5b7a5','#fff9de','#695655','#baaea7','#493736'].forEach((v,i)=>g.addColorStop(i/5,v))
  rr(-a,-b,w,h,4,g,'#493b39',2)
  for(let x=3-a;x<a;x+=4)rect(x,2-b,1,h-4,'#37262992')
  rect(-a+1,-b+2,w-2,2,'#fffaed');rect(-a+1,b-5,w-2,3,'#514443')
 }
 return true
}

// Detail on the track wall is baked once per station in redTiles.
function terminusWall(s){
 rect(-47,-40,94,80,'#ebe9dc')
 for(let x=-47;x<47;x+=23.5)rect(x,-40,1,80,'#65534f40')
 for(let y=-40;y<40;y+=16)rect(-47,y,94,1,'#65534f40')
 rect(-47,26,94,14,s.trim)
 if(s.style==='jade'){
  rect(-47,-32,94,24,'#a8b48c')
  for(let i=-42;i<45;i+=12){
   line(i,-30,i+8,-10,'#235648',6);line(i+2,-30,i+9,-13,'#e1dd95',2)
  }
  rect(-47,19,94,3,'#b68a3a')
 }else if(s.style==='wheat'){
  for(const y of [-30,18])rect(-47,y,94,2,'#b33c32')
  for(const d of [-1,1])for(let i=0;i<5;i++){
   const x=d*(4+i*8)
   line(x,-23,x-d*6,-13,s.trim,5)
   line(x,-11,x-d*6,-1,s.trim,5)
   line(x,1,x-d*6,11,s.trim,5)
  }
 }else if(s.style==='vault'){
  for(const [r,t] of [[45,'#ad5936'],[36,'#fff2bc'],[31,'#89392c']])ellipse(0,22,r,r,t)
  rect(-47,24,94,16,'#4e3229')
 }else{
  rect(-47,-35,94,7,s.trim)
  for(let x=-36;x<=36;x+=24){
   c.save();c.translate(x,0);c.rotate(Math.PI/4)
   rect(-9,-9,18,18,s.trim);rect(-6,-6,12,12,ivoryRed);rect(-4,-4,8,8,'#ad373d');c.restore()
  }
 }
}
function terminusPier(s,w,h){
 const a=w/2,b=h/2
 if(s.style==='gallery'){
  rect(-a,-b,w,h,s.trim);rect(3-a,3-b,w-6,h-6,'#bfa474')
  rect(4-a,5-b,w-11,h-13,s.stone)
  line(6-a,3-b,a-9,b-11,'#ccad925e',3)
  return
 }
 const g=c.createLinearGradient(-a,0,a,0)
 g.addColorStop(0,s.trim);g.addColorStop(.33,s.stone);g.addColorStop(.54,'#ffffff');g.addColorStop(1,s.trim)
 ellipse(0,4,a+2,b+1,'#242630')
 ellipse(0,0,a,b,g)
 if(s.style==='jade')for(let x=3-a;x<a;x+=4){
  const y=b*Math.sqrt(1-x*x/a/a)
  line(x,-y,x,y,'#175653b0',2)
 }
 ellipse(0,-3,a*.73,b*.72,s.stone)
}
function terminusBands(s,w,platform){
 const end=width/camera.zoom/2+200
 for(const d of [-1,1]){
  const y=d*(platform?135:338),pitch=s.pitch/2
  rect(-w,y-8,w*2,16,s.trim)
  if(s.style==='wheat')rect(-w,y-4,w*2,8,'#ffcb36')
  for(let x=-w;x<w;x+=pitch){
   if(Math.abs(x-viewX)>end)continue
   if(s.style==='gallery'){
    for(let j=0;j<pitch;j+=14)rect(x+j,y-12,3,24,'#87a4bf')
    for(const k of [-12,12])rect(x,y+k,pitch,3,s.trim)
    const a=x+pitch/2
    glow(a,y,54,s.light)
    ellipse(a,y,19,19,'#9b6829');ellipse(a,y,16,16,'#4d412d')
    for(let j=0;j<8;j++){
     const u=a+22*Math.cos(j*Math.PI/4),v=y+22*Math.sin(j*Math.PI/4)
     line(a,y,u,v,'#e7bb67',3);ellipse(u,v,6,6,'#fffbe6')
    }
    ellipse(a,y,6,6,'#e7bb67')
   }else if(s.style==='vault'){
    for(let j=0;j<4;j++)rect(x,y+d*j*5,pitch,5,['#81512b','#c58344','#edba72','#ffe8a6'][j])
    rect(x,y-2,pitch-2,4,'#fffce7')
    glow(x,y,48,s.light)
    for(const k of [-1,1]){
     line(x,y,x+k*14,y-d*15,ink,3);ellipse(x+k*14,y-d*15,6,6,'#fffad4')
    }
   }else{
    rr(x+5,y-6,pitch-10,12,3,s.style==='jade'?'#d8cfb3':'#353641')
    rect(x+10,y-3,pitch-20,6,'#ffffec')
    if(s.style==='jade')rect(x,y-16,3,32,'#696e5c')
    else for(let j=0;j<pitch;j+=8)rect(x+j,y+d*12,4,4,'#ffcf47')
   }
  }
 }
}
