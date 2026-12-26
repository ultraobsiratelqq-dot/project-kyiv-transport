// Orthographic cutaways. Keep the two boarding lanes clear and bound ornament to the camera.
function greenFloor(s,w,platform){
 const l=Math.max(-w,viewX-width/camera.zoom/2-300),r=Math.min(w,viewX+width/camera.zoom/2+300)
 if(s.id<=37)return northwestBands(s,w,platform,l,r)
 for(const d of [-1,1]){
  const y=d*(platform?94:153)
  if(s.style==='byzantine'){
   for(const sign of [-1,1])for(let a=300;a<w;a+=s.pitch){
    const x=sign*(a+s.pitch/2)
    if(x<l||x>r)continue
    c.save();c.translate(x,y);c.scale(1,d*.46)
    for(const [radius,color,weight] of [[121,'#7c3724',23],[121,'#e7b25c',18],[121,'#315a56',12]]){
     c.beginPath();c.arc(0,0,radius,Math.PI,2*Math.PI);c.strokeStyle=color;c.lineWidth=weight;c.stroke()
    }
    for(let i=0;i<36;i++){
     c.rotate(Math.PI/36)
     rect(-126,-2,10,5,i%2?'#f7d983':'#bc6246')
    }
    c.restore()
    ring(x,y,18,'#402419',4)
    for(let i=0;i<10;i++){
     const angle=i*Math.PI/5
     ellipse(x+18*Math.cos(angle),y+18*Math.sin(angle),3,3,'#fffad1')
    }
    if(settings44.light)glow(x,y,62,s.light)
   }
  }else if(s.style==='arena'){
   rect(l,y-22,r-l,44,'#506865')
   for(let x=Math.floor(l/48)*48;x<r;x+=48){
    rect(x,y-20,46,40,'#2e504a')
    line(x,y-19,x+40,y+19,'#688f8166',2)
    rect(x,y-4,44,8,'#ecffff')
   }
  }else if(s.style==='alloy'){
   for(let i=-3;i<=3;i++)rect(l,y+i*7,r-l,6,i===0?'#ffffdd':i%2?'#787854':'#54563e')
   for(let x=Math.floor(l/72)*72;x<r;x+=72){
    rect(x,y-24,2,49,s.trim)
    rect(x+4,y-6,62,12,'#fcfff5')
    rect(x,d*132,33,19,'#91473399')
   }
  }else{
   rect(l,y-17,r-l,34,'#eadac4')
   for(let x=Math.floor(l/110)*110;x<r;x+=110){
    c.save();c.translate(x,y);c.rotate(Math.PI/4)
    rect(-15,-15,30,30,s.trim);rect(-10,-10,20,20,'#ca9659');rect(-6,-6,12,12,'#fffae5');c.restore()
    for(const side of [-1,1])line(x,y+side*22,x+110,y+side*22,s.trim,3)
   }
  }
 }
}
function greenColumn(s,w,h){
 if(s.id<=37)return northwestPier(s,w,h)
 const x=-w/2,y=-h/2
 if(s.style==='byzantine'){
  for(const [r,color] of [[23,'#632e1c'],[21,'#dfa953'],[18,'#ffefcc'],[14,'#dbc9ae'],[11,'#fff7dd']])ellipse(0,0,r,r,color)
 }else if(s.style==='arena'){
  rr(x,y,w,h,4,'#102529','#a8b7ae',3)
  for(let i=-2;i<=2;i++)line(i*9-6,-20,i*9+6,20,'#377464',6)
  rect(x,-3,w,6,'#efffff')
 }else if(s.style==='alloy'){
  rr(x,y,w,h,14,'#39382d');rr(x+3,y+3,w-6,h-6,12,s.stone)
  for(let j=-1;j<=1;j++)rect(x+5,j*11-1,w-10,2,'#ac9473')
  rect(-5,y,10,h,s.trim)
 }else{
  rr(x,y,w,h,5,s.trim);rr(x+5,y+5,w-10,h-10,5,s.stone)
  for(const side of [-1,1])rect(side*36-5,y,10,h,'#332621')
  ring(0,0,12,'#98622f',4);ellipse(0,0,7,7,'#fffcdd')
 }
 return true
}
// Track walls are seen beyond the trains. Mosaic medallions are original pixel motifs.
function greenWall(s,side,l,r){
 if(s.id<=37)return northwestWall(s,side,l,r)
 const y=side*467
 rect(l,y-40,r-l,80,s.stone)
 for(let x=Math.floor(l/120)*120;x<r;x+=120){
  if(s.style==='byzantine'){
   for(let j=-3;j<=3;j++)rect(x,y+j*10,118,2,'#a86643')
   ring(x+60,y,29,'#844526',6)
   ellipse(x+60,y,26,26,'#204f52')
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    if(i*i+j*j>20)continue
    const goldTile=j===3||Math.abs(i)===3&&j>=0||Math.abs(i)<2&&j>=-2||i===0
    rect(x+58+i*5,y+j*5-2,4,4,goldTile?'#ffcd61':(i+j)%2?'#307171':'#812f24')
   }
  }else if(s.style==='arena'){
   for(let j=0;j<6;j++)rect(x+j*20,y-37,18,74,j%2?'#377167':'#19483c')
   for(const k of [-1,1])rect(x,y+k*27,120,4,'#c9e6d9')
  }else if(s.style==='alloy'){
   for(let j=-2;j<2;j++)rect(x+1,y+j*19,118,18,j%2?'#d7cdb5':'#e0d9c6')
   rect(x,y-23,120,5,'#352f21');rect(x,y+21,120,16,'#29282c')
  }else{
   rect(x,y-37,2,74,'#b49879')
   rect(x,y+23,120,14,'#5e3930')
   for(const d of [-1,1])line(x+60,y-23,x+60+d*20,y+15,'#97602d',4)
  }
 }
}

