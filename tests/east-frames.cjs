// Named gameplay captures at sampled positions, independent from the controls test.
const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('node:fs')
ctx.routes=JSON.parse(fs.readFileSync(process.env.ROUTES))
ctx.shot=key=>fs.writeFileSync(process.env.SHOTS+'/'+key+'.jpg',nodes.world.toBuffer('image/jpeg',93))
run(`
size()
for(const [n,id,j] of [['metro-bridge',30,0],['channel',31,1],['channel-bank',31,1],['hills',30,2],['venice',31,4],['park',31,5],['liv-dar',32,6],['dar-che',33,7],['che-lis',34,8]]){
 const path=routes[j]
 const [x,y]=n==='channel'?path.find(p=>p[0]>=4910):n==='venice'?path.find(p=>p[1]<=1955):path[Math.floor(path.length/2)]
 resetGame(true,id)
 settings44.view=.62;daySeconds=43200
 enter('street',...KyivGeo.world([x,y]))
 for(let tick=0;tick<32;tick++)update(.05)
 assert(Podil.ready&&!blocked(player.x,player.y))
 draw(.05);shot(n);console.log(n,x,y,Podil.live)
}
`)
