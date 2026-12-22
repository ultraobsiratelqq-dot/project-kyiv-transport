const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let loads=0,starts=0,stops=0
const param=()=>({value:0,setTargetAtTime(v){this.value=v}})
const node=()=>({gain:param(),pan:param(),connect(){},disconnect(){},start(){starts++},stop(){stops++}})
const ctx={createBufferSource:node,createGain:node,createStereoPanner:node,currentTime:0,decodeAudioData:async b=>b}
const root='dist/city-audio/'
const {cityMix,cityRecordings,makeRecordingPlayer}=vm.runInNewContext(['manifest','player'].map(f=>fs.readFileSync(root+f+'.js','utf8')).join('\n')+';({cityMix,cityRecordings,makeRecordingPlayer})',{console,fetch:async file=>{
 loads++;return {ok:true,arrayBuffer:async()=>fs.readFileSync('dist/'+file)}
}})
async function test(){
 const tick=makeRecordingPlayer(ctx,node(),node())
 assert.equal(loads,0)
 const unique=new Set()
 for(const a of cityRecordings){
  assert(!unique.has(a.id));unique.add(a.id)
  const b=fs.readFileSync(root+a.file)
  assert.equal(b.toString('ascii',0,4),'RIFF')
  assert.deepEqual([b.readUInt16LE(20),b.readUInt16LE(22),b.readUInt32LE(24),b.readUInt16LE(34)],[1,1,22050,16])
  const s={hour:13,zone:a.street?'street':'inside',building:a.building,x:a.x,y:a.y}
  assert.equal(cityMix(a,s).gain,a.volume)
  assert.equal(cityMix(a,{...s,x:a.x+a.radius}),null)
  assert.equal(cityMix(a,{...s,paused:true}),null)
  assert(cityMix(a,{...s,x:a.x+42}).pan<0)
  assert.equal(cityMix(a,{...s,zone:'car'}),null)
  for(let i=0;i<2;i++){
   tick(s);ctx.currentTime+=10;tick(s);await new Promise(setImmediate)
   tick({...s,zone:'platform'})
  }
  console.log(a.id,(b.length-44)/44100)
 }
 assert.equal(loads,new Set(cityRecordings.map(a=>a.file)).size);assert.equal(starts,2*cityRecordings.length);assert.equal(stops,starts)
 console.log('PASS PCM, lazy loading, reuse, attenuation, pan, shutdown (mock audio graph)')
}
test().catch(e=>{console.error(e);process.exitCode=1})
