const {ctx,run,nodes}=require('./harness.cjs')
const fs=require('node:fs')
ctx.capture=name=>{if(process.env.SHOTS)fs.writeFileSync(process.env.SHOTS+'/'+name+'.jpg',nodes.world.toBuffer('image/jpeg',86))}
run(`
size()
for(const i of lines[1].order){
 resetGame(true,i);daySeconds=43200;settings44.view=.7
 for(let n=0;n<18;n++)update(.05)
 draw(.2)
 assert(!blocked(player.x,player.y)&&Podil.ready&&Podil.live<=10)
 capture('street-'+i)
 if(i===18){
  enter('street',...KyivGeo.world([568,2842]));update(.04);draw(.3);capture('baseina')
 }
}
for(const k of ['railHall','southHall','mall']){
 const v=places.find(t=>t.kind===k)
 enter('street',v.x,v.door+42);interact();update(.02,1);assert.equal(venue,v)
 for(let n=0;n<24;n++){update(.04);draw(.04)}
 capture(k)
}
console.log('PASS 18 surface scenes and landmark renders')
`)
