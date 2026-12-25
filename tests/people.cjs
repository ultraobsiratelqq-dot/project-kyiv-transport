const fs=require('fs'),vm=require('vm'),read=f=>fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8')
for(const load of [1,1.5,2])vm.runInNewContext(`
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),lerp=(x,y,n)=>x+(y-x)*n
const viewX=0,width=8000,camera={zoom:1},colors=['a'],state={clock:0}
let hits=[],off=0,all=0,total=0
function person(x,y,c,h,w,sit){hits.push({x:x+off,y,sit})}
`+read('stations')+read('world')+read('fleet')+read('dispatch')+'\nfor(const cfg of stations.filter(Boolean))cfg.load*=load;\n'+read('passengers')+`
for(const dir of [1,-1])for(let s=0;s<stations.length;s++){

 if(!stations[s])continue;station=s;enter('platform',0,165)
 const t=trains[0]
 t.dir=dir;t.s=s;t.leg=route.find(l=>l.kind==='stop'&&l.s===s&&l.dir===dir)
 const list=manifest(t)
 const group=groups.get(s+'/'+dir)
 total+=group.through.length
 if(group.through.length>20)throw Error("overflow")
 if(list.length!==group.through.length+group.leaving.length)throw Error('manifest')
 for(const r of list){
  for(let i=0;i<300;i++){
   const [x,y]=onPath(platformPath(r,dir),i*.1)
   if(blocked(x,y))throw Error('wall '+x+','+y)
  }
 }
 for(let i=0;i<260;i++){
  hits=[];t.t=i*.1
  for(const x of cars){ride=t;car=x;off=x;drawRiders(t,x)}
  if(hits.length!==group.through.length)throw Error('riders')
  if(i===200&&hits.filter(p=>p.sit).length!==group.through.filter(r=>!r.standing).length)throw Error('seats')
  for(const p of hits){
   if(Math.abs(p.y-95*dir*doorSide(s))<12&&(!doorsOpen(t)||!list.some(r=>Math.abs(p.x-r.walkway)<32)))throw Error('door')
  }
 }
 ride=null;off=0
 for(let i=0;i<260;i++){
  hits=[];t.t=i*.1
  for(const r of group.leaving)alight(t,r)
  for(const p of hits){
   if(s!==30&&Math.abs(p.y)<=200&&blocked(p.x,p.y))throw Error('exit wall')
   if(Math.abs(p.y+(s===30?210:225)*dir)<12&&(!doorsOpen(t)||!list.some(r=>Math.abs(p.x-r.walkway)<31)))throw Error('exit door')
   all++
  }
 }
 if(hits.length)throw Error('not empty')
}
console.log('PASS',load,total,'slots',all,'exit positions')
`,{console,load})
