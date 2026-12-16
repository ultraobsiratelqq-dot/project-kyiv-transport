function vehicle(a,parked=false){
 const l=a.length,h=a.kind>2?23:20,x=-l/2,night=darkness()
 c.save();c.translate(a.x,a.y);c.rotate(a.angle||0)
 if(a.geo)c.scale(1,.76)
 if(settings44.light)rr(x+3,-h+5,l,h*2,9,'#12212d66')
 if(!parked&&night>.1&&settings44.light){
  const g=c.createLinearGradient(-x,0,145,0);g.addColorStop(0,'rgba(255,244,183,'+night*.53+')');g.addColorStop(1,'#ffeeaa00')
  c.fillStyle=g;c.beginPath();c.moveTo(-x,-16);c.lineTo(145,-47);c.lineTo(145,47);c.lineTo(-x,16);c.fill()
 }
 for(const i of [-1,1])for(const j of [-1,1])rr(i*l*.3-8,j*h-2,16,5,2,'#121d26')
 rr(x,-h,l,h*2,a.kind>3?5:10,a.paint,ink,1.8)
 const front=-x-16
 rr(front-19,-h+3,19,h*2-6,5,'#182f40')
 rect(front-6,-h+6,3,h*2-13,'#769faf')
 if(a.kind===4){
  rr(x,-h-2,l-38,h*2+4,3,'#b4c1c6',ink,2)
  for(let i=x+6;i<front-25;i+=7)rect(i,-h+1,2,h*2-2,'#d7e1e4')
 }else{
  rr(x+9,-h+3,l-33,h*2-6,6,'#223743')
  rr(x+(a.kind===5?1:18),-h+7,l-(a.kind===5?36:50),h*2-14,4,a.paint)
  if(a.kind===2){rr(-8,-13,15,26,3,'#f8eaaf');for(let i=-11;i<11;i+=5)rect(-6,i,10,3,ink)}
  if(a.kind===1||a.kind===3)for(let y of [-12,11])rect(x+21,y,l-57,2,steel)
  if(a.kind===3)for(let i=0;i<3;i++)rect(x+21+i*10,-h+3,2,2*h-6,a.paint)
  rect(x+10,-h+2,l-23,2,'#ffffff50')
 }
 for(let side of [-1,1]){
  rect(front+11,side*(h-7)-4,4,8,!parked&&night>.1?'#fffbd9':'#d3dcd9')
  rect(x+1,side*(h-7)-4,4,8,a.braking?'#ff483c':'#933538')
  if(a.blink&&side===1&&state.clock%1<.52)for(let j of [x+3,front+12]){ellipse(j,h-3,4,4,'#ffb62e');glow(j,h-3,17,'255,146,0')}
 }
 c.restore()
}
function placeFront(v){
 const mall=v.kind==='mall'
 if(mall)landmark(v.id)
 else{
  building(430,228,v.key+5);c.translate(0,-51)
  rect(-214,14,428,150,v.color)
  for(let j of [-2,-1,1,2]){
   rr(j*84-37,60,74,96,3,'#d9ece4')
   rect(j*84-33,65,66,85,isOpen(v)?'#467987':'#37414a')
   for(let i=0;i<4;i++){rect(j*84-31,78+i*17,62,3,'#819da6');if(isOpen(v))rect(j*84-26,69+i*17,47,8,i%2?'#edb372':'#bbe8cd')}
  }
  if(v.kind==='pharmacy'){rect(-190,37,29,9,'white');rect(-180,27,9,29,'white')}
  if(v.kind==='home')for(let j=-2;j<=2;j++)rr(j*74-28,-100,56,66,3,'#153248','#f1e4cb',4)
  else gallery.display(v.id,1,0,-24,133,true)
  plaque(0,39,298,v.name,v.color,v.kind==='burger'?gold:'white',21)
 }
 const y=mall?125:165,open=isOpen(v)
 const slide=open&&Math.abs(player.x-v.x)<91&&Math.abs(player.y-v.door)<117?36:0
 rr(-47,y-80,94,80,4,ink)
 for(const i of [-1,1]){
  const x=i*(22+slide)-21
  rect(x,y-76,42,76,'#6194a8');rect(x+3,y-73,36,68,'#b5dfed70');rect(x+20,y-40,4,16,'white')
 }
 plaque(0,y-87,225,statusOf(v),open?'#146b56':'#692f37','white',13)
 if(mall)plaque(0,-96,217,v.name.toUpperCase(),v.color,'white',20)
 rr(-20,y-11,40,19,4,open?'#088c73':'#752e36');center('↑',0,y-2,15)
}
function streetExtras(add,row,x,y,id,near){
 const turn=turns.includes(y)
 if(!turn&&id!==6){
  for(const sign of [-1,1]){
   const u=x+sign*1168
   for(let j=-1;j<=1;j++)add('parked',u+j*139,y+44,117,49,{i:(row+j+6)%6})
   add('bin',x+sign*696,y+53,24,31)
  }
 }
 if(near&&id!==6){
  add('shelter',x-914,y+46,217,72,{id})
  add('bench',x-914,y+67,112,36)
 }
 if(!near&&!turn&&row%3===0&&(row<66||row>=84)){
  add('fence',x-486,y-289,416,11)
  for(let d of [-1,1]){add('tree',x-477+162*d,y-245,88,88);add('flowers',x-477+d*163,y-114,107,48)}
  add('bench',x-477,y-258,112,36)
 }
}
function extraFixture(o,s){
 const {type,w,h,x,y,i,id}=o
 if(type==='venue')placeFront(places[i])
 else if(type==='parked'){
  rect(-65,-32,130,64,'#829092');rect(-65,-32,3,64,'#f1eacb')
  vehicle({x:0,y:0,kind:i,paint:paints[i],length:i===4?113:91,angle:x%2?0:Math.PI},true)
 }else if(type==='bin'){rr(-12,-16,24,32,5,'#355d5e',ink,2);rect(-9,-12,18,8,ink)}
 else if(type==='fence'){rect(-w/2,-5,w,10,ink);for(let dx=-w/2;dx<w/2;dx+=19)rect(dx,-7,4,14,steel)}
 else if(type==='shelter'){
  rect(-109,-35,218,58,'#32546c');rect(-104,-30,208,47,'#9cc8ce')
  plaque(19,-26,182,names[id],ink,'white',12)
  gallery.display(id,1,-77,0,60,true)
  plaque(20,0,120,'ЗУПИНКА','#166a9d','white',11)
 }else return false
 return true
}
function signal(x,y,on,ped=false){
 rr(x-10,y-17,20,34,4,'#1b2b35','#778689',1)
 ellipse(x,y-7,5,5,on?'#5c3235':'#ff5949');ellipse(x,y+7,5,5,on?'#46f69e':'#254a3f')
 if(ped)center('↔',x,y-26,15,ink)
}
function roadside(row,x,y){
 const n=streetNode(row),light=permission(row)
 if(light==='yield'){
  rr(x+38,y+48,25,25,3,'#165d9b','white',2);center('△',x+50,y+60,16)
 }else{
  signal(x+49,y+62,light==='across');signal(x+295,y+313,light==='across')
  signal(x+297,y+70,light==='along');signal(x+58,y+310,light==='along')
  signal(x+286,y-21,light==='walk',true);signal(x-52,y+75,light==='walk',true)
 }
 if(n.oneWay)for(let dx=-1050;dx<1060;dx+=520)center('→',x+dx,y+150,28,'#edf5e6')
 if(n.tram){
  for(let dx of [113,138,209,234]){rect(x+dx,y-310,5,600,'#27353e');rect(x+dx+1,y-310,2,600,'#b2b8bc')}
 }
 if(n.wire||n.tram)for(let dx of [119,219]){rect(x+dx,y-310,1.5,600,'#0e212c88');rect(x+dx+7,y-310,1,600,'#0e212c66')}
 if(row%3===0&&(!turns.includes(y)||row>=66)&&stations[n.id].xy[1]!==y){
  rr(x-710,y-299,462,221,24,'#76976a')
  if(n.id>=12)plaque(x-481,y-253,221,n.id===13?'Голосіївський парк':n.id===15?'ВДНГ · Алея':'Сквер','#205738')
  rect(x-526,y-299,98,233,'#d5c9ab');rect(x-710,y-193,462,57,'#d5c9ab')
 }
 if(stations[n.id].xy[1]===y&&n.id!==6){
  rect(x-1058,y+91,297,42,'#60717a');rect(x-1058,y+96,297,3,gold)
  rect(x-1270,y+251,611,27,'#984d4277')
  for(let j=0;j<7;j++)rect(x-1270+j*90,y+249,65,2,'#fff5d5')
  center('А',x-930,y+266,19)
  if(n.turnaround){ellipse(x-1740,y+191,156,82,'#41505b');ellipse(x-1740,y+191,104,15,'#769669')}
 }
}
function drawStreetLife(){
 const half=width/camera.zoom/2+110,high=height/camera.zoom/2+90
 const seen=o=>Math.abs(cam.x-o.x)<half&&Math.abs(cam.y-o.y)<high
 const night=darkness()
 if(night){
  rect(cam.x-half,cam.y-high,half*2,high*2,'rgba(8,19,48,'+.63*night+')')
  c.save();c.globalAlpha=night
  for(const o of objects){
   if(Math.abs(o.x-cam.x)>half+o.w/2||Math.abs(o.y-cam.y)>high+o.h/2)continue
   if(o.type==='lamp'||o.type==='entry'||o.type==='venue'&&isOpen(places[o.i])){
    const y=o.type==='venue'?o.y+o.h/2-34:o.y
    if(settings44.light)glow(o.x,y,settings44.light===2?188:104,'255,212,122')
    if(o.type==='lamp')ellipse(o.x,y,11,11,'#ffedb9')
   }
   if(o.type==='building')for(let j=16;j<o.w-48;j+=52)if((j+o.i)%3)rect(o.x-o.w/2+j+4,o.y+o.h/2-116,29,36,'#ffe39a')
  }
  c.restore()
 }
 for(const a of motors)if(seen(a))vehicle(a)
 for(const w of walkers)if(seen(w)){
  person(w.x,w.rest>0?w.y+31:w.y,colors[w.id%colors.length],0,w.moving?state.clock*w.speed/7:0,w.rest>0,w.side)
  if(w.rest>0)continue
  if(w.id%3===0)rr(w.x-9,w.y,18,10,4,'#344355')
  if(w.id%4===0)ellipse(w.x,w.y-10*w.side,9,7,'#ad543c')
 }
}
