const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const read=name=>fs.readFileSync(__dirname+'/../dist/'+name+'.js','utf8')
const meta=JSON.parse(read('osm/index').split('=')[1])
const streets=new Set()
for(const key of meta.keys){
 const raw=read('osm/'+key)
 for(const [kind,id,pts,name] of JSON.parse(raw.slice(raw.indexOf(',' )+1,-1)))if(kind==='road')streets.add(name)
}
for(const s of ['вулиця Героїв полку «Азов»','Оболонський проспект','вулиця Левка Лукʼяненка','вулиця Героїв Дніпра','проспект Степана Бандери'])assert(streets.has(s),s)
const data={nodes:{},lights:[],cross:[],paths:[],rails:[]}
for(const k of ['roads','restrictions']){
 const records=new Map()
 for(let j=0;j<7;j++){
  const raw=read('osm/network'+(j||'')),part=JSON.parse(raw.slice(raw.indexOf(',')+1,-1))
  Object.assign(data.nodes,part.nodes)
  for(const a of part[k])records.set(JSON.stringify(a),a)
 }
 data[k]=[...records.values()]
}
vm.runInNewContext(read('osm-traffic')+`
geoTraffic.init(data)
const g=geoTraffic.roads
const stops=Array.from({length:6},(_,i)=>{
 const [,x,y]=meta.exits.find(e=>e[5]===i)
 let best=Infinity,at
 for(const a of g.keys()){
  const [u,v]=data.nodes[a],d=Math.hypot(u-x,v-y)
  if(d<best){best=d;at=a}
 }
 assert(best<60);return at
})
for(const start of [stops[0],stops[5]]){
 const q=g.get(start).slice(),seen=new Set(q),visited=new Set()
 for(const a of q){
  visited.add(a.b)
  for(const e of g.get(a.b)||[])if(!seen.has(e)&&geoTraffic.allowed(a,e)){
   seen.add(e);q.push(e)
  }
 }
 console.log('reachable',visited.size,stops.map(i=>visited.has(i)))
 assert(stops.every(i=>visited.has(i)))
}
`,{data,meta,assert,console,KyivGeo:{world:p=>p}})
