const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('node:fs')
ctx.mode=process.env.LEGS||'all'
ctx.shot=key=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+key+'.jpg',nodes.world.toBuffer('image/jpeg',93))}
run(fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
class Worker{postMessage(req){this.onmessage({data:solve(req)})}terminate(){}}
size()
let seed=559; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let failed=false;const door=i=>Journey.at(Journey.exit(i,Journey.stops[i]))
for (const [i,j] of Array.from({length:10},(_,i)=>[28-i,27-i]).concat([[18,29],[29,30],[30,31],[31,32],[32,33],[33,34],[34,35]])){
 if(mode!=='all'&&!mode.split(',').includes(i+'_'+j))continue
 try{
 if(i===28||failed){resetGame(true,i);daySeconds=43200;settings44.view=.62;settings44.rate=1
 enter('street',...KyivGeo.world(door(i)))
 update(.04)}
 assert(dist(...Journey.location(),...door(i))<3)
 const target=j===-1?CityMap.matches('Басейна вулиця').find(t=>t.kind==='Вулиця'):j<0?CityMap.matches(['Дитячий','Венеція пляж','Молодіжний','Гашека'][-j-2]).find(t=>t.kind===(j===-5?'Вулиця':'Пляж')):{station:j,name:names[j],point:door(j)}
 Journey.build(target,'walk')
 assert.equal(Journey.active.status,'ok');assert(!Journey.active.rail)
 let length=0,steps=0,wait=0,peak=0,n=0
 const cells=new Set(),path=Journey.active.paths[0]
 for(const [a,b,,jump] of path){
  assert(!jump)
  const [x,y]=KyivGeo.world([a,b])
  let ticks=0
  while(dist(player.x,player.y,x,y)>.01){
   const u=player.x,v=player.y,dx=x-u,dy=y-v
   keys.clear();keys.add('run')
   if(Math.abs(dx)>.005)keys.add(dx>0?'right':'left')
   if(Math.abs(dy)>.005)keys.add(dy>0?'down':'up')
   const dt=Math.min(.04,Math.min(...[dx,dy].map(Math.abs).filter(z=>z>.005))*Math.sqrt(keys.size-1)/220)
   update(dt)
   const delta=dist(player.x,player.y,u,v)
   assert(delta<=220*dt+.001&&zone==='street'&&Podil.active&&Podil.live>0)
   assert(!blocked(player.x,player.y))
   if(!delta)wait++
   length+=delta/16;steps++;peak=Math.max(peak,Podil.live)
   if(!delta){keys.clear();for(let z=0;z<10;z++)update(.05)}
   if(++ticks>350)throw Error(JSON.stringify({i,j,a,b,n,steps,at:Journey.location(),keys:[...keys]}))
  }
  const cell=Math.floor(a/250)+'_'+Math.floor(b/250)
  if(!cells.has(cell)){draw(1.6);assert(Podil.list.length);cells.add(cell);if(cells.size===2){Session.save();assert(Session.resume());assert(dist(...Journey.location(),a,b)<.01)}}
  if(n===Math.floor(path.length/2)||n===path.length-1){draw(1.6);shot(i+'-to-'+j+(n===path.length-1?'-end':'-mid'))}
  n++
 }
 keys.clear()
 assert(dist(...Journey.location(),...target.point)<3)
 console.log({i,j,meters:Math.round(length),steps,wait,cells:cells.size,peak})
 }catch(e){console.log("FAIL",i,j,e.message);failed=true;keys.clear()}
}
assert(!failed)
`)
