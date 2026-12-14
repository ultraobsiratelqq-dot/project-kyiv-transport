// A passenger follows the same timed path from the concourse to a specific
// door and seat and, on arrival, back to the exit. Offscreen paths use train time.
const riders=[]
for(const [ci,cx] of cars.entries())for(const [j,door] of portals.entries()){
 const sign=door<0?-1:1,standing=(ci+j)%3===1
 const place=standing?{x:sign*(j===0||j===3?363:190),y:0}:
 seats.find(s=>s.x===sign*(Math.abs(door)>200?340:70)&&s.side===(ci%2?1:-1))
 riders.push({cx,door,place,standing,id:ci*4+j,walkway:cx+door})
}
const groups=new Map()
function passengers(origin,dir){
 const key=origin+"/"+dir
 if(!groups.has(key))groups.set(key,riders.map(r=>({...r,origin,destination:origin+dir})))
 return groups.get(key)
}
function manifest(t){
 if(t.leg.kind==="turn")return []
 const origin=t.leg.kind==="stop"&&terminal(t.s,t.dir)?t.s-t.dir:t.s
 if(t.party?.[0]?.origin===origin)return t.party
 t.party=passengers(origin,t.dir).map(r=>{
  if(ride!==t||!seat||car!==r.cx||r.standing||r.place.x!==player.x||r.place.y!==player.y)return r
  return {...r,place:seats.find(s=>s.x===r.place.x&&s.y===-r.place.y)}
 })
 return t.party
}
function occupied(t,cx,s){
 return manifest(t).some(r=>r.cx===cx&&!r.standing&&r.place===s&&!(t.leg.kind==="stop"&&r.destination===t.s&&t.t>5))
}
function onPath(points,seconds){
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[a,b]=points[i],span=Math.hypot(a-x,b-y)/136
  if(seconds<span)return [lerp(x,a,seconds/span),lerp(y,b,seconds/span)]
  seconds-=span
 }
 return points.at(-1)
}
function platformPath(r,dir){
 const x=r.walkway,k=Math.sign(x)
 return [[k*207,-dir*68],[k*207,-dir*148],[x+36*k,-dir*148],[x+36*k,-dir*175]]
}
function passenger(r,x,y,dir,walking,sitting=false){
 const color=colors[(r.id+(dir>0?2:0))%colors.length]
 person(x,y,color,0,walking?state.clock*11+r.id:0,sitting,sitting?r.place.side:dir)
}
function crowd(s,dir){
 const info=boardInfo(s,dir)
 if(info.end)return
 for(const r of passengers(s,dir)){
  const age=89-info.eta-r.id*1.65
  if(age<0)continue
  const path=platformPath(r,dir)
  const [x,y]=onPath(path,age)
  if(Math.abs(x-viewX)>width/camera.zoom/2+40)continue
  passenger(r,x,y,dir,y!==path.at(-1)[1])
 }
}
function alight(t,r){
 const {dir}=t,{cx,door,place,standing}=r
 const dy=-stations[t.s].platformY*dir
 const x=cx+door,exit=207*Math.sign(x)
 const path=[[cx+place.x,dy+place.y],[cx+place.x,dy],[x,dy],[x,-dir*151],[exit,-dir*151],[exit,-dir*68]]
 const age=t.t-1.6-(r.id%4)*.35
 const [px,py]=onPath(path,Math.max(0,age))
 if(py===-dir*68)return
 passenger(r,px,py,dir,age>0,age<=0&&!standing)
}
function drawRiders(t,cx){
 const {dir,s,leg}=t
 if(leg.kind==='turn'||leg.kind==='stop'&&terminal(s,dir))return
 for(const r of manifest(t)){
  if(r.cx!==cx)continue
  const {place,door,standing}=r

  const path=platformPath(r,dir).map(([x,y])=>[x-cx,y+stations[s].platformY*dir])
  const inside=[[door,125*dir],[door,0],[place.x,0],[place.x,place.y]]
  let x=place.x,y=place.y,moving=false
  if(leg.kind==='stop'){

    const age=t.t-2-(r.id%4)*.48
    ;[x,y]=onPath([path.at(-1),...inside],Math.max(0,age))
    moving=age>0&&(x!==place.x||y!==place.y)
  }
  passenger(r,x,y,dir,moving,!standing&&x===place.x&&y===place.y)
 }
}
