const stations=[
 {xy:[0,0],meters:1200,dwell:26,ambience:.45,style:'stone',tracks:[1,-1],platformY:325,name:'Контрактова площа',floor:'#d6cebb',stone:'#b96846',trim:'#873e29',light:'255,222,157',street:'Контрактова площа'},
 {xy:[6000,0],meters:1200,dwell:26,ambience:.56,style:'mosaic',tracks:[1,-1],platformY:325,name:'Тараса Шевченка',floor:'#bfcbd1',stone:'#4e798c',trim:'#193d55',light:'180,228,255',street:'вул. Межигірська'}
]
const names=stations.map(s=>s.name)
let station=0,zone='platform',ride=null,car=0,objects=[],bounds,seat=null,walk=0
let player={x:0,y:95},cam={...player},money=80,tickets=0,transfer=null
let platformObjects,gateEffect=null
function enter(place,x,y){
 if(place==="car")platformObjects=objects
 zone=place;seat=null;player={x,y};cam={x,y};objects=[]
 function add(type,x,y,w,h,extra={}){objects.push({type,x,y,w,h,...extra})}
 function access(y){
  add('stairs',-100,y,160,100)
  add('escalator',100,y,146,100)
 }
 if(zone==='platform'){
  bounds=[platformWidth,218];access(0)
  for(let side of [-1,1]){
   for(let x=300;x<3050;x+=240){
    for(let y of [-94,94])add('column',side*x,y,52,48)
    add('bench',side*x,0,112,36)
   }
   for(let x of [420,1140])add('board',side*x,0,74,26)
  }
 }else if(zone==='hall'){
  bounds=[880,455];access(-310)
  for(let side of [-1,1]){
   add('rail',side*571,0,618,20)
   add('kiosk',side*435,219,206,100)
   add('machine',side*225,215,68,72)
   add('bench',side*630,-248,112,36)
   for(let y of [-155,340])add('column',side*720,y,52,48)
  }
  for(let x=-250;x<=250;x+=100)add('gate',x,0,24,76)
  for(let x=-200;x<=200;x+=100)add('pass',x,0,76,15)
  add('exit',0,434,286,42)
 }else if(zone==='street'){
  streetLayout(add)
 }else{
  bounds=[544,84]
  for(let [a,b] of spans)for(let y of [-64,64])add('cushion',(a+b)/2,y,b-a,28)
  for(let x of [-270,0,270])for(let y of [-24,24])add('pole',x,y,8,8)
  for(let side of [-1,1]){
   if(car===side*2312)add('cab',side*512,0,114,174)
   else for(let y of [-54,54])add('box',side*488,y,46,26)
  }
 }
}
function blocked(x,y){
 return (zone==="street"?x< -937||x>6937:Math.abs(x)>bounds[0]-13)||Math.abs(y)>bounds[1]-13||objects.some(o=>Math.abs(o.x-x)<o.w/2+13&&Math.abs(o.y-y)<o.h/2+13)
}
function travel(label,place,x,y,duration=.32,target=station){
 return [label,()=>{transfer={left:duration,duration,place,x,y,target}}]
}
function interaction(){
 if(transfer||paused)return
 if(seat)return ['Встати',()=>{player=seat;seat=null}]
 const {x,y}=player
 if(zone==='platform'||ride){
  for(let t of trains){
   if(ride?ride!==t||y*t.dir<4:-y*t.dir<159)continue
   if(t.s!==station||!doorsOpen(t)||(!ride&&terminal(t.s,t.dir)))continue
   for(let c of ride?[car]:cars)for(let d of portals){
    if(Math.abs(x-d-(ride?0:c))>42)continue
    if(ride)return ['Вийти на платформу',()=>{ride=null;enter('platform',c+d,-175*t.dir)}]
    return ['У вагон · '+names[t.leg.to],()=>{ride=t;car=c;enter('car',d,20*t.dir)}]
   }
  }
 }
 if(zone==='hall'&&Math.abs(x)<248&&Math.abs(y)<80&&Math.abs(x-Math.round(x/100)*100)<34){
  const out=y<0
  return [out?'Пройти до виходу':'Прикласти квиток',()=>{
   if(!out&&!tickets)return soundscape.gate(false),showToast('Купіть квиток у касі або терміналі')
   if(!out)tickets--
   soundscape.gate(true);player.y=out?66:-66;gateEffect={x:Math.round(x/100)*100,until:state.clock+.65}
  }]
 }
 if(ride){
  const free=seats.filter(s=>!occupied(ride,car,s)).sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y))[0]
    if(dist(x,y,free.x,free.y)<58)return ['Сісти',()=>{seat=player;player={...free};beep(370,.06)}]
 }
 const distanceTo=o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w/2),Math.max(0,Math.abs(y-o.y)-o.h/2))
 for(let o of objects.filter(o=>["bench","entry","exit","machine","kiosk","stairs","escalator"].includes(o.type)).sort((a,b)=>distanceTo(a)-distanceTo(b))){
  if((o.type==="stairs"&&x>0)||(o.type==="escalator"&&x<=0))continue
  if(distanceTo(o)>53)break
  switch(o.type){
   case 'seat':case 'bench':return ['Сісти',()=>{seat=player;player={x:o.x,y:o.y}}]
   case 'entry':if(y>-125&&Math.abs(x-o.x)<163)return travel('Увійти · '+names[o.id],'hall',0,345,.32,o.id);break
   case 'exit':return travel('Вийти в місто','street',entrances[station],-76)
   case 'machine':case 'kiosk':return ['Купити квиток · 8 ₴',()=>{
    if(money<8)return showToast('Недостатньо коштів')
    money-=8;tickets++;chime();showToast('Квиток придбано')
   }]
   case 'stairs':case 'escalator':{
    const up=zone==='platform',es=o.type==='escalator'
    return travel((es?'Ескалатор':'Сходи')+(up?' · До виходу':' · На платформу'),up?'hall':'platform',o.x,up?-214:95,es?1.35:.55)
   }
  }
 }
}
