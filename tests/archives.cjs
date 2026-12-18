const {run}=require('./harness.cjs'),fs=require('fs')
run(`
assert.equal(Object.keys(posters).length,editions.length+12)
assert.equal(new Set(Object.values(archivePools).flat()).size,Object.keys(posters).length)
assert.equal(new Set(Object.values(posters).map(ad=>ad.title)).size,Object.keys(posters).length)
const counts={city:0,story:0,humor:0,secret:0},seen=new Set()
for(let i=0;i<100000;i++){
 const seed='test/'+i, k=gallery.pick(seed)
 assert.equal(gallery.pick(seed),k)
 assert.notEqual(gallery.pick(seed,1),k)
 seen.add(k)
 counts[Object.keys(counts).find(g=>archivePools[g].includes(k))]++
}
for(const [i,p] of [60,25,12,3].entries())assert(Math.abs(Object.values(counts)[i]/1000-p)<.6)
assert.equal(seen.size,Object.keys(posters).length)
for(let i=0;i<3;i++)assert(atob(samples['sponsor'+i]).startsWith('RIFF'))
console.log(editions.length,'new',seen.size,'total',counts)
`)
for(const [key] of run('editions')){
 const img=run('gallery.artwork("'+key+'")')
 if(process.env.PRINTS)fs.writeFileSync(process.env.PRINTS+'/'+key+'.png',img.toBuffer('image/png'))
}
console.log('PASS artwork')
run(`
assert.equal(lines[0].fleet.length,31)
assert.equal(stations.length,36)
resetGame(false)
const testLog=[],adToggle=$('audioAds')
let stopped=0,lastSource
const stub=()=>({connect(){},disconnect(){},gain:{setTargetAtTime(){}},frequency:{},pan:{},stop(){}})
const audioCtx={createConstantSource:()=>({...stub(),offset:{},start(){}}),sampleRate:100,currentTime:0,createConvolver:stub,createStereoPanner:stub,createBuffer(){return {getChannelData:()=>[]}}}
const audioTest=createSpeakers(audioCtx,stub(),key=>({key,duration:1}),stub,b=>{
 testLog.push(b.key)
 return lastSource={stop(){stopped++}}
},stub,()=>{})
enter('hall',100,-245);muted=false;paused=false
for(let round=0;round<3;round++){
 for(let j=0;j<200;j++){
  state.clock++;audioCtx.currentTime++;audioTest.tick()
  if(testLog.at(-1)==='sponsor'+round)break
  lastSource?.onended()
 }
 assert.equal(testLog.at(-1),'sponsor'+round)
 const before=stopped
 if(round===2){
  adToggle.checked=false;adToggle.onchange()
  assert.equal(localStorage.getItem('kyiv.audioAds'),'off')
 }else assert(audioTest.announce(round?'warn':'arr',0))
 assert.equal(stopped,before+1)
 lastSource.onended()
}
let start=testLog.length
for(let j=0;j<300;j++){state.clock++;audioCtx.currentTime++;audioTest.tick();lastSource.onended()}
assert(!testLog.slice(start).some(x=>x.startsWith('sponsor')))
console.log('PASS PA priority, mute and preference')
`)
// Exercise the actual gallery event handlers with a simulated canvas click.
const source=fs.readFileSync('dist/posters.js','utf8')
run(`
const listeners={}
cv.addEventListener=(name,fn)=>listeners[name]=fn
const dialogTest=$('posterDialog')
dialogTest.showModal=()=>dialogTest.open=true
dialogTest.close=()=>{dialogTest.open=false;dialogTest.onclose()}
`+source.replace('const gallery=', 'const displayTest=')+`
size()
function viewAt(clock,dynamic){
 state.clock=clock;displayTest.begin()
 c.setTransform(1,0,0,1,0,0)
 displayTest.display('hall/0',2,130,130,190,dynamic)
 listeners.click({clientX:130,clientY:130})
 assert(dialogTest.open&&paused)
 const key=dialogTest.dataset.key
 $('posterClose').onclick()
 assert(!paused)
 return key
}
assert.equal(viewAt(1,false),viewAt(200,false))
const changes=[]
let prev=''
for(let j=0;j<70;j++){
 const next=viewAt(j,true)
 if(prev!==next)changes.push(j)
 prev=next
}
assert(changes.length>=4)
for(let i=2;i<changes.length;i++)assert(changes[i]-changes[i-1]>=10&&changes[i]-changes[i-1]<=20)
console.log('PASS zoom and screen changes',changes)
`)
run(`
resetGame(false)
for(let i=0;i<36;i++){
 station=i;enter('platform',-490,165);update(.03);draw(.03)
 enter('hall',0,-209);update(.03);draw(.03)
}
console.log('PASS 36 platform and hall renders')
`)
