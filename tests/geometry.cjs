const {run}=require('./harness.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
run(`
for(const s of Journey.stops){
 const [x,y]=KyivGeo.world(s),ll=KyivGeo.inverse(x,y)
 assert(dist(x,y,...KyivGeo.project(...ll))<1e-5)
 assert(KyivGeo.contains(...s))
}
for(const [x,y] of [[3500,2590],[4900,1970]])assert(!KyivGeo.contains(x,y))
assert.equal(new Set(Podil.exits.map(e=>e.id)).size,192)
assert.equal(new Set(osmIndex.keys).size,1536)
assert.equal(places.length,125)
`)
const dir='dist/osm/'
const graph=new Map(),vertices=new Map()
for(const file of fs.readdirSync(dir).filter(v=>/^network.*\.js$/.test(v))){
 const net=JSON.parse(fs.readFileSync(dir+file,'utf8').split(/,(.*)/s)[1].slice(0,-1))
 for(const [id,p] of Object.entries(net.nodes)){
  if(vertices.has(id))assert.deepEqual(vertices.get(id),p)
  vertices.set(id,p)
 }
 for(const kind of ['roads','paths','rails']){
  const stats=graph.get(kind)||{edges:new Set(),shared:0,levels:new Set()}
  for(const [a,b,id,d,l] of net[kind]){
   assert(net.nodes[a]&&net.nodes[b])
   const k=[a,b,id,d,l].join('/')
   if(stats.edges.has(k))stats.shared++
   stats.edges.add(k);stats.levels.add(l)
  }
  graph.set(kind,stats)
 }
}
for(const [key,g] of graph)console.log(key,g.edges.size,g.shared,[...g.levels])
const html=fs.readFileSync('dist/index.html','utf8')
assert.equal(JSON.parse(fs.readFileSync('.openai/hosting.json')).static.directory,'dist')
assert(html.includes('OpenStreetMap')&&/ODbL/.test(fs.readFileSync(dir+'README.md','utf8')))
console.log('PASS geometry',vertices.size)
