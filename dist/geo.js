// All OSM data uses one Kyiv tangent plane. World units per metre.
const KyivGeo=(()=>{
 const scale=16,ox=2136,oy=24300,[lng,lat]=osmIndex.origin,[kx,ky]=osmIndex.units
 const world=([x,y])=>[ox+x*scale,oy+y*scale],metres=(x,y)=>[(x-ox)/scale,(y-oy)/scale]
 function project(longitude,latitude){return world([(longitude-lng)*kx,(lat-latitude)*ky])}
 function inverse(x,y){const [u,v]=metres(x,y);return [lng+u/kx,lat-v/ky]}
 // Both canvases and the save validator share the importer's playable outline.
 const limit=new Path2D(),boundary=new Path2D(),edges=new Map(),borderCells=new Set()
 const rings=osmIndex.outline?[osmIndex.outline,...(osmIndex.islands||[])]:(osmIndex.bands||[osmIndex.bounds]).map(([l,t,r,b])=>[[l,t],[r,t],[r,b],[l,b],[l,t]])
 // Clip the joined OSM boundary outside a padded viewport. The artificial
 // closing edges stay outside the canvas. Never use this path for collision.
 let clip
 function visibleBoundary(l,t,r,b){
  if(clip&&l>=clip.l&&t>=clip.t&&r<=clip.r&&b<=clip.b)return clip.path
  const path=new Path2D()
  clip={l:l-85,t:t-85,r:r+85,b:b+85,path}
  for(let points of rings){
   for(const [axis,edge,sign] of [[0,clip.l,1],[0,clip.r,-1],[1,clip.t,1],[1,clip.b,-1]]){
    if(!points.length)break
    const out=[]
    let a=points.at(-1),inside=(a[axis]-edge)*sign>=0
    for(const z of points){
     const next=(z[axis]-edge)*sign>=0
     if(next!==inside){
      const f=(edge-a[axis])/(z[axis]-a[axis])
      out.push([a[0]+f*(z[0]-a[0]),a[1]+f*(z[1]-a[1])])
     }
     if(next)out.push(z)
     a=z;inside=next
    }
    points=out
   }
   if(points.length<3)continue
   path.moveTo(...world(points[0]))
   for(let i=1;i<points.length;i++)path.lineTo(...world(points[i]))
   path.closePath()
  }
  return path
 }
 for(const ring of rings){
  limit.moveTo(...ring[0]);boundary.moveTo(...world(ring[0]))
  for(let i=1;i<ring.length;i++){
   const [x,y]=ring[i-1],[u,v]=ring[i]
   limit.lineTo(u,v);boundary.lineTo(...world(ring[i]))
   for(let a=Math.floor(Math.min(x,u)/125);a<=Math.floor(Math.max(x,u)/125);a++)
    for(let b=Math.floor(Math.min(y,v)/125);b<=Math.floor(Math.max(y,v)/125);b++)borderCells.add(a+'/'+b)
   if(y===v)continue
   for(let j=Math.floor(Math.min(y,v)/32);j<=Math.floor(Math.max(y,v)/32);j++){
    if(!edges.has(j))edges.set(j,[])
    edges.get(j).push([x,y,v,(u-x)/(v-y)])
   }
  }
  limit.closePath();boundary.closePath()
 }
 function touches(l,t,r,b){
  if((r-l)*(b-t)>2500000)return true
  for(let i=Math.floor(l/125);i<=Math.floor(r/125);i++)
   for(let j=Math.floor(t/125);j<=Math.floor(b/125);j++)if(borderCells.has(i+'/'+j))return true
  return false
 }
 // The outline is immutable. Only cells touched by its edges need a ray test.
 const interior=new Map()
 function contains(x,y){
  const cell=Math.floor(x/125)+'/'+Math.floor(y/125)
  const known=interior.get(cell)
  if(known!==undefined)return known
  let inside=false
  for(const [a,t,b,m] of edges.get(Math.floor(y/32))||[]){
   if((t>y)!==(b>y)&&x<a+(y-t)*m)inside=!inside
  }
  if(!borderCells.has(cell)&&interior.size<12000)interior.set(cell,inside)
  return inside
 }
 function component([x,y]){
  return rings.slice(1).findIndex(ring=>{
   let hit=false
   for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[u,v]=ring[i]
    if((b>y)!==(v>y)&&x<a+(y-b)*(u-a)/(v-b))hit=!hit
   }
   return hit
  })+1
 }
 return {visibleBoundary,component,scale,world,metres,project,inverse,contains,touches,limit,boundary}
})()
const Podil=(()=>{
 const {scale:S,world,metres,inverse}=KyivGeo,meta=osmIndex
 const [L,T,R,B]=meta.bounds,[west,north]=world([L,T]),[east,south]=world([R,B])
 const inBand=y=>y>=north&&y<south
 const exits=meta.exits.map(([id,x,y,u,v,station=5])=>({id,station,at:world([u,v]),pin:world([x,y])}))
 // Existing OSM entrance nodes and nearest cleared 2 m grid landings.
 for(const [id,x,y,u,v] of meta.closed)exits.push({id,station:18,at:world([u,v]),pin:world([x,y])})
 for(const [id,x,y,u,v] of [[1297629651,177.67,2268.95,178,2270],[1297629664,240.66,2284.36,242,2284],[1297629744,235.44,2306.49,236,2306],[2705686410,206.35,2299.11,206,2300],[4087901981,171.64,2290.39,172,2290]])
  exits.push({id,station:19,at:world([u,v]),pin:world([x,y])})
 const doors=new Map([[255368753,20],[1302493955,21],[1302493986,21],[7625853987,22],[7625853988,22],[3080215266,23],[3109221972,23],[1328523810,24],[1798189702,24],[1798189704,24],[2028869476,24]])
 for(const [id,x,y,u,v] of meta.redAccess){
  exits.push({id,outOnly:[1727103251,1727103255,1793734139,9872205231,9876721735,1302493955,7625853988,3109221972].includes(id),inOnly:[1011176934,1670473289,1152597360,9872205234,9876721734,1302493986,7625853987,3080215266].includes(id),station:doors.get(id)??meta.redDoors[id],at:world([u,v]),pin:world([x,y])})
 }
 // OSM subway entrance nodes on the existing walkable surface only.
 for(const [id,station,lon,lat,u,v] of [
  [3541551451,39,30.5135285,50.4484644,-110,1932],[1662636989,39,30.5139657,50.448067,-76,1978],
  [581314064,40,30.5209747,50.4378584,418,3114],[581314048,40,30.5206007,50.4380583,392,3092],
  [581314087,40,30.5211484,50.4381214,430,3086],[581314178,40,30.5208038,50.438359,406,3058]
 ])exits.push({id,station,pin:KyivGeo.project(lon,lat),at:world([u,v])})
 for(let i=25;i<stations.length;i++){
  exits.filter(e=>e.station===i).sort((a,b)=>a.at[0]-b.at[0]||a.at[1]-b.at[1]).forEach((e,j)=>e.number=j+1)
 }
 // One-way doors can be on opposite banks of the same interchange.
 function exitFor(id){
  const at=lastExit.station===id?lastExit.at:entrances[id]
  const available=exits.filter(e=>e.station===id&&!e.inOnly)
  return available.reduce((a,b)=>dist(...a.at,...at)<=dist(...b.at,...at)?a:b).at
 }
 const main=exits.find(e=>e.id===1175709114)||exits[0],coffee=world(meta.cafe.slice(2))
 const firstExit=new Map()
 for(const e of exits)if(!e.outOnly&&!firstExit.has(e.station))firstExit.set(e.station,e)
 firstExit.set(5,main)
 const central=exits.find(e=>e.id===4898192058)
 if(central)firstExit.set(7,central)
 for(const [id,e] of firstExit)entrances[id]=e.at
 function nearest(y){
  let closest=Infinity,result=5
  for(const e of exits){
   const d=dist(player.x,y,...e.at)
   if(d<closest){closest=d;result=e.station}
  }
  return result
 }
 // Align the boundary with Math.floor(y / 250), including exact negative multiples.
 const strip=y=>y>=1000?-Math.floor(y/1000):clamp(Math.ceil(-y/1000)-1,0,Math.max(6,Math.ceil(-T/1000)-1))
 const shops=(meta.shops||[]).map(([osm,id,kind,name,a,b,x,y,building,levels],key)=>{
  const at=world([x,y]),pin=world([a,b])
  const color=kind==='mall'?(name.endsWith('Berry')?'#963769':'#985d16'):({market:'#265783',home:'#48665b',coffee:'#774432',pharmacy:'#14705d'})[kind]
  const v={osm,id,name,kind,at,pin,x:at[0],y:at[1],door:at[1]-42,color,key:key<7?key:key>=13&&key<17?key-5:key>=26&&key<30?key-14:places.length,open:['pharmacy','home'].includes(kind)?0:kind==='mall'?10:7,close:['pharmacy','home'].includes(kind)?24:22,floors:['mall','home'].includes(kind)?3:1}
  if(id>=9){
   if(v.key<16){
    const original=places[v.key]
    byRow.delete(original.row)
    if(kind==='mall')Object.assign(v,{color:original.color,close:original.close,open:original.open})
   }
   if(kind==='terminal'||kind==='expo'){
    v.color=kind==='terminal'?'#21556a':'#887046'
    v.open=kind==='terminal'?0:9;v.close=kind==='terminal'?24:20
   }
  }else if(id>=6){
   if(kind==='mall')v.color=name.startsWith('Globus')?'#126478':'#794937'
   if(name.startsWith('Globus'))v.link=osm
   if(key<17)byRow.delete(places[v.key].row)
  }
  if(building){
   const variant=osm%3
   if(key>=79){
    v.central=id<30;v.eastern=id>=30
    v.color=({food:'#975322',theatre:'#8c2839',museum:'#3f6563',railHall:'#684931',southHall:'#20657a'})[kind]||v.color
    if(v.eastern){
     v.color=({hotel:'#25567a',bazaar:'#a85624',shop:'#457173',books:'#943d38',burger:'#92392e',library:'#416858'})[kind]||v.color
     if(kind==='hotel'){v.open=0;v.close=24}
    }
    if(kind==='southHall'||kind==='railHall'){v.open=0;v.close=24}
   }
   const paints={mall:['#9c3842','#276171','#273955'],market:['#276540','#255b97','#a44720'],coffee:['#7c422f','#296454','#4b3648'],shop:['#266381','#907034','#534575']}
   Object.assign(v,{building,variant,floors:levels,color:paints[kind]?.[variant]||({burger:'#962c27',books:'#694260',library:'#525074',post:'#ad3030',tech:'#315579'})[kind]||v.color})
  }
  places[v.key]=v
  return v
 })
 Object.assign(places[7],{id:5,x:coffee[0],y:coffee[1],door:coffee[1]-42})
 let lastExit=main,active=false,debug=false,net=null,visible=[],centerKey='',nav=null,frameTime=0,fps=0,last=0
 const cache=new Map(),pending=new Map(),known=new Set(meta.keys),errors=new Map()
 let groundRails=[],raisedPaths=[],buildings=new Map(),loading=false,dirty=false
 let wanted=new Set(),current=new Set()
 const key=(x,y)=>Math.floor(x/250)+'_'+Math.floor(y/250)
 // Duplicate OSM references share one Path2D only while their chunks are resident.
 const shapes=new Map()
 function acquire(feature){
  const key=feature[0]+':'+feature[1]
  let entry=shapes.get(key)
  if(!entry)shapes.set(key,entry={shape:osmShape(feature),users:0})
  entry.users++
  return entry.shape
 }
 function evict(k){
  const block=cache.get(k)
  if(Array.isArray(block))for(const o of block){
   const key=o.kind+':'+o.id
   if(!--shapes.get(key).users)shapes.delete(key)
  }
  cache.delete(k)
 }
 function release(){
  podilFrame=null;viewport=roadLabel=null
  groundRails=[];raisedPaths=[];buildings.clear();shapes.clear();cache.clear();visible=[];net=nav=null;centerKey='';wanted.clear();current.clear()
  geoTraffic.reset()
 }
 function load(k){
  if(cache.has(k)||pending.has(k)||performance.now()<(errors.get(k)||0))return
  const started=performance.now(),tag=document.createElement('script')
  tag.src='osm/'+k+'.js';tag.async=true
  tag.onload=tag.onerror=()=>{if(cache.has(k))FrameStats.loaded(performance.now()-started);pending.delete(k);tag.remove();if(!cache.has(k)&&wanted.has(k)){Comfort.record('Чанк не завантажено · '+k);errors.set(k,performance.now()+1200);centerKey=''}}
  pending.set(k,tag);document.head.append(tag)
 }
 function receive(k,data){
  if(!wanted.has(k))return
  errors.delete(k)
  if(k.startsWith('network')){
   const mask=new Uint8Array(data.w*data.h)
   let p=0
   for(let j=0;j<data.mask.length;j+=2){const n=data.mask[j+1];mask.fill(data.mask[j],p,p+n);p+=n}
   data.mask=mask;net=data;nav=null;geoTraffic.init(data)
   cache.set(k,true)
  }else{
   if(cache.has(k))evict(k)
   cache.set(k,data.map(acquire));dirty=true;if(!loading&&k===centerKey)rebuild()
  }
 }
 function rebuild(){
  dirty=false
  const unique=new Map()
  for(const k of current)for(const o of cache.get(k)||[])unique.set(o.kind+o.id,o)
  buildings.clear()
  for(const o of unique.values())if(o.solid){
   for(let i=Math.floor((o.l-10)/512);i<=Math.floor((o.r+10)/512);i++)for(let j=Math.floor((o.u-10)/512);j<=Math.floor((o.b+10)/512);j++){
    const id=i+'/'+j
    if(!buildings.has(id))buildings.set(id,[])
    buildings.get(id).push(o)
   }
  }
  visible=[...unique.values()].sort((a,b)=>a.order-b.order)
  groundRails=visible.filter(o=>o.kind==='rail'&&o.h==='rail'&&!o.level)
  raisedPaths=visible.filter(o=>o.kind==='path'&&o.level)
 }
 function update(){
  const near=zone==='street'&&player.y>north-1500&&player.y<south+1500
  if(!near){if(active)clearStreet();if(centerKey)release();active=false;return}
  const [x,y]=metres(player.x,player.y),id=key(x,y)
  if(active!==inBand(player.y)){clearStreet();nav=null}
  active=inBand(player.y)
  if(id===centerKey){
   if(dirty)rebuild()
   if(errors.size)for(const k of wanted)load(k)
   return
  }
  const network='network'+(meta.bands&&strip(y)||'')
  if(!cache.has(network)&&net){net=nav=null;geoTraffic.reset()}
  centerKey=id;current=new Set();wanted=new Set([network])
  const a=Math.floor(x/250),b=Math.floor(y/250)
  for(let n=0;n<=1;n++)for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const k=(a+i)+'_'+(b+j)
   if(known.has(k)){wanted.add(k);current.add(k)}
  }
  for(const k of cache.keys())if(!wanted.has(k))evict(k)
  loading=true;try{for(const k of wanted)load(k)}finally{loading=false}
  rebuild()
 }
 function blocked(x,y){
  const p=metres(x,y)
  if(!KyivGeo.contains(...p))return true
  if(!cache.has(key(...p)))return true
  // Stop at ground-level railway tracks. Keep mapped raised crossings and tunnels open.
  if((p[0]>-2950&&p[0]<-1190&&p[1]>2240&&p[1]<3450)||p[0]>5100){
   const nearby=o=>x>=o.l-70&&x<=o.r+70&&y>=o.u-70&&y<=o.b+70
   if(groundRails.some(o=>nearby(o)&&o.distance(x,y)<19)&&
     !raisedPaths.some(o=>nearby(o)&&o.distance(x,y)<68)&&
     !meta.stationCrossings.some(([u,v])=>Math.hypot(u-p[0],v-p[1])<5.5))return true
  }
  for(const o of buildings.get(Math.floor(x/512)+"/"+Math.floor(y/512))||[]){
   if(!o.solid||x<o.l-10||x>o.r+10||y<o.u-10||y>o.b+10)continue
   if(o.hit(x,y))return true
  }
  return false
 }
 function action(){
  for(const e of exits)if(dist(player.x,player.y,...e.at)<62){
   if(e.outOnly)return ['Лише вихід · Вхід поруч',()=>Journey.build({name:'Вхід · '+names[e.station],point:metres(...entrances[e.station]),station:e.station},'walk')]
   const [label,fn]=travel('Увійти · '+names[e.station],'hall',0,345,.32,e.station)
   return [label,()=>{lastExit=e;fn()}]
  }
  const shop=shops.reduce((near,v)=>dist(player.x,player.y,...v.at)<(near?dist(player.x,player.y,...near.at):64)?v:near,null)
  if(shop){
   if(shop.link&&!isOpen(shop))return Arcade.down(shop.link)
   if(!isOpen(shop))return ['Зачинено · '+hours(shop),()=>showToast(statusOf(shop))]
   return doorTravel('Увійти · '+shop.name,'inside',0,venueSize(shop)[1]-74,shop.id,shop)
  }
  const other=Arcade.street()
  if(other)return other
  const v=places[7]
  if(dist(player.x,player.y,...coffee)<64)return isOpen(v)?doorTravel('Увійти · '+v.name,'inside',0,venueSize(v)[1]-74,5,v):['Зачинено',()=>showToast(statusOf(v))]
  const bench=visible.find(o=>o.kind==='bench'&&dist(player.x,player.y,o.l,o.u)<44)
  if(bench)return ['Сісти',()=>{seat=player;player={x:bench.l,y:bench.u}}]
 }
 function reset(){lastExit=main;nav=null}
 function target(){
  const id=selected??(station===lastStop?0:lastStop)
  if(goal===places[7])return [coffee,goal.name]
  if(goal?.at)return [goal.at,goal.name]
  return [entrances[id],names[id]]
 }
 function hint(){
  if(typeof Journey!=='undefined'&&Journey.active)return 'Виконуйте підказки маршруту'
  const [end,name]=target()
  if(end[1]===north&&dist(player.x,player.y,...end)<38)return '↑  '+name
  if(end[1]===south&&dist(player.x,player.y,...end)<38)return '↓  '+name
  if(!net)return 'Завантаження…'
  if(selected===null&&!goal){nav=null;return names[nearest(player.y)]+' · '+lineOf(nearest(player.y)).id}
  if(goal?.way&&dist(player.x,player.y,...end)<68)return 'Ви на місці · '+name
  const start=metres(player.x,player.y),finish=metres(...end)
  const j=strip(start[1]),dest=strip(finish[1])
  let local=finish
  if(meta.gates&&Math.abs(start[1]-finish[1])>600&&dest!==j){
   local=dest>j?meta.gates[5-j]?.[0]:meta.gates[6-j]?.[1]
   local??=finish
  }
  if(!nav||nav.strip!==j||nav.end!==end.toString()||dist(player.x,player.y,...(nav.path[0]||nav.start))>155){
   nav={strip:j,start:[player.x,player.y],end:end.toString(),path:osmRoute(net,start,local)}
  }
  while(nav.path.length>1&&dist(player.x,player.y,...nav.path[0])<27)nav.path.shift()
  const [x,y]=nav.path[0]||end
  const a=Math.round(Math.atan2(y-player.y,x-player.x)*4/Math.PI)
  return '→↘↓↙←↖↑↗'[(a+8)%8]+'  '+name+' · '+Math.round(dist(player.x,player.y,...end)/S)+' м'
 }
 let roadLabel,viewport
 function currentStreet(){
  if(roadLabel?.source===visible&&roadLabel.x===player.x&&roadLabel.y===player.y)return roadLabel.name
  let best=650,street=''
  for(const o of visible)if(o.kind==='road'&&o.name&&o.level>=0&&o.l<player.x+650&&o.r>player.x-650&&o.u<player.y+650&&o.b>player.y-650){
   const d=o.distance(player.x,player.y)+o.level*85
   if(d<best){best=d;street=o.name}
  }
  roadLabel={source:visible,x:player.x,y:player.y,name:street||names[nearest(player.y)]}
  return roadLabel.name
 }
 function hud(){
  const here=nearest(player.y)
  $('station').textContent=here<=2?'Оболонь':here===3?'Почайна':here<6?'Поділ':names[here]
  $('direction').textContent=currentStreet()
 }
 let riverMask,approach
 function bankContext(){
  if(!approach){
   approach=(meta.approachLandscape||[]).map(([kind,pts])=>{
    const shape=new Path2D()
    for(const point of pts)shape.lineTo(...world(point))
    return {shape,kind}
   })
  }
  if(!approach.length)return
  c.save()
  c.clip(approach[0].shape)
  for(const {kind,shape} of approach){
   if(kind==='wood'||kind==='bank'){
    c.fillStyle=kind==='bank'?'#9ea88e':'#749269';c.fill(shape)
   }
  }
  for(const {kind,shape} of approach){
   if(kind==='wood'||kind==='bank')continue
   const road=['primary','primary_link','service','residential'].includes(kind)
   c.strokeStyle=road?'#60696e':'#c9c4ac'
   c.lineWidth=kind==='primary'?144:road?72:31;c.stroke(shape)
  }
  c.restore()
 }

 function draw(){
  if(!centerKey)return
  const dx=width/camera.zoom/2+100,dy=height/camera.zoom/2+100
  const l=cam.x-dx,r=cam.x+dx,u=cam.y-dy,b=cam.y+dy
  if(u>south||b<north)return
  const edge=KyivGeo.touches(...metres(l,u),...metres(r,b))
  if(edge&&metres(r,b)[0]>=2800&&metres(l,u)[0]<=5350&&metres(r,b)[1]>=1300&&metres(l,u)[1]<=3190){
   if(metres(r,b)[0]>4800&&metres(l,u)[1]<2180)bankContext()
   if(!riverMask)riverMask=meta.crossing.water.concat(meta.east.water,meta.channelWater||[]).map(ring=>{
    const path=new Path2D()
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    for(const p of ring){
     const [x,y]=world(p);path.lineTo(x,y)
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
    }
    path.closePath()
    return {path,left,top,right,bottom}
   })
   c.fillStyle='#538ea6'
   for(const o of riverMask)if(o.left<=r&&o.right>=l&&o.top<=b&&o.bottom>=u)c.fill(o.path)
  }
  const localBoundary=edge&&KyivGeo.visibleBoundary(...metres(l,u),...metres(r,b))
  c.save();if(edge)c.clip(localBoundary)
  rect(l,u,r-l,b-u,'#c7c4b8')

  if(viewport?.source!==visible||viewport.l!==l||viewport.r!==r||viewport.u!==u||viewport.b!==b){
   viewport={source:visible,l,r,u,b,items:visible.filter(o=>o.r>l-145&&o.l<r+145&&o.u<b+145&&o.b>u-145)}
  }
  const seen=viewport.items
  osmPaint(seen,l,u,r,b,debug,visible)
  if(active)geoTraffic.draw(debug)
  if(station===23||nearest(player.y)===23){
   const [x,y]=KyivGeo.project(30.4480643,50.454705)
   if(x>l-125&&x<r+125&&y>u-82&&y<b+82){
    c.save();c.translate(x,y);c.rotate(.244)
    for(const d of [-1,1]){
     rect(d*69-43,-10,86,20,'#883e34')
     for(let j=-3;j<=3;j++)rect(d*69+j*11-3,-5,6,9,'#d7c1aa')
     rect(d*69-44,-11,88,3,ivoryRed)
    }
    plaque(0,-37,238,'Кіностудія ім. О. Довженка','#563733',ivoryRed,14)
    c.restore()
   }
  }
  if(!cache.has(key(...metres(cam.x,cam.y)))&&active)plaque(cam.x,cam.y+80,230,'Завантаження карти…')
  for(const o of seen)if(o.kind==='bazaar'&&o.name){
   const mx=(o.l+o.r)/2,my=(o.u+o.b)/2
   if(mx>l&&mx<r&&my>u&&my<b)plaque(mx,my,Math.max(164,o.name.length*9),o.name,'#713c30')
  }
  if(edge)c.restore()
  East.surface()
  // Surface road decks are painted after the street. Keep the two
  // pedestrian decks visible above them in their own OSM alignment.
  for(const o of seen)if(o.kind==='path'&&(o.seed===418131087||o.seed===43202195)){
   c.save()
   c.lineJoin='round'
   c.strokeStyle='#4b6269';c.lineWidth=101;c.stroke(o.path)
   c.strokeStyle='#e1ddc2';c.lineWidth=90;c.stroke(o.path)
   c.strokeStyle='#b8b8ac';c.lineWidth=75;c.stroke(o.path)
   c.strokeStyle='#f9f0c4';c.lineWidth=3;c.setLineDash([25,38]);c.stroke(o.path)
   c.restore()
  }
  if(edge){c.save();c.clip(localBoundary)}
  if(edge){c.save();c.strokeStyle='#405962';c.lineWidth=12;c.setLineDash([25,15]);c.stroke(localBoundary);c.restore()}
  Arcade.markers(l,u,r,b)
  for(const v of shops){
   const [x,y]=v.at
   if(x<l-120||x>r+120||y<u||y>b+90)continue
   if(v.id>=6){
    const lit=darkness()*Number(settings44.light>0&&isOpen(v))
    rr(x-59,y-35,118,22,3,'#263b44')
    for(let i=-3;i<=3;i++)rect(x+i*16-7,y-32,14,16,lit>.35?'#fff1c1':'#76a3b2')
    if(lit){c.save();c.globalAlpha=lit*.75;glow(x,y-25,126,'255,200,112');c.restore()}
    for(let j=0;j<12;j++)rect(x-60+j*10,y-19,10,7,j%2?v.color:'#f4e3bf')
   }
   rr(x-17,y-13,34,26,4,v.color,'#f9eed1',2)
   center('↳',x,y,18)
   plaque(x,y-48,Math.min(260,50+v.name.length*9),v.name,v.color)
   if(goal===v||dist(player.x,player.y,x,y)<165)plaque(x,y-81,178,statusOf(v),ink,'#f8daa3',11)
  }
  for(const e of exits){
   // Inside a covered concourse the reachable marker is at the exterior landing.
   const [x,y]=e.at
   if(x<l||x>r||y<u||y>b)continue
   rr(x-32,y-21,64,42,4,ink,'#e1d6b7',3)
   for(const side of [-1,1]){
    rect(x-30,y+side*16-2,60,4,'#939d9e')
    rect(x-30,y+side*16-2,60,1,'white')
   }
   rect(x-26,y-14,50,28,'#465461')
   for(let i=-4;i<=4;i++)rect(x+i*5,y-14,3,28,'hsl(205 8% '+(51+i*6)+'%)')
   if(e.station<25&&(e.outOnly||e.inOnly))plaque(x,y+30,78,e.outOnly?'Вихід':'Вхід',ink,ivoryRed,13)
   if(e.station===0){
    rr(x-41,y-28,82,16,5,'#973e33','#e0c3a2',2)
    for(let j=-35;j<=35;j+=10)rect(x+j,y-26,3,12,'#c87352')
   }else if(e.station<4){
    rect(x-32,y-23,64,6,'#467284')
    for(let i=-1;i<=1;i++)rect(x+i*29-2,y-22,4,43,'#acc4ca')
   }
   if(e.station>=25){
    plaque(x,y+36,84,(e.inOnly?'Вхід ':'Вихід ')+e.number,ink,gold,12)
   }
   if(e.station>=32&&e.station<=35){
    const s=stations[e.station]
    rect(x-42,y-26,84,12,s.trim)
    for(let j=-38;j<38;j+=13){
     const h=e.station===33?Math.round(11*Math.cos(j*.08)):0
     rect(x+j,y-22-h,12,11+h,s.stone)
     rect(x+j,y-10,11,22,e.station===35&&j%2?'#e7ab50':'#76b0ba97')
     rect(x+j,y-11,2,24,s.trim)
    }
   }else if(e.station===31){
    // Hydropark: pale projecting fascia, ribbon glazing and paired posts.
    rect(x-49,y-21,102,24,'#1b303c66')
    rr(x-52,y-26,104,15,3,'#d7cfb5','#fff5d5',2)
    for(let j=-46;j<46;j+=12){
     rect(x+j,y-24,10,11,'#94aaa4')
     rect(x+j,y-11,10,8,darkness()>.45?'#ffde95':'#407c82')
    }
    for(const j of [-44,-30,30,44]){
     rect(x+j-2,y-14,4,30,'#efe8cf')
     rect(x+j-3,y+14,6,3,'#716656')
    }
   }else if(e.station===30){
    rect(x-38,y-23,76,8,'#62a6ae');rect(x-34,y-16,68,31,'#70bfd873')
   }else if(e.station===28){
    rr(x-37,y-24,74,48,18,'#1386a28c','#125976',3)
    for(let i=-27;i<=27;i+=9)line(x+i,y-20,x+i,y+20,'#a4e7ef',2)
    rect(x-30,y-12,60,6,'#a8e7ff70')
   }else if(e.station>=25){
    for(const d of [-1,1]){
     rect(x-36,y+d*20-3,72,6,stations[e.station].trim)
     line(x-35,y+d*20,x+35,y+d*20,ivoryRed,1)
    }
   }
   rr(x-15,y-43,30,27,6,e.station>=38?'#167550':e.station>=18?'#ca2538':'#06845d','white',2);center('М',x,y-30,18)
  }
  const [x,y]=coffee
  const [doorX,doorY]=world(meta.cafe)
  c.save();c.translate(doorX,doorY);c.rotate(.78)
  rr(-43,-14,86,26,3,'#59331e')
  for(let i=0;i<8;i++)rect(-40+i*10,-12,10,20,i%2?'#fff4cd':'#b6533c')
  c.restore()
  plaque(x,y-82,193,'Подільська кав’ярня','#694431')
  plaque(x,y-52,166,statusOf(places[7]),ink,'#f8daa3',11)
  for(const [name,a,z] of meta.labels){
   const [x,y]=world([a,z])
   if(x>l&&x<r&&y>u&&y<b)plaque(x,y,250,name.includes('Могилян')?'Києво-Могилянська академія':name,ink,'#ffecbb',14)
  }
  if(goal?.way&&goal.at[0]>l&&goal.at[0]<r&&goal.at[1]>u&&goal.at[1]<b){
   const [x,y]=goal.at
   ellipse(x,y,16,16,'#237896');ellipse(x,y,8,8,'#e1faff')
   plaque(x,y-48,260,goal.name,'#185978')
  }
  if(active&&nav&&(selected!==null||goal)){
   for(let i=1;i<Math.min(16,nav.path.length);i++)ellipse(...nav.path[i],4,4,'#0d85c6')
  }
  if(debug)for(const k of current){
   const [x,y]=world(k.split('_').map(n=>n*250))
   c.strokeStyle='#ff5544';c.lineWidth=4;c.strokeRect(x,y,250*S,250*S)
  }
  c.restore()
 }
 let frameMs=0
 function stats(){
  const now=performance.now()
  if(!last){last=now;frameTime=0}else frameTime++
  $('osmCredit').hidden=!centerKey
  if(!frameTime||now-last<450)return
  frameMs=((now-last)/frameTime).toFixed(1);fps=Math.round(frameTime*1000/(now-last));last=now;frameTime=0
  const el=$('osmStats');el.hidden=!debug
  if(!debug)return
  el.textContent=Comfort.details()
 }
 $('devGeo').onchange=e=>debug=e.target.checked
 addEventListener('keydown',e=>{if(e.code==='F3'){e.preventDefault();$('devGeo').checked=debug=!debug}})
 return {lastId:()=>lastExit.id,restoreExit:id=>{lastExit=exits.find(e=>e.id===id)||main},currentStreet,nearest,shops,strip,exitFor,north,south,west,east,coffee,main,exits,reset,update,draw,stats,action,hint,hud,blocked,inBand,receive,
 get chunk(){return centerKey||'—'},get fps(){return fps},get frameMs(){return frameMs},
 get level(){return raisedPaths.find(o=>player.x>=o.l-35&&player.x<=o.r+35&&player.y>=o.u-35&&player.y<=o.b+35&&o.distance(player.x,player.y)<35)?.level||0},
 get active(){return active},get net(){return net},get list(){return visible},get exit(){return lastExit.at},get tiles(){return cache.size-(net?1:0)},get live(){return cache.size},get ready(){if(dirty)rebuild();return net&&[...current].every(k=>cache.has(k))}}
})()

