// Every row leaves a continuous north-south pavement and a clear cross street.
const entrances=stations.map(({xy:[x,y]})=>[x+486,y])
const cityEnd=stations[lastStop].xy[1],lastRow=cityEnd/600
const rowId=y=>clamp(Math.round(y/600),0,lastRow)
function district(y){
 let i=0
 while(i<lastStop&&y>=(stations[i].xy[1]+stations[i+1].xy[1])/2)i++
 return y>=74700?Math.max(8,i):i
}
function spine(row){return stations[district(600*row)].xy[0]}
const turns=stations.slice(1,18).map((s,i)=>Math.ceil((s.xy[1]+stations[i].xy[1])/1200)*600-600)
turns[4]=15600;turns[5]=36000
let loadedRow=-99
function streetLayout(add){
 bounds=[7400,cityEnd+1000]
 loadedRow=rowId(player.y)
 if(Podil.inBand(player.y))return
 for(const row of roads.keys())if(Math.abs(row-loadedRow)>3)roads.delete(row)
 for(let row=Math.max(0,loadedRow-3);row<=Math.min(lastRow,loadedRow+3);row++){
  if(row<=125)continue
  const y=row*600,id=district(y),s=stations[id],x=spine(row),near=id>=9&&y===s.xy[1]
  if(row>=66)centralBlock(add,row,x,y,id)
  streetExtras(add,row,x,y,id,near)
  const v=byRow.get(row)
  if(near){
   add('entry',x+486,y-156,480,214,{id})
   add(v?'venue':'landmark',x-453,y-186,452,250,{id,i:v?.key})
   add('bench',x-358,y+58,112,36)
   add('lamp',x-250,y+55,24,24)
   add('flowers',x-556,y+62,174,48)
  }else{
   add(v?'venue':'building',x+510,y-187,430,228,{id,i:v?v.key:row+1})
   if(row%3!==0||turns.includes(y)&&row<66)add('building',x-477,y-193,482,210,{i:row+4})
   add('bench',x-399,y+62,112,36)
   if(!turns.includes(y))add('flowers',x+487,y+55,210,48)
  }
  for(const d of [-1,1]){
   add('tree',x+815*d,y-160,90,90)
   if(!(near&&d<0))add('lamp',x+d*780,y+49,22,22)
   if(id===6&&d>0){add('quay',x+877,y-13,14,600);continue}
   if(row<lastRow&&spine(row+1)!==x){
    const target=spine(row+1)
    if(d===Math.sign(target-x))continue
   }
   for(let j=0;j<3;j++)add('building',x+d*(1200+600*j),y-183,546,234,{i:row+j})
  }
 }
}
function streamCity(){
 Podil.update()
 if(loadedRow===rowId(player.y))return
 objects=[]
 streetLayout((type,x,y,w,h,extra)=>objects.push({type,x,y,w,h,...extra}))
}
function streetBase(){
 const half=width/camera.zoom/2+60,left=Math.floor((cam.x-half)/36)*36,right=cam.x+half
 const top=Math.floor((cam.y-height/camera.zoom/2-90)/36)*36,bottom=cam.y+height/camera.zoom/2+90
 const road='#44505a',paint='#f1edda'
 rect(left,top,right-left,bottom-top,'#9dacaa')
 for(let x=left;x<right;x+=36)for(let y=top;y<bottom;y+=36)
  rect(x,y,35,35,Math.cos(x+y*7)>0?'#bbc5c1':'#b6bfbb')
 if(top<75200&&bottom>74700){
  for(const [x,y,a,b] of [[3288,74700,3288,75000],[3288,75000,2640,75000],[2640,75000,2640,75220]]){
   line(x,y,a,b,'#827f72',96);line(x,y,a,b,'#dfd5c1',88)
   c.setLineDash([12,6]);line(x,y,a,b,'#bd9631',6);c.setLineDash([])
  }
 }
 for(let row=Math.max(0,loadedRow-3);row<=Math.min(lastRow,loadedRow+3);row++){
  if(row<=125)continue
  const x=spine(row),y=row*600,id=district(y)
  rect(x+80,y-410,192,552,paint);rect(x+86,y-410,180,552,road)
  for(let k=-395;k<94;k+=78)rect(x+174,y+k,4,36,paint)
  rect(left,y+99,right-left,188,paint);rect(left,y+105,right-left,176,road)
  for(let j=left;j<right;j+=108)rect(j,y+189,57,4,paint)
  for(let k=-75;k<=75;k+=21){
   rect(x-36,y+191+k,72,12,paint)
   rect(x+96+k+76,y-36,12,72,paint)
  }
  for(let dy of [84,286])rect(x-41,y+dy,82,11,gold)
  for(let dx of [65,273])rect(x+dx,y-40,10,80,gold)
  const isStop=id>=9&&stations[id].xy[1]===y
  plaque(x-123,y+51,199,isStop?'М   •   Вхід    →':stations[id].street,isStop?'#05649a':ink,'white',13)
  if(row!==26&&row!==60&&turns.includes(y)&&x!==spine(row+1)){
   const i=turns.indexOf(y),nx=spine(row+1),dir=Math.sign(nx-x)
   plaque(x,y-70,224,names[i+1]+(dir>0?'  →':'  ←'),'#075482')
   plaque(nx,y+55,215,'↓   '+names[i+1],'#075482')
   for(let a=x+dir*94;Math.abs(a-x)<Math.abs(nx-x)-20;a+=dir*94)center(dir>0?'»':'«',a,y,26,'#15587f')
  }
  if(id>=9&&y===stations[id].xy[1]){
   const accent=stations[id].trim
   for(let j=0;j<7;j++)rect(x-737+86*j,y+86,78,6,accent)
   plaque(x-425,y+12,232,stations[id].street,accent)
  }
  if(row>=66)centralRoad(row,x,y)
  roadside(row,x,y)
  if(id===6){
   rect(x+877,y-313,2200,600,'#427e99')
   for(let i=0;i<12;i++)rect(x+900+55*Math.sin(i+state.clock),y-290+i*50,244,3,'#86bdcc')
  }
 }
 for(const x of [-2665,7215])rect(x,-415,15,cityEnd+815,ink)
 for(const y of [-415,cityEnd+400])rect(left,y,right-left,14,ink)
}
function landmark(id){
 const s=stations[id]
 rr(-226,-125,452,250,10,s.trim)
 rr(-220,-119,440,238,8,s.floor)
 if(id>=8)centralLandmark(id)
 else if(id===7){
  for(const r of [101,85,66,44,28])ellipse(0,0,r,r,r===44?gold:r%2?'#9c8b78':'#eee5d3')
  for(let a=0;a<8;a++){c.rotate(Math.PI/4);rect(-4,37,8,50,'#f8eab9')}
  ellipse(0,0,18,18,'#30655a')
 }else if(id===6){
  rect(-210,-94,420,150,'#e1e6df')
  for(let x=-192;x<200;x+=28)rect(x,-79,19,116,'#427a94')
  ellipse(0,-17,63,63,'#eae2ca');ellipse(0,-17,45,45,'#35647a')
  center('⚓',0,-16,48)
 }else if(id===5){
  rect(-160,-68,320,119,'#729874')
  for(let i=0;i<13;i++)for(let y of [-94,71])ellipse(i*30-180,y,11,11,'#ffffe8')
  for(let y=-60;y<=55;y+=28)for(let x of [-189,189])ellipse(x,y,10,10,'#fff7dd')
 }else if(id===2){
  rr(-204,-104,408,188,26,'#68905e')
  for(let x of [-147,147])for(let y of [-61,37])ellipse(x,y,38,38,'#325e4a')
  ellipse(0,-6,76,76,'#e7d6b7');ellipse(0,-6,64,64,'#51acbc');ellipse(0,-6,24,24,'#cbf3f5')
 }else if(id===1){
  for(let i=0;i<10;i++)rr(-207+i*42,-101,38,165,5,['#f0ab39','#1e9aa1','#c04b60','#66509b'][i%4])
  plaque(0,-12,237,'DREAM',ink,'white',22)
 }else if(id===4){
  for(let x of [-138,0,138]){
   rr(x-60,-101,120,166,10,'#994e39');rr(x-49,-74,98,139,28,'#293c49')
   for(let y=-32;y<60;y+=22)rect(x-45,y,90,4,steel)
  }
 }else{
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const x=-205+i*84,y=-101+j*93
   rect(x,y,78,79,ink)
   for(let k=0;k<6;k++)rect(x+k*13,y,13,51,k%2?'#fff5d5':id?'#25887e':'#c75441')
   for(let k=0;k<5;k++)rect(x+4+k*14,y+55,11,16,facades[(i+j+k)%6])
  }
 }
 if(id!==11&&id!==17)plaque(0,101,292,s.landmark)
}
function cityPosition(){
 if(Podil.active)return Podil.nearest(player.y)
 const {x,y}=player
 let i=0
 while(i<lastStop-1&&y>stations[i+1].xy[1])i++
 const a=stations[i].xy,b=stations[i+1].xy
 const horizontal=Math.abs(b[0]-a[0])
 const walked=clamp(y-a[1],0,b[1]-a[1])+(y<turns[i]-55?0:y>turns[i]+55?horizontal:clamp((x-a[0])*Math.sign(b[0]-a[0]),0,horizontal))
 return i+walked/(b[1]-a[1]+horizontal)
}
function streetHUD(){
 if(Podil.active)return Podil.hud()
 const id=district(player.y),s=stations[id]
 $('station').textContent=s.name
 const v=byRow.get(rowId(player.y));$('direction').textContent=v&&Math.abs(player.x-v.x)<245&&Math.abs(player.y-v.door)<196?statusOf(v):s.street
}
function streetHint(){
 if(Podil.active)return Podil.hint()
 const {x,y}=player
 const dest=selected??(station===lastStop?0:lastStop)
 const [tx,ty]=goal?[goal.x,goal.y]:entrances[dest]
 let ax=tx,ay=ty
 if(Math.abs(y-ty)>14){
  const down=y<ty
  const idx=down?turns.findIndex(v=>v>=y-14&&v<ty):turns.findLastIndex(v=>v<=y+14&&v>ty)
  if(idx>=0){
   ay=turns[idx]
   ax=stations[idx+((Math.abs(y-ay)<=14)===down?1:0)].xy[0]
  }else ax=stations[dest].xy[0]
 }
 if(y>=14415&&y<15900&&ty>=15900)ax=1080
 if(y>=74700&&ty<74700&&y<=75014)ax=3288
 else if(y>=74700&&y<=75014&&ty>75014)ax=2640
 else if(y>75014&&y<79200&&ty<74700)ax=2640
 const delta=ax-x
 const arrow=Math.abs(delta)>34?(delta>0?'→':'←'):(ty>y?'↓':'↑')
 return arrow+'  '+(goal?.name||names[dest])
}
