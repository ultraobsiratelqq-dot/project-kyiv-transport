// Central section: architectural details are drawn only within the camera bounds.
function ring(x,y,r,color,weight=2){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=weight;c.stroke()
}
function centralFloor(s,w,plat){
 const start=Math.max(-w,viewX-width/camera.zoom/2-160)
 const stop=Math.min(w,viewX+width/camera.zoom/2+160)
 const band=plat?94:153
 for(const sign of [-1,1]){
  const y=sign*band
  if(s.id===8){
   for(const dy of [-26,26]){rect(start,y+dy,stop-start,4,'#653828');rect(start,y+dy,stop-start,1,gold)}
  }else if(s.id===9){
   for(let j=0;j<3;j++)rect(start,y-13+j*12,stop-start,3,'#e1e6e9')
  }else if(s.id===10){
   rect(start,y-22,stop-start,44,'#4e4849')
   for(let j=-1;j<=1;j+=2)rect(start,y+j*20,stop-start,3,'#ffecdb')
  }else{
   for(let j of [36,43,122,129])rect(start,sign*j,stop-start,2,'#efe6bd')
  }
  for(let x=Math.floor(start/112)*112;x<stop;x+=112){
   if(s.id===8){c.save();c.translate(x,y);c.rotate(.785);rect(-12,-12,24,24,s.trim);rect(-8,-8,16,16,'#e0be82');c.restore()}
   if(s.id===9)for(let k=0;k<3;k++)line(x+k*8,y-18,x+16+k*8,y,x===0?gold:'#637383',4)
   if(s.id===10)for(let j=0;j<5;j++)rect(x+j*22,y-12,19,24,j%2?'#81332c':'#a34c3e')
   if(s.id===11)for(let k=0;k<4;k++)rect(x+k*21,y-20,13,40,k%2?'#675c48':'#a79672')
  }
 }
 if(!plat){
  for(const side of [-1,1]){
   const x=side*526
   if(s.id===9)flame(x,-321,1.14)
   if(s.id===8)for(const r of [62,54,30,18])ring(x,312,r,s.trim,4)
   if(s.id===10)for(let i=-5;i<=5;i++)rect(x+i*21,280,14,66-Math.abs(i)*7,s.trim)
   if(s.id===11)for(let j=0;j<4;j++)ring(x,300,18+j*13,'#c4b38d',3)
  }
 }
}
function flame(x,y,scale){
 c.save();c.translate(x,y);c.scale(scale,scale)
 rr(-76,-50,152,100,10,'#33466a','#d2d7df',3)
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)rect(i*11-5,j*10-4,10,9,(i+j)%2?'#3f5b88':'#5675a1')
 for(let i=-2;i<=2;i++){
  c.beginPath();c.moveTo(0,40);c.bezierCurveTo(i*34,-4,-12+i*18,-20,i*23,-46+Math.abs(i)*11)
  c.quadraticCurveTo(i*39,17,0,40);c.fillStyle=['#a73229','#f06536','#ffbd59','#e74028','#ad302a'][i+2];c.fill()
 }
 for(let j=0;j<5;j++)ring((j-2)*18,9+j%2*13,14,'#ffefcc',2.4)
 c.restore()
}
function centralPylon(s,w,h){
 const a=-w/2,b=-h/2
 if(s.id===8){
  rr(a,b,w,h,16,'#83562c','#ffe094',2);rr(a+4,b+4,w-8,h-8,12,'#fcf2d3')
  for(let i=-1;i<=1;i++)rect(i*18-1,b+5,2,h-10,'#c0ab85')
  for(let i of [-1,1]){rect(a+6,i*12-1,w-12,2,'#a37337');ellipse(i*(w/2-7),0,6,9,'#fff9be')}
 }else if(s.id===9){
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);c.beginPath();c.moveTo(0,-24);c.lineTo(w/2,-24);c.lineTo(w/2-10,0);c.lineTo(w/2,24);c.lineTo(0,24);c.fillStyle='#414959';c.fill()
   line(w/2-4,-23,w/2-13,0,'#e3e7ea',4);line(w/2-13,0,w/2-4,23,'#e3e7ea',4);c.restore()
  }
  rect(-3,-22,6,44,'#ffdb91')
 }else if(s.id===10){
  rr(a,b,w,h,6,'#32343a','#dedcd1',2)
  for(let j=0;j<6;j++)for(let k=0;k<9;k++)rect(a+9+k*8,b+3+j*7,8,7,['#a12320','#941b1b','#bf392c','#7d1b1a'][(j*3+k*k+j*k)%4])
  for(let side of [-1,1])rect(side*(w/2-5)-2,b,4,h,'#b3c2c6')
 }else{
  rr(a,b,w,h,4,'#4d412d')
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   rr(8,b,w/2-8,h,9,'#eae4cf','#968563',2)
   for(let j=0;j<4;j++)rect(10,b+6+j*11,w/2-15,1,'#b9ae98')
   rect(4,b,3,h,gold);c.restore()
  }
  rect(-2,-21,4,42,'#fffde4')
 }
 return true
}
function centralHall(id,add){
 if(id>=18){
  for(const d of [-1,1]){
   add('wallAd',d*621,124,122,61)
   add('column',d*(520+(id-18)%8*32),-326,55,52)
  }
  return
 }
 if(id>=12)return southHall(id,add)
 for(const sign of [-1,1]){
  for(let j=0;j<[2,3,2,4][id-8];j++)add('column',sign*(id===9?595:766),-325+j*[171,87,174,58][id-8],id===9?42:70,44)
  add('wallAd',sign*619,133,132,66)
 }
}
function centralFixture(type,s,x,y,w,h,i){
 if(type==='corridor'){
  const dest=interchanges[s.id]
  rr(-117,-34,234,68,6,ink,'#c5ced1',3)
  for(let j=-111;j<112;j+=8)rect(j,-31,5,62,'#43515b')
  rect(-114,-31,228,27,dest.color)
  center(dest.line+'   →   '+dest.to,0,-18,15)
  plaque(0,13,218,dest.open?'Перехід  •  Сходи та ескалатор':'Перехід тимчасово зачинено',ink,gold,12)
 }else if(type==='wallAd')gallery.display('wall/'+s.id+'/'+y,x,0,0,w,true)
 else if(type==='light'){
  rr(-10,-19,20,38,5,ink);const green=(state.clock+i)%28<16
  ellipse(0,-8,6,6,green?'#573335':'#ff5849');ellipse(0,8,6,6,green?'#52ed98':'#29423a')
 }else if(type==='promenade'){
  rr(-w/2,-h/2,w,h,32,'#698e63','#d9d4b8',6)
  for(let j=-2;j<=2;j++)for(let k of [-1,1]){
   ellipse(j*74,k*78,35,34,'#386550');ellipse(j*74-5,k*78-6,29,25,'#52935d')
  }
  ellipse(0,0,55,42,'#dfd2b3');ellipse(0,0,48,36,'#49a4b9');ring(0,0,22,'#bbf5ff',4)
 }else return false
 return true
}
function drawIncline(){
 const progress=1-transfer.left/transfer.duration,up=zone==='platform'||zone==='rotunda'&&transfer.place==='hall'
 c.save();c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=Math.min(1,Math.sin(Math.PI*progress)*2)
 rect(0,0,width,height,'#182633')
 c.translate(width/2,height/2);const scale=Math.min(1,width/500)
 c.scale(scale,scale)
 const half=height/(scale*2)+200
 for(let side of [-1,1]){
  rect(side*71-66,-half,132,half*2,'#64757c')
  for(let j=-Math.ceil(half/14);j<=half/14;j++){
   const y=j*14+side*state.clock*60%14
   rect(side*71-65,y,130,4,'#293b45');rect(side*71-65,y+4,130,1,'#b6cbcc')
  }
  rect(side*144-3,-half,6,half*2,'#ffeeb7')
  for(let i=-5;i<=5;i++){
   const y=i*198+(up?-1:1)*progress*170
   glow(side*149,y,95,stations[station].light)
   gallery.display('incline/'+station+'/'+side,i,side*197,y,88)
  }
 }
 if(station===29){
  const upper=transfer.duration===10
  const depth=upper?47*(up?1-progress:progress):47+(stations[29].depth-47)*(up?1-progress:progress)
  plaque(0,115,268,'Глибина ≈ '+Math.round(depth)+' м · '+Math.ceil(transfer.left)+' с',ink,ivoryRed,16)
 }
 person(up?71:-71,0,'#ffb833',1,0,false,up?-1:1)
 plaque(0,-91,295,transfer.place==='rotunda'?'Проміжний зал · '+names[station]:transfer.place==='link'?'До переходу  •  '+interchanges[station].line:zone==='link'?'До платформи  •  '+lineOf(transfer.target).id:up?'↑   До вестибюля':'↓   На платформу')
 c.restore()
}
// The same corridor descriptors supply road geometry and future stop clearances.
const roads=new Map()
function roadSegment(row){
 if(!roads.has(row)){
  const x=spine(row),y=row*600
  roads.set(row,{row,x:x+176,y,width:180,lanes:4,stopBay:[x+274,y-130,120,32],
   name:row>143?stations[district(y)].street:row<=67?'Хрещатик':row===68?'бульв. Тараса Шевченка':row>=142?'Либідська площа':'вул. Велика Васильківська',
   junction:[x+176,y+192],next:row<lastRow?row+1:null})
 }
 return roads.get(row)
}
function centralBlock(add,row,x,y,id){
 const road=roadSegment(row)
 if(row%2&&y!==stations[id].xy[1])add('wallAd',x-617,y+52,118,55,{id})
 if(row===68)for(let k=0;k<6;k++)add('tree',x-844+k*110,y-50,46,46)
}
function centralRoad(row,x,y){
 const road=roadSegment(row)
 for(let side of [-1,1])for(let i=-394;i<95;i+=42)rect(road.x+side*road.width/4,y+i,2,22,'#afbbc1')
 for(let j=0;j<3;j++)rect(x+road.width/2+12+j*52,y-128,38,3,'#e1e2d4')
 if(row===68||row===67||row===142)plaque(x-200,y+218,254,road.name,'#264967')
 if(row===68){
  for(let dx=-1220;dx<1250;dx+=220)if(Math.abs(dx)>240){
   rr(x+dx,y+171,180,38,18,'#456c48','#dad2a5',2)
   for(let j=0;j<5;j++)ellipse(x+dx+21+j*34,y+190,13,13,'#6c9e5e')
  }
 }
 if(row===142){
  ellipse(x+176,y+192,101,83,'#d7c698');ellipse(x+176,y+192,96,79,'#414d59')
  ellipse(x+176,y+192,50,37,'#588656');ellipse(x+176,y+192,29,20,'#82a853')
 }
}
function centralLandmark(id){
 if(id>=12)return southLandmark(id)
 if(id===8){
  rect(-210,-107,420,188,'#ece0c8')
  for(let j=0;j<13;j++){
   rect(j*31-201,-99,27,165,'#917960')
   for(let n=0;n<6;n++)rect(j*31-198,n*27-96,21,21,'#455d67')
  }
  rect(-103,-54,206,96,'#eee4c9');rect(-93,-44,186,76,'#5e7d86')
  for(let x=-90;x<=90;x+=18)rect(x,-44,2,76,'#bed2d3')
 }else if(id===9){
  for(let r=0;r<5;r++)ellipse(0,-12,217-16*r,105-r*11,['#596572','#d4e0e7','#f2f5ee','#3a709a','#ffda67'][r])
  for(let a=0;a<Math.PI*2;a+=Math.PI/36)line(210*Math.cos(a),-12+102*Math.sin(a),169*Math.cos(a),-12+74*Math.sin(a),'#8599aa',2)
  for(let i=0;i<10;i++)rect(-110+i*22,-58,22,92,i%2?'#508e56':'#68a861')
  for(const x of [-110,0,110])rect(x,-58,2,92,'white')
  ring(0,-12,22,'white');for(let x of [-109,81]){rect(x,-43,28,2,'white');rect(x,17,28,2,'white');rect(x<0?-81:81,-43,2,62,'white')}
 }else if(id===10){
  for(let i=0;i<8;i++)rect(-194+i*4,87-i*6,388-i*8,4,'#e5d8c6')
  rr(-200,-104,400,141,7,'#e6d9bb')
  for(let i=-11;i<=11;i++){
   const h=119-25*(i/11)**2
   rect(i*17-6,-96,12,h,'#4e4b45');rect(i*17-5,-88,7,h-13,'#f1bc72')
  }
  plaque(0,-40,177,'У К Р А Ї Н А','#671c27',gold,19)
 }else{
  rr(-213,-110,426,191,29,'#142d4b')
  for(let i=0;i<37;i++){
   const x=-204+i*11
   rect(x,-100+Math.sin(i*.27)*9,9,130+Math.cos(i*.32)*26,['#036394','#168ec9','#56c5d6','#77e1e3'][i%4])
  }
  for(let h of [0,14,28]){
   c.beginPath();c.moveTo(-208,21+h);c.bezierCurveTo(-63,-118+h,42,110+h,204,-27+h);c.strokeStyle='#caeeff';c.lineWidth=6;c.stroke()
  }
  plaque(0,-32,208,'OCEAN PLAZA','#19335b','white',20)
 }
}
function centralLights(s,x){
 if(s.id===9){flame(x,0,.58);return}
 glow(x,0,112,s.light)
 if(s.id===11){
  for(let k=-2;k<=2;k++){rect(x+14*k-4,-20,8,40,'#8e7344');for(let y of [-18,18])ellipse(x+14*k,y,5,5,'#ffffe5')}
  rect(x-34,-3,68,6,'#ffe584')
 }else{
  const bronze=s.id===8
  ring(x,0,26,bronze?'#9c6722':'#41454c',7)
  ring(x,0,22,'#fffada',3)
  for(let i=0;i<16;i++)ellipse(x+25*Math.cos(i*Math.PI/8),25*Math.sin(i*Math.PI/8),3,3,bronze?'#ffde82':'white')
 }
}

