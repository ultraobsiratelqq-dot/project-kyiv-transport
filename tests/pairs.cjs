const {run}=require('./harness.cjs')
run(`
size()
{
const red=[35,34,33,32,31,30,29,18,19,20,21,22,23,24,25,26,27,28]
const blue=Array.from({length:18},(_,i)=>i)
const green=[36,37,38,39,40,41],order=i=>i<18?blue:i<36?red:green
const totals=[0,0,0,0,0]
for(const a of [...red,...blue,...green]){
 resetGame(false,a)
 for(const b of [...red,...blue,...green]){
  if(a===b)continue
  Journey.build(CityMap.stationsList[b],'metro')
  const plan=Journey.active
  assert(plan.rail&&plan.platform&&plan.status==='ok'&&plan.from===a&&plan.to===b)
  const via=order(a)!==order(b)
  const [x,y]=[[7,18],[8,40],[19,39]].flatMap(([a,b])=>[[a,b],[b,a]]).find(([i,j])=>order(i)===order(a)&&order(j)===order(b))||[]
  const segments=via?[[a,x],[y,b]]:[[a,b]]
  const expected=[]
  for(const [from,to] of segments){
   const list=order(from)
   const start=list.indexOf(from),end=list.indexOf(to),dir=Math.sign(end-start)
   for(let j=start;j!==end;j+=dir){
    const s=list[j]
    assert.equal(nextGoal(s,b),to)
    assert.equal(heading(s,to),dir)
    const leg=route.find(l=>l.kind==='run'&&l.s===s&&l.dir===dir)
    assert.equal(leg.to,list[j+dir])
    assert.equal(boardInfo(s,dir).dest,names[dir>0?list.at(-1):list[0]])
    expected.push(s)
   }
   expected.push(to)
  }
  if(via)assert.equal(interchanges[segments[0][1]].to,names[segments[1][0]])
  assert.equal(expected[0],a);assert.equal(expected.at(-1),b)
  const points=Journey.railPath(a,b)
  assert(points.flat().every(Number.isFinite))
  Journey.tick()
  assert(!/NaN|Infinity/.test($('guideTime').textContent))
  totals[a>=36||b>=36?via?4:3:via?2:a<18?1:0]++
 }
}
assert.deepEqual(totals,[306,306,648,30,432])
console.log('PASS pairs',totals)
}
`)
