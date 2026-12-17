const {run}=require('./harness.cjs')
run(`
zone='street'
const cost=[]
for(let round=0;round<10;round++){
 const start=performance.now()
 for(let n=0;n<2400;n++)for(const train of trains)updateTrain(train,.05)
 if(round)cost.push((performance.now()-start)/2400)
}
console.log(trains.length,cost.sort((a,b)=>a-b)[4].toFixed(4))
`)