// Weighted A* on precomputed clearance. Prefer surveyed footways and marked crossings.
function osmRoute(net,a,b){
 const {w,h,mask}=net,l=net.left??osmIndex.bounds[0],t=net.top??osmIndex.bounds[1]
 const pos=([x,y])=>clamp(Math.round((y-t)/2),0,h-1)*w+clamp(Math.round((x-l)/2),0,w-1)
 function snap(i){
  if(mask[i])return i
  for(let r=1;r<=16;r++)for(let d=-r;d<=r;d++){
   for(const j of [i+r*w+d,i-r*w+d,i+d*w+r,i+d*w-r])if(mask[j]&&Math.abs(i%w-j%w)<=r)return j
  }
  return i
 }
 const start=snap(pos(a)),end=snap(pos(b)),ex=end%w,ey=Math.floor(end/w)
 // One scratch buffer per loaded strip, reused when the player leaves the route.
 const scratch=net.scratch??={score:new Uint32Array(w*h),prev:new Int8Array(w*h)}
 const {score,prev}=scratch,heap=[]
 score.fill(0xffffffff)
 function push(i,g,p){
  if(g>=score[i])return
  prev[i]=p<0?0:p-i===w?2:p-i===-w?-2:p-i;score[i]=g
  const f=g+5*Math.hypot(i%w-ex,Math.floor(i/w)-ey)
  let k=heap.length
  while(k&&heap[(k-1)>>1].f>f){heap[k]=heap[(k-1)>>1];k=(k-1)>>1}
  heap[k]={i,g,f}
 }
 push(start,0,-1)
 while(heap.length){
  const {i,g}=heap[0],v=heap.pop()
  if(heap.length){
   let k=0
   while(k*2+1<heap.length){
    let j=k*2+1
    if(heap[j+1]?.f<heap[j].f)j++
    if(heap[j].f>=v.f)break
    heap[k]=heap[j];k=j
   }
   heap[k]=v
  }
  if(i===end){
   const path=[]
   for(let j=i;;){
    path.push(KyivGeo.world([l+j%w*2,t+Math.floor(j/w)*2]))
    if(j===start)break
    j+=Math.abs(prev[j])===2?prev[j]/2*w:prev[j]
   }
   return path.reverse()
  }
  if(score[i]<g)continue
  score[i]=0 // Weighted A* finalizes each cell once, even around long blocks.
  for(const d of [1,-1,w,-w]){
   const j=i+d
   if(mask[j]&&Math.abs(j%w-i%w)<=1)push(j,g+mask[j],i)
  }
 }
 return []
}
