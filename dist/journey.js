// Public coordinates are in local metres. Only scene interactions use world pixels.
const Journey=(()=>{
 const pos=()=>KyivGeo.metres(player.x,player.y)
 const at=e=>KyivGeo.metres(...e.at)
 const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const stops=[...KyivAtlas.centers,...stations.slice(18).map(s=>KyivGeo.metres(...KyivGeo.project(...s.ll)))]
 const passages=Arcade.groups.map(g=>g.doors.map(at))
 const nearest=(list,p)=>list.reduce((best,e)=>gap(at(e),p)<gap(at(best),p)?e:best)
 const exit=(i,p,out=false)=>nearest(Podil.exits.filter(e=>e.station===i&&!(out?e.inOnly:e.outOnly)),p)
 const byPoint=p=>nearest(Podil.exits,p)
 let worker,serial=0,active=null,facing=-Math.PI/2,lastTick=-1,lastZone='',planError=''
 function railPath(a,b){
  if(a===b)return [stops[a]]
  const transfers=metroIndex.path(a,b)
  if(!transfers)return []
  if(transfers.length){
   const points=[]
   for(const edge of transfers){points.push(...railPath(a,edge.from));a=edge.to}
   return points.concat(railPath(a,b))
  }
  if(lineOf(a).id==='M3')return Array.from({length:Math.abs(rank(a)-rank(b))+1},(_,n)=>stops[along(a,n*heading(a,b))])
  if(lineOf(a).id==='M1'){
   const dir=heading(a,b),points=[stops[a]]
   for(let i=a;i!==b;i=along(i,dir)){
    const j=along(i,dir)
    if(i>=31&&j>=31){
     const x=stops[i][0],y=stops[j][0]
     const track=osmIndex.east.track.filter(p=>p[0]>Math.min(x,y)&&p[0]<Math.max(x,y))
     points.push(...(dir>0?track.reverse():track))
    }else if(i===31||j===31){
     const track=osmIndex.crossing.track.filter(p=>p[0]<4380)
     points.push(...(dir>0?track.reverse():track))
    }
    points.push(stops[j])
   }
   return points
  }
  const segments=KyivAtlas.rails[a<b?0:1].slice(Math.min(a,b),Math.max(a,b)).flat()
  return a<b?segments:segments.reverse()
 }
 function location(){
  if(zone==='link')return stops[Link.end(-1)].map((x,i)=>lerp(x,stops[Link.end(1)][i],clamp((player.x+1110)/2220,0,1)))
  if(zone==='street')return pos()
  if(insideCity()){
   if(venue.kind!=='passage')return KyivGeo.metres(venue.x,venue.door+42)
   return at(venue.doors.reduce((a,b)=>Math.abs(a.x-player.x)<Math.abs(b.x-player.x)?a:b))
  }
  if(ride?.leg.kind==='run'){
   const track=railPath(ride.s,ride.leg.to)
   let left=ride.distance/ride.leg.m*track.reduce((n,p,i)=>i?n+gap(p,track[i-1]):0,0)
   for(let i=1;i<track.length;i++){
    const a=track[i-1],b=track[i],length=gap(a,b)
    if(left<=length&&length)return [lerp(a[0],b[0],left/length),lerp(a[1],b[1],left/length)]
    left-=length
   }
   return track.at(-1)
  }
  return stops[station]
 }
 function reset(){
  serial++;active=null;planError='';lastTick=-1
  if(worker){worker.terminate();worker=null}
  $('guide').hidden=true
 }
 function cancel(){reset();selected=null;goal=null;hudAt=-1}
 function build(target,mode='walk'){
  if(target.station!=null&&!metroIndex.open(target.station))return false
  const dest=target.point
  const p=location(),startStation=zone==='street'||insideCity()?byPoint(p).station:station
  const endStation=target.station??byPoint(dest).station
  const aboard=zone==='rotunda'||zone==='car'||zone==='hall'||zone==='platform'||zone==='link'
  if((aboard&&!surfaceOpen(station))||!surfaceOpen(endStation)||zone==='link')mode='metro'
  if(KyivGeo.component(aboard?stops[station]:p)!==KyivGeo.component(dest))mode='metro'
  const platform=mode==='metro'&&lineLabel(endStation)===target.kind
  const rail=mode==='metro'&&(platform||startStation!==endStation||zone==='link')
  const onRail=rail&&aboard
  const entry=surfaceOpen(startStation)?exit(startStation,p):null
  const out=surfaceOpen(endStation)?exit(endStation,dest,true):null
  const start=aboard&&!onRail?KyivGeo.metres(...Podil.exitFor(station)):p
  const pairs=rail?[onRail?null:[start,at(entry)],platform?null:[at(out),dest]]:[[start,dest]]
  const request={serial:++serial,origin:osmIndex.bounds,pairs:pairs.filter(Boolean),portals:passages}
  active={target,mode,rail,platform,pairs,from:startStation,to:endStation,entry,out,paths:[],cursor:0,leg:onRail?1:0,status:'pending',created:state.clock,origin:p,serial}
  selected=rail?(onRail?endStation:startStation):endStation
  goal=null;lastTick=-1;hudAt=-1;planError=''
  if(!request.pairs.length)return accept({serial,paths:[]})
  if(local)return locally(request)
  try{
   if(!worker){
    worker=new Worker('router.js')
    worker.onmessage=e=>accept(e.data)
    worker.onerror=()=>{worker?.terminate();worker=null;if(active)locally(latest)}
   }
   latest=request;worker.postMessage(request)
  }catch{locally(request)}
 }
 let latest,local,loading
 function locally(request){
  loading??=new Promise((resolve,reject)=>{
   const tag=document.createElement('script')
   tag.src='osm/walk.js';tag.onload=resolve;tag.onerror=reject;document.head.append(tag)
  })
  loading.then(()=>{
   if(request.serial!==serial)return
   local??=createRouter(walkPack,request.origin,request.portals)
   accept(local(request))
  }).catch(()=>{
   loading=null
   if(active&&request.serial===serial){active.status='error';planError='Навігація недоступна'}
  })
 }
 function accept({serial:id,paths}){
  if(id!==serial||!active)return
  if(!paths){active.status='error';planError='Немає доступного шляху. Оберіть інше місце';return}
  const result=paths.slice()
  paths=active.pairs.map((pair,i)=>pair?result.shift():[[...stops[i?active.to:active.from],0,null]])
  active.paths=paths.map(points=>{
   let m=0
   for(let j=points.length-1;j>=0;j--){
    if(j+1<points.length)m+=gap(points[j],points[j+1])
    points[j][4]=m
   }
   points.tiles=[]
   for(let i=0;i<points.length;i+=64){
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
    for(let j=i;j<Math.min(i+65,points.length);j++){
     const [x,y]=points[j];l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
    }
    points.tiles.push([l,t,r,b])
   }
   return points
  })
  const last=paths.at(-1).at(-1)
  active.end=last.slice(0,2)
  active.status='ok';lastTick=-1
 }
 function recalc(){if(active)build(active.target,active.mode)}
 function floorTarget(){return active?.target.floor||1}
 function store(){return places.find(v=>v.key===active?.target.key)}
 function transition(){
  if(!active)return
  const a=active;a.arrived=false
  if(zone==='hall'&&a.rail&&station!==a.from&&a.leg===0){recalc();return}
  if(zone==='hall'&&a.rail&&station===a.from&&a.leg===0){a.leg=1;selected=a.to}
  if(zone==='street'){
   if(a.rail&&!a.platform&&station===a.to&&a.leg===1)build(a.target,'walk')
   else recalc()
  }
  if(zone==='platform'&&a.rail&&station!==a.from&&station!==a.to)recalc()
 }
 function preferredExit(id){
  if(active?.rail&&active.to===id&&active.leg===1)return active.out.at
  return Podil.exitFor(id)
 }
 function passage(){
  const path=active?.paths[0]||[]
  for(let i=active?.cursor||0;i<path.length;i++){
   const link=path[i][3]
   if(link)return {index:i,group:Arcade.groups[link[0]],inlet:Arcade.groups[link[0]].doors[link[1]],outlet:Arcade.groups[link[0]].doors[link[2]]}
  }
 }
 function accessDoor(){
  const osm=active?.target.door
  if(osm)for(const group of Arcade.groups){
   const inlet=group.doors.find(d=>d.osm===osm)
   if(inlet)return {group,inlet,outlet:inlet}
  }
 }
 function street(){
  const a=active,path=a.paths[0],p=pos()
  const start=a.cursor
  let best=Infinity,idx=start
  for(let i=Math.max(0,start-3);i<Math.min(path.length,start+34);i++){
   if(i>start&&path[i][3])break
   const d=gap(path[i],p)
   if(d<best){best=d;idx=i}
  }
  if(best>11&&state.clock-a.created>.85){recalc();return 'Оновлюємо маршрут…'}
  a.cursor=idx
  const next=path[idx+1],here=path[idx]
  a.left=here[4]+best
  if(next?.[3]&&best<5){
   const door=passage()?.inlet
   return 'Увійдіть у підземний перехід'+(door?' · '+door.label:'')
  }
  if(!next&&best<4||gap(p,path.at(-1))<3.6){
   if(a.rail)return (gap(p,at(a.entry))<3.86?'Увійдіть до метро · ':'Підійдіть до входу · ')+names[a.from]
   const v=store()
   if(v&&gap(p,a.target.point)>=3.99)return 'Підійдіть до дверей · '+v.name
   if(v)return isOpen(v)?'Увійдіть · '+v.name:'Зачинено · '+hours(v)
   if(a.target.door)return 'Увійдіть у підземний перехід'
   a.arrived=true;return 'Ви прибули до місця призначення'
  }
  a.arrived=false
  if(next?.[2]===2||here[2]===2)return 'Перейдіть дорогу на переході'
  if(next?.[2]>=13)return 'Пропустіть автомобілі перед переходом'
  const look=path[Math.min(idx+3,path.length-1)]
  const arrow='→↘↓↙←↖↑↗'[(Math.round(Math.atan2(look[1]-p[1],look[0]-p[0])*4/Math.PI)+8)%8]
  for(let i=idx+1;i<path.length&&i<idx+57;i++){
   const d=Math.round(here[4]-path[i][4])
   if(path[i][3])return arrow+' До підземного переходу · '+d+' м'
   if(i<idx+2||i+5>=path.length)continue
   const u=path[Math.max(0,i-5)],v=path[i],w=path[i+5]
   const x=v[0]-u[0],y=v[1]-u[1],dx=w[0]-v[0],dy=w[1]-v[1]
   const angle=Math.atan2(x*dy-y*dx,x*dx+y*dy)
   if(Math.abs(angle)>1.05)return arrow+' Через '+d+' м поверніть '+(angle>0?'праворуч':'ліворуч')
  }
  return arrow+' '+(a.rail?'Прямуйте до станції «'+names[a.from]+'»':a.target.name)
 }
 function indoorTarget(){
  const a=active
  if(!a||a.arrived||zone==='street')return
  const stopHere=nextGoal(station,a.to)
  const leave=!a.rail||station===a.to&&!a.platform
  if(ride)return [portals.reduce((x,y)=>Math.abs(x-player.x)<Math.abs(y-player.x)?x:y),20*ride.dir*doorSide(station)]
  if(zone==='link')return [Link.side(a.to)*1110,75]
  if(zone==='platform'&&a.rail&&station===stopHere&&station!==a.to)return [Link.portal(station)-80,70]
  if(zone==='rotunda')return station===37?[0,20]:[100,leave?-123:123]
  if(zone==='platform'&&station===30&&(leave||heading(station,stopHere)*player.y>0))return [100,Math.sign(player.y)*330]
  if(zone==='platform')return leave?[100,player.y<0?-86:86]:[-135,-boardingY(station)*heading(station,stopHere)]
  if(zone==='hall'){
   if(!a.rail&&station===8&&player.y>0&&(passage()||accessDoor())?.group.k===2)return [315,352]
   if(leave)return player.y<0?[0,-60]:[0,384]
   if(player.y<0)return [station===30?100*heading(station,stopHere):100,-214]
   return !surfaceOpen(station)||tickets?[0,60]:[154,215]
  }
  if(venue.kind==='passage'){
   const leg=passage(),d=leg?.group===venue?leg.outlet:nearest(venue.doors,a.target.point)
   return [d.x,-80]
  }
  if(venue===store()&&floorNo!==floorTarget()||venue!==store()&&floorNo>1)return [venue.building&&venue.kind==='home'?(floorNo===1?188:-188):0,-bounds[1]+137]
  if(floorNo===1&&venue.link&&(passage()||accessDoor())?.inlet.osm===venue.link)return [0,280]
  return [0,bounds[1]-65]
 }
 // Reverse flood field shared by successive player positions on the same floor.
 let field
 function indoorPath(){
  const target=indoorTarget()
  if(!target||seat||active.status!=='ok')return []
  const step=10,w=Math.ceil(bounds[0]/step),h=Math.ceil(bounds[1]/step),cols=w*2+1
  const key=(x,y)=>(Math.round(y/step)+h)*cols+Math.round(x/step)+w
  const point=k=>[(k%cols-w)*step,(Math.floor(k/cols)-h)*step]
  const end=key(...target)
  if(field?.scene!==objects||field.end!==end){
   const next=new Int32Array(cols*(2*h+1)).fill(-1)
   const queue=[]
   for(let r=0;!queue.length&&r<4;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const k=end+j*cols+i
    if(!blocked(...point(k))&&gap(point(k),target)<35){queue.push(k);next[k]=k}
   }
   for(let i=0;i<queue.length;i++){
    const k=queue[i]
    for(const n of [k-1,k+1,k-cols,k+cols]){
     if(next[n]!==-1)continue
     if(blocked(...point(n))){next[n]=-2;continue}
     next[n]=k;queue.push(n)
    }
   }
   field={scene:objects,end,next}
  }
  const {next}=field,at=key(player.x,player.y)
  const near=[at,at+1,at-1,at+cols,at-cols,at-cols-1,at-cols+1,at+cols-1,at+cols+1]
  let k=near.find(i=>next[i]>=0)
  if(k===undefined)return []
  const path=[]
  while(next[k]!==k){path.push(point(k));k=next[k]}
  path.push(point(k))
  return path
 }
 function instruction(){
  const a=active
  if(!a)return ''
  if(a.status==='pending')return 'Прокладаємо маршрут…'
  if(a.status==='error')return planError
  if(zone==='street')return street()
  if(insideCity()){
   const leg=passage()
   if(venue.kind==='passage'){
    if(a.target.door&&venue.doors.some(d=>d.osm===a.target.door)){a.arrived=true;return 'Ви прибули до місця призначення'}
    const d=leg?.group===venue?leg.outlet:nearest(venue.doors,a.target.point)
    return (Math.abs(player.x-d.x)<90?'↑ ':player.x<d.x?'→ ':'← ')+'Вихід · '+d.label
   }
   a.arrived=false
   if(venue===store()){
    if(floorNo===floorTarget()){a.arrived=true;return 'Ви прибули до місця призначення'}
    return (venue.building&&venue.kind==='home'?'↑ Сходи · ':'↑ Ліфт або сходи · ')+floorTarget()+' поверх'
   }
   if(venue.link&&(leg||accessDoor())?.inlet.osm===venue.link&&floorNo===1)return '↑ Увійдіть у підземний перехід'
   return floorNo>1?(venue.building&&venue.kind==='home'?'↑ Сходи · 1 поверх':'↑ Ліфт · 1 поверх'):'↓ Вийдіть на вулицю'
  }
  if(zone==='link')return (Link.side(a.to)<0?'← ':'→ ')+lineLabel(junction(a.to))+' · '+names[junction(a.to)]
  if(ride){
   const direction=names[endOf(station,ride.dir)],stop=a.rail?nextGoal(station,a.to):station
   if(ride.s===stop&&doorsOpen(ride))return seat?'Встаньте та прямуйте до дверей':'Вийдіть на станції «'+names[stop]+'»'
   if(!a.rail||heading(ride.s,stop)*ride.dir<=0&&ride.s!==stop)return 'Вийдіть на найближчій станції та змініть напрямок'
   return 'До «'+direction+'» · вихід на «'+names[stop]+'»'
  }
  const stopHere=nextGoal(station,a.to)
  const leave=!a.rail||station===a.to&&!a.platform
  if(zone==='platform'){
   if(a.platform&&station===a.to){a.arrived=true;return 'Ви прибули · '+names[station]}
   if(a.rail&&station===stopHere&&station!==a.to)return (player.x<Link.portal(station)?'→ ':'← ')+'Перехід на '+interchanges[station].line+' · '+interchanges[station].to
   if(!leave&&station===30&&heading(station,stopHere)*player.y>0)return 'Сходами через вестибюль до іншої колії'
   if(leave&&(station>=30&&station<=35))return 'Сходами до вестибюля'
   if(leave)return 'Підніміться до вестибюля · ескалатор у центрі'
   const dir=heading(station,stopHere)
   const info=boardInfo(station,dir)
   return (info.at&&doorsOpen(info.at)?'Сідайте в поїзд':'Колія '+(dir>0?1:2))+' у напрямку «'+info.dest+'»'
  }
  if(zone==='rotunda')return station===37?'↓ До кас і поїздів':leave?'Другий ескалатор ↑ до виходу':'Другий ескалатор ↓ до поїздів'
  if(!a.rail&&station===8&&player.y>0&&(passage()||accessDoor())?.group.k===2)return "Увійдіть у підземний перехід праворуч"
  if(leave)return player.y<0?'Пройдіть через турнікети до виходу':'↓ Скористайтеся виходом зі станції'
  if(player.y>0&&!surfaceOpen(station))return '↑ До поїздів через турнікети'
  return player.y<0?((station>=30&&station<=35)?'↑ Сходами на платформу':'↑ Спустіться на платформу'):tickets?'↑ Прикладіть квиток до турнікета':'Купіть квиток у касі або терміналі'
 }
 function estimate(){
  const a=active
  if(!a||a.status!=='ok')return ''
  if(a.arrived)return '0 м'
  let walk=(a.leg?0:a.left??a.paths[0][0][4])+(a.rail?a.paths[1][0][4]:0)
  let meters=0,seconds=0
  if(!ride)walk+=Math.max(0,indoorPath().length-1)*10/KyivGeo.scale
  if(a.rail){
   const speed=running?220:138
   const first=zone==='link'?junction(a.to):ride?ride.s:a.leg?station:a.from
   let access=(a.leg?Math.max(0,indoorPath().length-1)*10/KyivGeo.scale:a.left??a.paths[0][0][4])*KyivGeo.scale/speed
   if(twinIncline(first)&&!ride&&zone!=='platform')access+=zone==='rotunda'?12:22
   if(zone==='link'){seconds+=1.35+Link.portal(first)/speed}
   function segment(i,to,train){
    const dir=heading(i,to),line=lineOf(i)
    if(!dir)return
    if(!train||train.dir!==dir){
     let wait=Infinity
     for(const t of line.fleet){
      let arrival=arrivals.get(platformKey(i,dir))-t.leg.start-t.t-access-seconds
      arrival+=line.period*Math.ceil((-stations[i].dwell+1.6-arrival)/line.period)
      wait=Math.min(wait,arrival+stations[i].dwell)
     }
     seconds+=wait
    }else if(train.leg.kind==='stop')seconds+=train.leg.duration-train.t
    for(;i!==to;i=along(i,dir)){
     const leg=runIndex.get(platformKey(i,dir))
     const moving=train?.leg===leg
     meters+=leg.m-(moving?train.distance:0)
     seconds+=leg.duration-(moving?train.t:0)+(along(i,dir)===to?0:stations[along(i,dir)].dwell)
    }
   }
   let from=first,train=ride
   for(const edge of metroIndex.path(first,a.to)){
    segment(from,edge.from,train)
    const length=edge.link.length+Link.portal(edge.to)+(from===edge.from&&!train?0:Link.portal(edge.from))
    seconds+=length/speed+2.7
    meters+=length/KyivGeo.scale
    from=edge.to;train=null
   }
   segment(from,a.to,train)
  }
  seconds+=walk*KyivGeo.scale/(running?220:138)
  return ((meters+walk)>1000?((meters+walk)/1000).toFixed(1)+' км':Math.round(meters+walk)+' м')+' · ≈ '+timeText(seconds)
 }
 function tick(){
  if(lastZone!==zone){transition();lastZone=zone;lastTick=-1}
  if(!active)return
  if(lastTick>state.clock&&lastTick-state.clock<.21)return
  lastTick=state.clock+.15
  const line=instruction()
  $('guide').hidden=false;$('guideText').textContent=line
  $('guideTime').textContent=estimate()
 }
 function trail(){
  const a=active
  if(zone!=='street'){
   const path=indoorPath()
   for(let i=1;i<path.length;i+=2)ellipse(...path[i],4,4,'#ff912a')
   return
  }
  if(!a||a.status!=='ok'||a.leg||a.arrived)return
  const path=a.paths[0]
  for(let i=a.cursor;i<Math.min(a.cursor+55,path.length);i++){
   if(i>a.cursor&&path[i][3])break
   const [x,y]=KyivGeo.world(path[i])
   ellipse(x,y,6,6,'#87400d');ellipse(x,y,4.7,4.7,'#ff942c')
  }
 }
 return {get active(){return active},stops,railPath,indoorPath,indoorTarget,location,exit,at,build,cancel,reset,tick,trail,preferredExit,passage,accept,
  get facing(){return facing},turn(a){facing=a}}
})()
