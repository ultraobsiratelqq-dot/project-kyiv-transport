const {run}=require('./harness.cjs')
run(`
size();resetGame(true,21);daySeconds=43200;settings44.rate=1
let seatsChecked=0,rooms=0
for(const v of places){
 enter('street',v.x,v.door+42)
 interact();update(.02,1);assert.equal(v,venue)
 const start={...player}
 keys.add('up');for(let i=0;i<5;i++)update(.04);keys.clear()
 assert(!blocked(player.x,player.y)&&player.y<start.y,v.name)
 const chair=objects.find(o=>o.type==='bench'||o.type==='chair')
 if(chair){assert(blocked(chair.x,chair.y));seatsChecked++}
 draw(1)
 keys.add('down');for(let i=0;i<5;i++)update(.04);keys.clear()
 assert.match(interaction()[0],/Вийти/);interact();update(.02,1)
 assert.equal(zone,'street');rooms++
}
console.log('PASS',rooms,'entry walks, interior frames and exits,',seatsChecked,'seat collisions')
`)
