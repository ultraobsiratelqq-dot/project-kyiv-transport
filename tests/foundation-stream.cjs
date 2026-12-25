// Instrument only in a test VM. Times are nested, not additive.
const {run}=require('./harness.cjs')
run(`
size()
{
 let init=0,net=0,tiles=0,files=0
 const graph=geoTraffic.init,receive=Podil.receive,append=document.head.append
 geoTraffic.init=data=>{const t=performance.now();graph(data);init+=performance.now()-t}
 Podil.receive=(id,data)=>{
  const t=performance.now()
  receive(id,data)
  if(id.startsWith('network'))net+=performance.now()-t
  else tiles+=performance.now()-t
 }
 document.head.append=tag=>{const t=performance.now();append(tag);files+=performance.now()-t}
 for(const s of [28,27,24,21,18,30,31,32,34,35]){
  init=net=tiles=files=0
  const t=performance.now()
  resetGame(true,s);update(.04)
  console.log(names[s],JSON.stringify({total:performance.now()-t,files,net,init,tiles,resident:Podil.live}))
 }
}
`)