function centralWall(s,side,left,right){
 if(s.id>=38)return greenWall(s,side,left,right)
 if(s.id>=18)return redWall(s,side,left,right)
 if(s.id>=12)return southWall(s,side,left,right)
 const y=side*467
 rect(left,y-38,right-left,76,s.trim)
 for(let x=Math.floor(left/120)*120;x<right;x+=120){
  if(s.id===8){
   rr(x+2,y-35,115,70,21,s.stone,'#bd8b4e',3)
   line(x+8,y+12,x+105,y-14,'#dbc9ad',2)
   for(let j=0;j<3;j++)rect(x+53+j*6,y-12,3,24,s.trim)
  }else if(s.id===9){
   rect(x+1,y-36,118,72,'#606973')
   for(let i=0;i<5;i++)ring(x+30+15*i,y+(i%2)*9-6,11,'#e9d39f')
  }else if(s.id===10){
   for(let j=0;j<10;j++)rect(x+j*12,y-36,11,72,j%3?'#8f2926':'#b83828')
   rect(x+55,y-36,8,72,steel)
  }else{
   rr(x,y-38,119,76,25,'#ede5d0')
   for(let k=0;k<6;k++)rect(x+37+k*9,y-34,4,68,'#977243')
  }
 }
 rect(left,y-side*36,right-left,3,'#fff6d8')
}
