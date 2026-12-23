const {boot}=require('./harness.cjs')
const storage=new Map(),fs=require('node:fs')
let {ctx,run,nodes}=boot(storage)
ctx.confirm=()=>false
ctx.snap=id=>{
 if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+id+'.jpg',nodes.world.toBuffer('image/jpeg',92))
}
run(`
size()
resetGame(false,30)
const corrupt=Session.snapshot()
corrupt.at={x:0,y:0}
Session.restore(corrupt)
assert(!blocked(player.x,player.y));assert.equal(station,30)
draw(1);snap('dnipro-safe')
$('reset').onclick();assert.equal(station,30)
assert.equal(gameKey({key:'І',code:'KeyS'}),'s')
assert.equal(gameKey({key:'ы',code:'KeyS'}),'s')
keys.add('left');keys.add('up')
const start={...player}
update(.04)
assert(Math.abs(dist(player.x,player.y,start.x,start.y)-138*.04)<.001)
keys.clear();keys.add('down')
for(let i=0;i<60;i++)update(.05)
keys.clear();assert.equal($('recover').disabled,false)
const old=player.y
$('recover').onclick()
assert(player.y<old&&player.y>=old-48&&!blocked(player.x,player.y))
assert($('recover').disabled)
resetGame(false,0);interact();assert(ride)
const free=seats.find(s=>!occupied(ride,car,s)&&!blocked(s.x,26))
player={x:free.x,y:26*Math.sign(free.y)}
interact();assert(seat);update(.04,68);assert(ride)
Session.save();assert(Session.resume());assert(ride&&seat)
interact();assert(!seat&&!blocked(player.x,player.y))
resetGame(true,21);daySeconds=43200
const mall=places.find(t=>t.central&&t.kind==='mall')
enter('street',mall.x,mall.door+42);interact();update(.02,1)
player={x:0,y:objects.find(o=>o.type==='lift').y+80}
changeFloor(3,0,'Ліфт')[1]();update(.04,.18);Session.save()
assert(Session.resume());assert.equal(transfer.sound,'lift')
assert(Math.abs(transfer.left-.24)<.001)
update(.04,.25);assert.equal(floorNo,3);assert(!blocked(player.x,player.y));draw(1);snap('lift')
for(const i of lines[1].order){
 resetGame(false,i);update(.04);assert(!blocked(player.x,player.y))
 Session.save();assert(Session.resume());assert.equal(station,i)
 enter('hall',0,345);assert(!blocked(player.x,player.y))
 assert(objects.some(o=>o.type==='gate'));assert(objects.some(o=>o.type==='machine'))
 assert(objects.some(o=>['escalator','stairs'].includes(o.type)))
 player={x:0,y:66};tickets=1;interact();assert.equal(tickets,0);assert(player.y<0)
 interact();assert(player.y>0)
 resetGame(true,i);update(.04);assert(Podil.ready&&!blocked(player.x,player.y),names[i])
 assert.match(interaction()[0],/Увійти/);daySeconds=43200
 if([31,30,29,18,21,32,34].includes(i)){draw(1);snap('door-'+i)}
 assert(Comfort.details().includes(names[Podil.nearest(player.y)]))
 Session.save();assert(Session.resume());assert.equal(station,i)
 console.log(names[i],Podil.exits.filter(e=>e.station===i).length)
}
for(const [id,n] of [['pace',32],['music',0],['scale',110]]){
 const el=$('pref-'+id);el.value=n;el.oninput()
}
$('pref-ease').checked=false;$('pref-ease').oninput()
`)
boot(storage).run(`
assert.equal(Comfort.values.pace,32);assert.equal(Comfort.values.music,0)
assert.equal(Comfort.values.scale,110);assert.equal(Comfort.values.ease,false)
$('continueGame').onclick();draw(.04);assert.equal(cam.x,player.x)
`)
console.log('PASS comfort')
