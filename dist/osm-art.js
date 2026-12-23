const osmStyle={sand:2,industrial:-4,retail:-3,residential:-2,water:0,canopy:12,fountain:11,feature:12,incline:8,park:1,play:3,bazaar:3,campus:2,plaza:3,parking:4,road:6,path:7,rail:8,platform:9,cross:10,house:12,stop:13,bench:14,tree:15,signal:16,lamp:17,metro:18}
function osmShape([kind,id,raw,name,lanes,dir,level,h,crossing]){
 const area=osmStyle[kind]<=4||kind==='house'||kind==='platform'||kind==='fountain'||kind==='feature'||kind==='canopy'
 const point=typeof raw[0]==='number'
 const rings=(point?[[raw]]:area?raw:[raw]).map(r=>r.map(KyivGeo.world))
 const path=new Path2D(),pts=rings[0];let l=Infinity,r=-Infinity,u=Infinity,b=-Infinity
 for(const ring of rings){
  path.moveTo(...ring[0])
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
   const u=x-a-dx*t,v=y-b-dy*t
   best=Math.min(best,u*u+v*v)
  }
  return Math.sqrt(best)
 }
 const seed=Number(id.match(/\d+/)[0])
 const dots=[]
 if(kind==='park'&&l<44000&&u<74700&&seed!==4178379&&seed!==309760755||kind==='parking'){
  const spacing=kind==='park'?114:164
  for(let x=l+60;x<r&&dots.length<145;x+=spacing)for(let y=u+60;y<b&&dots.length<145;y+=spacing){
   if(contains(x,y)&&distance(x,y)>(kind==='park'?18:43))dots.push([x,y])
  }
 }
 let axis=[0,0]
 for(let j=1;j<pts.length;j++){
  const dx=pts[j][0]-pts[j-1][0],dy=pts[j][1]-pts[j-1][1]
  if(dx*dx+dy*dy>axis[0]**2+axis[1]**2)axis=[dx,dy]
 }
 return {contains,rings,axis,kind,id,name,lanes,dir,level:level||0,h,crossing,pts,path,l,r,u,b,distance,dots,seed,order:kind==='park'&&u>74700?-1:kind==='park'&&u>32000?3.5:osmStyle[kind],
  solid:['house','water','feature','fountain'].includes(kind),hit:(x,y)=>contains(x,y)||distance(x,y)<9}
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
const podilWidth=o=>Math.max(o.dir||o.lanes===1?58:104,Math.min(360,o.lanes*3.35*KyivGeo.scale))
let podilFrame
function osmLighting(all,night,q,l,u,r,b){
 if(night){
  rect(l,u,r-l,b-u,'rgba(9,21,52,'+.58*night+')')
  c.save();c.globalAlpha=night
  for(const o of all)if(o.kind==='lamp'){if(q&&settings44.light)glow(o.l,o.u,settings44.light===2&&q>=2?156:90,'255,223,152');ellipse(o.l,o.u,6,6,'#ffecb4')}
  c.restore()
 }
 Heart.lights(all,night,q,l,u,r,b)
 if(night&&q&&settings44.light&&b>74700)Southern.lights(all,night,l,u,r,b)
}
// Reuse the exact screen projection when the camera is stationary. Actors and
// signals are painted after this layer. One extra bitmap at most, capped at 6 MiB.
function paintTerrain(frame){
 const blit=g=>g.drawImage(frame.el,frame.x,frame.y,frame.el.width/frame.scale,frame.el.height/frame.scale)
 const w=c.canvas.width,h=c.canvas.height
 if(w*h>1500000||!c.getTransform)return blit(c)
 const m=c.getTransform()
 const tag=[w,h,m.a,m.d,m.e,m.f].join('/')
 if(tag!==frame.view){
  frame.view=tag;frame.still=0
  return blit(c)
 }
 if(++frame.still<4)return blit(c)
 if(frame.still===4){
  const el=frame.screen??=document.createElement('canvas')
  el.width=w;el.height=h
  const g=el.getContext('2d')
  g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f)
  blit(g)
 }
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(frame.screen,0,0);c.restore()
}
// Only standard shop fronts can carry panels. Custom landmark renderers exit earlier.
const shopPanels=new WeakMap()
function osmPaint(all,l,u,r,b,debug,source=all){
 const q=Math.min(settings44.quality,camera.zoom<.32&&u<32000?0:camera.zoom<.56?1:3)
 const night=darkness(),width=podilWidth,roads=all.filter(o=>o.kind==='road')
 const near=(x,y)=>x>l&&x<r&&y>u&&y<b
 const step=Math.round(night*12),pad=clamp(170/camera.zoom,140,450)
 const scale=Math.min(Math.max(.31,camera.zoom*1.14),[.65,.8,1,1.4][q],Math.sqrt(4200000/((r-l+2*pad)*(b-u+2*pad))))
 const key=[q,step,settings44.light,scale.toFixed(3)].join('/')
 let frame=podilFrame
 if(!frame||frame.key!==key||frame.source!==source||l<frame.x||u<frame.y||r>frame.endX||b>frame.endY){
  const screen=c,el=document.createElement('canvas')
  el.width=Math.ceil((r-l+2*pad)*scale);el.height=Math.ceil((b-u+2*pad)*scale)
  const x=l-pad,y=u-pad,endX=r+pad,endY=b+pad
  try{
   c=el.getContext('2d')
   c.setTransform(scale,0,0,scale,-x*scale,-y*scale)
   const visible=source.filter(o=>o.r>x-160&&o.l<endX+160&&o.b>y-160&&o.u<endY+160)
   osmGround(visible,x,y,endX,endY,q,step/12)
   osmLighting(visible,step/12,q,x,y,endX,endY)
  }finally{c=screen}
  frame=podilFrame={key,source,x,y,endX,endY,el,scale}
 }
 c.save()
 paintTerrain(frame)
 // Live panels are outside both terrain caches. Street labels are painted last.
 if(camera.zoom>=.34)for(const o of all){
  if(o.kind==='stop'&&near(o.l,o.u)){
   gallery.display('shelter/'+o.id,0,o.l,o.u,42,o.seed%3===0)
  }else if(o.kind==='house'){
   const panel=shopPanels.get(o)
   if(!panel||!near(panel.x,panel.y))continue
   const {x,y,w}=panel
   if(w>100)rect(x-w*.4,y+w*.25,w*.8,6,'#233342')
   gallery.display('shop/'+o.id,0,x,y,w,o.seed%4===0)
  }
 }
 for(const o of all)if(o.kind==='signal'){
  const x=o.l,y=o.u
  signal(x+12,y,geoTraffic.green(+o.id,0));signal(x-12,y,geoTraffic.green(+o.id,Math.PI/2))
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

function osmGround(all,l,u,r,b,q,night){
 c.save();c.lineJoin='round';c.lineCap='round'
 const width=podilWidth
 const mat=(type,col)=>CityKit.surface(type,col,q)
 const footways=all.filter(o=>o.kind==='path'||o.kind==='play'||o.kind==='parking'||o.kind==='plaza')
 const planted=new Set()
 rect(l,u,r-l,b-u,mat('ground','#bfbba9'))
 const roads=all.filter(o=>o.kind==='road')
 const near=(x,y)=>x>l&&x<r&&y>u&&y<b
 function roadAt(x,y){let road,best=145;for(const o of roads){const d=o.distance(x,y);if(d<best){best=d;road=o}}return road}
 for(const o of all){
  if(o.order>4)break
  if(o.kind==='residential'||o.kind==='industrial'||o.kind==='retail'){
   const home=o.kind==='residential'
   osmFill(o,home?mat('grass',['#aab58a','#a7b487','#abb194'][o.seed%3]):o.kind==='retail'?mat('brick','#c1b6a5'):mat('ground','#a5a49d'))
   continue
  }
  if(Southern.ground(o,q)||Heart.ground(o,q))continue
  if(o.kind==='play'||o.kind==='bazaar'){ObolonArt.yard(o,q);continue}
  osmFill(o,({sand:'#dfcb9e',park:mat('grass','#839e64'),water:'#5597aa',parking:'#8c9395',plaza:mat('brick','#d1bfaa'),campus:'#b4baa1'})[o.kind])

  if(o.kind==='parking')for(const [x,y] of o.dots)if(near(x,y)){
   rect(x-57,y-30,116,3,'#eae8cf')
   const i=Math.abs(Math.imul(Math.floor(x),73856093)^Math.imul(Math.floor(y),19349663))
   if(i%4&&o.distance(x,y)>49&&!geoTraffic.obstructed({x,y,angle:0},83))vehicle({x,y,geo:true,kind:i%6,paint:paints[i%7],angle:0,length:83},true)
  }
 }
 // A paved apron follows the real footprint, leaving courtyards open.
 if(all.some(o=>o.kind==='residential'))for(const o of all){
  if(o.kind==='house')osmStroke(o,mat('stone','#c5c0ae'),35)
 }
 for(const level of [...new Set(roads.map(o=>o.level))].sort((a,b)=>a-b)){
  const group=roads.filter(o=>o.level===level)
  for(const o of group)if(o.name==='Володимирський узвіз'){
   // Nested retaining edges suggest the slope without changing road geometry.
   for(const [w,col] of [[255,'#53563222'],[204,'#53563233'],[136,'#44472e42'],[98,'#8e826e'],[87,'#d3c8b7']])osmStroke(o,col,width(o)+w)
   osmStroke(o,'#635b4b',width(o)+93,[4,36])
  }
  if(level>0)for(const o of group){
   c.save();c.translate(20,35);osmStroke(o,'#1c263561',width(o)+60);c.restore()
  }
  for(const o of group)osmStroke(o,level>0?'#364350':mat('stone','#bcb7aa'),width(o)+(Heart.avenue(o)?174:68))
  for(const o of group)osmStroke(o,'#817d72',width(o)+10)
  for(const o of group)osmStroke(o,'#e3dac6',width(o)+7)
  for(const o of group)osmStroke(o,level<0?'#303b42':mat('road','#535960'),width(o))
  for(const o of group){
   const w=width(o)
   if(q>=2&&o.pts.length>1&&o.seed%3===0){
    const [x,y]=o.pts[0],[a,b]=o.pts[1]
    if(Math.hypot(x-a,y-b)>240&&near((x+a)/2,(y+b)/2)){
     c.save();c.translate((x+a)/2,(y+b)/2);c.rotate(Math.atan2(b-y,a-x));c.translate(0,w*.32)
     ellipse(0,0,6,6,'#30343a');ellipse(0,0,4.7,4.7,'#74736e')
     for(let j=-2;j<=2;j+=2)rect(-3,j,6,1,'#353536')
     c.restore()
    }
   }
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
  if(k==='path'&&o.level>=0&&!o.crossing&&q)osmStroke(o,'#8e907f',o.h==='pedestrian'?70:28)
  if(k==='path'&&o.level>=0&&!o.crossing)osmStroke(o,o.h==='steps'?'#998f80':mat('stone','#d5c9b8'),o.h==='pedestrian'?66:25,o.h==='steps'?[5,4]:[])
  if(k==='incline'){osmStroke(o,'#5b635b',72);osmStroke(o,'#b4ac96',66);osmStroke(o,'#455059',55,[6,13])}
  if(k==='rail'){
   for(const [w,col] of [[32,'#6f6860'],[27,'#272e32'],[25,'#bebdc1'],[22,'#726c67']])osmStroke(o,col,w)
   if(q>=2){c.lineCap='butt';osmStroke(o,'#42362e70',21,[3,9]);c.lineCap='round'}
  }
  // The legacy export includes both underground M2 platforms.
  if(k==='platform'&&!['262351032/0','262353763/0'].includes(o.id)){
   osmFill(o,mat('stone','#bab9af'));osmStroke(o,gold,3)
   if(q>=2){c.lineCap='butt';osmStroke(o,'#595651',2,[9,5]);c.lineCap='round'}
  }
  if(k==='cross'){
   const road=roadAt(x,y)
   if(!road)continue
   c.save();c.translate(x,y);c.rotate(osmNearest(road,x,y))
   for(let j=-width(road)/2+4;j<width(road)/2;j+=13)rect(-23,j,46,7,'#f1efe1')
   if(q){
    const t=width(road)/2+12
    rect(24,t-9,19,19,'#245989')
    c.beginPath();c.moveTo(26,t+7);c.lineTo(33,t-7);c.lineTo(41,t+7);c.fillStyle='white';c.fill()
    line(33,t,33,t+4,ink,2)
   }
   c.restore()
  }
 }
 // Draw the two paved avenues from the surveyed entry roofs towards pavilion 1.
 if(b>176000&&u<183000){
  for(const id of [113603958,630014396,1188977857,113603911]){
   const way=all.find(o=>o.seed===id)
   if(way){osmStroke(way,'#91886d',74);osmStroke(way,'#e1cfad',69);osmStroke(way,'#f9e9cf',5,[16,20])}
  }
 }
 if(q){
  const keepClear=all.filter(o=>['bench','tree','cross','stop','metro','signal','rail','lamp'].includes(o.kind))
  function clear(x,y){
   if(!near(x,y)||Podil.blocked(x,y))return false
   if(keepClear.some(o=>o.l<x+46&&o.r>x-46&&o.u<y+46&&o.b>y-46&&(o.kind!=='rail'||o.distance(x,y)<46)))return false
   return !roads.some(o=>o.distance(x,y)<width(o)/2+12)
  }
  for(const road of roads)if(!road.level&&!Heart.avenue(road))CityKit.streetscape(road,width(road),clear,q)
 }
 Heart.boulevard(roads,q,near,all)
 if(settings44.light)for(const o of all)if(o.kind==='house'){
  const d=Math.min(120,(+o.dir||3)*12)
  c.save();c.translate(d*.64,d);osmFill(o,'#19243148');c.restore()
 }
 for(const o of all){
  const {kind:k,l:x,u:y,seed:i}=o
  if(k==='canopy'||k==='house'&&o.u>=73800){
   if(Southern.building(o,q,night)){Southern.detail(o,night);continue}
   if(y>171000&&ObolonArt.building(o,q,night))continue
  }
  if(k==='house'&&redBuilding(o,q,night))continue
  if(Heart.paint(o,q,night))continue
  if(k==='house'){
   const far=Math.max(o.r-x,o.b-y)*camera.zoom<75
   if(y<KyivGeo.world([0,-1800])[1]&&ObolonArt.building(o,far?0:q,night))continue
   CityKit.house(o,far?0:q,night,PodilDetails[o.id])
   if(!shopPanels.has(o)&&!PodilDetails[o.id]&&['retail','commercial','shop'].includes(o.lanes)){
    const x=(o.l+o.r)/2,y=(o.u+o.b)/2+57,w=o.r-o.l>335?118:84
    const fits=[-1,1].every(dx=>[-1,1].every(dy=>o.contains(x+dx*(w/2+5),y+dy*(w/4+9))))
    shopPanels.set(o,fits?{x,y,w}:null)
   }
  }
  else if(k==='park'&&(x>44000||y>=74700&&i!==436160459||i===4178379||i===309760755)||k==='residential'&&q){
   const yard=k==='residential'
   const stride=yard?221:q===0?192:i===4178379?149:i===309760755?137:112
   for(let ix=Math.ceil((Math.max(l-65,x))/stride);ix*stride<Math.min(o.r,r+65);ix++){
    for(let iy=Math.ceil(Math.max(u-65,y)/stride);iy*stride<Math.min(o.b,b+65);iy++){
     const hash=Math.abs(Math.imul(ix,73856093)^Math.imul(iy,19349663))
     if(yard?hash%5>1:hash%9===0)continue
     const a=ix*stride+hash%69-34,z=iy*stride+(hash>>7)%63-31
     if(!o.contains(a,z)||Podil.blocked(a,z))continue
     if(yard&&all.some(t=>a>t.l-48&&a<t.r+48&&z>t.u-48&&z<t.b+48&&
       (t.kind==='tree'||t.kind==='house'&&t.distance(a,z)<43||t.kind==='park'&&t.contains(a,z))))continue
     if(roads.some(t=>a>t.l-218&&a<t.r+218&&z>t.u-218&&z<t.b+218&&t.distance(a,z)<width(t)/2+33))continue
     if(footways.some(t=>a>t.l-55&&a<t.r+55&&z>t.u-55&&z<t.b+55&&(t.kind==='path'?t.distance(a,z)<42:t.contains(a,z))))continue
     const cell=ix+':'+iy
     if(planted.has(cell))continue
     planted.add(cell)
     CityKit.tree(a,z,yard?26+hash%23:38+hash%31,q,hash%6)
    }
   }
  }
  else if(k==='park'&&q){
   for(const [a,b] of o.dots){
    if(!near(a,b)||Podil.blocked(a,b))continue
    const road=roadAt(a,b)
    if(road&&road.distance(a,b)<width(road)/2+15)continue
    CityKit.tree(a,b,32+19*Math.abs(Math.sin(a*b)),q)
   }
  }
  else if(k==='tree')CityKit.tree(x,y,34+i%21,q)
  else if(k==='bench'){
   const road=roadAt(x,y)
   c.save();c.translate(x,y);c.rotate(road?osmNearest(road,x,y):0)
   rr(-12,-3,31,11,2,'#19283150');rr(-15,-5,30,10,2,ink)
   for(let j=-1;j<2;j++)rect(-14,j*3-1,28,2,'#cc905c')
   c.restore()
  }
  else if(k==='lamp'){
   if(q)line(x,y,x+10,y+16,'#28323466',4)
   ellipse(x,y,5,5,'#343c42');ellipse(x,y,3,3,'#f8eaca')
  }
  else if(k==='stop'){
   const road=roadAt(x,y)
   CityKit.shelter(x,y,road?osmNearest(road,x,y):0)
  }
 }
 c.restore()
}
