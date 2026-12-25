const {ctx,run}=require('./harness.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
ctx.oldTrip=fs.readFileSync('testing/0.5.12/0511.json','utf8')
let message=''
ctx.navigator={clipboard:{writeText:async t=>{message=t}}}
run(`
size()
resetGame(false,0)
Portable.load(oldTrip)
assert.deepEqual(JSON.parse(oldTrip).trip,JSON.parse(Portable.encode()).trip)
assert.equal(ride.id,32)
console.log('PASS 0.5.11 moving train',ride.id)
$('devGeo').onchange({target:{checked:true}})
for(const [w,h] of [[390,740],[820,1180],[1000,620]]){
 cv.clientWidth=w;cv.clientHeight=h;size()
 resetGame(true,31)
 for(let i=0;i<32;i++){FrameStats.frame(i*16);update(.016);draw(.016)}
 const detail=Comfort.details()
 assert(Podil.tiles>0&&Podil.tiles<=9)
 assert(detail.includes('p99 16.0')&&detail.includes('Потяги 63'))
 console.log(w,h,detail)
}
$('issueText').value='Local diagnostic test'
$('copyIssue').onclick()
`).then(()=>{
 assert(message.includes('Local diagnostic test')&&message.includes('0.5.12'))
 console.log('PASS clipboard stub')
})
