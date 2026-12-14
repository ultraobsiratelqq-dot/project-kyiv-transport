const fs=require('fs'),vm=require('vm'),read=f=>fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8')
vm.runInNewContext(`
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),lerp=(x,y,n)=>x+(y-x)*n
const viewX=0,width=8000,camera={zoom:1},colors=['a'],state={clock:0}
let hits=[],off=0,all=0
function person(x,y,c,h,w,sit){hits.push({x:x+off,y,sit})}
`+read('world')+read('dispatch')+read('passengers')+`
for(const dir of [1,-1]){
 const s=dir===1?0:1
 station=s;enter('platform',0,165)
 const t=trains[0]
 t.dir=dir;t.s=s;t.leg=route.find(l=>l.kind==='stop'&&l.s===s&&l.dir===dir)
 const list=manifest(t)
 if(list.length!==20||list.some(r=>r.destination!==s+dir))throw Error('manifest')
 for(const r of list){
  for(let i=0;i<300;i++){
   const [x,y]=onPath(platformPath(r,dir),i*.1)
   if(blocked(x,y))throw Error('wall '+x+','+y)
  }
 }
 for(let i=0;i<260;i++){
  hits=[];t.t=i*.1
  for(const x of cars){off=x;drawRiders(t,x)}
  if(hits.length!==20)throw Error('riders')
  if(i===200&&hits.filter(p=>p.sit).length!==list.filter(r=>!r.standing).length)throw Error('seats')
  for(const p of hits){
   if(Math.abs(p.y-95*dir)<12&&(!doorsOpen(t)||!list.some(r=>Math.abs(p.x-r.walkway)<32)))throw Error('door')
  }
 }
 off=0;t.s=s+dir;t.leg=route.find(l=>l.kind==='stop'&&l.s===t.s&&l.dir===dir)
 for(let i=0;i<260;i++){
  hits=[];t.t=i*.1
  for(const r of manifest(t))alight(t,r)
  for(const p of hits){
   if(Math.abs(p.y)<=200&&blocked(p.x,p.y))throw Error('exit wall')
   if(Math.abs(p.y+225*dir)<12&&(!doorsOpen(t)||!list.some(r=>Math.abs(p.x-r.walkway)<31)))throw Error('exit door')
   all++
  }
 }
 if(hits.length)throw Error('not empty')
}
console.log('PASS',all,'exit positions')
`,{console})
