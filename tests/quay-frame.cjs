// Use the same input sequence from each checkout to compare decoded canvas pixels.
const {run,nodes,ctx}=require(process.cwd()+'/tests/harness.cjs')
const fs=require('node:fs')
ctx.capture=name=>fs.writeFileSync(process.argv[2]+name+'.png',nodes.world.toBuffer('image/png'))
run(`
{
 let seed=556
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 size()
 for(const stationId of [30,31,34]){
  resetGame(true,stationId)
  for(let j=0;j<90;j++)update(.05)
  for(const time of [43200,82800]){
   daySeconds=time;draw(.04);capture(stationId+'-'+time)
  }
 }
}
`)
