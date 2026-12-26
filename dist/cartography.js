// The map only references the lightweight atlas. It never requests scene chunks.
const CityMap=(()=>{
 const sheet=$('cityMap'),canvas=$('citySheet'),mini=$('miniCanvas'),search=$('citySearch')
 const {vector,tracks}=KyivAtlas,centers=Journey.stops
 const [leftEdge,north,east,south]=osmIndex.bounds,west=Math.min(leftEdge,centers[metroIndex.byId.get('M1').last][0]-125)
 const marker=(name,kind,point,more={})=>({name,kind,point,...more})
 const terms=['героев днепра','минская','оболонь','почайна петровка','тараса шевченко','контрактовая площадь','почтовая площадь','майдан независимости площадь независимости','площадь украинских героев льва толстого','олимпийская','дворец украина','лыбедская','демеевская','голосеевская','васильковская','выставочный центр вднх','ипподром','теремки']
 const aliases={'Соловʼяненка':'вулиця Олександра Бойченка Бойченко','Україна в мініатюрі':'Київ у мініатюрі','Гетьмана Павла Полуботка':'Попудренка','ХІТ MALL':'hit mall','Південний вокзал':'київ пасажирський','Київ-Пасажирський':'центральний залізничний вокзал','Kyiv Food Market':'київський маркет їжі київ фуд маркет','Князів Острозьких':'московська','Павла Полуботка':'Попудренка Попудренко','Гостинний':'гостиный двор гостиний двір','філармонія':'филармония','Києво-Могилянська':'киево могилянская академия могилянка','Головпоштамт':'главпочтамт','Монумент':'монумент независимости','Київський фунікулер':'киевский фуникулер','Річковий':'речной вокзал','річковий вокзал':'речной вокзал','Готель':'гостиница отель','адміністрація':'кмда кгга мэрия','Межигірська':'межигорская','Костянтинівська':'константиновская','Велика Васильківська':'большая васильковская красноармейская','Пасаж':'пассаж','Голосіївський парк':'голосеевский парк','Хрещатик':'крещатик','Голосіїв':'голосеев','Васильківська':'васильковская','Глушкова':'глушкова','Лукʼяненка':'лукьяненко маршала малиновского','Бандери':'бандеры','Героїв Дніпра':'героев днепра','Контрактова':'контрактовая','Бессараб':'бессарабский рынок бессарабская площадь','Європейська':'европейская площадь','Володимирський узвіз':'владимирский спуск','Олімпійський':'олимпийский','Україна':'украина','Заболотного':'заболотного','Оболонський':'оболонский','Антоновича':'антоновича горького','Кільцева':'кольцевая дорога','Сагайдачного':'сагайдачного','Respublika':'республика парк республіка','Ocean Plaza':'океан плаза оушен плаза','Globus':'глобус','Dream':'дрим дрім','Іподром':'ипподром','ВДНГ':'вднх','експоцентр':'выставочный центр','Сільпо':'сильпо','Гастроном':'гастроном'}
 const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/і/g,'и').replace(/ї/g,'и').replace(/є/g,'е').replace(/ы/g,'и').replace(/[ʼ’'ьъ«»".-]/g,'').trim()
 const venues=places.map(v=>marker(v.name,'Заклад',KyivGeo.metres(v.x,v.door+42),{key:v.key,station:v.id,floors:v.floors,category:venueTypes[v.kind],aliases:names[v.id]}))
 const stationsList=names.map((name,i)=>marker(name,lineLabel(i),surfaceOpen(i)?KyivGeo.metres(...entrances[i]):centers[i],{station:i,aliases:terms[i]||['крещатик','театральная','университет','вокзальная','политехнический институт кпи кпі','шулявская','берестейская','нивки','святошин святошино','житомирская','академгородок академместечко','арсенальная','днепр','гидропарк','левобережная','дарница','черниговская','лесная'][i-18]}))
 const pins=[...stationsList.filter(Boolean),...venues,
  marker('А-БА-БА-ГА-ЛА-МА-ГА · Басейна, 1/2','Орієнтир',[562,2653],{viewOnly:true,aliases:'видавництво самовивіз абабагаламага'}),
  ...KyivAtlas.sights.map(([name,x,y])=>marker(name,'Орієнтир',[x,y])),...Southern.sights.map(v=>marker(v.name,'Орієнтир',Journey.at(v),{station:v.id})),
  ...Arcade.groups.flatMap(g=>g.doors.map(d=>marker(g.name+' · '+d.label,'Перехід',Journey.at(d),{door:d.osm,station:g.id}))),
  ...Podil.exits.map(e=>marker(((e.outOnly?'Вихід ':'Вхід ')+(e.number||'')+' · ')+names[e.station],(e.outOnly?'Вихід ':'Вхід ')+lineLabel(e.station),Journey.at(e),{station:e.station,exit:e.id}))]
 const catalog=pins.filter(t=>!t.exit)
 const known=new Set(catalog.map(t=>normalize(t.name)))
 for(const [name,type,x,y,alias] of KyivAtlas.search){
  const k=normalize(name)
  if(known.has(k)||!k)continue
  known.add(k);catalog.push(marker(name,({road:'Вулиця',sand:'Пляж',residential:'Квартал',bazaar:'Ринок',park:'Парк',house:'Будівля',plaza:'Площа'})[type],[x,y],{aliases:alias}))
 }
 for(const v of catalog){
  v.tokens=normalize([v.name,v.category||'',v.aliases||'',...Object.entries(aliases).filter(([a])=>v.name.includes(a)).map(t=>t[1])].join(' '))
 }
 // An edge street may have no connected public sidewalk in this extract.
 // Keep it searchable at its actual position without inventing a walkable destination.
 for(const [kind,name,,,,,,rings] of vector){
  if(kind!=='road'||!name||known.has(normalize(name)))continue
  const p=rings[0],j=2*Math.floor(p.length/4)
  catalog.push(marker(name,'Вулиця',p.slice(j,j+2),{tokens:normalize(name),viewOnly:true}))
  known.add(normalize(name))
 }
 const load=k=>{try{return JSON.parse(localStorage.getItem('m2.'+k)||'[]').filter(v=>v&&Array.isArray(v.point)&&v.point.every(Number.isFinite)&&typeof v.name==='string').slice(0,40)}catch{return []}}
 const restorePlaces=k=>load(k).map(t=>t.station>=18?(pins.find(p=>t.exit?p.exit===t.exit:t.key!=null?p.key===t.key:p.kind===t.kind&&p.name===t.name)||t):t)
 let fav=restorePlaces('fav'),recent=restorePlaces('recent')
 function remember(k,a){try{localStorage.setItem('m2.'+k,JSON.stringify(a))}catch{}}
 const same=(a,b)=>a.name===b.name&&a.point[0]===b.point[0]&&a.point[1]===b.point[1]
 const view={x:0,y:0,s:.65}
 let picked=null,tab='all',labels=[],visiblePins=[],dirty=true,lastRender=-10,stamp='',level=false
 const buckets=new Map(),big=[]
 for(let i=0;i<vector.length;i++){
  const [k,,n,l,u,r,b]=vector[i]
  if(['water','park','plaza','residential','industrial','retail','road'].includes(k))big.push(i)
  for(let x=Math.floor(l/500);x<=Math.floor(r/500);x++)for(let y=Math.floor(u/500);y<=Math.floor(b/500);y++){
   const id=x+','+y
   if(!buckets.has(id))buckets.set(id,[])
   buckets.get(id).push(i)
  }
 }
 const rank={industrial:-4,retail:-3,residential:-2,campus:-1,parking:2,play:2,sand:2,bazaar:2,park:0,water:1,plaza:2,house:3,path:4,road:5}
 const cached=new Map()
 function shape(i){
  if(cached.has(i))return cached.get(i)
  const [k,,,,,,,rings]=vector[i],p=new Path2D()
  for(const a of rings){p.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)p.lineTo(a[j],a[j+1]);if(!['road','path'].includes(k))p.closePath()}
  if(cached.size>=2200)cached.delete(cached.keys().next().value)
  cached.set(i,p);return p
 }
 function nearby(l,u,r,b,s){
  if(s<.105)return big
  const indices=new Set()
  for(let x=Math.floor(l/500);x<=Math.floor(r/500);x++)for(let y=Math.floor(u/500);y<=Math.floor(b/500);y++)for(const i of buckets.get(x+','+y)||[])indices.add(i)
  return [...indices].filter(i=>{const [,,,x,y,a,z]=vector[i];return x<=r&&a>=l&&y<=b&&z>=u}).sort((a,b)=>rank[vector[a][0]]-rank[vector[b][0]])
 }
 big.sort((a,b)=>rank[vector[a][0]]-rank[vector[b][0]])
 function line(g,points,color,w){
  if(!points.length)return
  g.beginPath();g.moveTo(points[0][0],points[0][1])
  for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1])
  g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 function dot(g,x,y,r,bg,stroke='white'){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=bg;g.fill();g.strokeStyle=stroke;g.lineWidth=1.6;g.stroke()
 }
 function playerIcon(g,x,y,angle){
  g.save();g.translate(x,y);g.rotate(angle);dot(g,0,0,9,'#173448')
  g.beginPath();g.moveTo(13,0);g.lineTo(-5,5);g.lineTo(-2,0);g.lineTo(-5,-5);g.closePath()
  g.fillStyle='white';g.fill();g.restore()
 }
 function text(g,title,x,y,size,color='#1f4051',halo='#fff'){
  g.font='650 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle'
  g.lineWidth=3;g.strokeStyle=halo;g.strokeText(title,x,y);g.fillStyle=color;g.fillText(title,x,y)
 }
 function routeLayer(g,s,l,u,r,b){
  const trip=Journey.active
  if(!trip||trip.status!=='ok')return
  for(const [j,path] of trip.paths.entries()){
   if(j===0&&trip.leg)continue
   const start=j===0?trip.cursor:0
   g.beginPath()
   // Reuse bounds for blocks of 64 steps, also when the mini-map follows the player.
   for(let j=start>>6;j<path.tiles.length;j++){
    const [x,y,a,z]=path.tiles[j]
    if(x>r||a<l||y>b||z<u)continue
    const n=Math.max(start,j*64)
    g.moveTo(path[n][0],path[n][1])
    for(let i=n+1;i<Math.min(path.length,j*64+65);i++)g.lineTo(path[i][0],path[i][1])
   }
   g.lineWidth=6/s;g.strokeStyle='white';g.stroke();g.lineWidth=3.8/s;g.strokeStyle='#ff7919';g.stroke()
  }
  if(trip.rail){
   const a=ride&&trip.leg?ride.s:trip.from,b=trip.to
   const seg=Journey.railPath(zone==='link'?junction(b):trip.leg?station:a,b)
   g.setLineDash([6/s,4/s]);line(g,seg,'#ff7919',3.3/s);g.setLineDash([])
  }
 }
 function paint(target,small=false){
  const g=target.getContext('2d'),w=target.clientWidth||300,h=target.clientHeight||180,ratio=Math.min(2,dpr||1)
  if(target.width!==Math.round(w*ratio)||target.height!==Math.round(h*ratio)){
   target.width=Math.round(w*ratio);target.height=Math.round(h*ratio)
  }
  g.setTransform(ratio,0,0,ratio,0,0);g.fillStyle='#dae5e7';g.fillRect(0,0,w,h);g.lineJoin=g.lineCap='round'
  if(zone!=='street'&&(small||level))return schematic(g,w,h,small)
  const p=Journey.location(),x=small?p[0]:view.x,y=small?p[1]:view.y,s=small?Math.min(w,h)/178:view.s
  const l=x-w/(2*s),u=y-h/(2*s),r=x+w/(2*s),b=y+h/(2*s)
  const xy=([a,z])=>[(a-l)*s,(z-u)*s]
  const ids=nearby(l,u,r,b,s),roads=[],areas=[]
  g.save();g.scale(s,s);g.translate(-l,-u)
  const edge=KyivGeo.touches(l,u,r,b)||!KyivGeo.contains(x,y)
  if(r>4530&&l<5400){
   for(const ring of osmIndex.east.water){
    g.beginPath();for(const p of ring)g.lineTo(...p);g.closePath();g.fillStyle='#78bede';g.fill()
   }
   for(const path of osmIndex.east.roads)line(g,path,'#88989d',8)
  }
  if(r>6300&&l<7100&&s>.22)for(const path of osmIndex.east.yard)line(g,path,'#879095',1.2)
  if(r>2600&&l<4750){
   for(const ring of osmIndex.crossing.water){
    g.beginPath();for(const p of ring)g.lineTo(...p);g.closePath();g.fillStyle='#78bede';g.fill()
   }
   for(const path of osmIndex.crossing.roads)line(g,path,'#88989d',8)
  }
  if(edge){g.save();g.clip(KyivGeo.limit)}
  g.fillStyle='#f6f5ee';g.fillRect(l,u,r-l,b-u)
  for(const i of ids){
   const [k,name,n,x0,y0,x1,y1,rings]=vector[i]
   if(x1<l||x0>r||y1<u||y0>b)continue
   if(k==='house'&&s<.105||k==='path'&&s<.32)continue
   const path=shape(i)
   if(k==='road'||k==='path'){
    g.strokeStyle=k==='path'?'#d1bda3':s<.105&&n===1?'#bcc2bb':'#99a6af'
    g.lineWidth=k==='path'?Math.max(1/s,1.3):Math.max((s<.105&&n===1?.54:.9)/s,n*3.35)
    g.stroke(path)
    if(!small&&name&&k==='road'&&s>.22)roads.push([name,rings[0],n])
   }else{
    if(!small&&name&&s>.22&&(k==='park'||k==='water')&&s*(x1-x0)>name.length*7){
     const x=(x0+x1)/2,y=(y0+y1)/2
     if(g.isPointInPath(path,...xy([x,y]).map(a=>a*ratio),'evenodd'))areas.push([name,...xy([x,y]),k])
    }
    g.fillStyle=({residential:'#e4e9d9',industrial:'#dadbd7',retail:'#eee1d4',campus:'#ede7d7',parking:'#dce1e2',sand:'#f5d894',play:'#f1d09e',bazaar:'#edc6ae',house:'#cdd3d7',park:'#9dc899',water:'#80c9f0',plaza:'#e3dbc8'})[k]
    g.fill(path,'evenodd')
    if(k==='house'&&s>.8){g.lineWidth=.55/s;g.strokeStyle='#9fafb8';g.stroke(path)}
   }
  }
  if(l<2670&&s>.22)for(const [kind,path] of osmIndex.infrastructure||[]){
   if(kind==='rail'){
    if(path.some(([x,y])=>x>=l-120&&x<=r+120&&y>=u-120&&y<=b+120))line(g,path,'#776c71',1.8)
   }else if(s>.5&&path[0]>l&&path[0]<r&&path[1]>u&&path[1]<b){
    g.fillStyle='#387887';g.fillRect(path[0]-2.5/s,path[1]-2.5/s,5/s,5/s)
   }
  }
  if(edge)g.restore() // Only the surface layer is limited by the OSM polygon.
  if(r>4530&&l<5400){
   for(const ring of osmIndex.east.water){
    g.beginPath();for(const p of ring)g.lineTo(...p);g.closePath();g.fillStyle='#78bede';g.fill()
   }
   for(const path of osmIndex.east.roads)line(g,path,'#88989d',8)
  }
  if(r>6300&&l<7100&&s>.22)for(const path of osmIndex.east.yard)line(g,path,'#879095',1.2)
  if(r>2600&&l<4750){
   for(const path of osmIndex.crossing.roads)line(g,path,'#8596a1',7)
   for(const path of osmIndex.crossing.tunnels)line(g,path,'#d58c40',2)
  }
  line(g,Journey.railPath(35,28),'#c72b38',(small?2:3)/s)
  if(!small&&s>.22&&l<3550&&r>3550)areas.push(['Міст Метро',...xy([3550,2520]),'road'])
  g.setLineDash([4/s,3/s]);for(const link of transferPlan)if(link.open)line(g,link.ends.map(i=>centers[i]),'#713ba1',2/s);g.setLineDash([])
  line(g,Journey.railPath(36,41),'#167550',(small?2:3)/s)
  for(const path of tracks)line(g,path,'#1266c7',(small?2:3)/s)
  if(edge){g.save();g.strokeStyle='#46716b';g.lineWidth=3/s
  g.setLineDash([7/s,4/s]);g.stroke(KyivGeo.limit);g.restore()}
  routeLayer(g,s,l,u,r,b)
  g.restore()
  if(!small){visiblePins=[];labels=[]}
  const used=new Set(),overview=s<.105&&!small
  function label(name,X,Y,color,size=12){
   if(small||used.has(name)||X<-20||X>w+20||Y<8||Y>h-6)return
   const a=name.length*size*.29
   if(labels.some(([x,y,d])=>Math.abs(X-x)<a+d+5&&Math.abs(Y-y)<16))return
   labels.push([X,Y,a]);used.add(name);text(g,name,X,Y,size,color)
  }
  for(const t of pins){
   const m=t.station!=null&&lineLabel(t.station)===t.kind
   if(!m&&s<.26||small&&!m&&!t.exit&&!t.door&&!t.category||t.exit&&s<.55&&!small)continue
   const [X,Y]=xy(m?centers[t.station]:t.point)
   if(X<-15||X>w+15||Y<-12||Y>h+12)continue
   const color=t.category?'#12685c':t.station>=36?'#167550':t.station>=18?'#c72b38':m||t.exit?'#075eb8':t.door?'#7154aa':t.kind==='Орієнтир'?'#95632e':'#167267'
   dot(g,X,Y,m?small?5:8:small?3.5:6,color)
   if(!small){
    visiblePins.push({t,X,Y})
    if(m||t.door||t.exit||t.category)text(g,t.category?'↳':m?'М':t.exit?'↗':'↓',X,Y,9,'white',color)
    if(m&&overview){
     const n=t.station,side=n%2?-1:1,fs=w<520?11:13
     const width=t.name.length*fs*.31,anchor=clamp(X+side*(width+12),width+4,w-width-4)
     let yy=Y;while(yy<h-18&&labels.some(([a,b,d])=>Math.abs(a-anchor)<d+width+5&&Math.abs(b-yy)<16))yy+=4
     label(t.name,anchor,yy,color,fs)
    }else if(m||s>.85&&!t.exit)label(t.name,X,Y-(m?16:13),color,m?13:11)
   }
  }
  for(const [name,x,y,k] of areas)label(name,x,y,k==='water'?'#075e93':'#225537',13)
  for(const [name,a,n] of roads.sort((a,b)=>b[2]-a[2])){
   if(used.has(name))continue
   for(let i=2;i<a.length;i+=2){
    const t=xy([(a[i]+a[i-2])/2,(a[i+1]+a[i-1])/2])
    if(t[0]<0||t[0]>w||t[1]<0||t[1]>h)continue
    label(name,...t,'#455461',11);break
   }
  }
  const trip=Journey.active,point=(!small&&(picked?.kind==='М1'?centers[picked.station]:picked?.point))||trip?.end||trip?.target.point
  if(point){const [a,b]=xy(point);dot(g,a,b,8,'#fb7716');dot(g,a,b,2,'white')}
  const orientation=ride?Math.atan2(centers[ride.leg.to][1]-p[1],centers[ride.leg.to][0]-p[0]):Journey.facing
  playerIcon(g,...xy(p),orientation)
  if(!small){
   const meters=[5,10,20,50,100,200,500,1000,2000].find(v=>v*s>=52)||2000
   g.fillStyle='#264354';g.fillRect(12,h-16,meters*s,3);text(g,meters>=1000?meters/1000+' км':meters+' м',12+meters*s/2,h-27,11)
  }
 }
 function schematic(g,w,h,small){
  g.fillStyle='#102939';g.fillRect(0,0,w,h)
  if(ride){
   const dir=ride.dir,next=terminal(station,dir)?-1:along(station,dir)
   line(g,[[16,h*.54],[w-16,h*.54]],lineOf(station).color,5)
   if(Journey.active?.rail&&heading(station,nextGoal(station,Journey.active.to))*dir>0)line(g,[[22,h*.54],[w-22,h*.54]],'#ff942c',2.5)
   for(const [x,i] of [[22,station],[w-22,next]])if(names[i])dot(g,x,h*.54,5,'#1064ad')
   const progress=ride.leg.kind==='run'?ride.distance/ride.leg.m:0
   playerIcon(g,22+(w-44)*progress,h*.54,0)
   text(g,names[station],w/2,h*.2,small?10:17,'white','#102939')
   text(g,'→ '+(names[next]||'Оборот'),w/2,h*.83,small?10:16,'#9bdbff','#102939')
   return
  }
  const [bw,bh]=bounds
  const span=small?Math.min(bw,zone==='platform'?565:470):bw
  const s=Math.min((w-10)/(2*span),(h-10)/(2*bh))
  const cx=clamp(player.x,-bw+span,bw-span)
  const point=(x,y)=>[w/2+(x-cx)*s,h/2+y*s]
  g.fillStyle='#305268';g.fillRect(...point(-bw,-bh),bw*2*s,bh*2*s)
  if(zone==='platform')for(const d of [-1,1]){
   const y=h/2-(station===30?111:bh)*s*d
   line(g,[[0,y],[w,y]],lineOf(station).color,4)
   if(!small)text(g,'→ '+names[endOf(station,d)],w/2,y+18*d,13,'white','#193e54')
  }
  const signs={landing:'Перехід',corridor:interchanges[station]?.open?'Перехід':'Зачинено',exit:surfaceOpen(station)?'Вихід':'Зачинено',kiosk:'Каса',machine:'Квитки',stairs:'Сходи',escalator:'Ескалатор',lift:'Ліфт',flight:'↕',stairwell:'Вихід'}
  for(const o of objects){
   const [x,y]=point(o.x,o.y)
   const title=o.type==='landing'?(o.i?'Вихід '+o.i:lineLabel(Link.end(o.x))):signs[o.type]
   g.fillStyle=title?'#61c4ac':o.type==='pass'?'#ffa34d':'#7290a1'
   g.fillRect(x-o.w*s/2,y-o.h*s/2,Math.max(1,o.w*s),Math.max(1,o.h*s))
   if(title&&!small)text(g,title,x,y,11,'white','#184755')
  }
  if(insideCity()&&floorNo===1&&venue.kind!=='passage')text(g,'Вихід',...point(0,bh-33),10,'white','#184755')
  line(g,Journey.indoorPath().map(p=>point(...p)),'#ff942c',2.8)
  const target=Journey.indoorTarget()
  if(target&&Journey.active)dot(g,...point(...target),5,'#ff7919')
  playerIcon(g,...point(player.x,player.y),Journey.facing)
 }
 function resize(){dirty=true}
 function centerHere(){
  const [x,y]=Journey.location()
  Object.assign(view,{x,y,s:1.04});level=zone!=='street';dirty=true
 }
 function zoom(mult,px=canvas.clientWidth/2,py=canvas.clientHeight/2){
  if(level){level=false;centerHere();level=false}
  const old=view.s
  view.s=clamp(old*mult,.012,9)
  view.x+=(px-canvas.clientWidth/2)*(1/old-1/view.s);view.y+=(py-canvas.clientHeight/2)*(1/old-1/view.s)
  dirty=true
 }
 function matches(q){
  const term=normalize(q)
  if(['станції метро','метро','станции метро'].map(normalize).includes(term))return stationsList.filter(Boolean)
  if(term===normalize('пляжі'))return catalog.filter(t=>t.kind==='Пляж')
  const groups={'ринки':['bazaar'],'готелі':['hotel'],'театри':['theatre'],'музеї':['museum'],'вокзали':['railHall','southHall'],'парки':['park'],'доступні інтер’єри':null,'інтер’єри':null,'заклади':null,'аптеки':['pharmacy'],'кафе':['coffee'],'ресторани':['burger','food'],'рестораны':['burger'],'супермаркети':['market'],'супермаркеты':['market'],'торгові центри':['mall'],'торговые центры':['mall'],'тц':['mall'],'трц':['mall'],'магазини':['shop','tech','books'],'під’їзди':['home']}
  for(const [label,kinds] of Object.entries(groups))if(normalize(label)===term)return label==='парки'?catalog.filter(t=>t.kind==='Парк'):venues.filter(t=>!kinds||kinds.includes(places[t.key].kind))
  const words=normalize(q).split(/\s+/).filter(w=>!['ул','вул','улица','вулиця','ст','метро','м1','м2','м3','трц','тц','просп','проспект'].includes(w))
  const key=words.join(' ')
  const road=/^(ул|вул|улица|вулиця)\s/.test(normalize(q))
  const exact=normalize(q)
  const score=t=>normalize(t.name)===exact?(t.category?6:5):road&&t.kind==='Вулиця'?4:normalize(t.name)===key?3:normalize(t.name).startsWith(key)?2:(t.kind==='М3'||t.kind==='М2'||t.kind==='М1')?1.5:t.kind==='Вулиця'?1:0
  return catalog.filter(t=>words.every(word=>t.tokens.includes(word))).sort((a,b)=>score(b)-score(a))
 }
 function list(){
  const box=$('results'),q=normalize(search.value||'')
  box.replaceChildren()
  const data=q?matches(q):tab==='fav'?fav:tab==='recent'?recent:[]
  if(q==='заклади'){
   const [x,y]=Journey.location()
   const distance=t=>Math.hypot(t.point[0]-x,t.point[1]-y)
   data.sort((a,b)=>distance(a)-distance(b))
  }
  for(const item of data.slice(0,Math.max(40,venues.length))){
   const btn=document.createElement('button')
   btn.type='button';btn.textContent=item.name
   const info=document.createElement('small');info.textContent=item.category?[item.category,names[item.station],statusOf(places[item.key])].join(' · '):item.kind
   btn.append(info);btn.onclick=()=>choose(item);box.append(btn)
  }
  if(!data.length&&(q||tab!=='all'))box.textContent=q?'Нічого не знайдено':'Тут поки немає місць'
  box.hidden=!q&&tab==='all'
  for(const k of ['fav','recent'])$(k).setAttribute('aria-pressed',String(tab===k))
 }
 function choose(t){
  const isolated=KyivGeo.component(Journey.location())!==KyivGeo.component(t.point)
  $('startRoute').disabled=!!t.viewOnly
  $('startRoute').textContent=t.viewOnly?'Немає доступного підходу':'Прокласти маршрут'
  $('mode').disabled=isolated||!!t.viewOnly||!surfaceOpen(t.station)||zone==='link'||!surfaceOpen(station)
  if($('mode').disabled)$('mode').value='metro'
  picked=t;level=false;tab='all';search.value='';search.blur?.();list()
  const [x,y]=t.kind==='М1'?centers[t.station]:t.point
  Object.assign(view,{x,y,s:t.kind==='Вулиця'?.68:Math.max(view.s,1.15)})
  $('pick').hidden=false;$('pickTitle').textContent=t.name;$('pickKind').textContent=(t.category?t.category+' · '+statusOf(places[t.key]):t.kind)+(t.viewOnly?' · лише перегляд':isolated?' · лише через метро':'')
  $('pinFav').textContent=fav.some(v=>same(v,t))?'★':'☆'
  for(const option of $('toFloor').options||[])option.hidden=+option.value>t.floors
  $('toFloor').hidden=!(t.floors>1);$('toFloor').value=String(t.floor||1)
  dirty=true
 }
 function open(){
  if(sheet.open||paused||transfer||mapPanel.open||$('liftPanel').open||$('posterDialog').open)return
  keys.clear();touch.clear();sheet.showModal();sheet.scrollTop=0
  tab='all';search.value='';picked=null;$('pick').hidden=true
  $('routeOff').hidden=!Journey.active
  list();centerHere();render()
 }
 function close(){stamp='';sheet.close();keys.clear();touch.clear();pointers.clear()}
 function render(){
  if(!sheet.open)return
  $('layers').hidden=zone==='street'
  $('layers').textContent=level?'Місто':'Схема'
  $('layerTitle').textContent=level?(insideCity()?venue.name+' · '+floorNo+' поверх':zone==='link'?'Перехід '+Link.label:names[station]+' · '+(ride?'У поїзді':zone==='hall'?'Вестибюль':zone==='rotunda'?'Проміжний зал':'Платформа')):'Київ · М1 + М2 + М3'
  paint(canvas);dirty=false
 }
 const pointers=new Map()
 let moved=0
 const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));moved=pointers.size>1?20:0
 })
 canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)||level)return
  const p=local(e),a=pointers.get(e.pointerId)
  moved+=Math.hypot(p[0]-a[0],p[1]-a[1])
  if(pointers.size===2){
   const b=[...pointers.values()].find(x=>x!==a)
   zoom(Math.hypot(p[0]-b[0],p[1]-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),(p[0]+b[0])/2,(p[1]+b[1])/2)
  }else{
   view.x=clamp(view.x+(a[0]-p[0])/view.s,west-350,east+350)
   view.y=clamp(view.y+(a[1]-p[1])/view.s,north-350,south+350)
  }
  pointers.set(e.pointerId,p);dirty=true
 })
 canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId))
 canvas.addEventListener('pointerup',e=>{
  if(!pointers.delete(e.pointerId)||level||moved>6)return
  const [X,Y]=local(e),d=a=>Math.hypot(a.X-X,a.Y-Y)
  const pin=visiblePins.filter(a=>d(a)<15).sort((a,b)=>d(a)-d(b))[0]
  if(pin)return choose(pin.t)
  const x=view.x+(X-canvas.clientWidth/2)/view.s,y=view.y+(Y-canvas.clientHeight/2)/view.s
  if(!KyivGeo.contains(x,y)){
   $('layerTitle').textContent='За межами доступної території';return
  }
  choose(marker('Точка на карті','Пішохідна точка',[x,y]))
 })
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-240,240)*.003),...local(e))},{passive:false})
 $('localPlaces').onclick=()=>{
  tab='all';search.value=normalize(search.value||'')==='заклади'?'':'Заклади'
  list()
 }
 search.oninput=()=>{tab='all';list()}
 search.onkeydown=e=>{if(e.key==='Enter')$('results').firstElementChild?.click()}
 for(const k of ['fav','recent'])$(k).onclick=()=>{tab=tab===k?'all':k;search.value='';list()}
 $('pinFav').onclick=()=>{
  if(!picked)return
  if(fav.some(v=>same(v,picked)))fav=fav.filter(v=>!same(v,picked))
  else fav=[picked,...fav].slice(0,40)
  remember('fav',fav);choose(picked)
 }
 $('pickClose').onclick=()=>{picked=null;$('pick').hidden=true;dirty=true}
 $('startRoute').onclick=()=>{
  if(!picked||picked.viewOnly)return
  const t={...picked,floor:picked.floors>1?+$('toFloor').value:1}
  recent=[t,...recent.filter(v=>!same(v,t))].slice(0,12);remember('recent',recent)
  Journey.build(t,$('mode').value);close()
 }
 $('routeOff').onclick=()=>{Journey.cancel();$('routeOff').hidden=true;dirty=true}
 $('guideEnd').onclick=()=>Journey.cancel()
 $('cityClose').onclick=close
 $('cityOpen').onclick=$('miniMap').onclick=open
 $('layers').onclick=()=>{level=!level;dirty=true}
 $('plus').onclick=()=>zoom(1.7)
 $('minus').onclick=()=>zoom(1/1.7)
 $('locate').onclick=centerHere
 $('fit').onclick=()=>{
  level=false;const inset=canvas.clientWidth<650?65:0
  const s=Math.min((canvas.clientWidth-48)/(east-west),(canvas.clientHeight-70-inset)/(south-north))
  Object.assign(view,{x:(west+east)/2,y:(north+south)/2-inset/2/s,s});dirty=true
 }
 addEventListener('resize',resize)
 addEventListener('keydown',e=>{
  if(e.code!=='KeyM'||e.target?.tagName==='TEXTAREA'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target===search)return
  e.preventDefault();sheet.open?close():open()
 })
 let showMini=true
 try{showMini=localStorage.getItem('m2.mini')!=='0'}catch{}
 $('miniToggle').checked=showMini
 $('miniToggle').onchange=()=>{
  showMini=$('miniToggle').checked;try{localStorage.setItem('m2.mini',showMini?'1':'0')}catch{}
 }
 function tick(){
  const now=performance.now(),key=[zone,station,floorNo,venue?.key,venue?.k,tickets,Math.round(player.x/6),Math.round(player.y/6),Journey.facing,Journey.active?.status,Journey.active?.serial,!!Journey.active,ride?.leg.kind,ride&&Math.floor(ride.distance/6)].join('/')
  $('miniMap').hidden=!showMini||paused
  if(sheet.open&&(dirty||stamp!==key&&now-lastRender>160)){render();stamp=key;lastRender=now}
  if(!sheet.open&&showMini&&!paused&&stamp!==key&&now-lastRender>110){
   paint(mini,true);$('miniLabel').textContent=zone==='street'?Podil.currentStreet():insideCity()?venue.name:zone==='link'?Link.label:ride?'До '+names[endOf(station,ride.dir)]:names[station]
   stamp=key;lastRender=now
  }
 }
 return {open,choose,matches,view,paint,render,centerHere,tick,normalize,catalog,stationsList,get level(){return level}}
})()
