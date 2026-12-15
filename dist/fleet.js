// Transport registry. Future modes can register independent fleets and service plans.
const transport=new Map()
const metroModels=new Map([
 [1,[48,174,825,.83,.94]],
 [2,[54,205,940,1,1]],
 [3,[64,239,1130,1.14,1.07]],
 [4,[43,268,731,.92,.89]],
 [5,[70,305,1250,1.25,1.12]]
].map(([id,[base,rise,brake,door,wheel]])=>[id,Object.freeze({
 id,sound:{base,rise,brake,door,wheel},assets:'stock/'+id+'/'
})]))
const metroPlans={M1:[[1,33],[2,34],[4,33]],M2:[[3,33],[2,34],[4,33]],M3:[[5,33],[2,34],[4,33]]}
transport.set('metro',{models:metroModels,plans:metroPlans})
// Random phase, stratified across dispatch slots. Each slot has the requested
// marginal probability, and small fleets always represent all three types.
function dispatchFleet(count,line='M2',phase=Math.random()){
 const plan=metroPlans[line]
 // Spread similar vehicles over the timetable without changing the weights.
 const gcd=(a,b)=>b?gcd(b,a%b):a
 let stride=Math.max(1,Math.round(count/3))
 while(gcd(stride,count)!==1)stride++
 return Array.from({length:count},(_,i)=>{
  let ticket=((phase+(i*stride%count)/count)%1)*100
  for(const [id,weight] of plan)if((ticket-=weight)<0)return metroModels.get(id)
 })
}
