// A passenger follows the same timed path from the concourse to a specific
// door and seat and, on arrival, back to the exit. Offscreen paths use train time.
const riders=[]
for(const [ci,cx] of cars.entries())for(const [j,door] of portals.entries()){
 const sign=door<0?-1:1,standing=(ci+j)%3===1
 const place=standing?{x:sign*(j===0||j===3?363:190),y:0}:
 seats.find(s=>s.x===sign*(Math.abs(door)>200?340:70)&&s.side===(ci%2?1:-1))
 riders.push({cx,door,place,standing,id:ci*4+j,walkway:cx+door})
}
// One slot per doorway. Through passengers retain their slot until their stop.
const groups=new Map()
for(const line of lines)for(const dir of [1,-1]){
 let through=[]
 for(const s of dir>0?line.order:line.order.slice().reverse()){
  const leaving=through.filter(r=>r.destination===s)
  through=through.filter(r=>r.destination!==s)
  const target=terminal(s,dir)?0:Math.round(20*stations[s].load)
  const available=riders.filter(r=>!through.some(v=>v.id===r.id))
  available.sort((a,b)=>(a.id*7+3*s)%20-(b.id*7+3*s)%20)
  const left=Math.abs(rank(endOf(s,dir))-rank(s))
  const boarding=available.slice(0,Math.max(0,target-through.length)).map((r,i)=>({
    ...r,origin:s,destination:along(s,dir*(1+(i%3===0?(r.id+s)%left:0)))
  }))
  through=through.concat(boarding)
  groups.set(s+'/'+dir,{boarding,leaving,through})
 }
}
function passengers(s,d){return groups.get(s+'/'+d).boarding}
function manifest(t){
 if(t.leg.kind==='turn')return []
 const group=groups.get(t.s+'/'+t.dir)
 const list=t.leg.kind==='stop'?group.through.concat(group.leaving):group.through
 if(t.snapshot===t.leg&&t.party)return t.party
 t.snapshot=t.leg
 if(!t.swaps)t.swaps=new Set()
 t.party=list.map(r=>{
  if(!r.standing&&ride===t&&seat&&car===r.cx&&r.place.x===player.x&&r.place.y===player.y)t.swaps.add(r)
  return !t.swaps.has(r)?r:{...r,place:seats.find(s=>s.x===r.place.x&&s.y===-r.place.y)}
 })
 return t.party
}
function occupied(t,cx,s){
 return manifest(t).some(r=>r.cx===cx&&!r.standing&&r.place===s&&!(t.leg.kind==='stop'&&r.destination===t.s&&t.t>5))
}
function onPath(points,seconds){
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[a,b]=points[i],span=Math.hypot(a-x,b-y)/136
  if(seconds<span)return [lerp(x,a,seconds/span),lerp(y,b,seconds/span)]
  seconds-=span
 }
 return points.at(-1)
}
function platformPath(r,dir,s=station){
 const x=r.walkway,k=Math.sign(x)
 if(s===30)return [[100,-dir*330],[x,-dir*310],[x,-dir*255]]
 return [[k*207,-dir*68],[k*207,-dir*148],[x+36*k,-dir*148],[x+36*k,-dir*175]]
}
function passenger(r,x,y,dir,walking,sitting=false){
 const color=colors[(r.id+r.origin+(dir>0?2:0))%colors.length]
 person(x,y,color,0,walking?state.clock*11+r.id:0,sitting,sitting?r.place.side:dir)
}
function crowd(s,dir){
 const info=boardInfo(s,dir)
 if(info.end)return
 for(const r of passengers(s,dir)){
  const age=(rush()?114:darkness()>.5?48:89)-info.eta-r.id*1.65
  if(age<0)continue
  const path=platformPath(r,dir,s)
  const [x,y]=onPath(path,age)
  if(Math.abs(x-viewX)>width/camera.zoom/2+40)continue
  passenger(r,x,y,dir,y!==path.at(-1)[1])
 }
}
function alight(t,r){
 const {dir}=t,{cx,door,place,standing}=r
 const dy=-stations[t.s].platformY*dir
 const x=cx+door,exit=207*Math.sign(x)
 const path=[[cx+place.x,dy+place.y],[cx+place.x,dy],[x,dy],...(t.s===30?[[x,-dir*293],[100,-dir*330]]:[[x,-dir*151],[exit,-dir*151],[exit,-dir*68]])]
 const age=t.t-1.6-(r.id%4)*.35
 const [px,py]=onPath(path,Math.max(0,age))
 if(py===-dir*(t.s===30?330:68))return
 if((ride!==t||car!==cx)&&Math.abs(py-dy)<92)return
 passenger(r,px,py,dir,age>0,age<=0&&!standing)
}
function drawRiders(t,cx){
 const {dir,s,leg}=t
 if(leg.kind==='turn'||leg.kind==='stop'&&terminal(s,dir))return
 for(const r of manifest(t)){
  if(r.cx!==cx||r.destination===s)continue
  const {place,door,standing}=r

  const path=platformPath(r,dir,s).map(([x,y])=>[x-cx,y+stations[s].platformY*dir])
  const inside=[[door,125*dir*doorSide(s)],[door,0],[place.x,0],[place.x,place.y]]
  let x=place.x,y=place.y,moving=false
  if(leg.kind==='stop'&&r.origin===s){

    const age=t.t-5-(r.id%4)*.48
    ;[x,y]=onPath([path.at(-1),...inside],Math.max(0,age))
    moving=age>0&&(x!==place.x||y!==place.y)
  }
  if((ride!==t||car!==cx)&&Math.abs(y)<92)continue
  passenger(r,x,y,dir,moving,!standing&&x===place.x&&y===place.y)
 }
}
