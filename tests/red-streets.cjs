const {run}=require('./harness.cjs')
run(`
size()
for(let i=18;i<=31;i++){
 resetGame(true,i);daySeconds=43200;settings44.view=.7
 for(let j=0;j<90;j++)update(.05)
 CityMap.centerHere()
 CityMap.paint($('citySheet'));CityMap.paint($('miniCanvas'),true)
 const times=[]
 for(let j=0;j<45;j++){
  const t=performance.now();update(.04);draw(.04);c.getImageData(0,0,1,1)
  if(j>=10)times.push(performance.now()-t)
 }
 console.log(i,Podil.live,motors.length,walkers.length,(times.reduce((a,b)=>a+b)/35).toFixed(2),times.sort((a,b)=>a-b)[33].toFixed(2))
}
`)
