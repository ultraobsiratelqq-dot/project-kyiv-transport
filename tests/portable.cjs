const {boot}=require('./harness.cjs')
const storage=new Map()
const {run,ctx}=boot(storage)
let inLift;ctx.copyLift=()=>{inLift=new Map(storage)}
run(`
size()
const key='kyiv.m2.session.1'
function cycle(){
 const text=Portable.encode()
 resetGame(false,21)
 Portable.load(text)
 assert.equal(Portable.encode(),text)
 assert.equal(JSON.parse(localStorage.getItem(key+'.beforeImport')).station,21)
 const before=localStorage.getItem(key)
 const bad=JSON.parse(text)
 bad.trip.trains[62][0]=-1
 for(const invalid of ['{','{}',' '.repeat(262145),JSON.stringify(bad)]){
  assert.throws(()=>Portable.load(invalid));assert.equal(localStorage.getItem(key),before)
  assert.equal(Portable.encode(),text)
 }
 console.log('Round trip',station,zone,seat?'seat':'',transfer?.left)
}
resetGame(false,0);interact();update(.04,64);assert(ride)
cycle()
resetGame(true,31);update(.04);cycle()
const bench=Podil.list.find(o=>o.kind==='bench'&&!blocked(o.l,o.u+26)&&KyivGeo.contains(...KyivGeo.metres(o.l,o.u)))
if(bench){
 enter('street',bench.l,bench.u+26);update(.04)
 const a=interaction()
 if(a&&a[0]==='Сісти'){a[1]();cycle();assert(seat)}
}
resetGame(false,29);cycle()
player={x:100,y:-86};interact();update(.03,3);assert(transfer);cycle()
update(.04,15);assert.equal(zone,'rotunda');cycle()
resetGame(true,21);daySeconds=43200
const v=places.find(t=>t.central&&t.kind==='mall')
enter('street',v.x,v.door+42);interact();assert.throws(()=>Portable.encode());update(.03,1)
cycle()
player={x:0,y:objects.find(o=>o.type==='lift').y+80}
changeFloor(3,0,'Ліфт')[1]();update(.04,.18);cycle();copyLift()
update(.03,.25);assert.equal(floorNo,3)
for(let i=0;i<60;i++)draw(.03)
assert(roomLayer.canvas)
console.log('PASS journey files, rejected imports and active room cache')
`)
boot(inLift).run("assert.equal(zone,'inside');assert.equal(transfer.sound,'lift')")
