const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm')
const read=name=>fs.readFileSync(__dirname+'/../dist/'+name+'.js','utf8')
vm.runInNewContext(read('samples')+read('pa-clips')+read('south-clips')+read('acoustics')+read('speakers')+`
const transfer=null,lastStop=17,state={clock:0},clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),log=[],trains=[]
let player={x:100,y:-225},paused=false,zone="hall",station=0,ride=null,muted=false
const node=()=>({connect(){},gain:{setTargetAtTime(){}},frequency:{},pan:{},stop(){}})
const ctx={createConstantSource:()=>({...node(),offset:{},start(){}}),sampleRate:100,currentTime:0,createConvolver:node,createStereoPanner:node,createBuffer(){return {getChannelData:()=>[]}}}
const terminal=(s,d)=>s+d<0||s+d>17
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
console.log('PASS',log)
`,{console,assert})
