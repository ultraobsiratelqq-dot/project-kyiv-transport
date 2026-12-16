const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const read=name=>fs.readFileSync(__dirname+'/../dist/'+name+'.js','utf8')
const meta=JSON.parse(read('osm/index').split('=')[1])
const streets=new Set(),ids=new Set()
for(const key of meta.keys){
 const raw=read('osm/'+key)
 for(const [kind,id,pts,name] of JSON.parse(raw.slice(raw.indexOf(',' )+1,-1))){ids.add(parseInt(id.replace(/^r/,'')));if(kind==='road')streets.add(name)}
}
for(const s of ['Велика Васильківська вулиця','Голосіївський проспект','проспект Академіка Глушкова','Деміївська площа','Васильківська вулиця','вулиця Антоновича','вулиця Академіка Заболотного','Кільцева дорога','Володимирський узвіз','Європейська площа','вулиця Хрещатик','Бессарабська площа','площа Українських Героїв','вулиця Героїв полку «Азов»','Оболонський проспект','вулиця Левка Лукʼяненка','вулиця Героїв Дніпра','проспект Степана Бандери'])assert(streets.has(s),s)
const data={nodes:{},lights:[],cross:[],paths:[],rails:[]}
for(const k of ['roads','restrictions']){
 const records=new Map()
 for(let j=-Math.floor(meta.bounds[3]/1000);j<Math.ceil(-meta.bounds[1]/1000);j++){
  const raw=read('osm/network'+(j||'')),part=JSON.parse(raw.slice(raw.indexOf(',')+1,-1))
  Object.assign(data.nodes,part.nodes)
  for(const a of part[k])records.set(JSON.stringify(a),a)
 }
 data[k]=[...records.values()]
}
vm.runInNewContext(read('osm-traffic')+`
geoTraffic.init(data)
const g=geoTraffic.roads
const incoming=new Set([...g.values()].flat().map(e=>e.b))
const stops=Array.from({length:18},(_,i)=>{
 const [,x,y]=meta.exits.find(e=>e[5]===i)
 const near=[]
 for(const a of g.keys()){
  if(!incoming.has(a)||!g.get(a).some(e=>!e.service))continue
  const [u,v]=data.nodes[a],d=Math.hypot(u-x,v-y)
  if(d<60)near.push([d,a])
 }
 assert(near.length);return near.sort((a,b)=>a[0]-b[0]).map(p=>p[1])
})
for(const start of [stops[0][0],stops[17][0]]){
 const q=g.get(start).slice(),seen=new Set(q),visited=new Set()
 for(const a of q){
  visited.add(a.b)
  for(const e of g.get(a.b)||[])if(!seen.has(e)&&geoTraffic.allowed(a,e)){
   seen.add(e);q.push(e)
  }
 }
 console.log('reachable',visited.size,stops.map(nodes=>nodes.some(i=>visited.has(i))))
 assert(stops.every(nodes=>nodes.some(i=>visited.has(i))))
}
`,{data,meta,assert,console,KyivGeo:{world:p=>p}})
for(const id of [1641145,13240056,73385824,30919864,191681151,316513505,1448682,33123375,41055405,1652207,315589075,315589104,41320291,41320292,41320296,436160459,109882350,293888317,27830362,62805181,46974596,30643028,173607149,27830597,30601064,114572891,114573038,173607150,152028455,112474664,27818316,260794544,171599273,667916640,667916635,667916665,171509715,101164909])assert(ids.has(id),String(id))
