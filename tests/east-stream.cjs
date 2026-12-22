// Exercise the real asynchronous script path, including a failed and retried centre tile.
const {ctx,run}=require('./harness.cjs')
const fs=require('node:fs')
let now=0
ctx.performance={now:()=>now}
const queue=[]
ctx.document.head.append=t=>queue.push(t)
function flush(){
 let count=0
 while(queue.length){
  const t=queue.pop()
  const file='dist/'+t.src
  if(!fs.existsSync(file))throw Error(file)
  run(fs.readFileSync(file,'utf8'))
  t.onload()
  count++
 }
 return count
}
run('size()')
for(const i of [30,31,32,33,34,35]){
 ctx.id=i
 run(`$('eastStop').value=String(id);$('eastTrip').onclick();update(.04)
 assert.equal(station,id);assert.equal(zone,'street');assert(!Podil.ready)
 `)
 const center=run("KyivGeo.metres(player.x,player.y).map(v=>Math.floor(v/250)).join('_')")
 const f=queue.findIndex(t=>t.src==='osm/'+center+'.js')
 if(f<0)throw Error('missing '+center)
 queue.splice(f,1)[0].onerror()
 const first=flush()
 run('assert(blocked(player.x,player.y))')
 now+=1600
 run('update(.04)')
 const retried=flush()
 run('update(.04);assert(Podil.ready);assert(Podil.list.length);assert(!blocked(player.x,player.y));assert(Podil.live<=10)')
 console.log(i,center,first,retried,run('Podil.list.length'))
}
