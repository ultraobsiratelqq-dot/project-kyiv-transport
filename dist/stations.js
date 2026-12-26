// Coordinates are in compressed surface units, north up. Lengths are simulation metres.
const stations=[
 ['Героїв Дніпра',0,0,1170,'lantern','#c6b39a','#985942','#5d352c','255,206,132','вул. Героїв Дніпра','Ринок «Героїв Дніпра»',.78,240],
 ['Мінська',0,3000,1200,'vault','#e8d9be','#ba4b41','#8d2b2b','255,244,198','вул. Левка Лукʼяненка','Dream Yellow · Dream Berry',.92,0],
 ['Оболонь',-120,6000,1610,'honey','#c7c7b9','#8c9384','#415956','225,255,225','Оболонський проспект','Оболонський сквер',.61,288],
 ['Почайна',-180,10200,1650,'brass','#c8bda2','#b28b42','#58462b','255,222,140','просп. Степана Бандери','Книжковий ринок',.95,224],
 ['Тараса Шевченка',1080,14400,1190,'mosaic','#bfcbd1','#4e798c','#193d55','180,228,255','вул. Межигірська','Колишнє трамвайне депо',.53,240],
 ['Контрактова площа',3060,16800,930,'stone','#d6cebb','#b96846','#873e29','255,222,157','Контрактова площа','Гостиний двір',.88,240],
 ['Поштова площа',4560,18600,1070,'river','#cad4ce','#367f9a','#19486a','170,233,255','вул. Петра Сагайдачного','Річковий вокзал',.74,272],
 ['Майдан Незалежності',4260,21000,1420,'fluted','#e4d7ba','#cfaf75','#755139','255,234,184','Хрещатик','Монумент Незалежності',1,304],
 ['Площа Українських Героїв',2640,24000,1020,'bronze','#ae7961','#eee3c5','#734126','255,206,113','пл. Українських Героїв','Будинок «Київпроект»',.94,312],
 ['Олімпійська',2880,26400,1250,'torch','#999fa2','#565b65','#283444','218,236,255','вул. Велика Васильківська','НСК «Олімпійський»',.86,224],
 ['Палац Україна',3360,29400,990,'smalt','#aaa8a1','#b52f25','#641f23','255,234,203','вул. Велика Васильківська','Палац «Україна»',.78,288],
 ['Либідська',4080,31800,1480,'arc','#757572','#ece4cb','#59472c','255,249,206','Либідська площа','Ocean Plaza',1,264],
 ['Деміївська',4220,35400,1340,'crown','#dbcfb6','#935334','#623320','255,227,169','Деміївська площа','Центральний автовокзал',.86,242],
 ['Голосіївська',2840,38400,1530,'grove','#d6d9cd','#215a48','#113d31','212,255,229','Голосіївський проспект','Голосіївський парк',.79,298],
 ['Васильківська',1360,42000,1490,'petal','#d3ac83','#977c66','#604934','255,231,182','вул. Васильківська','Васильківський сквер',.77,0],
 ['Виставковий центр',260,45600,1050,'oculus','#979797','#ede6cf','#695234','255,251,217','просп. Академіка Глушкова','ВДНГ · Павільйон № 1',.88,0],
 ['Іподром',-570,48000,1460,'frame','#9f9290','#ad8256','#543431','255,228,209','просп. Академіка Глушкова','Київський іподром',.56,254],
 ['Теремки',-1550,51600,0,'star','#909da2','#65a5b1','#254962','214,242,255','просп. Академіка Глушкова','Respublika Park',.97,0]
].map(([name,x,y,meters,style,floor,stone,trim,light,street,landmark,load,pitch],id)=>({
 id,name,xy:id===5?[3288,25276]:[x,y+(id>5?54000:0)],meters,style,floor,stone,trim,light,street,landmark,load,pitch,
 dwell:26,ambience:.32+.24*load,tracks:[1,-1],platformY:325
}))
const lastStop=stations.length-1
// Stable station IDs. First 18 remain compatible with the M2 checkpoints.
const redScheme='Лісова|Чернігівська|Дарниця|Лівобережна|Гідропарк|Дніпро|Арсенальна|Хрещатик|Театральна|Університет|Вокзальна|Політехнічний інститут|Шулявська|Берестейська|Нивки|Святошин|Житомирська|Академмістечко'.split('|').map((name,i)=>({name,number:i+1,open:true}))
const redDetails=[
 ['Лівобережна',1630,'trestle','#a9a7a1','#d8e6e1','#265464','215,243,255','вул. Євгена Сверстюка',320,[30.5981679,50.4518631]],
 ['Дарниця',1150,'gull','#b29987','#b45337','#702c21','255,227,176','вул. Андрія Малишка',346,[30.6128423,50.4559397]],
 ['Чернігівська',1320,'ribbed','#bdb2a4','#fffdec','#536271','247,255,242','вул. Кіото',304,[30.6303119,50.4598903]],
 ['Лісова',1250,'vitrail','#bdb09b','#e2dfcb','#195164','255,235,184','вул. Кіото',375,[30.6459702,50.4647597]],
 ['Арсенальна',1820,'arsenal','#a08879','#f1e4ce','#784938','255,227,167','Арсенальна площа',306,[30.5454331,50.4444878]],
 ['Дніпро',1060,'viaduct','#8e969c','#6eb9c4','#174967','203,237,251','Набережне шосе',310,[30.5586885,50.4410407]],
 ['Гідропарк',1430,'island','#a49988','#55a69f','#205858','255,244,197','Броварський проспект',278,[30.5770339,50.445993]],
 ['Нивки',1030,'jade','#ac9687','#30746c','#235250','246,255,235','вул. Данила Щербаківського',238,[30.4042048,50.4585958]],
 ['Святошин',1800,'wheat','#ad9c92','#faf9ed','#393b42','237,249,255','вул. Святошинська',264,[30.3908011,50.4578249]],
 ['Житомирська',1320,'vault','#b3927a','#f0c482','#813822','255,227,170','вул. Федора Кричевського',334,[30.3658729,50.4561717]],
 ['Академмістечко',0,'gallery','#b6b3ae','#eedfc3','#254476','255,238,200','просп. Академіка Палладіна',350,[30.3550833,50.4647043]],
 ['Політехнічний інститут',1550,'science','#a38b73','#e1d1b3','#795232','255,236,190','Берестейський проспект',356,[30.466127,50.4507932]],
 ['Шулявська',1870,'stripe','#938982','#cc9543','#674439','242,254,232','вул. Олександра Довженка',328,[30.4453703,50.4550745]],
 ['Берестейська',1110,'steel','#bb9e8d','#d78961','#483c3a','255,225,199','вул. Дегтярівська',246,[30.419688,50.4590925]],
 ['Вокзальна',1920,'medallion','#aca9a3','#ede7d3','#715c47','255,206,140','Вокзальна площа',320,[30.489635,50.441217]],
 ['Університет',1080,'bust','#ac8670','#ab513d','#662f2d','255,224,181','бульв. Тараса Шевченка',392,[30.503871,50.442834]],
 ['Театральна',910,'curtain','#908a86','#793f37','#392521','255,195,162','вул. Богдана Хмельницького',340,[30.515876,50.44474]],
 ['Хрещатик',780,'ceramic','#b7aba1','#f4e3bf','#8b4321','255,245,206','вул. Хрещатик',352,[30.524961,50.447256]]
]
for(const node of [...redScheme.slice(7),...redScheme.slice(0,7).reverse()]){
 const [name,meters,style,floor,stone,trim,light,street,pitch,ll]=redDetails.find(a=>a[0]===node.name)
 node.id=stations.length
 stations.push({id:node.id,number:node.number,name,meters,style,floor,stone,trim,light,street,pitch,ll,xy:[0,0],depth:node.id===29?105.5:0,load:[.73,.95,.8,1,.96,.53,.78,.91,.96,.88,1][node.id-25]??.81,dwell:node.id===28||node.id===35?32:26,ambience:.56,tracks:[1,-1],platformY:node.id===30?111:325})
}
// Stable IDs never follow the display order. Closed stations have no runtime objects.
const greenPlan="Сирець|Дорогожичі|Лук'янівська|Золоті ворота|Палац спорту|Кловська|Печерська|Звіринецька|Видубичі|Славутич|Осокорки|Позняки|Харківська|Вирлиця|Бориспільська|Червоний хутір".split('|').map((name,n)=>({id:36+n,number:n+1,name}))
// Closed portals are survey anchors, never registered as street destinations.
const pendingGreenDoors=[
 // Station reference coordinates only. Closed until individual street doors are surveyed.
 [36,null,30.43056,50.47611],[37,null,30.44944,50.47361],
 [38,1232861118,30.4818969,50.4625285],
 [41,2023187944,30.5323219,50.4369829],[41,2023187949,30.5315237,50.4371261],[41,2023187932,30.5312971,50.4368656]
]
const greenSection=[
 [1500,'carmine','#a5a09a','#e0dad1','#a52727','255,238,201','вул. Щусєва',318,[30.43056,50.47611]],
 [2790,'portico','#a49f91','#f3eee1','#23463e','253,251,231','вул. Олени Теліги',352,[30.44944,50.47361]],
 [3010,'onyx','#ad9b89','#ece0cb','#392b27','255,227,180','Лук’янівська площа',374,[30.48194,50.4625]],
 [1280,'byzantine','#bc9371','#fff1ce','#763923','255,211,113','вул. Володимирська',260,[30.5134785,50.4482462]],
 [950,'arena','#979d9c','#296458','#142e32','213,247,255','Спортивна площа',300,[30.5208694,50.4382891]],
 [0,'alloy','#aaaba0','#eee5cc','#48563d','240,255,194','вул. Леоніда Первомайського',345,[30.5319209,50.4369287]]
].map(([meters,style,floor,stone,trim,light,street,pitch,ll],j)=>{
 const n=greenPlan[j]
 n.open=true
 stations[n.id]={...n,meters,style,floor,stone,trim,light,street,pitch,ll,xy:[0,0],load:[.91,.86,.83,1,.97,.72][j],dwell:j===0||j===5?30:26,ambience:.56,tracks:[1,-1],platformY:325}
 return n.id
})
const lineCatalog=[
 {id:'M2',name:'ОБОЛОНСЬКО-ТЕРЕМКІВСЬКА',color:'#075eb8',turn:70,origin:0,order:stations.slice(0,18).map(s=>s.id)},
 {id:'M1',name:'СВЯТОШИНСЬКО-БРОВАРСЬКА',color:'#c72b38',turn:82,origin:18,order:redScheme.filter(s=>s.open).map(s=>s.id)},
 {id:'M3',name:'СИРЕЦЬКО-ПЕЧЕРСЬКА',color:'#167550',turn:82,origin:36,order:greenSection}
]
const transferPlan=[
 {id:'centre',ends:[7,18],open:true,length:2220},
 {id:'golden',ends:[19,39],open:true,length:2220},
 {id:'sports',ends:[8,40],open:true,length:2220}
]
function indexMetro(catalog,links){
 const lines=[],byId=new Map(),owner=new Map(),positions=new Map(),edges=new Map()
 for(const l of catalog){
  if(byId.has(l.id)||l.order.length<2)throw Error('Invalid line '+l.id)
  byId.set(l.id,l)
  l.order.forEach((s,i)=>{
   if(!Number.isInteger(s)||s<0||owner.has(s))throw Error('Invalid station '+s)
   owner.set(s,l);positions.set(s,i)
  })
  if(l.planned)continue
  l.first=l.order[0];l.last=l.order.at(-1)
  lines.push(l);edges.set(l,[])
 }
 const open=s=>edges.has(owner.get(s))
 const pairs=new Set()
 for(const link of links){
  const [a,b]=link.ends
  if(pairs.has(link.id)||!owner.has(a)||!owner.has(b)||owner.get(a)===owner.get(b))throw Error('Invalid transfer '+link.id)
  pairs.add(link.id)
  if(!link.open)continue
  if(!open(a)||!open(b)||!(link.length>0))throw Error('Closed transfer endpoint')
  for(const [from,to] of [[a,b],[b,a]])edges.get(owner.get(from)).push({from,to,link})
 }
 // Cache the fewest-transfer itinerary per pair of lines, excluding planned links.
 const paths=new Map()
 for(const root of lines){
  const queue=[root],seen=new Map([[root,[]]])
  for(const l of queue)for(const edge of edges.get(l)){
   const next=owner.get(edge.to)
   if(!seen.has(next)){seen.set(next,[...seen.get(l),edge]);queue.push(next)}
  }
  paths.set(root,seen)
 }
 return {lines,byId,open,positions,lineOf:s=>open(s)?owner.get(s):undefined,
  path:(a,b)=>paths.get(owner.get(a))?.get(owner.get(b))}
}
const metroIndex=indexMetro(lineCatalog,transferPlan)
const {lines,lineOf}=metroIndex
const lineLabel=i=>lineOf(i)?.id.replace('M','М')
const rank=i=>metroIndex.positions.get(i)
const along=(i,d)=>lineOf(i).order[rank(i)+d]
const heading=(a,b)=>Math.sign(rank(b)-rank(a))
const endOf=(i,d)=>d>0?lineOf(i).last:lineOf(i).first
function junction(i,at=station){
 const ends=transferPlan.find(l=>l.open&&l.ends.includes(at))?.ends
 if(!ends)return
 return ends.find(s=>lineOf(s)===lineOf(i))??ends.reduce((a,b)=>Math.abs(rank(a)-rank(nextGoal(a,i)))<=Math.abs(rank(b)-rank(nextGoal(b,i)))?a:b)
}
const nextGoal=(i,j)=>metroIndex.path(i,j)?.[0]?.from??j
const surfaceOpen=i=>i==null||metroIndex.open(i)&&(i<36||i===39||i===40)
const interchanges={}
for(const {ends:[a,b],open} of transferPlan)for(const [from,to] of [[a,b],[b,a]]){
 if(!metroIndex.open(from))continue
 const l=lineCatalog.find(l=>l.order.includes(to))
 interchanges[from]={...(open?{open:true}:{}),line:l.id.replace('M','М'),to:stations[to]?.name??greenPlan.find(s=>s.id===to).name,color:to===18?'#bc3542':l.color}
}
const twinIncline=id=>id===29||id===39
const doorSide=s=>s===30?-1:1
const boardingY=s=>s===30?255:175
const names=stations.map(s=>s.name)
function platformLayout(id){
 const list=[],s=stations[id]
 const add=(type,x,y,w,h)=>list.push({type,x,y,w,h})
 if(id===30){
  for(const d of [-1,1]){
   add('stairs',100,d*413,146,86)
   for(let x=-2700;x<=2700;x+=540)if(x)add('bench',x,d*430,108,32)
  }
  return list
 }
 if(!twinIncline(id))add('stairs',-100,0,160,100)
 add(id>=31&&id<=35?'stairs':'escalator',100,0,146,100)
 for(const side of [-1,1]){
  const spacing=s.pitch||360
  for(let x=300;x<3050;x+=spacing){
   if(id===29&&x>650){add('column',side*x,0,305,210);continue}
   if(s.pitch&&s.id!==27&&!(interchanges[id]?.open&&side===1&&x===300+2*spacing))for(const y of [-94,94])add('column',side*x,y,[88,46,90,82,48,42,0,0,64][id-8]??({carmine:54,portico:112,onyx:108,arena:62,byzantine:46,alloy:116,arsenal:126,jade:34,wheat:38,gallery:58,science:82,stripe:74,steel:36,fluted:84}[s.style]||52),s.style==='steel'?36:48)
   if(interchanges[id]&&side===1&&x===300+2*spacing)add('corridor',x,0,234,68)
   else add('bench',side*x,0,s.style==='brass'?132:112,36)
  }
  for(const x of [300+spacing/2,300+spacing*3.5])add('board',side*x,0,74,26)
 }
 return list
}
let cachedId=-1,platformObjects=[]
function nearbyPlatform(id){
 if(cachedId!==id){cachedId=id;platformObjects=platformLayout(id)}
 return platformObjects
}
function stationBands(s,w,plat){
 if(s.id>=18)return s.id>=36?greenFloor(s,w,plat):redFloor(s,w,plat)
 if(s.id>=12)return southFloor(s,w,plat)
 if(s.id>=8)return centralFloor(s,w,plat)
 const mid=plat?94:153
 for(const sign of [-1,1]){
  const y=sign*mid
  rect(-w,y-18,2*w,36,s.stone+'50')
  for(const i of [-18,17])rect(-w,y+i,2*w,2,s.trim+'99')
  for(let x=Math.floor(Math.max(-w,viewX-1400)/48)*48;x<Math.min(w,viewX+1400);x+=48){
   if(s.style==='vault'){
    for(let i=0;i<5;i++){
     const z=Math.abs(2-i)*6
     rect(x+i*9,y-z-3,8,6,s.trim);rect(x+i*9,y+z-3,8,6,s.stone)
    }
    rect(x,y-23,48,3,'#fff7dd')
   }else if(s.style==='river'){
    for(let j=0;j<2;j++){c.beginPath();c.arc(x+12+j*24,y,12,j*Math.PI,(j+1)*Math.PI);c.lineWidth=4;c.strokeStyle=s.stone;c.stroke()}
   }else if(s.style==='honey'){
    for(let j of [0,24]){c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+j+13*Math.cos(i*Math.PI/3),y+11*Math.sin(i*Math.PI/3));c.closePath();c.strokeStyle=s.trim+'99';c.lineWidth=2;c.stroke()}
   }else if(s.style==='brass'){
    for(let j=0;j<48;j+=8)rect(x+j,y-14,4,28,'#69513780')
   }else if(s.style==='mosaic'){
    line(x,y-14,x+24,y+14,s.trim+'80',3);line(x+24,y+14,x+48,y-14,s.trim+'80',3)
   }else if(s.style==='fluted'){
    rect(x,y-9,48,18,'#fff5cd');rect(x+3,y-5,42,10,s.trim+'77')
   }else rect(x,y-10,32,20,'#ffffff34')
  }
 }
 if(s.style==='vault')for(let x=-w;x<w;x+=144){
  rect(x,-65,5,130,'#fffbea66');glow(x,0,92,s.light)
 }
}
function featureColumn(s,w,h){
 const a=-w/2,b=-h/2
 if(s.id>=18)return s.id>=36?greenColumn(s,w,h):redColumn(s,w,h)
 if(s.id>=12)return southColumn(s,w,h)
 if(s.id>=8)return centralPylon(s,w,h)
 switch(s.style){
 case 'lantern':
  rr(a,b,w,h,4,s.trim);rect(a+5,b+6,w-10,h-12,s.stone)
  for(const y of [-25,14]){rr(-32,y,64,11,3,ink);rect(-28,y+2,56,7,'#fffac9')}break
 case 'honey':
  for(let r of [30,26,18]){c.beginPath();for(let i=0;i<6;i++)c.lineTo(r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3));c.closePath();c.fillStyle=r===30?s.trim:r===26?'#fbffd9':s.stone;c.fill()}break
 case 'brass':
  for(const r of [29,24,18,14])ellipse(0,0,r,r,r%2?ink:r===24?'#ffd36a':r===18?'#755637':'#e5bf74')
  for(let i=-12;i<=12;i+=6)rect(i,-11,2,22,'#74562d');break
 case 'river':
  for(const i of [-1,1]){rr(i*14-11,-27,22,54,4,'#f8f2d8',s.trim,2);rect(i*14-8,-10,16,20,s.stone);rect(i*14-8,-2,16,4,'#9bdef0')}break
 case 'fluted':
  rr(a,b,w,h,14,s.trim);rr(a+3,b+3,w-6,h-6,10,s.stone)
  for(let i=a+10;i<-a-5;i+=8){rect(i,-18,4,36,'#fff3d4');rect(i+4,-18,2,36,'#917352')}
  rect(a+3,-2,w-6,4,'#ffec92');break
 default:return false
 }
 return true
}
