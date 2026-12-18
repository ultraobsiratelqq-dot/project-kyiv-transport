const {run}=require('./harness.cjs')
const assert=require('node:assert/strict')
const files=run('samples'),formats=new Map()
for(const [id,b64] of Object.entries(files)){
 const b=Buffer.from(b64,'base64')
 assert.equal(b.toString('ascii',0,4),'RIFF',id)
 const key=[b.readUInt16LE(20),b.readUInt16LE(22),b.readUInt32LE(24),b.readUInt16LE(34)].join('/')
 if(!formats.has(key))formats.set(key,[])
 formats.get(key).push(id)
}
for(const [k,v] of formats)console.log(k,v.length,v.filter(id=>/^(arr|next)\d+$/.test(id)).length)
run(`
{
 size()
 resetGame(false,7);daySeconds=43200
 for(const v of places){
  enter('street',v.x,v.door+42)
  const a=interaction()
  assert.match(a[0],/Увійти/);a[1]();update(.02,1)
  assert.equal(venue,v)
  Session.save()
  const at={...player}
  resetGame(false)
  assert(Session.resume())
  assert.equal(zone,'inside',v.name);assert.equal(venue,v)
  assert(!blocked(player.x,player.y));assert.deepEqual(player,at)
 }
 console.log('PASS saved interiors',places.length)
 for(const r of route.filter(r=>r.kind==='run')){
  let last=-1,previous=0
  for(let i=0;i<=r.duration*10;i++){
   const t=i/10,{speed,distance}=profile(t,r.duration,r.m,23)
   assert(distance>=last&&speed>=0)
   assert(t<=r.duration/2?speed>=previous:speed<=previous)
   if(i>0)assert(distance-last<2.1)
   previous=speed;last=distance
  }
  assert.equal(last,r.m);assert.equal(previous,0)
 }
 console.log('PASS speed and stopping position')
}
`)
