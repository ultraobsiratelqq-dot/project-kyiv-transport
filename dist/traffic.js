// Independent lane paths and pedestrian itineraries, in world coordinates.
// Static transport corridors reference station indices. No passenger service is scheduled.
const streetNetwork={
 stops:stations.slice(0,18).flatMap(({xy:[x,y],name},id)=>id===6?[]:[{id,name,bay:[x-882,y+57],turnaround:id===0||id===lastStop}]),
 corridors:[{mode:'tram',districts:[4,5]},{mode:'trolley',districts:[0,1,2,3,7,8,9,10,11,12,13,14,15,16,17]}],
 routes:[]
}
const motors=[],walkers=[],streetCells=new Map()
const vehicleNames=['sedan','suv','taxi','minivan','truck','van']
const paints=['#477da3','#273b4d','#edac38','#cc5745','#bbd1da','#eff2ee','#497462']
const streetPhase=row=>(state.clock+row*7)%29
function permission(row){
 const t=streetPhase(row)
 return row%5===2?'yield':t<11?'across':t<13?'clear':t<19?'along':t<21?'clear':t<26?'walk':'clear'
}
function streetNode(row){
 if(!streetCells.has(row)){
  const id=district(row*600),x=spine(row),y=row*600
  streetCells.set(row,{row,x,y,id,next:0,walk:0,oneWay:id===4||id===5,tram:streetNetwork.corridors[0].districts.includes(id),wire:streetNetwork.corridors[1].districts.includes(id),bay:[x-882,y+57],sideStreet:[x+176,y+192],turnaround:id===0||id===lastStop})
 }
 return streetCells.get(row)
}
function clearStreet(){streetCells.clear();motors.length=walkers.length=0}
function carPath(node,d,turn){
 const {x,y,row}=node,cx=x+176,cy=y+192,points=[]
 const xx=d>0?Math.max(-2600,cx-2900):Math.min(7130,cx+(node.id===6?665:2900))
 const exit=sign=>sign>0?Math.min(7140,cx+(node.id===6?665:2900)):Math.max(-2600,cx-2900)
 points.push([xx,cy+d*42])
 if(turn){
  const u=cx-d*42,v=cy+d*42,end=cy+d*(600-42)
  for(let i=0;i<=12;i++){
   const a=i*Math.PI/24
   points.push([u-d*67+d*67*Math.sin(a),v+d*67*(1-Math.cos(a))])
  }
  for(let i=0;i<=12;i++){
   const a=i*Math.PI/24
   points.push([u-d*67*(1-Math.cos(a)),end-d*67+d*67*Math.sin(a)])
  }
  points.push([exit(-d),end])
 }else points.push([exit(d),cy+d*42])
 let total=0
 const pieces=points.slice(1).map(([x,y],i)=>{
  const [a,b]=points[i],len=Math.hypot(x-a,y-b)
  total+=len
  return {a,b,len,end:total,angle:Math.atan2(y-b,x-a)}
 })
 const first=Math.abs(xx-cx)
 return {pieces,total,first,turn,row,d,second:turn?pieces[13].end+109:Infinity}
}
function roadPoint(path,s){
 const p=path.pieces.find(p=>p.end>=s)||path.pieces.at(-1),q=s-p.end+p.len
 return {x:p.a+q*Math.cos(p.angle),y:p.b+q*Math.sin(p.angle),angle:p.angle}
}
function spawnCar(n,d,initial=false){
 if(motors.length>=48)return
 if(n.oneWay)d=1
 const r=n.row+d
 const turn=r>=0&&r<=lastRow&&spine(r)===n.x&&!n.oneWay&&!streetNode(r).oneWay&&Math.random()<.42
 const path=carPath(n,d,turn),kind=Math.floor(Math.random()*6),s=initial?Math.max(0,path.first-320-Math.random()*305):0
 const q=roadPoint(path,s)
 if(dist(player.x,player.y,q.x,q.y)<125||motors.some(o=>dist(o.x,o.y,q.x,q.y)<161))return
 motors.push({...q,path,s,kind,speed:initial?73:0,max:114+Math.random()*65,length:[82,93,84,108,124,104][kind],paint:kind===2?'#ffbf2c':paints[Math.floor(Math.random()*paints.length)],blocked:0})
}
function spawnWalker(n,initial=false){
 const v=byRow.get(n.row),metro=n.y===stations[n.id].xy[1],id=Math.floor(Math.random()*99)
 const lane=id%2?12:-12,bench=metro?-358:-399
 let points
 if(n.row%3===0&&!metro&&(!turns.includes(n.y)||n.row>=66)&&id%3===0){
  points=[[-477,-196],[-477,-149],[-477,lane],[-207,lane],[-50,lane]]
  if(id%2)points.reverse()
 }else if(id%4===0){
  points=[[-130,lane],[lane,lane],[lane,78],[lane,311],[lane,397],[lane,548],[lane,587]]
  if(n.row===lastRow||spine(n.row+1)!==n.x)return
 }else{
  const open=v&&isOpen(v)&&(!metro||id%2===0),end=open?v.x-n.x:metro?486:702
  points=[[bench,29],[bench,lane],[57,lane],[292,lane],[end,lane]]
  if(open&&metro)points=[[486,-39],[486,lane],[292,lane],[57,lane],[end,lane]]
  if(open||metro)points.push([end,open?v.door-n.y+9:-39])
  if(id%3===0)points.reverse()
 }
 const route=points.map(([x,y])=>[n.x+x,n.y+y])
 const [x,y]=route[0]
 if(motors.some(a=>nearBody(a,x,y))||walkers.some(o=>dist(x,y,o.x,o.y)<36))return
 walkers.push({route,x,y,row:n.row,id,speed:54+id%27,index:1,rest:y===n.y+29?1+id%4:0,side:1})
}
function crossOccupied(row,axis){
 const x=spine(row),y=row*600
 function inside(p){return axis==='across'?Math.abs(p.x-x)<39&&p.y-y>88&&p.y-y<299:Math.abs(p.y-y)<39&&p.x-x>67&&p.x-x<284}
 return inside(player)||walkers.some(inside)
}
function nearBody(a,x,y){
 const dx=x-a.x,dy=y-a.y
 if(Math.abs(dx)>95||Math.abs(dy)>95)return false
 const c=Math.cos(a.angle),s=Math.sin(a.angle)
 return Math.abs(dx*c+dy*s)<a.length/2+12&&Math.abs(dx*s-dy*c)<35
}
function walkTick(w,dt){
 if(w.rest>0){w.rest-=dt;if(w.rest<=0&&w.arrived)w.done=true;return}
 const [x,y]=w.route[w.index],dx=x-w.x,dy=y-w.y,len=Math.hypot(dx,dy),n=streetNode(w.row)
 const vertical=Math.abs(dy)>200,horizontal=Math.abs(dx)>200&&Math.min(w.x,x)<n.x+80&&Math.max(w.x,x)>n.x+265
 const cross=vertical&&Math.min(y,w.y)<n.y+99&&Math.max(y,w.y)>n.y+285||horizontal
 if(cross&&!w.crossing){
  const light=permission(w.row)
  if(light!=='walk'&&light!=='yield')return
  const mx=vertical?n.x:n.x+176,my=vertical?n.y+192:n.y
  if(motors.some(a=>Math.abs(a.x-mx)<(vertical?143:91)&&Math.abs(a.y-my)<(vertical?94:149)))return
  w.crossing=true
 }
 const step=Math.min(len,w.speed*dt),nx=w.x+dx*step/(len||1),ny=w.y+dy*step/(len||1)
 if(motors.some(a=>nearBody(a,nx,ny)))return
 if(walkers.some(o=>o!==w&&dist(nx,ny,o.x,o.y)<19&&dist(nx,ny,o.x,o.y)<dist(w.x,w.y,o.x,o.y))){
  w.delay=(w.delay||0)+dt
  if(w.delay<1.2)return
 }
 w.delay=0
 w.x=nx;w.y=ny;w.side=Math.sign(dy)||1;w.moving=true
 if(len<=step)w.crossing=false
 if(len<=step&&++w.index===w.route.length){if(y===n.y+29){w.rest=3+w.id%9;w.arrived=true}else w.done=true}
}
function carOverlap(q,length,o,margin=0){
 const dx=q.x-o.x,dy=q.y-o.y
 for(const a of [q.angle,o.angle]){
  const cos=Math.cos(a),sin=Math.sin(a)
  const along=(x,l)=>Math.abs(Math.cos(x-a))*l/2+Math.abs(Math.sin(x-a))*23
  const across=(x,l)=>Math.abs(Math.sin(x-a))*l/2+Math.abs(Math.cos(x-a))*23
  if(Math.abs(dx*cos+dy*sin)>=along(q.angle,length)+along(o.angle,o.length)+margin||
     Math.abs(dx*sin-dy*cos)>=across(q.angle,length)+across(o.angle,o.length)+margin)return false
 }
 return true
}
function driveTick(a,dt){
 const {path,s}=a,{first,turn,d,row}=path
 let limit=path.total+500-s
 const half=a.length/2
 function stop(at){if(s<=at+1)limit=Math.min(limit,at-s)}
 const horizontal=permission(row)
 if(horizontal!=='across'&&horizontal!=='yield')stop(first-(d>0?227:108)-half)
 if(d>0&&crossOccupied(row,'across'))stop(first-225-half)
 if(!turn&&d<0&&crossOccupied(row,'across'))stop(first+125-half)
 const next=row+d
 if(turn){
  const b=path.second,signal=permission(next)
  if(signal!=='along'&&signal!=='yield')stop(b-(d>0?248:121)-half)
  if(crossOccupied(d>0?next:row,'along'))stop(b-(d>0?249:463)-half)
  if(d>0&&crossOccupied(next,'across'))stop(b+88-half)
 }
 // Protect each outbound lane while a vehicle is entering from the side road.
 const junction=turn?next:row,exitDir=turn?-d:d
 const centerAt=turn?path.second:first
 const gate=centerAt-(turn?120:110)-half
 const key=junction+':'+exitDir
 if(s>centerAt+150+half)a.merge=null
 else if(!a.merge&&s>=gate-20&&s<=gate+1){
  if(motors.some(o=>o.merge===key))stop(gate)
  else if(limit>gate-s+.1)a.merge=key
 }
 const braking=a.speed*a.speed/230
 for(const o of motors){
  if(o===a||Math.abs(o.x-a.x)>320||Math.abs(o.y-a.y)>320)continue
  const dx=o.x-a.x,dy=o.y-a.y
  const lead=dx*Math.cos(a.angle)+dy*Math.sin(a.angle)
  if(lead<=0||Math.cos(o.angle-a.angle)<-.35)continue
  const gap=half+o.length/2+17
  if(Math.abs(dx*Math.sin(a.angle)-dy*Math.cos(a.angle))<46)limit=Math.min(limit,lead-gap)
  else if(turn&&lead<gap+braking+50){
   const q=roadPoint(path,s+Math.min(lead,gap+braking))
   if(dist(q.x,q.y,o.x,o.y)<51)limit=Math.min(limit,lead-gap)
  }
 }
 if(Math.abs(player.x-a.x)<280&&Math.abs(player.y-a.y)<280){
  const dx=player.x-a.x,dy=player.y-a.y,lead=dx*Math.cos(a.angle)+dy*Math.sin(a.angle)
  if(lead>0&&Math.abs(dx*Math.sin(a.angle)-dy*Math.cos(a.angle))<35)limit=Math.min(limit,lead-half-22)
 }
 const curve=turn&&s>first-265&&s<path.second+160
 const target=Math.min(curve?88:a.max,Math.sqrt(Math.max(0,200*limit)))
 a.speed+=clamp(target-a.speed,-142*dt,63*dt)
 const delta=Math.min(Math.max(0,limit),a.speed*dt)
 const q=roadPoint(path,s+delta)
 q.length=a.length; if(nearBody(q,player.x,player.y)||walkers.some(w=>nearBody(q,w.x,w.y))){a.speed=0;return}
 if(motors.some(o=>o!==a&&Math.abs(q.x-o.x)<146&&Math.abs(q.y-o.y)<146&&carOverlap(q,a.length,o,3))){a.speed=0;return}
 a.s+=delta;Object.assign(a,q);a.braking=target<a.speed
 a.blink=turn&&(s>first-380&&s<first||s>path.second-206&&s<path.second+70)
 a.blocked=a.speed<1?a.blocked+dt:0
}
function advanceStreet(dt){
 const mid=rowId(player.y)
 for(const r of streetCells.keys())if(Math.abs(r-mid)>3)streetCells.delete(r)
 const density=(rush()?1.35:1)*(1-.68*darkness())
 for(let row=Math.max(0,mid-2);row<=Math.min(lastRow,mid+2);row++){
  if(row<=125)continue
  const n=streetNode(row)
  if(n.next<=state.clock&&settings44.traffic){
   spawnCar(n,1,!n.next);if(!n.oneWay)spawnCar(n,-1,!n.next)
   n.next=state.clock+(6+Math.random()*5)/(settings44.traffic*density)
  }
  const cap=Math.ceil((n.id>=5?3.5:2.2)*settings44.people*density)
  if(n.walk<=state.clock&&walkers.length<52&&walkers.filter(w=>w.row===row).length<cap){
   spawnWalker(n);n.walk=state.clock+1.4+Math.random()
  }
 }
 for(let i=walkers.length-1;i>=0;i--){
  const w=walkers[i];w.moving=false
  if(w.done||Math.abs(w.row-mid)>2)walkers.splice(i,1)
  else walkTick(w,dt)
 }
 for(let i=motors.length-1;i>=0;i--){
  const a=motors[i]
  if(a.s>=a.path.total||Math.abs(a.y-player.y)>2040)motors.splice(i,1)
  else driveTick(a,dt)
 }
}
