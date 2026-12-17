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
   const dest=x<0?7:21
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
   if(s.id===21){c.save();c.translate(i,y);c.rotate(Math.PI/4);rect(-9,-9,18,18,'#c5722d');rect(-4,-4,8,8,ivoryRed);c.restore()}
  }
 }
 if(!plat)for(let i=-2;i<=2;i++)person(i*107+35*Math.sin(state.clock*.5+i),288+20*Math.sin(i+state.clock),colors[i+3],0,state.clock*6,false,1)
}
const ivoryRed='#fff1cc'
function redColumn(s,w,h){
 rr(-w/2,-24,w,48,5,s.trim,ivoryRed,2)
 if(s.id===18){
  for(const [r,k] of [[22,'#745027'],[19,'#efbb68'],[16,'#956033'],[11,'#ca924a']])ellipse(0,0,r,r,k)
  for(let i=-2;i<=2;i++)rect(i*4,-6,2,13,ivoryRed)
 }else if(s.id===19){
  rect(-17,-18,34,36,'#653833');ellipse(0,-6,8,10,ivoryRed)
  ellipse(0,9,13,6,ivoryRed);rect(-16,14,32,3,gold)
 }else if(s.id===20){
  for(let i=-34;i<36;i+=9)rect(i,-21,4,42,i%2?'#a44642':'#7e302c')
  rect(-40,-4,80,8,'#dab575')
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
   rr(-45,-35,90,70,s.id===19?24:5,s.stone)
   redColumn(s,80,48)
  }finally{c=screen}
  redTiles.set(s.id,tile)
 }
 for(let x=Math.floor(l/94)*94;x<r;x+=94)c.drawImage(tile,x,y-40,94,80)
}
