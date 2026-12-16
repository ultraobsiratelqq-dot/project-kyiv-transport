// Optional OLD_OSM path points to a prior osm/index.js for regression comparisons.
const {run,ctx,nodes}=require('./harness.cjs')
const fs=require('fs')
ctx.old=process.env.OLD_OSM?JSON.parse(fs.readFileSync(process.env.OLD_OSM,'utf8').split('=')[1]):null
ctx.capture=(id,canvas)=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+id+'.jpg',canvas.toBuffer('image/jpeg',94))}
run(fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
resetGame(true,5)
settings44.rate=1
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
const paths=KyivAtlas.vector.filter(v=>v[0]==='path').map(v=>v[7][0].slice(0,2))
const fresh=old?paths.filter(([x,y])=>!old.bands.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b)):paths
const world=KyivGeo.world
let tested=0,steps=0,max=0
for(const [i,p] of KyivAtlas.centers.entries()){
 const start=KyivGeo.metres(...entrances[i])
 const candidates=fresh.filter(q=>dist(...q,...p)<1080&&dist(...q,...p)>440&&KyivGeo.contains(...q))
 candidates.sort((a,b)=>Math.abs(dist(...a,...p)-640)-Math.abs(dist(...b,...p)-640))
 let count=0,last
 for(const q of candidates.slice(0,200)){
  if(last&&dist(...q,...last)<180)continue
  const path=solve({pairs:[[start,q]]}).paths?.[0]
  if(!path||dist(...path.at(-1).slice(0,2),...q)>3)continue
  for(const v of path){
   const [x,y]=world(v)
   player={x,y};Podil.update()
   assert(!blocked(x,y),[i,v].join());steps++
   assert(Podil.live<=10);max=Math.max(max,Podil.live)
  }
  assert(Podil.ready)
  const [x,y]=world(path.at(-1))
  assert(dist(...KyivGeo.metres(x,y),...q)<3)
  enter('street',x,y);daySeconds=43200;update(.035);draw(.035)
  CityMap.centerHere();CityMap.paint($('citySheet'))
  assert(Math.abs(CityMap.view.x-path.at(-1)[0])<.001)
  capture('district'+i+'-'+count,cv)
  capture('atlas'+i+'-'+count,$('citySheet'))
  last=q;tested++
  if(++count===2)break
 }
 console.log(names[i],count,'paths')
 assert(count>=1)
}
for(const v of new Set(KyivAtlas.vector.filter(v=>v[0]==='road'&&v[1]).map(v=>v[1]))){
 assert(CityMap.matches(v).some(t=>CityMap.normalize(t.name)===CityMap.normalize(v)),v)
}
console.log('PASS',tested,'neighborhood routes',steps,'collision checks, peak',max)
enter('platform',-135,-171);draw(.03);assert.equal(Podil.live,0)
const sheet=$('citySheet')
sheet.clientWidth=780;sheet.clientHeight=1080
$('fit').onclick();CityMap.paint(sheet);capture('overview',sheet);assert.equal(Podil.live,0)
`)
