// Route over the two-metre clearance grid. Runs in a worker, without DOM or scene assets.
function createRouter(pack,origin,portals){
 const raw=atob(pack)
 let off=0,size=0
 function word(){const n=raw.charCodeAt(off)|raw.charCodeAt(off+1)<<8;off+=2;return n}
 const rows=[]
 while(off<raw.length){
  const x=word(),length=word()
  rows.push({left:x,right:x+length,base:size-x,at:off})
  size+=length
  for(let n=length;n>0;)n-=word()&2047
 }
 const cost=new Uint8Array(size),score=new Uint32Array(size),back=new Uint8Array(size)
 for(const row of rows){
  off=row.at
  for(let x=row.left;x<row.right;){
   const run=word(),count=run&2047
   cost.fill(run>>11,row.base+x,row.base+x+count);x+=count
  }
 }
 function cell(x,y){
  const r=rows[y]
  return r&&x>=r.left&&x<r.right?r.base+x:-1
 }
 function snap(p,radius=8){
  const a=Math.round((p[0]-origin[0])/2),b=Math.round((p[1]-origin[1])/2)
  let best=Infinity,point
  for(let y=b-radius;y<=b+radius;y++)for(let x=a-radius;x<=a+radius;x++){
   const k=cell(x,y)
   if(!cost[k])continue
   const d=(x-a)**2+(y-b)**2
   if(d<best){point={x,y,k};best=d}
  }
  return point
 }
 const links=new Map()
 for(const [g,doors] of portals.entries())for(const [i,p] of doors.entries()){
  const a=snap(p)
  if(!a)continue
  links.set(a.k,doors.map((t,j)=>({g,i,j,to:snap(t),meters:Math.hypot(p[0]-t[0],p[1]-t[1])})).filter(e=>e.i!==e.j&&e.to))
 }
 const dx=[1,0,-1,0,1,-1,-1,1],dy=[0,1,0,-1,1,1,-1,-1]
 function walk(start,end){
  const a=snap(start),b=snap(end)
  if(!a||!b)return null
  const heap=[],jumps=new Map()
  score.fill(0xffffffff)
  function push(x,y,k,g,dir,jump){
   if(g>=score[k])return
   score[k]=g;back[k]=dir
   if(jump)jumps.set(k,jump)
   const u=Math.abs(x-b.x),v=Math.abs(y-b.y)
   const f=g+17*Math.max(u,v)+7*Math.min(u,v)
   let i=heap.length
   while(i&&heap[(i-1)>>1].f>f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
   heap[i]={x,y,k,g,f}
  }
  push(a.x,a.y,a.k,0,0)
  while(heap.length){
   const node=heap[0],last=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let j=i*2+1
     if(heap[j+1]?.f<heap[j].f)j++
     if(heap[j].f>=last.f)break
     heap[i]=heap[j];i=j
    }
    heap[i]=last
   }
   const {x,y,k,g}=node
   if(g>score[k])continue
   if(k===b.k){
    const points=[]
    for(let i=k,u=x,v=y;;){
     const n=back[i]
     points.push([origin[0]+u*2,origin[1]+v*2,cost[i],n===8?jumps.get(i).edge:null])
     if(i===a.k)break
     if(n===8){const prev=jumps.get(i);u=prev.x;v=prev.y}
     else {u-=dx[n];v-=dy[n]}
     i=cell(u,v)
    }
    return points.reverse()
   }
   score[k]=0
   for(let j=0;j<8;j++){
    const u=x+dx[j],v=y+dy[j],i=cell(u,v)
    if(!cost[i]||!score[i])continue
    if(j>=4&&(!cost[cell(x,v)]||!cost[cell(u,y)]))continue
    push(u,v,i,g+cost[i]*(j<4?10:14),j)
   }
   const exits=links.get(k)
   if(exits)for(const e of exits){
    const {x:u,y:v,k:i}=e.to
    push(u,v,i,g+Math.ceil(e.meters*5)+30,8,{x,y,edge:[e.g,e.i,e.j]})
   }
  }
  return null
 }
 return function(req){
  const paths=req.pairs.map(([start,end])=>walk(start,end))
  return {serial:req.serial,paths:paths.every(Boolean)?paths:null}
 }
}
if(typeof importScripts==='function'){
 importScripts('osm/walk.js')
 let router
 self.onmessage=({data})=>{
  router??=createRouter(walkPack,data.origin,data.portals)
  self.postMessage(router(data))
 }
}
