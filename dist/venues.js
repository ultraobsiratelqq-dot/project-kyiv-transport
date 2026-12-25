// Compact game locations. Hours are simulation data.
const places=[
 [1,'АТБ','market',0,24,'#245799'],[3,'Під’їзд · Мінський масив','home',0,24,'#487167'],
 [6,'Сільпо','market',7,23,'#cd582c'],[11,'Кава на Оболоні','coffee',7,21,'#38654d'],
 [16,'Магазин техніки','tech',9,21,'#254771'],[18,'Аптека','pharmacy',0,24,'#087864'],
 [23,'Під’їзд · Поділ','home',0,24,'#8e5641'],[27,'Подільська кав’ярня','coffee',7,22,'#864632'],
 [30,'Книгарня','books',9,20,'#4e4569'],[36,"McDonald's",'burger',7,23,'#ae2724'],
 [39,'Кава на площі','coffee',8,22,'#724568'],[43,'Аптека','pharmacy',8,22,'#197566'],
 [45,'Під’їзд · Печерськ','home',0,24,'#545d70'],[50,'Сільпо','market',7,23,'#be5728'],
 [53,'Ocean Plaza','mall',10,22,'#075184'],[86,'Respublika Park','mall',10,22,'#553378']
].map(([row,name,kind,open,close,color],key)=>{
 if(row>=30)row+=90
 const mall=kind==='mall',x=spine(row)+(mall?-453:510),y=row*600
 return {row,name,kind,open,close,color,key,x,y,id:district(y),door:y-(mall?61:73),floors:mall||kind==='home'?3:1}
})
const byRow=new Map(places.map(v=>[v.row,v]))
const settings44={view:.7,rate:60,traffic:2,people:2,quality:window.matchMedia('(pointer:coarse)').matches?1:3,light:2}
let daySeconds=8*3600,venue=null,floorNo=1,goal=null,roofTime=-1
const dayHour=()=>daySeconds/3600
const rush=()=>dayHour()>=7&&dayHour()<10||dayHour()>=17&&dayHour()<20
const darkness=()=>clamp((.02-Math.cos((dayHour()-13)*Math.PI/12))*2.3+.38,0,1)
const isOpen=v=>dayHour()>=v.open&&dayHour()<v.close
const two=n=>String(n).padStart(2,'0')
const hours=v=>v.close===24?'Цілодобово':two(v.open)+':00 – '+two(v.close)+':00'
const statusOf=v=>(isOpen(v)?'Відчинено':'Зачинено')+' · '+hours(v)
const insideCity=()=>zone==='inside'
const preferences=$('urbanOptions')
for(const [key,label,values] of [
 ['rate','Швидкість часу',[1,15,30,60,120,300]],['traffic','Автомобілі',[0,1,2,3]],['people','Пішоходи',[0,1,2,3]],['view','Масштаб центру й півдня',[1,.7,.4,.24,.16]],['quality','Графіка міста',[0,1,3]],['light','Освітлення й тіні',[0,1,2]]
]){
 const el=document.createElement('select')
 for(const n of values)el.add(new Option(key==='view'?Math.round(n*100)+'%':key==='quality'?['Low','Medium','High','High'][n]:key==='rate'?'× '+n:['Мінімум','Низько','Звичайно','Високо'][n],n))
 const row=document.createElement('label');row.textContent=label;row.append(el);preferences.append(row)
 try{const saved=localStorage.getItem('city.'+key);if(saved!==null&&values.includes(+saved))settings44[key]=+saved}catch{}
 el.value=settings44[key];el.id='pref-'+key
 el.onchange=()=>{
  const save=(k,n)=>{settings44[k]=n;try{localStorage.setItem('city.'+k,String(n))}catch{}}
  save(key,+el.value)
  if(key==='quality'){
   for(const name of ['traffic','people','light']){
    const n=name==='light'?Math.min(2,+el.value):+el.value===0?1:+el.value===1?2:3
    save(name,n);$('pref-'+name).value=n
   }
  }
 }
}
const railwayRoom=v=>v?.kind==='railHall'||v?.kind==='southHall'
const oppositeHall=v=>places.find(t=>railwayRoom(t)&&v!==t)
const venueTypes={hotel:'Вестибюль готелю',bazaar:'Ринок',railHall:'Вокзал',southHall:'Вокзал',theatre:'Театр',museum:'Музей',food:'Фуд-хол',market:'Супермаркет',mall:'Торговий центр',coffee:'Кафе',burger:'Ресторан',tech:'Магазин техніки',books:'Книгарня',shop:'Магазин',home:'Під’їзд',pharmacy:'Аптека',library:'Бібліотека',post:'Пошта',expo:'Павільйон',terminal:'Автовокзал'}
function listPlaces(){
 const sights=$('sights');sights.replaceChildren()
 for(const v of Southern.sights){
  const btn=document.createElement('button')
  btn.innerHTML='<span>'+v.name+'<small>М2 · '+names[v.id]+'</small></span><b>→</b>'
  btn.onclick=()=>{Journey.build(CityMap.catalog.find(t=>v.way?t.name===v.name:t.key===v.key),zone==='street'?'walk':'metro');hudAt=-1;mapPanel.close();showToast('Пішки · '+v.name)}
  sights.append(btn)
 }
 const list=$('places');list.replaceChildren()
 for(const v of places){
  const btn=document.createElement('button')
  btn.innerHTML='<span>'+v.name+'<small>'+venueTypes[v.kind]+' · '+names[v.id]+' · '+statusOf(v)+'</small></span><b>→</b>'
  btn.onclick=()=>{Journey.build(CityMap.catalog.find(t=>v.way?t.name===v.name:t.key===v.key),zone==='street'?'walk':'metro');hudAt=-1;mapPanel.close();showToast(v.name+' · '+statusOf(v))}
  list.append(btn)
 }
}
function doorTravel(label,place,x,y,id,v,next=1,sound='door'){
 return [label,()=>{
  soundscape.urban(sound)
  transfer={place,x,y,target:id,venue:v,next,left:.42,duration:.42,sound}
 }]
}
function buildingAction(){
 const {x,y}=player
 if(zone==='street'){
  if(Podil.active)return Podil.action()
  const v=byRow.get(rowId(y))
  if(v&&Math.abs(v.x-x)<69&&y>=v.door&&y<=v.door+95){
   if(!isOpen(v))return ['Зачинено · '+hours(v),()=>showToast(v.name+' · '+hours(v))]
   return doorTravel('Увійти · '+v.name,'inside',0,venueSize(v)[1]-74,v.id,v)
  }
 }
 if(!insideCity())return
 const v=venue
 if(v.kind==='passage')return Arcade.action(v)
 if(railwayRoom(v)&&Math.abs(x)<85&&y<-bounds[1]+100){
  const next=oppositeHall(v)
  return doorTravel('Вийти · '+next.name,'street',next.x,next.door+42,next.id,null)
 }
 if(floorNo===1&&v.link&&Math.abs(x)<115&&y>200&&y<324)return Arcade.down(v.link)
 if(floorNo===1&&Math.abs(x)<82&&y>bounds[1]-100)return doorTravel('Вийти на вулицю','street',v.x,v.door+42,v.id,null)
 const nearest=objects.filter(o=>['chair','bench','lift','flight','flat','shopdoor'].includes(o.type)).sort((a,b)=>dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y))[0]
 if(!nearest||Math.abs(x-nearest.x)>nearest.w/2+48||Math.abs(y-nearest.y)>nearest.h/2+55)return
 const o=nearest
 if(o.type==='chair'||o.type==='bench')return ['Сісти',()=>{seat=player;player={x:o.x,y:o.y};p.side=o.face||1}]
 if(o.type==='flat')return ['Квартира · Зачинено',()=>showToast('Приватне помешкання · Зачинено')]
 if(o.type==='lift')return ['Ліфт · Обрати поверх',()=>{keys.clear();touch.clear();$('liftPanel').showModal();for(const b of $('liftPanel').querySelectorAll('[data-floor]'))b.disabled=+b.dataset.floor===floorNo}]
 if(o.type==='flight')return changeFloor(o.to,o.stairs?Math.sign(o.x)*275:o.x,v.kind==='mall'&&!o.stairs?'Ескалатор':'Сходи')
}
function changeFloor(to,x,label){
 return doorTravel(label+' · '+to+' поверх','inside',x,-bounds[1]+177,station,venue,to,label==='Ліфт'?'lift':'steps')
}
$('liftPanel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 $('liftPanel').close()
 if(b.dataset.floor)changeFloor(+b.dataset.floor,0,'Ліфт')[1]()
}
function venueSize(v){
 if(v.building){
  const n=v.variant
  if(railwayRoom(v))return [780,1280]
  if(v.kind==='food')return [655,512]
  if(v.kind==='hotel'||v.kind==='bazaar')return [550,424]
  if(v.kind==='theatre'||v.kind==='museum')return [535+30*n,450]
  if(v.kind==='mall')return [820+n*28,586+n*12]
  if(v.kind==='home')return [350+n*18,325]
  if(v.kind==='market')return [n===0?468:610+n*24,410+n*34]
  if(v.kind==='coffee')return [395+n*36,315+n*22]
  if(v.kind==='burger')return [530+n*30,390]
  return [438+n*24,355+n*18]
 }
 return ({mall:[820,586],home:[350,304],coffee:[395,315],market:[620,433],burger:[525,390]})[v.kind]||[450,355]
}
function interiorLayout(add){
 if(venue.kind==='passage')return Arcade.layout(venue,add)
 bounds=venueSize(venue)
 const [w,h]=bounds,k=venue.kind
 function table(x,y){
  add('table',x,y,78,58)
  for(const d of [-1,1])add('chair',x,y+53*d,34,32,{face:-d})
 }
 if(venue.floors>1){
  if(!venue.building||k!=='home')add('lift',0,-h+55,130,94)
  for(const sign of [-1,1])if(floorNo+sign>=1&&floorNo+sign<=venue.floors)add('flight',sign*188,-h+66,136,116,{to:floorNo+sign})
 }
 if(railwayRoom(venue)){
  for(const d of [-1,1]){
   // Fenced waiting areas along two track beds. The central spine stays open.
   for(const y of [-264,264])add('trackBed',d*480,y,600,286)
   for(const y of [-970,970]){
    add('desk',d*498,y,316,68)
    add('plant',d*698,y,60,60)
    for(const dy of [-134,134])add('bench',d*300,y+dy,172,40)
    table(d*566,y+Math.sign(y)*166)
   }
   for(const y of [-580,580])add('column',d*210,y,64,64)
   add('bench',d*498,0,180,44)
  }
 }else if(k==='hotel'){
  add('desk',0,-285,460,80)
  for(const d of [-1,1]){
   add('plant',d*418,-244,65,65)
   for(const y of [-96,125])add('bench',d*290,y,180,48)
   add('table',d*290,14,92,68)
   add('column',d*190,270,57,57)
  }
 }else if(k==='bazaar'){
  for(const d of [-1,1])for(let i=-1;i<=1;i++){
   add('desk',d*220,210*i,226,62)
   add('rack',d*421,210*i,66,156,{style:i?'books':'tech'})
  }
 }else if(k==='museum'||k==='theatre'){
  for(const d of [-1,1]){
   add('desk',d*250,-h+108,220,68)
   for(let j=0;j<3;j++){
    const y=-146+j*184
    add(k==='theatre'?'column':'exhibit',d*(w-87),y,86,92)
    if(j!==1)add('bench',d*196,y,140,41)
   }
   add('plant',d*354,h-56,60,58)
  }
 }else if(k==='food'){
  for(const d of [-1,1]){
   for(const x of [165,475])add('desk',d*x,-h+126,277,72)
   for(const y of [-158,58,277])for(const x of [170,425])table(d*x,y)
   for(const y of [-252,0,258])add('column',d*583,y,47,47)
  }
 }else if(k==='home'){
  if(venue.building&&floorNo===1)for(const d of [-1,1])add('glass',d*106,h-65,12,126)
  add('mail',-w+40,128,66,134)
  for(const side of [-1,1])add('flat',side*(w-33),-40,60,109)
  add('bench',171,164,112,36);add('plant',-151,208,42,42)
 }else if(k==='post'||k==='library'){
  add('desk',0,-h+115,368,68)
  for(const d of [-1,1]){
   if(k==='library'){
    table(d*168,63)
    add('rack',d*(w-72),0,76,398,{style:'books'})
   }else{
    add('mail',d*(w-60),0,75,295)
    add('bench',d*204,122,158,43)
   }
  }
 }else if(k==='terminal'||k==='expo'){
  for(const d of [-1,1]){
   add('desk',d*156,-h+75,210,58)
   for(const y of [-96,39,174])add(k==='terminal'?'bench':'exhibit',d*201,y,167,48,{side:d})
   add('plant',d*(w-58),h-68,44,44)
  }
 }else if(k==='mall'){
  for(const side of [-1,1]){
   if((venue.building||[7,11,17].includes(venue.id))&&floorNo+side>=1&&floorNo+side<=venue.floors)add('flight',side*340,-h+62,98,104,{stairs:true,to:floorNo+side})
   const x=side*563
   add('glass',x,-387,473,16)
   add('glass',x,349,473,16)
   for(const y of [-277,239])add('glass',side*331,y,16,211)
   if(floorNo===3||venue.eastern&&floorNo===venue.floors){
    add('desk',x,-269,308,70)
    for(const i of [-1,1])table(x+i*102,105)
   }else{
    for(const i of [-1,1])add('rack',x+i*115,-163,88,228,{style:floorNo===1?'tech':'books'})
    add('desk',x,211,182,64)
   }
   for(const y of [-331,330])add('bench',side*192,y,112,36)
   add('plant',side*286,362,49,49)
   add('screen',side*502,-492,193,96)
  }
  add(venue.id===17?'garden':'fountain',0,0,309,146)
 }else if(k==='coffee'||k==='burger'){
  add('desk',0,-h+99,k==='coffee'?368:526,77)
  for(const side of [-1,1]){
   table(side*(w-134),40+side*(venue.variant||0)*22)
   if(k==='burger'){add('terminal',side*143,-93,54,57);table(side*171,176)}
   else {add('plant',side*(w-54),h-56,48,48);add('bench',side*176,208,112,36)}
  }
  if(k==='coffee')table(venue.building?143:0,40)
 }else{
  const market=k==='market'
  if(venue.building&&['books','tech'].includes(k))add('bench',0,-h+85,185,40)
  else for(let x=-w+115;x<w-72;x+=160)add('cold',x,-h+57,143,76,{style:k})
  for(const side of [-1,1]){
   for(let j=0;j<(market&&w>525?3:2);j++)add('rack',side*(147+j*165),-43+side*(venue.variant||0)*22,78,market?345:216,{style:k})
   add('desk',side*234,h-128,192,60)
  }
 }
}
function interiorFixture(o){
 if(o.type==='garden')return parkAtrium()
 const {type,w,h,x,y}=o,a=-w/2,b=-h/2,v=venue,k=v.kind
 c.save();c.translate(x,y)
 if(settings44.light)rr(a+5,b+8,w,h,7,'#10223245')
 switch(type){
 case 'column':
  ellipse(3,5,w*.54,w*.54,'#544641')
  ellipse(0,0,w*.51,w*.51,'#efdfb9')
  ellipse(0,0,w*.38,w*.38,v.color)
  ellipse(-5,-6,w*.21,w*.21,'#c5ad84')
  break
 case 'trackBed':
  rect(a,b,w,h,'#4e5053')
  for(let i=0;i<w;i+=21)rect(a+i,b,11,h,'#48382e')
  for(const off of [-108,-53,53,108]){
   rect(a,off,w,10,'#252629');rect(a,off,w,5,'#c1c2bd')
  }
  for(const edge of [a,a+w-8])rect(edge,b,8,h,gold)
  for(const edge of [b,b+h-7])rect(a,edge,w,7,gold)
  break
 case 'exhibit':{
  rr(a,b,w,h,4,'#405254',gold,3)
  for(let i=-2;i<=2;i++){
   const j=Math.abs((v.osm%89+y+i)%4)
   rect(i*30-12,-19,24,38,['#dca362','#e9d39f','#719486','#91bacb'][j])
   ellipse(i*30,0,9,10,'#fff6d8');ellipse(i*30,0,5,6,v.color)
  }
  rect(a,b,w,5,'#fffde5')
  break
 }
 case 'table':
  rr(a,b,w,h,10,'#925636','#562f21',3);rr(a+4,b+4,w-8,h-8,8,'#daac76')
  for(let i of [-1,1]){ellipse(i*16,2,10,10,'#fff2d6');ellipse(i*16,2,6,6,'#604334')}
  break
 case 'chair':rr(a,b,w,h,7,v.color,ink,2);rect(a,b+(o.face>0?0:26),w,6,gold);break
 case 'plant':
  ellipse(0,0,22,22,'#a97453');for(let i=0;i<8;i++){c.rotate(.785);ellipse(0,10,8,17,i%2?'#356f58':'#6aa064')}break
 case 'glass':rr(a,b,w,h,3,'#5092a3',ink,2);rect(a+3,b+3,w-6,h-6,'#b5e5ea');break
 case 'mail':
 case 'cold':
 case 'rack':{
  rr(a,b,w,h,4,type==='cold'?'#d9faff':'#534739',ink,2)
  if(k==='market'&&v.id===8&&type==='rack'){
   for(let j=0;j<7;j++){
    const y=b+4+j*48
    rr(a+3,y,w-6,45,2,'#b98553',ink,2)
    for(let i=0;i<24;i++){
     const x=a+10+i%6*11,z=y+7+Math.floor(i/6)*10
     ellipse(x,z,5,5,['#c44130','#f0b941','#689446','#804456'][(j+Math.abs(o.x))%4])
     ellipse(x-1,z-2,2,1,'#fffae78a')
    }
   }
   plaque(0,b-13,112,Math.abs(x)<200?'ФРУКТИ':Math.abs(x)<400?'ОВОЧІ':'ЯГОДИ','#755136')
   break
  }
  const cell=type==='mail'?24:o.style==='books'?10:17
  for(let j=5;j<h-12;j+=25)for(let i=5;i<w-cell+2;i+=cell){
   const palette=type==='mail'?['#bccad1']:o.style==='pharmacy'?['white','#70dfbb','#b6dce2']:o.style==='tech'?['#122c43','#426478','#608b9b']:['#ffc651','#ca463e','#84b06e','#fff4dc','#52a0b7']
   rect(a+i,b+j,cell-2,20,palette[Math.floor(Math.abs(Math.cos(i*j+x))*50)%palette.length])
   rect(a+i+2,b+j+5,cell-6,4,type==='mail'?ink:'#ffffff9c')
  }
  if(type==='cold'){rect(a,b,w,h,'#8edcff38');rect(a,b,w,5,'#f3ffff')}
  break
 }
 case 'desk':
  rr(a,b,w,h,8,v.color,ink,3);rect(a+5,b+6,w-10,h-13,'#dcba88')
  for(let i=0;i<(w>300?3:1);i++){
   const u=w>300?i*112-112:0
   person(u,b-17,v.color,0,0,false,1)
   rr(u-26,-19,52,30,4,ink);rect(u-20,-14,40,16,'#7bc6c2');rect(u-8,13,16,7,ink)
  }
  plaque(0,b-54,Math.min(w,190),k==='food'?['КАВА','ВИПІЧКА','ГРИЛЬ','ДЕСЕРТИ'][x<0?(x<-300?0:1):(x<300?2:3)]:railwayRoom(v)&&x>0?'КАФЕ':k==='hotel'?'РЕЦЕПЦІЯ':k==='bazaar'?'КРАМНИЦЯ':k==='library'?'ВИДАЧА КНИГ':k==='post'?'ПОСИЛКИ':k==='expo'?'ІНФОРМАЦІЯ':k==='coffee'?'БАР':k==='burger'||k==='mall'&&(floorNo===3||venue.eastern&&floorNo===venue.floors)?'ЗАМОВЛЕННЯ':'КАСА',v.color)
  break
 case 'terminal':rr(a,b,w,h,6,'#fff3da',ink,3);rect(-20,-23,40,38,v.color);center('M',0,-5,24,gold);break
 case 'lift':case 'flat':case 'flight':{
  const lift=type==='lift',stairs=type==='flight'
  rr(a,b,w,h,5,ink,steel,4)
  if(stairs){
   for(let j=0;j<10;j++)rect(a+10,b+6+j*10+(k==='mall'&&!o.stairs?state.clock*38%10:0),w-20,7,'#93a9af')
   plaque(0,5,120,(o.stairs?'Сходи ':'')+(o.to>floorNo?'↑  ':'↓  ')+o.to+' поверх')
  }else{
   const gap=lift&&$('liftPanel').open?31:2
   for(let d of [-1,1])rect(d<0?a+3:gap,b+4,w/2-gap-3,h-8,lift?'#90a4ae':'#91634a')
   plaque(0,0,lift?112:57,lift?'ЛІФТ   '+floorNo:'№ '+(floorNo*2-(x<0?1:0)))
  }break
 }
 case 'screen':gallery.display('venue/'+v.id+'/'+v.name+'/'+floorNo,x<0?1:3,0,0,w,true);break
 case 'fountain':
  for(let i=0;i<3;i++)ellipse(0,0,155-8*i,73-7*i,['#295877','#b4eff2','#168bb1'][i])
  for(let j=0;j<16;j++){const u=Math.sin(j*21+state.clock*.5)*112,z=Math.cos(j*16+state.clock*.4)*36;ellipse(u,z,9,4,j%2?gold:'#77e9ed');ellipse(u+9,z,3,5,'#e3faff')}
  glow(0,0,179,'102,218,255');break
 default:fixture(o,stations[v.id],'inside')
 }
 c.restore()
}
// Inlaid floor patterns leave the existing clearance and all controls unchanged.
function shoppingGallery(v,h){
 const code=v.building
 const palette={
  23650489:['#a93c35','#f4be5c','#4685a1','#327c66'],
  298139211:['#d9593b','#eba238','#70963e','#387f9e'],
  35486454:['#594332','#bd9356','#836046','#e1b979'],
  108520526:['#295977','#5e9195','#ebf4dc','#bc8847'],
  107096702:['#a54b29','#e1af59','#41686b','#fff0bb']
 }[code]
 if(!palette)return
 rect(-122,-h,244,2*h,code===35486454?'#f7e3c9':'#fffcf27a')
 for(let j=-5;j<=5;j++){
  const y=j*94
  c.save();c.translate(0,y)
  for(const d of [-1,1]){
   const col=palette[(j+6+d)%4]
   if(code===23650489){
    ellipse(d*68,0,31,31,col)
    ellipse(d*68,0,21,21,'#ffecc5')
    center(['А','Б','В','Г'][(j+7+d)%4],d*68,0,21,col)
   }else if(code===298139211){
    c.save();c.translate(d*82,0);c.rotate(.52)
    for(let i=0;i<4;i++)rect(i*12-23,-27,11,54,palette[i])
    c.restore()
   }else if(code===35486454){
    for(let i=-3;i<=3;i++)line(d*9,i*12-11,d*96,i*12+16,palette[(i+7)%4],9)
   }else if(code===108520526){
    line(0,-16,87*d,22,col,9);line(0,-2,87*d,36,'#faf2d9',5)
   }else{
    c.save();c.translate(73*d,0);c.rotate(Math.PI/4);rect(-24,-24,48,48,col);rect(-13,-13,26,26,'#f9e2b9');c.restore()
   }
  }
  c.restore()
 }
}
function paintRoomBase(){
 const [w,h]=bounds,v=venue,k=v.kind,wood=['home','coffee','books'].includes(k)
 rr(-w-12,-h-12,2*w+24,2*h+24,13,v.color,ink,5)
 rect(-w,-h,2*w,2*h,wood?'#ae7958':k==='mall'?(v.osm&&v.id<9?'#dfcdb0':v.id===17?'#d8cde0':'#a7c7d2'):'#dfd9c7')
 const tile=wood?32:62
 for(let y=-h;y<h;y+=tile)for(let x=-w;x<w;x+=wood?128:tile){
  rect(x,y,Math.min(w-x,wood?126:tile-1),Math.min(h-y,tile-1),Math.cos(x*y)>0?'#ffffff30':'#142d3712')
 }
 if(railwayRoom(v)){
  for(const d of [-1,1]){
   const main=(d===1)===(v.kind==='railHall')
   const shade=main?'#694124':'#1f5567'
   rect(-w,d*900-380,2*w,760,main?'#b98c4a31':'#558aa840')
   for(let i=-6;i<=6;i++){
    rect(i*112-45,d*668,90,25,shade)
    rect(i*112-42,d*668+3,84,17,main?'#fff0c1':'#a7dce5')
   }
   plaque(0,d*1205,324,(d>0?'↓ ':'↑ ')+(main?'Центральний вокзал':'Південний вокзал'),shade)
   plaque(0,d*830,303,'Каси ←  Зала очікування  → Кафе',shade)
   rr(-177,d*1017-45,354,90,5,'#112425')
   center('КИЇВ-ПАСАЖИРСЬКИЙ',0,d*1017-25,17,'#ffd56d')
   center('Рух поїздів не запущено',0,d*1017+1,15,'#96edb6')
   center('Конкорс  •  Вихід  '+(d===1?'↓':'↑'),0,d*1017+25,14,'white')
   plaque(0,d*450,245,d===1?'↑ Перехід · Платформи':'↓ Перехід · Платформи',shade)
   rect(d*370-185,-91,370,9,gold);rect(d*370-185,82,370,9,gold)
   plaque(d*281,0,155,'Платформа',shade)
  }
 }else if(k==='theatre'||k==='museum'||k==='food'){
  rect(-80,-h,160,2*h,k==='theatre'?'#942b38':'#a5876238')
  for(const d of [-1,1])rect(81*d,-h,4,2*h,gold)
  plaque(0,-h+31,Math.min(w*1.6,v.name.length*12+82),v.name,v.color)
  plaque(0,k==='food'?-244:-221,245,k==='food'?'KYIV FOOD MARKET':k==='theatre'?'Фоє  ·  Квитки':'Експозиція  ·  Квитки',v.color)
 }else if(k==='terminal'||k==='expo'){
  const bus=k==='terminal'
  rect(-w,-h,2*w,28,v.color)
  plaque(0,-h+25,350,bus?'КИЇВ   •   ЦЕНТРАЛЬНИЙ АВТОВОКЗАЛ':v.name,v.color)
  for(const d of [-1,1]){
   plaque(d*200,-168,188,bus?'ЗАЛ ОЧІКУВАННЯ':d<0?'ЕКСПОЗИЦІЯ А':'ЕКСПОЗИЦІЯ Б',v.color)
   for(let j=0;j<8;j++)rect(d*87-3,-111+j*45,6,32,gold)
  }
  if(bus)plaque(0,229,249,'Рейси не виконуються',ink)
 }
 if(k==='hotel'||k==='bazaar'){
  rect(-75,-h,150,h*2,k==='hotel'?'#225578':'#b28557')
  plaque(0,-h+62,287,k==='hotel'?'ТУРИСТ    /    РЕЦЕПЦІЯ':'БАЗАР НА ЛІСОВІЙ',v.color)
  if(k==='bazaar')for(const d of [-1,1])for(let i=-1;i<=1;i++)
   for(let j=0;j<12;j++)rect(d*220-114+j*19,210*i-54,19,24,j%2?'#f7d8a8':'#b34c31')
 }
 if(k==='mall'){
  if(v.eastern){
   shoppingGallery(v,h)
   for(const d of [-1,1]){
    rect(d*127-6,-h,12,h*2,v.color)
    for(let i=-4;i<=4;i++)ellipse(d*127,i*110,10,10,'#fff6bb')
    plaque(d*490,-59,246,floorNo===v.floors?'Кафе   /   Фудкорт':d<0?'Техніка   •   Сервіс':'Книги   •   Одяг',v.color)
   }
   plaque(0,105,285,v.name+'  ·  '+floorNo,v.color)
  }
  if(v.id===7){
   if(v.link){
    for(let j=-4;j<=4;j++)for(const side of [-1,1]){
     const y=j*73
     rr(side*620-145,y-32,290,64,6,'#417e8c25','#fffbe6',2)
    }
   }else{
    for(let y=-h+24;y<h;y+=74)for(const d of [-1,1]){
     c.save();c.translate(d*131,y);c.rotate(Math.PI/4);rect(-9,-9,18,18,'#855640');c.restore()
    }
   }
  }
  if(v.osm&&v.id<9){
   for(const side of [-1,1]){
    for(let i=-4;i<=4;i++){
     const x=side*244,y=i*86
     rr(x-10,y-40,20,80,5,'#826952')
     rr(x-7,y-35,14,70,4,'#ecd2a2')
     ellipse(x,y,5,5,'#fffada')
    }
   }
   for(const r of [176,165,148,94])ellipse(0,0,r,r*.79,r===176||r===148?v.color:'#f7ebd8')
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    ellipse(158*Math.cos(a),124*Math.sin(a),5,5,'#9b7955')
   }
   for(const d of [-1,1])for(let i=0;i<7;i++){
    rect(d*204-13,342+i*30,26,26,i%2?v.color:'#eedfbf')
   }
  }
  for(const side of [-1,1]){
   rect(side*278-3,-h,6,h*2,'#effdff')
   const names=[['ЕЛЕКТРОНІКА','ТЕХНІКА'],['КНИГИ','КАНЦЕЛЯРІЯ'],['КАВ’ЯРНЯ','ФУДКОРТ']]
   plaque(side*565,-385,241,names[v.eastern&&floorNo===v.floors?2:floorNo-1][+(side>0)],v.color)
   plaque(side*337,27,135,(floorNo===3||v.eastern&&floorNo===v.floors)?(side>0?'Їжа  →':'←  Кава'):side>0?'Магазин  →':'←  Магазин',ink)
  }
  for(const d of [-1,1]){
   for(let j=0;j<6;j++)rect(-152+j*52,d*405,44,5,'#f3f5e8')
   for(const x of [-281,281]){ellipse(x,d*407,10,10,'#fdfde9');glow(x,d*407,74,'255,249,199')}
  }
  if(v.link&&floorNo===1)plaque(0,285,270,'↓ Підземний перехід',v.color)
  center(v.osm?v.name.toUpperCase():v.id===17?'R E S P U B L I K A    P A R K':'O C E A N    P L A Z A',0,388,20,'#285474')
  plaque(0,-242,316,v.building||[7,11,17].includes(v.id)?'↑ Ліфт · Ескалатори · Сходи':'↑  Ліфт   ·   Ескалатори',v.color)
  plaque(0,235,287,floorNo===1?'↓  Вихід  ·  '+names[v.id]:'Вихід на 1 поверсі',v.color)
 }else if(k==='coffee'||k==='burger'){
  rect(-w,-h,w*2,36,v.color)
  for(let i=-2;i<=2;i++)rect(i*136-57,-h+8,114,17,gold)
  gallery.display('venue/'+v.id+'/'+v.name+'/'+floorNo,2,-w+81,-h+92,119,true)
  gallery.display('venue/'+v.id+'/'+v.name+'/'+floorNo,1,w-81,-h+92,119)
 }else if(k==='home')plaque(0,-56,185,'Поверх '+floorNo,v.color)
 if(v.building&&!railwayRoom(v)&&!['mall','home','food','museum','theatre'].includes(k)){
  const title=k==='coffee'?'Еспресо   ·   Лате   ·   Чай':k==='burger'?'Меню    /    Замовлення    /    Видача':v.name
  plaque(0,-h+19,Math.min(w*1.6,Math.max(238,12*title.length)),title,v.color)
 }
 if(settings44.light)for(let d of [-1,1])for(let f of [-1,1])glow(d*w*.55,f*h*.55,Math.min(280,h*.7),wood?'255,202,115':'255,255,225')
}
// Only cache the static backdrop at a settled, pixel-identical projection.
// Moving doors, seats, escalators, posters and people are rendered live.
let roomLayer=null
function drawInterior(){
 if(venue.kind==='passage')return Arcade.draw(venue)
 const [w,h]=bounds,v=venue,k=v.kind
 const screen=c,W=c.canvas.width,H=c.canvas.height
 const m=c.getTransform?.()
 const cacheable=m&&W*H<=1500000&&(k==='mall'||railwayRoom(v))
 if(!cacheable)paintRoomBase()
 else{
  const key=[v.key,floorNo,settings44.light,settings44.quality,W,H,m.a,m.d,m.e,m.f].join('/')
  if(roomLayer?.key!==key)roomLayer={key,count:0}
  if(++roomLayer.count<3)paintRoomBase()
  else{
   if(!roomLayer.canvas){
    const el=document.createElement('canvas')
    el.width=W;el.height=H
    try{
     c=el.getContext('2d')
     c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f)
     paintRoomBase()
    }finally{c=screen}
    roomLayer.canvas=el
   }
   c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(roomLayer.canvas,0,0);c.restore()
  }
 }
 for(const o of objects)if(Math.abs(o.x-cam.x)<width/camera.zoom/2+o.w/2+90&&
  Math.abs(o.y-cam.y)<height/camera.zoom*.53+o.h/2+180)interiorFixture(o)
 if(floorNo===1){
  rect(-79,h-11,158,24,ink);const gap=Math.abs(player.x)<108&&player.y>h-129?54:2
  for(let d of [-1,1])rect(d<0?-78:gap,h-10,78-gap,17,'#88bdcf')
  plaque(0,h-31,142,'↓  Вихід',v.color)
 }
 indoorPeople()
 const fade=clamp(1-(state.clock-roofTime)/.52,0,1)
 if(fade){c.save();c.globalAlpha=fade;rect(-w,-h,2*w,2*h,'#445765');for(let i=-w;i<w;i+=28)rect(i,-h,4,2*h,'#667b83');c.restore()}
}
function indoorPeople(){
 if(!settings44.people)return
 if(railwayRoom(venue)){
  for(let j=0;j<14;j++){
   const t=state.clock*.17+j*1.46,x=(j%2?1:-1)*(57+j%4*24),y=Math.sin(t)*1120
   person(x,y,colors[j%4],0,state.clock*9,false,Math.sign(Math.cos(t)))
   rr(x+14,y+3,14,18,3,j%2?'#8f4327':'#243b4e',ink,2)
   rect(x+18,y-2,7,5,ink)
  }
  return
 }
 if(venue.kind==='home'){
  if(venue.central||venue.eastern)person(95,Math.sin(state.clock*.3)*88,colors[2],0,state.clock*7,false,1)
  return
 }
 const mall=venue.kind==='mall',cafe=['coffee','burger'].includes(venue.kind)
 for(const side of [-1,1]){
  const n=side+2,travel=Math.sin(state.clock*.44+n)
  if(mall){
   person(side*223,travel*241,colors[n],0,state.clock*10,false,Math.sign(Math.cos(state.clock*.44+n)))
   person(side*564,travel*122,colors[n+1],0,state.clock*9,false,1)
  }else if(cafe)person(side*(venue.building?55:78),travel*91,colors[n],0,state.clock*9,false,1)
  else person(side*60,travel*190,colors[n],0,state.clock*9,false,1)
 }
}
