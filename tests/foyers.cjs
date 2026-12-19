const {run}=require('./harness.cjs')
run(`
size()
resetGame(true,22)
daySeconds=43200
let floors=0,connections=0
for(const v of places.filter(v=>v.building)){
 enter('street',v.x,v.door+42)
 interaction()[1]();update(.02,1);assert.equal(venue,v)
 for(let level=1;level<=v.floors;level++){
  floors++
  const step=12,seen=new Set(),cells=[]
  function visit(x,y){
   const key=x+8192*y
   if(seen.has(key))return
   seen.add(key)
   if(!blocked(x,y))cells.push({x,y})
  }
  visit(0,bounds[1]-64)
  for(const p of cells)for(const d of [-step,step]){
   visit(p.x+d,p.y);visit(p.x,p.y+d)
  }
  assert(cells.some(q=>dist(q.x,q.y,player.x,player.y)<18),v.name)
  assert(cells.some(q=>q.y<-bounds[1]/3),v.name)
  let next
  for(const target of objects.filter(o=>['flight','lift'].includes(o.type))){
   const p=cells.find(q=>Math.abs(q.x-target.x)<16&&q.y-target.y>target.h/2+12&&q.y-target.y<target.h/2+47)
   assert(p,v.name);player=p
   const action=interaction()
   assert.match(action[0],/Ліфт|Сходи|Ескалатор/)
   connections++
   if(target.to===level+1)next=action
  }
  if(level<v.floors){
   next[1]();update(.03,1)
   assert.equal(floorNo,level+1);assert(!blocked(player.x,player.y))
  }
 }
}
console.log('PASS',floors,'reachable floors and',connections,'vertical access points')
`)
