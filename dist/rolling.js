// Cutaway 81-717 (cab at the outer end) and 81-714 intermediate car.
function cab(side,front){
 c.save();c.scale(side,1)
 rr(455,-87,110,174,14,'#18394b','#9ebec6',2)
 rect(463,-74,74,148,'#466674')
 for(let y of [-62,26]){
  rr(474,y,43,36,5,'#162a37');rect(483,y+4,30,27,'#305167')
 }
 rr(515,-51,18,102,3,ink)
 for(let i=0;i<8;i++)rect(519,-41+i*11,8,5,i%3?'#57e5b4':gold)
 rr(538,-71,24,142,8,'#0b1722')
 for(let i of [-1,1]){
  rr(541,i*30-22,17,44,3,'#456679','#9fb4be')
  rect(544,i*30-19,4,36,'#96c0d3')
  for(let y of [14,29,60]){
   ellipse(564,i*y,4,5,front?'#fffbd9':'#bb3b39')
   if(front)glow(568,i*y,29,'255,244,184')
  }
 }
 if(front)person(495,0,'#1f3554',0,0,true,1)
 c.restore()
}
function legacyCar(t,cx){
 const end=Math.abs(cx)===2312
 rect(-582,-24,1164,48,'#182630')
 rr(-573,-98,1146,196,22,'#05699c','#081c2e',3)
 rr(-569,-94,1138,188,19,'#13a7e4','#81ddf6',2)
 rr(-554,-79,1108,158,10,'#7c9090','#1b4557',3)
 for(let k=-534;k<535;k+=44)rect(k,-47,42,94,'#90a5a1')
 for(let side of [-1,1]){
  c.save();c.scale(1,side)
  rect(-548,88,1096,4,'#ffcc42')
  for(let x of [-270,0,270]){
   for(let j of [-1,1]){
    const a=x+j*42
    rr(a-37,77,74,10,3,'#102a40','#61bbe2')
    rect(a-34,79,56,2,'#90c1d5')
   }
   rr(x-85,49,170,28,5,'#1c4351')
   for(let j=0;j<6;j++){
    const a=x-82+j*28
    rr(a,52,25,22,4,'#1c6b7c')
    rect(a+2,55,21,15,'#349592');rect(a+3,54,19,3,'#75bcb6')
   }
   for(let i of [-87,87]){rect(x+i,44,4,32,'#d7e5df');ellipse(x+i+2,44,4,4,ink)}
   rect(x-63,39,126,3,'#fffada')
   glow(x,34,72,'255,242,196')
  }
  for(const d of portals){
   const f=side===t.dir*doorSide(t.s)?aperture(t):0
   rect(d-38,74,76,26,'#1d3344')
   rect(d-35,76,70,21,'#c1c6bb');rect(d-35,74,70,3,gold)
   for(let i of [-1,1]){
    const x=d+i*(18+34*f)-17
    rect(x,77,34,21,'#027ebb')
    rect(x+3,79,28,9,'#173e59');rect(x+5,80,23,2,'#98def4')
    rect(x,89,34,3,gold)
    line(x+6,96,x+27,88,gold,2)
   }
   if(f>0)rect(d-34*f,74,68*f,25,'#54ffcf35')
   ellipse(d,99,4,3,f===1?'#74ffae':f?'#ff6435':'#253344')
  }
  c.restore()
 }
 for(let x of [-270,0,270])for(let y of [-24,24]){
  ellipse(x+2,y+2,6,6,'#395562');ellipse(x,y,4,4,'#f3f5e1')
 }
 if(end)cab(Math.sign(cx),Math.sign(cx)===t.dir)
 for(const side of [-1,1])if(!end||Math.sign(cx)!==side){
  rect(side*533-7,-69,14,138,'#344e5b')
  rect(side*533-7,-26,14,52,'#172a33')
  for(const y of [-54,54])rr(side*488-23,y-13,46,26,4,'#486671')
 }
 const number=cars.indexOf(cx)+1
 center((end?'81-717':'81-714')+'    •    '+(t.id+1)+'0'+number,0,0,11,'#345052')
 for(const side of [-1,1]){
  if(!end||Math.sign(cx)!==side)gallery.display('car/'+t.id+'/'+number,side<0?2:3,side*489,-54,56)
  if(East.field(t)>0)continue
  const panelX=side*307
  if(ride===t&&t.dir>0&&height/camera.zoom<700&&Math.abs(cx+panelX-car-cam.x)<295)continue
  gallery.display('car/'+t.id+'/'+number,side<0?0:1,panelX,-t.dir*129,112,side===1)
 }
 drawRiders(t,cx)
}
function platformDisplay(x,y,info){
 const {at,dest,dir,eta}=info
 const warn=at&&at.t>=at.leg.duration-4.6
 const text=at?(warn?'Зачинення':at.t<1.4?'Прибуття':info.end?'Висадка':'Посадка'):'Прибуття'
 rr(x-131,y-22,262,46,5,'#0b1c29','#627883',2)
 rr(x-125,y-16,32,33,4,lineOf(info.stationId).color)
 center(dir===1?'1':'2',x-109,y,18)
 txt(info.end?(info.stationId===31?'Тимч. кінцева':'Кінцева'):dest,x-84,y-8,14,'#ffda80',700)
 txt(at?text+'   ·   Далі '+timeText(eta):text,x-84,y+9,12,warn?'#ff9369':'#acbdc6')
 center(timeText(at?at.leg.duration-at.t:eta),x+92,y,18,warn?'#ff935e':'#87ffd4')
}

function lineMap(t){
 const end=terminal(t.s,t.dir),nextStop=end?t.s:along(t.s,t.dir)
 const target=t.leg.kind==='turn'?'Оборот поїзда':end?(t.s===31?'Тимчасова кінцева':'Кінцева станція'):'Наступна · '+names[nextStop]
 const paper=[2,4].includes(t.model.id)
 rr(-229,-203,458,90,10,paper?'#f0eada':'#102633','#638094',2)
 center(t.line.id+' · Тип №'+t.model.id+' · Вагон '+(cars.indexOf(car)+1)+'   •   '+target,0,-188,13,paper?'#123e64':'#ffdc8c')
 const red=t.line.id==='M1'
 line(-197,-159,197,-159,red?'#81888b':t.line.color,5)
 if(red){
  line(-197+394*(stations[t.line.first].number-1)/17,-159,-197+394*(stations[t.line.last].number-1)/17,-159,t.line.color,5)
  for(const n of redScheme)if(!n.open){
   const x=-197+394*(n.number-1)/17
   ellipse(x,-159,4,4,'#959a9c');center(n.number,x,-136,12,'#858789')
  }
 }
 names.forEach((name,i)=>{
  if(lineOf(i)!==t.line)return
  const x=-197+394*(red?stations[i].number-1:i)/17
  ellipse(x,-159,6,6,t.s===i?'#82ffcb':nextStop===i?gold:paper?'#446076':'white')
  if(interchanges[i]){rect(x-6,-176,12,4,interchanges[i].color);line(x-5,-171,x+5,-177,paper?ink:'white',1.5)}
  center(stations[i].number||i+1,x,-136,13,paper?ink:"white")
 })
}
