const {run}=require('./harness.cjs')
run(`
resetGame(true,7);settings44.rate=1
for(const [w,h] of [[1000,620],[390,740]]){
 cv.clientWidth=w;cv.clientHeight=h;size()
 for(const hour of [12,22]){
  daySeconds=hour*3600;update(.035);draw(.035)
  const frame=podilFrame
  for(const delta of [0,48]){
   const paint=()=>{
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
    c.translate(width/2-(player.x+delta)*camera.zoom,height*.52-player.y*camera.zoom)
    c.scale(camera.zoom,camera.zoom);paintTerrain(frame)
   }
   paint();const before=c.getImageData(0,0,w,h).data
   for(let j=0;j<6;j++)paint()
   const after=c.getImageData(0,0,w,h).data
   assert(frame.screen)
   let changed=0
   for(let j=0;j<after.length;j++)if(Math.abs(after[j]-before[j])>1)changed++
   assert.equal(changed,0)
  }
  console.log(w,h,hour,'stationary and translated buffers match')
 }
}
`)
