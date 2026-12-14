// The same world coordinates are used for geometry, drawing, sound and exits.
const entrances=stations.map(s=>s.xy[0]),crossings=[1200,2400,3600,4800]
const shops=['КНИГАРНЯ','КАВ’ЯРНЯ','ПЕКАРНЯ','КВІТИ','МАЙСТЕРНЯ','ГАЛЕРЕЯ']
const facades=['#c98e65','#729596','#c59b75','#a46751','#8c9da7','#cbab77']
function streetLayout(add){
 bounds=[entrances[1]+950,720]
 entrances.forEach((x,id)=>{
  add('entry',x,-232,480,214,{id})
  for(const d of [-1,1]){
   add('tree',x+355*d,-170,94,90)
   add('bench',x+355*d,58,112,36)
   add('lamp',x+279*d,58,24,24)
   add('flowers',x+550*d,58,180,52)
   add('tree',x+365*d,420,94,90)
  }
 })
 for(let block=0;block<=5;block++){
  const x=block*1200
  for(const d of [-1,1]){
   if(block===0&&d<0||block===5&&d>0)continue
   const i=block*2+(d>0?1:0)
   if(d>0)add('building',x+600,-435,380,490,{i})
   add('building',x+d*386,602,388,218,{i:i+3})
   if(block>0&&block<5){
    add('building',x+d*285,-435,232,490,{i:i+1})
    add('tree',x+d*380,48,92,84)
    add('lamp',x+d*222,46,22,22)
    add('bench',x+d*526,50,112,36)
   }
   if(block>0&&block<5)add('tree',x+d*450,402,90,90)
   add('lamp',x+d*225,392,22,22)
  }
 }
 for(const x of [0,1200,2400,3600,4800,6000])
  add('wayfinding',x+(x===0||x===6000?0:268),x===0||x===6000?49:-150,194,30)
 for(const x of [0,6000])add('building',x,-561,912,236,{i:x?2:0})
 add('building',-674,-381,494,580,{i:1})
 add('building',6674,-381,494,580,{i:4})
}
function streetBase(){
 const min=-950,max=6950
 rect(min,-720,max-min,1440,'#acb8b7')
 const left=Math.max(min,Math.floor((cam.x-width/camera.zoom/2-70)/36)*36)
 const right=Math.min(max,cam.x+width/camera.zoom/2+80)
 for(let x=left;x<right;x+=36)for(let y=-720;y<720;y+=36){
  rect(x,y,35,35,Math.cos(x+y*7)>0?'#bbc5c1':'#b6bfbb')
 }
 const road='#46525b',paint='#e8e6d6'
 rect(min,98,max-min,226,paint);rect(min,105,max-min,212,road)
 for(let x=-900;x<6900;x+=88)rect(x,209,46,4,paint)
 for(const x of crossings){
  rect(x-116,-720,232,1440,paint);rect(x-109,-720,218,1440,road)
  rect(x-120,105,240,212,road)
  for(let y=-680;y<707;y+=86)if(y< -155||y>423)rect(x-2,y,4,38,paint)
  for(let j=-88;j<=88;j+=22){
   for(let y of [-62,382])rect(x+j-6,y-38,12,76,paint)
   for(let side of [-1,1])rect(x+side*167-34,211+j-6,68,12,paint)
  }
  for(const side of [-1,1])for(const y of [-62,382]){
   rect(x+side*126-9,y-38,18,76,gold)
   rr(x+side*136-13,y+46,26,26,3,'#1964a1',paint,2)
   center('▲',x+side*136,y+59,15)
  }
 }
 for(const x of entrances)for(let y=116;y<317;y+=22)rect(x-54,y,108,12,paint)
 // Visible perimeter railings terminate the playable blocks.
 for(const y of [-721,707]){
  rect(min,y,max-min,14,ink)
  for(let x=min;x<max;x+=44)rect(x,y,34,6,steel)
 }
 for(const x of [min,max-12]){
  rect(x,-720,12,1440,ink)
  for(let y=-720;y<720;y+=44)rect(x,y,6,34,steel)
 }
}
function building(w,h,i){
 const a=-w/2,b=-h/2,paint=facades[i%facades.length]
 rect(a,b,w,h,ink);rect(a+4,b+4,w-8,h-8,paint)
 const roof=h-142
 rect(a+3,b+3,w-6,roof,'#435765')
 for(let j=12;j<w-15;j+=24)rect(a+j,b+4,3,roof-4,'#586e78')
 rect(a+10,b+12,w-20,7,'#72878b')
 for(let j=34;j<w-50;j+=136){
  rect(a+j,b+22,48,34,'#304554');rect(a+j-4,b+17,46,32,steel)
  for(let l=0;l<4;l++)rect(a+j+3,b+22+l*6,31,3,'#455a61')
 }
 rect(a,b+roof,w,10,'#f1e4c8')
 for(let j=16;j<w-48;j+=52){
  rect(a+j,-b-120,37,44,'#e6d9bb');rect(a+j+4,-b-116,29,36,'#35566a')
  rect(a+j+18,-b-116,2,36,'#cebfa9')
  rect(a+j,-b-57,37,48,'#294a59');rect(a+j+4,-b-54,29,38,'#e9bf7e')
 }
 for(let j=5;j<w-16;j+=14)rect(a+j,-b-69,14,16,j%28===5?'#faf0ce':'#a44b39')
 rect(-31,-b-60,62,60,ink);rect(-26,-b-53,52,48,'#547282');rect(-2,-b-53,4,48,ink)
 plaque(0,-b-66,160,shops[i%shops.length])
}
function streetHUD(){
 const x=player.x,dx=clamp(x,0,6000)
 const nearest=dx<3000?0:1
 $('station').textContent=Math.abs(x-entrances[nearest])<480?names[nearest]:'Поділ'
 $('direction').textContent='вул. Межигірська'
 $('routeTrain').style.left='calc('+dx/60+'% - '+dx/6000*21+'px)'
 $('routeProgress').style.width=dx/60+'%'
}

function streetHint(){
 const dest=player.x<0?0:player.x>6000?1:1-station
 const dx=entrances[dest]-player.x
 if(Math.abs(dx)<136)return (player.y< -125?'Обійдіть павільйон':'↑ Вхід у метро')
 return dx<0?'← '+names[dest]:names[dest]+' →'
}
