const {ctx,run}=require('./harness.cjs')
const fs=require('fs')
ctx.atob=atob
run(fs.readFileSync('dist/router.js','utf8')+'\n'+fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
resetGame(true)
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
const coords=id=>KyivGeo.metres(...entrances[id])
function verify(a,b){
 const t=performance.now(),res=solve({pairs:[[a,b]]})
 assert(res.paths,JSON.stringify([a,b]))
 const path=res.paths[0]
 console.log(a,b,path.length,Math.round(performance.now()-t),path.filter(v=>v[3]).map(v=>v[3]))
 for(const v of path){
  const [x,y]=KyivGeo.world(v)
  player={x,y};Podil.update()
  assert(!blocked(x,y),[a,b,v].join())
 }
 return path
}
verify(coords(5),coords(4))
verify(coords(2),coords(1))
verify([908,1426],[360,2628])
verify(coords(0),coords(17))
verify(coords(17),coords(0))
for(const g of osmIndex.passages){
 const path=verify(g[0].slice(3),g[1].slice(3))
 assert(path.some(p=>p[3]))
}
`)
