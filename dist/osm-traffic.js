const geoTraffic=(()=>{
 let sectors=new Map(),distant=[]
 let roads,paths,rails,nodes,lights,cross,rules,timer=0
 function reset(){sectors.clear();distant=[];roads=paths=rails=nodes=lights=cross=rules=null;timer=0}
 function init(data){
  sectors.clear()
  nodes=new Map(Object.entries(data.nodes).map(([id,p])=>[+id,KyivGeo.world(p)]))
  lights=new Set(data.lights);cross=new Set(data.cross);rules=new Map()
  for(const [from,via,to,rule] of data.restrictions){
   const key=from+'/'+via
   if(!rules.has(key))rules.set(key,[])
   rules.get(key).push({to,rule})
  }
  function graph(edges){
   const g=new Map()
   function edge(a,b,id,level,lanes,service,one){
    if(!g.has(a))g.set(a,[])
    g.get(a).push({a,b,id,level,lanes,service,one})
   }
   for(const [a,b,id,d,l,n,m] of edges){
    if(d>=0)edge(a,b,id,l,n,m,d)
    if(d<=0)edge(b,a,id,l,n,m,d)
   }
   return g
  }
  for(const [id,[x,y]] of nodes){
   const key=Math.floor(x/1200)+'/'+Math.floor(y/1200)
   if(!sectors.has(key))sectors.set(key,[])
   sectors.get(key).push(id)
  }
  roads=graph(data.roads);paths=graph(data.paths);rails=graph(data.rails)
 }
 function allowed(prev,e){
  if(e.b===prev.a)return false
  const rs=rules.get(prev.id+'/'+prev.b)
  if(!rs)return true
  const only=rs.filter(r=>r.rule.startsWith('only'))
  return (!only.length||only.some(r=>r.to===e.id))&&!rs.some(r=>r.to===e.id&&r.rule.startsWith('no')&&(r.rule!=='no_u_turn'||e.b===prev.a))
 }
 function green(id,angle,ped=false){
  const t=state.clock%32
  return ped?t>=24&&t<30:Math.abs(Math.cos(angle))>.707?t<10:t>=12&&t<22
 }
 // Ground pedestrians pass beneath the Shuliavka and Metro bridge decks. Use way IDs, not screen coordinates.
 const deck=new Set([32534220,32551722,310875937,114003355,1495842000,23260778,37558185,99872134,23278430,107288485,6163754,23386315,23386321,27759124,27759129,23154503,28458494,28458495,117430761,117430792,28549405,32488744])
 function route(edge,car){
  const g=car?roads:paths,points=[],lane=Math.random()
  let total=0,prev=null
  for(let n=0;n<65&&total<4600;n++){
   const [x,y]=nodes.get(edge.a),[u,v]=nodes.get(edge.b)
   const shift=car?(edge.one?(Math.floor(lane*edge.lanes)-(edge.lanes-1)/2)*53.6:edge.lanes<2?0:(.5+Math.floor(lane*Math.floor(edge.lanes/2)))*53.6):0
   const angle=shift?Math.atan2(v-y,u-x):0
   const dx=-Math.sin(angle)*shift,dy=Math.cos(angle)*shift
   const dest=[u+dx,v+dy]
   if(!prev)points.push({x:x+dx,y:y+dy,s:0})
   const last=points.at(-1),len=Math.hypot(dest[0]-last.x,dest[1]-last.y)
   if(len>.1){
    last.angle=Math.atan2(dest[1]-last.y,dest[0]-last.x)
    total+=len
    points.push({x:dest[0],y:dest[1],s:total,id:edge.b,angle:last.angle,level:edge.level,elevated:edge.level>0&&deck.has(edge.id)})
   }
   let choices=(g.get(edge.b)||[]).filter(e=>car?allowed(edge,e):e.b!==edge.a)
   if(!choices.length)break
   prev=edge;edge=choices[Math.floor(Math.random()*choices.length)]
  }
  return points
 }
 function at(o,s){
  const a=o.path
  let i=1
  while(i<a.length-1&&a[i].s<s)i++
  const p=a[i-1],q=a[i],t=(s-p.s)/(q.s-p.s)
  return {x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y),angle:p.angle,level:q.level,elevated:q.elevated,i}
 }
 // Check the centre and the footprint, including on re-entry from simulation at distance.
 function obstructed(p,length){
  if(Podil.blocked(p.x,p.y))return true
  if(!length)return false
  const dx=Math.cos(p.angle),dy=Math.sin(p.angle)
  for(const a of [-length/2,0,length/2])for(const b of [-16,16]){
   if(Podil.blocked(p.x+a*dx-b*dy,p.y+a*dy+b*dx))return true
  }
  return false
 }
 const free=[]
 function recycle(o){if(free.length<64){o.path=null;free.push(o)}}
 function spawn(car){
  const pool=car?motors:walkers,graph=car?roads:paths
  let choice,count=0
  const px=Math.floor(player.x/1200),py=Math.floor(player.y/1200)
  for(let i=px-1;i<=px+1;i++)for(let j=py-1;j<=py+1;j++)for(const id of sectors.get(i+'/'+j)||[]){
   const edges=graph.get(id)
   if(!edges)continue
   const p=nodes.get(id),d=dist(player.x,player.y,...p)
   if(d<(car?420:170)||d>1180)continue
   for(const e of edges)if((!car||!e.service||Math.random()<.075)&&Math.random()<1/++count)choice=e
  }
  if(!choice)return
  const path=route(choice,car)
  if(path.at(-1).s<(car?440:95))return
  const id=Math.floor(Math.random()*100),kind=car&&Podil.nearest(player.y)===21&&id%3===0?2:id%6
  const o=Object.assign(free.pop()||{},{path,s:0,id,kind,geo:true,paint:kind===2?'#ffbf2c':paints[id%7],blocked:0,length:[70,76,73,91,105,90][kind],speed:0,max:car?116+id%62:41+id%29})
  Object.assign(o,at(o,0))
  o.activity='walk';o.rest=0
  if(!car&&o.x>82000){
   const [u,v]=KyivGeo.metres(o.x,o.y)
   if(u<4900){
    o.activity=id%4?'stroll':'run';o.max=id%4?39:93
   }else if(u>8950&&v<620&&id%3===0){
    o.activity='shop';o.max=35
   }
   if(id%4===1&&Podil.list.some(t=>t.kind==='stop'&&dist(o.x,o.y,...t.pts[0])<125)){
    o.activity='wait';o.rest=4+id%10
   }
  }
  if(pool.some(a=>dist(a.x,a.y,o.x,o.y)<(car?159:27))||obstructed(o,car&&o.length))return recycle(o)
  if(car?walkers.some(w=>nearBody(o,w.x,w.y)):motors.some(a=>nearBody(a,o.x,o.y)))return recycle(o)
  pool.push(o)
 }
 function step(o,dt,car){
  if(!car&&o.rest>0){o.rest-=dt;return true}
  let limit=Infinity
  o.blink=false
  for(let j=o.i;j<o.path.length;j++){
   const q=o.path[j],left=q.s-o.s,angle=o.path[j-1].angle
   if(left>235)break
   if(lights.has(q.id)&&!green(q.id,angle,!car)&&left>(car?o.length/2:2))limit=Math.min(limit,left-(car?o.length/2+15:5))
   if(car&&Math.abs(Math.sin(q.angle-angle))>.48)o.blink=true
   if(car&&cross.has(q.id)&&walkers.some(w=>dist(w.x,w.y,q.x,q.y)<65)&&left>o.length/2)limit=Math.min(limit,left-o.length/2-24)
  }
  const cos=car?Math.cos(o.angle):0,sin=car?Math.sin(o.angle):0
  if(car)for(let k=-1;k<motors.length+walkers.length;k++){
   const other=k<0?player:k<motors.length?motors[k]:walkers[k-motors.length]
   if(other===o||other===player&&(o.level<0||o.elevated)||other.level!=null&&other.level!==o.level)continue
   const dx=other.x-o.x,dy=other.y-o.y
   if(dx*dx+dy*dy>300*300+39*39)continue
   const lead=dx*cos+dy*sin
   if(other.length&&Math.cos(o.angle-other.angle)<-.6)continue
   if(lead<=0||lead>300||Math.abs(dx*sin-dy*cos)>39)continue
   limit=Math.min(limit,lead-o.length/2-(other.length||18)/2-15)
  }
  const v=Math.min(o.max,Math.sqrt(Math.max(0,205*limit)))
  o.braking=o.speed>v;o.speed+=clamp(v-o.speed,-165*dt,86*dt)
  const s=o.s+Math.max(0,Math.min(limit,dt*o.speed))
  if(s>=o.path.at(-1).s)return false
  const q=at(o,s)
  if(obstructed(q,car&&o.length))return false
  if(car)q.length=o.length
  const conflict=motors.some(a=>a!==o&&a.level===q.level&&(a.x-q.x)**2+(a.y-q.y)**2<25600&&(car?carOverlap(q,o.length,a,3):nearBody(a,q.x,q.y)))
  if(!conflict&&(!car||!walkers.some(w=>w.level===q.level&&nearBody(q,w.x,w.y)))&&(!car||q.level<0||q.elevated||!nearBody(q,player.x,player.y))){
   Object.assign(o,q);o.s=s
  }else o.speed=0
  o.blocked=o.speed<1?o.blocked+dt:0
  if(dist(player.x,player.y,o.x,o.y)>1680){
   if(car&&distant.length<28)distant.push({o,time:state.clock})
   return false
  }
  return o.blocked<39
 }
 function tick(dt){
  if(!nodes)return
  const greenArea=player.y>140000&&Podil.list.some(o=>o.kind==='park'&&o.contains(player.x,player.y))
  const density=(player.y>140000?1:player.y>35000?1.32:1)*(rush()?1.25:1)*(1-.68*darkness())
  timer-=dt
  for(const car of [false,true]){
   const pool=car?motors:walkers,cap=Math.ceil((car?settings44.traffic*(greenArea?2:5):settings44.people*10)*density)
   for(let i=pool.length-1;i>=0;i--)if(i>=cap||!step(pool[i],dt,car)){
    const o=pool[i];pool[i]=pool[pool.length-1];pool.pop()
    if(!car||distant.at(-1)?.o!==o)recycle(o)
   }
   if(car&&timer<=0){
    // Background cars use elapsed time on their original directed routes.
    for(let j=distant.length-1;j>=0;j--){
     const {o,time}=distant[j],s=o.s+(state.clock-time)*o.max*.62
     if(s>=o.path.at(-1).s){distant.splice(j,1);recycle(o);continue}
     const q=at(o,s)
     if(pool.length>=cap||dist(player.x,player.y,q.x,q.y)>1450)continue
     distant.splice(j,1)
     if(!obstructed(q,o.length)&&dist(player.x,player.y,q.x,q.y)>300&&!pool.some(a=>dist(a.x,a.y,q.x,q.y)<165)&&!walkers.some(w=>dist(w.x,w.y,q.x,q.y)<91)){
      Object.assign(o,q,{s,blocked:0,speed:30});pool.push(o)
     }else recycle(o)
    }
   }
   if(timer<=0&&pool.length<cap)spawn(car)
  }
  if(timer<=0)timer=.16
 }
 const bridgeDecks=new WeakMap()
 function draw(debug){
  const seen=o=>Math.abs(cam.x-o.x)<width/camera.zoom/2+140&&Math.abs(cam.y-o.y)<height/camera.zoom/2+140
  let spans=bridgeDecks.get(Podil.list)
  if(!spans){
   spans=Podil.list.filter(o=>o.kind==='road'&&o.level>0&&deck.has(o.seed))
   bridgeDecks.set(Podil.list,spans)
  }
  const covered=a=>!a.level&&spans.some(o=>{
   const pad=podilWidth(o)/2
   return a.x>=o.l-pad&&a.x<=o.r+pad&&a.y>=o.u-pad&&a.y<=o.b+pad&&o.distance(a.x,a.y)<pad
  })
  for(const a of motors)if(seen(a)&&!(a.level<0)&&!covered(a))vehicle(a)
  for(const w of walkers)if(seen(w)&&!covered(w)){
   if(w.id%3===0&&w.x<-21000&&w.y>60900&&w.y<73500){
    line(w.x+6,w.y,w.x+14,w.y+4,ink,2)
    rr(w.x+11,w.y+3,10,13,2,w.id%2?'#a34c29':'#334462',ink,1)
    rect(w.x+12,w.y+8,8,1,gold)
   }
   if(w.activity==='shop')rr(w.x+6,w.y,10,12,2,'#bc7f38',ink,1)
   person(w.x,w.y,w.activity==='run'?'#f87047':colors[w.id%colors.length],0,w.speed?state.clock*9:0,false,Math.sign(Math.sin(w.angle))||1)
  }
  if(debug&&nodes){
   const px=Math.floor(player.x/1200),py=Math.floor(player.y/1200)
   for(const g of [roads,paths,rails])for(let i=px-1;i<=px+1;i++)for(let j=py-1;j<=py+1;j++)
   for(const id of sectors.get(i+'/'+j)||[]){
   const edges=g.get(id)
   if(!edges)continue
   const [x,y]=nodes.get(id)
   if(dist(x,y,player.x,player.y)<1100)ellipse(x,y,edges.length>2?7:4,4,g===roads?'cyan':g===paths?'#fb75d2':'gold')
   }
  }
 }
 return {obstructed,init,tick,draw,green,reset,allowed,get rails(){return rails},get roads(){return roads}}
})()
