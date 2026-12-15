const osmStyle={water:0,park:1,campus:2,plaza:3,parking:4,road:6,path:7,rail:8,platform:9,cross:10,house:12,stop:13,bench:14,tree:15,signal:16,lamp:17,metro:18}
function osmShape([kind,id,raw,name,lanes,dir,level,h,crossing]){
 const area=osmStyle[kind]<=4||kind==='house'||kind==='platform'
 const point=typeof raw[0]==='number'
 const rings=(point?[[raw]]:area?raw:[raw]).map(r=>r.map(KyivGeo.world))
 const path=new Path2D(),pts=rings[0];let l=Infinity,r=-Infinity,u=Infinity,b=-Infinity
 for(const ring of rings){
  for(const [x,y] of ring){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y);path.lineTo(x,y)}
  if(area)path.closePath()
 }
 function contains(x,y){
  let inside=false
  for(const ring of rings)for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],[d,e]=ring[i]
   if((b>y)!==(e>y)&&x<a+(d-a)*(y-b)/(e-b))inside=!inside
  }
  return inside
 }
 function distance(x,y){
  let best=Infinity
  for(const ring of rings)for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],dx=ring[i][0]-a,dy=ring[i][1]-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1)
   best=Math.min(best,Math.hypot(x-a-dx*t,y-b-dy*t))
  }
  return best
 }
 const seed=Number(id.match(/\d+/)[0])
 const dots=[]
 if(kind==='park'||kind==='parking'){
  const spacing=kind==='park'?114:164
  for(let x=l+60;x<r&&dots.length<145;x+=spacing)for(let y=u+60;y<b&&dots.length<145;y+=spacing){
   if(contains(x,y)&&distance(x,y)>43)dots.push([x,y])
  }
 }
 return {kind,id,name,lanes,dir,level:level||0,h,crossing,pts,path,l,r,u,b,distance,dots,seed,order:osmStyle[kind],
  solid:kind==='house'||kind==='water',hit:(x,y)=>contains(x,y)||distance(x,y)<9}
}
function osmStroke(o,col,w,dash=[]){
 c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dash);c.stroke(o.path);c.setLineDash([])
}
function osmFill(o,col){c.fillStyle=col;c.fill(o.path,'evenodd')}
function osmNearest(o,x,y){
 let d=Infinity,angle=0
 for(let j=1;j<o.pts.length;j++){
  const [a,b]=o.pts[j-1],[e,f]=o.pts[j],q=Math.hypot(x-a,y-b)+Math.hypot(x-e,y-f)-Math.hypot(e-a,f-b)
  if(q<d){angle=Math.atan2(f-b,e-a);d=q}
 }
 return angle
}
function osmTree(x,y,r){
 ellipse(x+6,y+9,r,r*.9,'#17293344');ellipse(x,y,r,r,'#315e46')
 for(let j=0;j<5;j++)ellipse(x+Math.sin(j*4)*r*.45,y+Math.cos(j*4)*r*.43,r*.53,r*.49,['#468156','#78a558','#568e53','#63985d','#38764f'][j])
}
function osmPaint(all,l,u,r,b,debug){
 c.save();c.lineJoin='round';c.lineCap='round'
 const night=darkness(),roads=all.filter(o=>o.kind==='road')
 const near=(x,y)=>x>l&&x<r&&y>u&&y<b
 function roadAt(x,y){let road,best=145;for(const o of roads){const d=o.distance(x,y);if(d<best){best=d;road=o}}return road}
 for(const o of all){
  if(o.order>4)break
  osmFill(o,({park:'#92b87a',water:'#5597aa',parking:'#8c9395',plaza:'#d9cdb5',campus:'#b4baa1'})[o.kind])
  if(o.kind==='park')for(const [x,y] of o.dots)if(near(x,y))osmTree(x,y,12+10*Math.abs(Math.sin(x*y)))
  if(o.kind==='parking')for(const [x,y] of o.dots)if(near(x,y)){
   rect(x-57,y-30,116,3,'#eae8cf')
   const i=Math.floor(Math.abs(x+y))
   if(i%4)vehicle({x,y,kind:i%6,paint:paints[i%7],angle:0,length:83},true)
  }
 }
 const width=o=>Math.max(o.dir?58:104,Math.min(360,o.lanes*3.35*KyivGeo.scale))
 for(const level of [...new Set(roads.map(o=>o.level))].sort((a,b)=>a-b)){
  const group=roads.filter(o=>o.level===level)
  for(const o of group)osmStroke(o,level>0?'#364350':'#b0aba0',width(o)+61)
  for(const o of group)osmStroke(o,'#e5e0d1',width(o)+12)
  for(const o of group)osmStroke(o,level<0?'#303b42':'#515d66',width(o))
  for(const o of group){
   const w=width(o)
   if(o.lanes===2)osmStroke(o,'#efe8ce',2.4,[38,28])
   if(o.lanes>2)for(let j=1;j<o.pts.length;j++){
    const [x,y]=o.pts[j-1],[a,b]=o.pts[j],ang=Math.atan2(b-y,a-x)
    c.save();c.translate(x,y);c.rotate(ang);c.setLineDash([30,25])
    for(let i=1;i<o.lanes;i++)line(0,w*(i/o.lanes-.5),Math.hypot(a-x,b-y),w*(i/o.lanes-.5),'#d0d5cd',2)
    c.restore()
   }
  }
 }
 for(const o of all){
  const {kind:k,l:x,u:y,seed:i}=o
  if(k==='path'&&!o.crossing)osmStroke(o,o.h==='steps'?'#998f80':'#e4d9c1',o.h==='pedestrian'?66:25,o.h==='steps'?[5,4]:[])
  if(k==='rail'){
   osmStroke(o,'#2d333a',30);osmStroke(o,'#ddd8ca',26);osmStroke(o,'#61666a',21)
   osmStroke(o,'#252b3399',2);osmStroke(o,'#f1e4bc88',1,[19,22])
   for(let j=0;j<o.pts.length;j+=5){const [a,b]=o.pts[j];ellipse(a,b,3,3,'#242f39')}
  }
  if(k==='platform'){osmFill(o,'#bab9af');osmStroke(o,gold,3)}
  if(k==='cross'){
   const road=roadAt(x,y)
   if(!road)continue
   c.save();c.translate(x,y);c.rotate(osmNearest(road,x,y))
   for(let j=-width(road)/2+4;j<width(road)/2;j+=13)rect(-23,j,46,7,'#f1efe1')
   c.restore()
  }
 }
 for(const o of all){
  const {kind:k,l:x,u:y,seed:i}=o
  if(k==='house'){
   c.save();c.translate(7,11);osmFill(o,'#18262f48');c.restore()
   const col=['#966f61','#8b8b83','#668687','#ad7256','#747d87','#967269','#7a9285'][i%7]
   const heritage=o.name?.includes('Гостин')||o.lanes==='church'
   osmFill(o,heritage?'#879994':col);osmStroke(o,'#564e49',4)
   c.save();c.clip(o.path,'evenodd')
   const [a,b]=o.pts[0],[d,e]=o.pts[1]
   const ang=Math.atan2(e-b,d-a)
   c.translate((x+o.r)/2,(y+o.b)/2);c.rotate(ang)
   const size=Math.hypot(o.r-x,o.b-y)/2
   rect(-size,-size,size*2,size,'#fff0c623')
   for(let z=-size;z<size;z+=19)rect(z,-size,2,size*2,'#19283129')
   rect(-size,-3,size*2,6,'#433c39aa')
   for(let j=-1;j<2;j++){rr(j*128-15,-37,30,19,3,'#404952');rect(j*128-11,-34,22,12,night>.5?'#f5c376':'#a7c3c4')}
   c.restore()
   if(heritage){
    c.save();c.clip(o.path,'evenodd')
    osmStroke(o,'#f6ead0',64);osmStroke(o,'#b59d76',46);osmStroke(o,'#624f41',32,[12,15]);osmStroke(o,'#fff4de',12)
    c.restore()
   }
   c.save();c.clip(o.path,'evenodd');osmStroke(o,'#e4c49b',19);osmStroke(o,'#564838',9,[10,18]);c.restore()
  }else if(k==='tree')osmTree(x,y,28)
  else if(k==='bench'){rr(x-18,y-8,36,16,3,ink);for(let j=-1;j<2;j++)rect(x-16,y+j*5-2,32,3,'#cd8958')}
  else if(k==='lamp')ellipse(x,y,5,5,'#49555a')
  else if(k==='stop'){rr(x-28,y-11,56,22,3,'#527284',ink,2);plaque(x,y-25,136,'Зупинка','#24567d','white',12)}
  else if(k==='signal'){signal(x+12,y,geoTraffic.green(+o.id,0));signal(x-12,y,geoTraffic.green(+o.id,Math.PI/2))}
 }
 if(night){
  rect(l,u,r-l,b-u,'rgba(9,21,52,'+.58*night+')')
  c.save();c.globalAlpha=night
  for(const o of all)if(o.kind==='lamp'){if(settings44.light)glow(o.l,o.u,settings44.light===2?156:90,'255,223,152');ellipse(o.l,o.u,6,6,'#ffecb4')}
  c.restore()
 }
 const named=new Set()
 for(const o of roads){
  if(!o.name||named.has(o.name))continue
  for(let j=1;j<o.pts.length;j++){
   const [a,b]=o.pts[j-1],[x,y]=o.pts[j],len=Math.hypot(x-a,y-b)
   if(len<142)continue
   const t=clamp(((cam.x-a)*(x-a)+(cam.y-b)*(y-b))/len**2,.15,.85),p=a+t*(x-a),q=b+t*(y-b)
   if(!near(p,q))continue
   c.save();c.translate(p,q);c.rotate(Math.atan2(y-b,x-a)+(x<a?Math.PI:0))
   plaque(0,-width(o)/2-21,Math.min(285,o.name.length*8.2+38),o.name,'#2a4c65','white',13)
   if(o.dir)center((x<a?-1:1)*o.dir===1?'→':'←',0,0,23)
   c.restore();named.add(o.name);break
  }
 }
 if(debug)for(const o of all)if(['road','path','rail'].includes(o.kind))osmStroke(o,o.kind==='road'?'cyan':o.kind==='rail'?'#ffbf2c':'#eb318b',4)
 c.restore()
}
