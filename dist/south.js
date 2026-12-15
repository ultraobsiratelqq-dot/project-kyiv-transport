// South M2. Ceiling fittings projected onto the floor, clear of the door line.
function southHall(id,add){
 const i=id-12
 for(const side of [-1,1]){
  const n=[3,2,1,2,4,1][i]
  for(let k=0;k<n;k++)add('column',side*(i===4?810:475+36*i),-365+230*k/n,48,42)
  add('wallAd',side*(i%2?731:632),104,152,76)
 }
}
function southColumn(s,w,h){
 if(s.style==='frame'){
  rr(-w/2,-h/2,w,h,4,'#71452c','#f5e5c4',2)
  for(let k=-2;k<=2;k++)rect(k*8-3,-h/2+2,6,h-4,k%2?'#c29762':'#946339')
  for(let y of [-12,11])rect(-w/2,y,w,3,'#f8f6df')
 }else{
  const r=Math.min(w,h)/2
  for(const [d,color] of [[0,s.trim],[3,s.stone],[7,s.id===12?'#ac6941':'#32765d']])ellipse(0,0,r-d,r-d,color)
  ring(0,0,r-4,s.id===12?'#efc196':'#7ba994',2)
  ellipse(-6,-7,4,9,'#ffffff50')
  if(s.id===12)for(let k=0;k<8;k++){const a=k*Math.PI/4;line(15*Math.cos(a),15*Math.sin(a),26*Math.cos(a),26*Math.sin(a),'#fff9d6',4)}
 }
 return true
}
function ceiling(s,x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale)
 glow(0,0,90,s.light)
 if(s.id===14){
  ring(0,0,19,s.trim,4)
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);ellipse(0,-17,7,12,'#fffada')}
  ellipse(0,0,7,7,'#614427')
 }else if(s.id===15){
  for(const [r,color] of [[33,'#f8f8e9'],[28,'#b59259'],[24,'#553c2a']])ellipse(0,0,r,r,color)
  for(let j=0;j<7;j++){c.rotate(Math.PI*2/7);ellipse(0,-10,3,7,'#fffdeb')}
 }else if(s.id===17){
  for(let k=0;k<8;k++){
   c.rotate(Math.PI/4);c.beginPath();c.moveTo(-8,-9);c.lineTo(0,k%2?-36:-54);c.lineTo(8,-9)
   c.fillStyle=k%2?'#6697ae':'#ccc584';c.fill()
   line(0,-10,0,-29,'#fffcd4',2)
  }
  ring(0,0,11,'white',5)
 }else if(s.id===16){
  for(let j=0;j<3;j++){const d=27-j*9;rr(-d,-d,2*d,2*d,1,j===1?'#977652':'#fffdea')}
 }else for(let sign of [-1,1])rr(-27,sign*8-2,54,4,2,'#fffde5')
 c.restore()
}
function southFloor(s,w,plat){
 const l=Math.max(-w,viewX-width/camera.zoom/2-120),r=Math.min(w,viewX+width/camera.zoom/2+120)
 const step=[242,298,360,360,254,360][s.id-12]
 for(const sign of [-1,1]){
  const y=sign*(plat?94:153)
  if(s.id===12){
   rect(l,y-17,r-l,34,'#884c36');rect(l,y*1.52,r-l,7,'#385349')
  }else if(s.id===13){
   for(let x=Math.floor(l/94)*94;x<r;x+=94){
    rect(x,y-5,15,10,'#183b31');rect(x+47,y+35*sign,9,9,'#577466')
   }
  }else if(s.id===14){
   rect(l,y*1.27-14,r-l,28,'#e3bf92')
   for(let j of [-15,15])rect(l,y*1.27+j,r-l,2,s.trim)
  }else if(s.id===15){
   rect(l,y*1.55-21,r-l,42,'#e7d5b6')
   for(let k=0;k<5;k++)rect(l,y*1.55-18+k*8,r-l,1,'#a99a78')
  }else if(s.id===16){
   for(let i of [35,87,135])rect(l,sign*i,r-l,13,i===87?'#633e33':'#e2daca')
  }else{
   for(let x=Math.floor(l/120)*120;x<r;x+=120){
    line(x,y,x+60,y+sign*35,'#c6d9db',4);line(x+60,y+sign*35,x+120,y,'#e9d99d',4)
   }
  }
  if(!plat){ceiling(s,sign*572,310,1.42);continue}
  for(let i=0;i<16;i++){
   const x=sign*(300+step*(i+.5))
   if(x<l||x>r||x>3030||i===3||i===0&&s.pitch)continue
   ceiling(s,x,0)
  }
 }
}
function southWall(s,side,l,r){
 const y=side*467
 rect(l,y-38,r-l,76,s.trim)
 for(let x=Math.floor(l/120)*120;x<r;x+=120){
  if(s.id===13){
   for(let k=0;k<10;k++)for(let j=0;j<5;j++)rect(x+12*k,y-35+14*j,11,13,['#206649','#318868','#1e553d','#80ad84'][(j*j+k*3+j*k)%4])
  }else if(s.id===17){
   for(let k=0;k<6;k++){rect(x+20*k,y-36,19,72,'#e5e6db');line(x+k*20,y+34,x+20+k*20,y-34,k%2?s.stone:'#dfb648',4)}
  }else if(s.id===16){
   for(let k=-2;k<=2;k++)rect(x,y+14*k-6,119,12,k%2?'#683e30':'#956849')
   rect(x+9,y-32,4,64,'#eee4c6')
  }else{
   const dome=s.id===15
   rr(x+1,y-36,118,72,dome?14:1,s.id===14?'#bf996d':'#e7dcca')
   rect(x+2,y+15,116,dome?3:6,s.trim)
   if(dome)ring(x+60,y-8,16,'#a98b56',4)
   if(s.id===14)rect(x+4,y-15,112,11,'#899492')
  }
 }
 rect(l,y-side*35,r-l,3,'#fffbe8')
}
function parkAtrium(){
 rr(-153,-71,306,142,58,'#519470','#fffbda',4)
 for(let x=-110;x<=110;x+=55){
  ellipse(x,-14,31,34,'#296546');ellipse(x-5,-19,23,23,'#80b359')
 }
 for(let j=-8;j<=8;j++)ellipse(j*14,40+6*Math.cos(j),5,5,j%2?'#fac452':'#ffb9cf')
}
function southLandmark(id){
 if(id===12){
  rr(-208,-106,416,192,9,'#dcc79e')
  for(let i=-9;i<=9;i++)rect(i*20-8,-97,16,131,'#55778c')
  for(let y of [-56,-10])rect(-205,y,410,7,'#fff2d6')
  plaque(0,49,245,'А В Т О В О К З А Л','#265572')
 }else if(id===13||id===14){
  rr(-218,-117,436,230,18,'#619262')
  if(id===13){ellipse(-40,-20,134,74,'#62b4c6');ellipse(-37,-28,120,56,'#34869b')}
  for(let j=-4;j<=4;j++)for(let k of [-1,1]){
   const x=j*44,y=k*(62+19*Math.sin(j))
   ellipse(x,y,29,25,'#255c3e');ellipse(x-6,y-7,22,18,'#87b855')
  }
  if(id===14){rect(-215,-19,430,38,'#d7c5a5');rect(-19,-113,38,215,'#d7c5a5');ring(0,0,41,'#f2dfbe',10);ellipse(0,0,36,36,'#3998ac')}
 }else if(id===15){
  for(let i=0;i<5;i++)rect(-201+5*i,86-i*6,402-10*i,5,'#fff2ca')
  rect(-175,-53,350,112,'#ae8549')
  for(let i=-6;i<=6;i++){rect(i*26-9,-52,18,104,'#f5e9c2');ellipse(i*26,47,10,7,'#bca472')}
  for(let j=0;j<4;j++)rect(-186+j*39,-66-j*12,372-j*78,12,j%2?'#c49445':'#fff1c8')
  plaque(0,-34,139,'В Д Н Г','#785933',gold,19)
 }else if(id===16){
  for(const [k,col] of ['#619859','#d0b386','#874c37','#d29a6c','#749958'].entries())ellipse(0,-8,217-12*k,105-12*k,col)
  for(let i=-7;i<=7;i++)rect(i*18-8,-33,16,46,i%2?'#427547':'#63904d')
  for(let i=-4;i<=4;i++)rect(i*36-16,66,33,23,'#f3d9b8')
 }else{
  rr(-217,-114,434,212,32,'#252440')
  for(let i=0;i<36;i++)rect(-209+11.7*i,-89+17*Math.sin(i/4),10,143,['#874eba','#f55b91','#f9b251','#6ad3da'][Math.floor(i/4)%4])
  for(let x of [-135,135])ring(x,-28,55,'#ffffffcc',6)

 }
}
