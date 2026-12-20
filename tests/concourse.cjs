const {run}=require('./harness.cjs')
run(`
size()
daySeconds=43200
function act(re){
 const a=interaction();assert.match(a[0],re);a[1]();update(.02,1)
}
for(const v of places.filter(railwayRoom)){
 resetGame(true,21);daySeconds=43200
 enter('street',v.x,v.door+42);act(/Увійти/);assert.equal(venue,v)
 for(let y=player.y;y>=-bounds[1]+60;y-=4){
  assert(!blocked(0,y));player.y=y
  if(y===0){assert(blocked(270,264));Session.save();assert(Session.resume());assert.equal(player.y,0)}
 }
 act(/Вийти/);assert.equal(zone,'street');assert.equal(player.x,oppositeHall(v).x)
 console.log(v.name,'concourse OK')
}
for(const kind of ['railHall','coffee','mall']){
 const v=places.find(t=>t.central&&t.kind===kind)
 enter('street',v.x,v.door+42);act(/Увійти/)
 const chair=objects.find(o=>o.type===(kind==='coffee'?'chair':'bench'))
 player={x:chair.x,y:chair.y-(chair.h/2+22)}
 assert(!blocked(player.x,player.y));act(/Сісти/);assert(seat)
 Session.save();assert(Session.resume());assert(seat)
 act(/Встати/);assert(!seat&&!blocked(player.x,player.y))
 if(kind==='mall'){
  const lift=objects.find(o=>o.type==='lift')
  player={x:0,y:lift.y+80}
  assert.match(interaction()[0],/Ліфт/)
  $('liftPanel').close=()=>{}
  $('liftPanel').onclick({target:{closest:()=>({dataset:{floor:'3'}})}})
  update(.04,1);assert.equal(floorNo,3);assert(!blocked(player.x,player.y))
 }
}
console.log('PASS seats, save and resume, lift')
`)
