const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm')
const read=name=>fs.readFileSync(__dirname+'/../dist/'+name+'.js','utf8')
vm.runInNewContext(read('stations')+read('samples')+read('pa-clips')+read('center-clips')+read('south-clips')+read('red-clips')+read('west-clips')+read('terminus-clips')+read('dnipro-clips')+read('eastern-clips')+read('green-clips')+read('northwest-clips')+read('acoustics')+read('speakers')+`
const transfer=null,state={clock:0},clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),log=[],trains=[]
let player={x:100,y:-225},paused=false,zone="hall",station=0,ride=null,muted=false
const node=()=>({connect(){},gain:{setTargetAtTime(){}},frequency:{},pan:{},stop(){}})
const ctx={createConstantSource:()=>({...node(),offset:{},start(){}}),sampleRate:100,currentTime:0,createConvolver:node,createStereoPanner:node,createBuffer(){return {getChannelData:()=>[]}}}
const terminal=(s,d)=>s===endOf(s,d)
let emitter,stops=0
const pa=createSpeakers(ctx,node(),key=>({key,duration:1}),to=>{let m=node();if(to.pan&&!emitter)emitter=m;return m},b=>{log.push(b.key);return {stop(){stops++}}},node,(p,v)=>{p.value=v})
function tick(seconds){state.clock+=seconds;ctx.currentTime+=seconds;pa.tick()}
tick(0);tick(7);tick(.1)
assert.equal(log.at(-1),'right')
const near=emitter.gain.value
player.x=-760;tick(.1);assert(emitter.gain.value<near*.15)
player.x=100
for(const expected of ['rail','kids','care','exit']){tick(35);assert.equal(log.at(-1),expected)}
player={x:0,y:42};tick(35);assert.equal(log.at(-1),'gate')
player.y=345;tick(35);assert.equal(log.at(-1),'rules')
zone='platform';player={x:600,y:163};tick(1);tick(7);assert.equal(log.at(-1),'line')
trains.push({leg:{kind:'run',duration:100,to:0},dir:-1,t:92})
tick(3);assert.equal(log.at(-1),'approach')
for(let dir of [1,-1]){
 zone='car';station=dir===1?0:17
 ride={distance:0,dir,s:station,leg:{kind:'stop'},t:5}
 tick(5);assert.equal(log.at(-1),'route'+(dir===1?17:0))
 ride.t=23;ride.leg.kind='run';tick(18);assert.equal(log.at(-1),'lean')
 station=ride.s=dir===1?17:0;ride.t=4;ride.leg.kind='stop';tick(75);assert.equal(log.at(-1),dir===1?'end17':'last')
 tick(.05);const old=stops;assert(pa.announce('arr',station));assert(stops===old+1);assert(!pa.announce('arr',station));ride.t=11;tick(7);assert.equal(log.at(-1),'thanks')
}
for(const [s,dir,key] of [[35,1,'route28'],[28,-1,'route35']]){
 ride={s,dir,t:6,leg:{kind:'stop'}};tick(8);assert.equal(log.at(-1),key)
 ride.s=dir>0?28:35;tick(8);assert.equal(log.at(-1),dir>0?'akEnd':'forestEnd')
}
for(const dir of [1,-1]){
 ride={s:31,dir,t:6,leg:{kind:'stop'}}
 tick(9);const n=log.length;tick(.2)
 assert.equal(log.length,n)
 assert.equal(log.at(-1),dir===1?'route28':'route35')
}
assert(!log.includes('route31')&&!log.includes('eastEnd'))
for(const dir of [-1,1]){
 ride={s:38,dir,t:6,leg:{kind:'stop'}};tick(8)
 assert.equal(log.at(-1),dir<0?'route36':'route41')
 ride.s=dir<0?36:41;tick(8);assert.equal(log.at(-1),dir<0?'syretsEnd':'greenEnd')
}
assert(!log.includes('route38'))
muted=true;assert(!pa.announce('next',31,true));muted=false
for(const id of stations.filter(Boolean).map(s=>s.id)){
 for(const key of ['arr','next']){
  tick(8);assert(pa.announce(key,id,true));assert.equal(log.at(-1),key==='arr'&&(id===8||id===19)?'green'+id:key+(id>=18&&id<=21?39-id:id))
 }
}
console.log('PASS',log)
`,{console,assert})
