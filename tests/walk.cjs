// Feed movement keys into the actual collision code. Exclude stochastic cars for deterministic replay.
const {ctx,run}=require('./harness.cjs')
const fs=require('fs')
ctx.atob=atob
run(fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
resetGame(true);settings44.traffic=0;settings44.people=0;settings44.rate=1
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
const coords=id=>KyivGeo.metres(...entrances[id])
function replay(start,finish){
 const path=solve({pairs:[[start,finish]]}).paths[0]
 enter('street',...KyivGeo.world(path[0]))
 let m=0,steps=0,max=0
 const zones=new Set()
 for(const v of path){
  assert(!v[3])
  const [x,y]=KyivGeo.world(v)
  const dx=x-player.x,dy=y-player.y
  let d=Math.hypot(dx,dy)
  m+=d/16
  if(Math.abs(dx)>.01)keys.add(dx>0?'right':'left')
  if(Math.abs(dy)>.01)keys.add(dy>0?'down':'up')
  for(;d>.0001;d-=6.9){
   update(Math.min(.05,d/138));steps++
   max=Math.max(max,Podil.live)
   assert(!blocked(player.x,player.y));assert(Podil.ready)
  }
  keys.clear();zones.add(Podil.strip(v[1]))
  assert(dist(x,y,player.x,player.y)<.01,JSON.stringify([v,player,x,y]))
 }
 console.log('walked',start,finish,Math.round(m),'m',steps,'steps',max,'loaded',Array.from(zones))
}
replay(coords(5),coords(4))
replay([908,1426],[360,2628])
replay(coords(2),coords(1))
replay(coords(0),coords(17))
`)
