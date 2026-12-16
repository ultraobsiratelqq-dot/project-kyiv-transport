// All OSM data uses one Kyiv tangent plane. World units per metre.
const KyivGeo=(()=>{
 const scale=16,ox=2136,oy=24300,[lng,lat]=osmIndex.origin,[kx,ky]=osmIndex.units
 const world=([x,y])=>[ox+x*scale,oy+y*scale],metres=(x,y)=>[(x-ox)/scale,(y-oy)/scale]
 function project(longitude,latitude){return world([(longitude-lng)*kx,(lat-latitude)*ky])}
 function inverse(x,y){const [u,v]=metres(x,y);return [lng+u/kx,lat-v/ky]}
 return {scale,world,metres,project,inverse}
})()
const Podil=(()=>{
 const {scale:S,world,metres,inverse}=KyivGeo,meta=osmIndex
 const [L,T,R,B]=meta.bounds,[west,north]=world([L,T]),[east,south]=world([R,B])
 const inBand=y=>y>=north&&y<south
 const exits=meta.exits.map(([id,x,y,u,v])=>({id,at:world([u,v]),pin:world([x,y])}))
 const main=exits.find(e=>e.id===1175709114)||exits[0],coffee=world(meta.cafe.slice(2))
 entrances[5]=main.at
 Object.assign(places[7],{id:5,x:coffee[0],y:coffee[1],door:coffee[1]-42})
 let lastExit=main,active=false,debug=false,net=null,visible=[],centerKey='',nav=null,frameTime=0,fps=0,last=0
 const cache=new Map(),pending=new Map(),known=new Set(meta.keys),errors=new Map()
 let buildings=new Map()
 let wanted=new Set(),current=new Set()
 const key=(x,y)=>Math.floor(x/250)+'_'+Math.floor(y/250)
 function release(){
  podilFrame=null
  buildings.clear();cache.clear();visible=[];net=nav=null;centerKey='';wanted.clear();current.clear()
  geoTraffic.reset()
 }
 function load(k){
  if(cache.has(k)||pending.has(k)||performance.now()<(errors.get(k)||0))return
  const tag=document.createElement('script')
  tag.src='osm/'+k+'.js';tag.async=true
  tag.onload=tag.onerror=()=>{pending.delete(k);tag.remove();if(!cache.has(k)&&wanted.has(k)){errors.set(k,performance.now()+1200);centerKey=''}}
  pending.set(k,tag);document.head.append(tag)
 }
 function receive(k,data){
  if(!wanted.has(k))return
  errors.delete(k)
  if(k==='network'){
   const mask=new Uint8Array(data.w*data.h)
   let p=0
   for(let j=0;j<data.mask.length;j+=2){const n=data.mask[j+1];mask.fill(data.mask[j],p,p+n);p+=n}
   data.mask=mask;net=data;geoTraffic.init(data)
   cache.set(k,true)
  }else{
   cache.set(k,data.map(osmShape));rebuild()
  }
 }
 function rebuild(){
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
 }
 function update(){
  const near=zone==='street'&&player.y>north-1500&&player.y<south+1500
  if(!near){if(active)clearStreet();if(centerKey)release();active=false;return}
  const [x,y]=metres(player.x,player.y),id=key(x,y)
  if(active!==inBand(player.y)){clearStreet();nav=null}
  active=inBand(player.y)
  if(id===centerKey){if(errors.size)for(const k of wanted)load(k);return}
  centerKey=id;current=new Set();wanted=new Set(['network'])
  const a=Math.floor(x/250),b=Math.floor(y/250)
  for(let n=0;n<=1;n++)for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const k=(a+i)+'_'+(b+j)
   if(known.has(k)){wanted.add(k);current.add(k)}
  }
  for(const k of cache.keys())if(!wanted.has(k))cache.delete(k)
  for(const k of wanted)load(k)
  rebuild()
 }
 function blocked(x,y){
  if(x<west+12||x>east-12)return true
  const p=metres(x,y)
  if(!cache.has(key(...p)))return true
  for(const o of buildings.get(Math.floor(x/512)+"/"+Math.floor(y/512))||[]){
   if(!o.solid||x<o.l-10||x>o.r+10||y<o.u-10||y>o.b+10)continue
   if(o.hit(x,y))return true
  }
  return false
 }
 function action(){
  for(const e of exits)if(dist(player.x,player.y,...e.at)<62){
   const [label,fn]=travel('Увійти · Контрактова площа','hall',0,345,.32,5)
   return [label,()=>{lastExit=e;fn()}]
  }
  const v=places[7]
  if(dist(player.x,player.y,...coffee)<64)return isOpen(v)?doorTravel('Увійти · '+v.name,'inside',0,venueSize(v)[1]-74,5,v):['Зачинено',()=>showToast(statusOf(v))]
  const bench=visible.find(o=>o.kind==='bench'&&dist(player.x,player.y,o.l,o.u)<44)
  if(bench)return ['Сісти',()=>{seat=player;player={x:bench.l,y:bench.u}}]
 }
 function reset(){lastExit=main;nav=null}
 function target(){
  const id=selected??(station===lastStop?0:lastStop)
  if(goal===places[7])return [coffee,goal.name]
  if(id===5)return [main.at,names[5]]
  return [id<5?[1080,north]:[4560,south],names[id]]
 }
 function hint(){
  const [end,name]=target()
  if(end[1]===north&&dist(player.x,player.y,...end)<38)return '↑  '+name
  if(end[1]===south&&dist(player.x,player.y,...end)<38)return '↓  '+name
  if(!net)return 'Поділ · Завантаження…'
  if(!nav||nav.end!==end.toString()||dist(player.x,player.y,...(nav.path[0]||nav.start))>155){
   nav={start:[player.x,player.y],end:end.toString(),path:osmRoute(net,metres(player.x,player.y),metres(...end))}
  }
  while(nav.path.length>1&&dist(player.x,player.y,...nav.path[0])<27)nav.path.shift()
  const [x,y]=nav.path[0]||end
  const a=Math.round(Math.atan2(y-player.y,x-player.x)*4/Math.PI)
  return '→↘↓↙←↖↑↗'[(a+8)%8]+'  '+name+' · '+Math.round(dist(player.x,player.y,...end)/S)+' м'
 }
 function hud(){
  let best=Infinity,street=''
  for(const o of visible)if(o.kind==='road'&&o.name&&o.l<player.x+650&&o.r>player.x-650){
   const d=o.distance(player.x,player.y)
   if(d<best){best=d;street=o.name}
  }
  $('station').textContent='Поділ'
  $('direction').textContent=best<650?street:'Контрактова площа'
 }
 function draw(){
  if(!centerKey)return
  const dx=width/camera.zoom/2+100,dy=height/camera.zoom/2+100
  const l=cam.x-dx,r=cam.x+dx,u=cam.y-dy,b=cam.y+dy
  if(u>south||b<north)return
  c.save();c.beginPath();c.rect(west,north,east-west,south-north);c.clip()
  rect(l,u,r-l,b-u,'#c7c4b8')
  if(!cache.has(key(...metres(cam.x,cam.y)))&&active)plaque(cam.x,cam.y+80,230,'Завантаження Подолу…')
  const seen=visible.filter(o=>o.r>l-145&&o.l<r+145&&o.u<b+145&&o.b>u-145)
  osmPaint(seen,l,u,r,b,debug,visible)
  if(active)geoTraffic.draw(debug)
  for(const [x,y,text] of [[1080,north+75,'↑   Тараса Шевченка'],[4560,south-75,'Поштова площа   ↓']]){
   if(x>l&&x<r&&y>u&&y<b)plaque(x+155,y,207,text,'#125976')
  }
  for(const x of [west,east-12])rect(x,north,12,south-north,ink)
  for(const e of exits){
   const [x,y]=e.pin
   if(x<l||x>r||y<u||y>b)continue
   rr(x-32,y-21,64,42,4,ink,'#e1d6b7',3)
   for(const side of [-1,1]){
    rect(x-30,y+side*16-2,60,4,'#939d9e')
    rect(x-30,y+side*16-2,60,1,'white')
   }
   rect(x-26,y-14,50,28,'#465461')
   for(let i=-4;i<=4;i++)rect(x+i*5,y-14,3,28,'hsl(205 8% '+(51+i*6)+'%)')
   rr(x-15,y-43,30,27,6,'#06845d','white',2);center('М',x,y-30,18)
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
  if(active&&nav&&(selected!==null||goal)){
   for(let i=1;i<Math.min(16,nav.path.length);i++)ellipse(...nav.path[i],4,4,'#0d85c6')
  }
  if(debug)for(const k of current){
   const [x,y]=world(k.split('_').map(n=>n*250))
   c.strokeStyle='#ff5544';c.lineWidth=4;c.strokeRect(x,y,250*S,250*S)
  }
  c.restore()
 }
 function stats(){
  const now=performance.now();frameTime++
  $('osmCredit').hidden=!centerKey
  if(now-last<450)return
  fps=Math.round(frameTime*1000/(now-last));last=now;frameTime=0
  const el=$('osmStats');el.hidden=!debug
  if(!debug)return
  const [lng,lat]=inverse(player.x,player.y)
  el.textContent=fps+' FPS · Chunks '+(cache.size-(net?1:0))+' · Будівлі '+visible.filter(o=>o.kind==='house').length+
   '\nNPC '+walkers.length+' · Авто '+motors.length+' · XY '+Math.round(player.x)+' / '+Math.round(player.y)+
   (active?'\n'+lat.toFixed(6)+', '+lng.toFixed(6)+' · Поділ\nАвто — блакитний · Пішоходи — рожевий':'\nПоза географічною ділянкою')
 }
 $('devGeo').onchange=e=>debug=e.target.checked
 addEventListener('keydown',e=>{if(e.code==='F3'){e.preventDefault();$('devGeo').checked=debug=!debug}})
 return {north,south,west,east,coffee,main,exits,reset,update,draw,stats,action,hint,hud,blocked,inBand,receive,
 get active(){return active},get net(){return net},get list(){return visible},get exit(){return lastExit.at},get live(){return cache.size},get ready(){return net&&[...current].every(k=>cache.has(k))}}
})()

// Weighted A* on precomputed clearance. Prefer surveyed footways and marked crossings.
function osmRoute(net,a,b){
 const {w,h,mask}=net,[l,t]=osmIndex.bounds
 const pos=([x,y])=>clamp(Math.round((y-t)/2),0,h-1)*w+clamp(Math.round((x-l)/2),0,w-1)
 const start=pos(a),end=pos(b),ex=end%w,ey=Math.floor(end/w)
 const score=new Float32Array(w*h).fill(Infinity),prev=new Int32Array(w*h),heap=[]
 function push(i,g,p){
  if(g>=score[i])return
  prev[i]=p;score[i]=g
  const f=g+Math.hypot(i%w-ex,Math.floor(i/w)-ey)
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
   for(let j=i;j!==-1;j=prev[j])path.push(KyivGeo.world([l+j%w*2,t+Math.floor(j/w)*2]))
   return path.reverse()
  }
  if(score[i]+.001<g)continue
  for(const d of [1,-1,w,-w]){
   const j=i+d
   if(mask[j]&&Math.abs(j%w-i%w)<=1)push(j,g+mask[j],i)
  }
 }
 return []
}