// M3 northwest. Marble portals, continuous lighting and granite walkways.
function northwestBands(s,w,platform,l,r){
 const syrets=s.id===36
 if(syrets){
  for(let x=Math.floor(l/48)*48;x<r;x+=48){
   for(let j=-1;j<=1;j++)rect(x,j*48-24,47,47,(x/48+j)%2?'#696565':'#cbc5b7')
  }
 }
 for(const side of [-1,1]){
  const y=side*(platform?94:153)
  if(syrets){
   rect(l,y-25,r-l,50,'#c7b497')
   for(const k of [-22,22])rect(l,y+k-2,r-l,4,'#922f28')
   for(let x=Math.floor(l/96)*96;x<r;x+=96){
    rect(x,y-20,1,40,'#88765c')
    rect(x+10,y-5,76,10,'#fffedc')
    if(settings44.light)glow(x+48,y,48,s.light)
   }
  }else{
   rect(l,y-30,r-l,60,'#dcd8cb')
   for(let x=Math.floor(l/30)*30;x<r;x+=30)rect(x,y-30,1,60,'#ada79c')
   for(const k of [-17,17]){
    rect(l,y+k-6,r-l,12,'#626455')
    for(let x=Math.floor(l/80)*80;x<r;x+=80)rect(x+2,y+k-5,76,10,'#fffef1')
   }
   for(let x=Math.floor(l/112)*112;x<r;x+=112)rect(x,side*155-25,111,50,'#8e5348aa')
  }
  if(!platform){
   const x=side*495
   if(syrets){
    for(let k=0;k<4;k++)ring(x,0,95+k*10,k===3?'#a56b3d':'#dbc89c',5)
   }else skylight(x,0)
  }
 }
}
function skylight(x,y){
 ellipse(x,y,108,83,'#d3e2e0')
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  line(x,y,x+108*Math.cos(a),y+83*Math.sin(a),'#88877c',2)
 }
 for(let r=1;r<=4;r++){
  c.beginPath();c.ellipse(x,y,27*r,20.75*r,0,0,Math.PI*2);c.strokeStyle='#827869';c.lineWidth=2;c.stroke()
 }
 if(settings44.light)glow(x,y,150,'255,252,205')
}
function northwestPier(s,w,h){
 const x=-w/2,y=-h/2
 if(s.id===36){
  rect(x,y,w,h,'#332f30');rect(x+3,y+3,w-6,h-6,'#dfd7cc')
  for(let j=-1;j<=1;j++)line(x+4,j*10,x+w-5,j*10-6,'#b7b2ac',1)
  rect(x,-4,w,8,'#a72420');rect(x,-4,w,1,'#ff8366')
 }else{
  rr(x,y,w,h,20,'#edeae1','#9d9486',2)
  rr(x+6,y+5,w-12,h-10,15,'#315446','#fffdf3',3)
  for(let i=-1;i<=1;i++)line(i*12-w*.22,10,i*12+w*.22,-10,'#698578',2)
  rect(x+13,13,w-26,5,'#be8854')
 }
 return true
}
function northwestWall(s,side,l,r){
 const y=side*467
 rect(l,y-39,r-l,78,'#e4ded2')
 for(let x=Math.floor(l/54)*54;x<r;x+=54){
  rect(x,y-38,1,76,'#b6b0a5')
  if(s.id===37){
   rect(x+1,y-29,52,58,'#eee8da')
   for(let j=-2;j<=2;j++)rect(x+2,y+7*j,50,2,'#d4cbb8')
  }
 }
 rect(l,y+side*30-6,r-l,12,s.id===36?'#b32e24':'#21302d')
 rect(l,y-side*33-3,r-l,6,'#fffbd9')
}
function upperPassage(){
 rect(-695,-220,1390,440,'#343c39')
 rect(-680,-205,1360,410,'#b9afa0')
 for(let i=-680;i<680;i+=40)rect(i,-205,1,410,'#948b7d')
 for(const d of [-1,1]){
  skylight(d*415,0)
  rect(d*640-10,-205,20,410,'#34564c')
  plaque(d*470,155,255,'Вихід у місто закрито',ink,gold,14)
 }
 plaque(0,-164,370,'ДОРОГОЖИЧІ   ·   ПІДЗЕМНИЙ ПЕРЕХІД','#184539')
 for(const o of objects){
  c.save();c.translate(o.x,o.y);fixture(o,stations[37],'rotunda');c.restore()
 }
}
