// Orthographic cutaways. Keep the two boarding lanes clear and bound ornament to the camera.
function greenFloor(s,w,platform){
 const l=Math.max(-w,viewX-width/camera.zoom/2-300),r=Math.min(w,viewX+width/camera.zoom/2+300)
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
