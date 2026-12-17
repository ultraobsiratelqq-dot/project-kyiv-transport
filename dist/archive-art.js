// Screen-printed vector plates. Coordinates are local to the right-hand illustration.
function archivePrint(g,ad,key){
 const inks={
 I:['100f19','ed3036','ff514a'],II:['063934','168569','d6ff80'],III:['48172a','ab4935','ffda96'],
 IV:['202434','d95129','ffbe44'],V:['231447','7446bb','ffb1cb'],VI:['072d58','047acd','ffe28a'],
 VII:['091d29','15505a','f7cd77'],VIII:['62222c','e24d24','ffd966'],IX:['072f37','a92437','ffe2a2'],X:['101010','555555','ffffff']
 }
 const [bg,m,a]=inks[ad.palette].map(x=>'#'+x),iv='#fff8e4',icon=ad.icon
 const box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 function dot(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function path(d,k,w=0){
  const p=new Path2D(d)
  if(w){g.lineWidth=w;g.strokeStyle=k;g.stroke(p)}else{g.fillStyle=k;g.fill(p)}
 }
 function text(t,x,y,size,color,limit,font='bold Arial'){
  const [weight,family]=font.split(' ')
  g.font=weight+' '+size+'px '+family;g.fillStyle=color;g.fillText(t,x,y,limit)
 }
 const concert=['alighieri','pace','spazza','carol','stabat','natale','vita','voce','lava','cena'].includes(key)
 box(0,0,800,400,bg)
 const film=['boss','action','cut','steps','lost','rec','door','storm','hide','screen'].includes(key)
 const transit=['train','tram','map','road','plane'].includes(icon)
 if(transit){
  path('M550 0 H800 V400 H436Z',m)
  for(let i=0;i<5;i++)path('M440 '+(360+i*6)+' L555 '+(293+i*6)+' H800',i%2?bg:a,3)
  for(let i=0;i<4;i++)dot(564+62*i,305,7,iv)
 }else if(film){
  path('M455 400 L560 0 H800 V400Z',m)
  for(let i=0;i<18;i++)box(769,i*23,18,14,bg)
  for(let i=0;i<44;i++)box(550-i*3,9*i,197+i*3,1,'#00000026')
 }else if(ad.group==='city'){
  dot(747,0,290,m);dot(574,388,101,m)
  for(let i=0;i<6;i++)box(478+i*17,50,8,8,iv)
 }
 g.save();g.translate(616,196)
 g.lineJoin='round'
 if(!film&&!transit&&!concert&&ad.group!=='city'){
  for(let i=0;i<32;i++){
   g.rotate(Math.PI/16);box(-1,116,2,i%4?47:95,m)
  }
 }
 if(concert){
  path('M-133 168 V0 A133 133 0 0 1 133 0 V168Z',m)
  path('M-144 168 V0 A144 144 0 0 1 144 0 V168',a,2)
  box(-153,166,306,4,a)
 }else if(film){
  dot(0,0,129,bg);dot(0,0,123,m)
  if(icon==='boss'){dot(0,0,112,'#74122a');dot(0,0,103,m)}
 }else if(transit){
  dot(0,-15,129,bg);g.translate(0,-15);g.scale(.86,.86)
 }else{
  dot(0,0,144,m);dot(0,0,131,bg);dot(0,0,126,m)
 }
 if(concert){
  path('M-150 -196 L68 124 L-70 124 Z M150 -196 L-68 124 L70 124 Z','#fff4c328')
  for(let i=0;i<5;i++)path('M-137 '+(80+i*9)+' q130 -44 274 -12','#ffffff55',2)
 }
 switch(icon){
 case 'boss':
  for(let j=0;j<6;j++)text(['x² − 4','x ≠ 0','a² + b²','√x','3x = 6','1 / x'][j],j%2?66:-150,-115+43*j,20,iv,88)
  path('M-101 -75 L-36 -53 0 -99 36 -53 101 -75 70 35 0 97 -70 35Z',bg)
  path('M-66 -20 L-13 -6 -27 13Z M66 -20 L13 -6 27 13Z',a)
  for(let i=-5;i<=5;i++)box(i*19-7,112,15,12,i<4?iv:bg)
  break
 case 'target':case 'clock':case 'compass':case 'wheel':
  for(const [r,k] of [[101,a],[94,bg],[80,m],[76,bg]])dot(0,0,r,k)
  for(let i=0;i<12;i++){box(-2,-93,4,13,iv);g.rotate(Math.PI/6)}
  if(icon==='clock')path('M0 -60 V0 L43 33',iv,8)
  if(icon==='wheel'){path('M-90 -24 L0 0 90 -24 M0 0 V90',a,23);dot(0,0,28,a);dot(0,0,16,bg)}
  if(icon==='compass'){path('M-54 57 L-13 -12 54 -57 13 12Z',iv);path('M-13 -12 L54 -57 13 12Z',a);text('N',-9,-108,20,iv,19)}
  if(icon==='target'){path('M0 -124 V-60 M0 60 V124 M-124 0 H-65 M65 0 H124',iv,4);text('6/10',-61,20,55,a,122)}
  break
 case 'dinner':case 'pizza':
  dot(0,0,90,iv);dot(0,0,76,a);dot(0,0,68,bg)
  if(icon==='pizza'){dot(0,0,64,a);for(let i=0;i<7;i++){dot(0,39,11,m);box(-1,0,2,63,bg);g.rotate(Math.PI*2/7)}}
  else {text('1',-14,-12,44,iv,34);box(-36,-3,72,4,a);text('x',-13,41,44,iv,36)}
  path('M-111 87 V-76 M-122 -76 V-29 H-100 V-76 M111 87 V-76 L99 -12 H110',iv,5);break
 case 'film':
  g.rotate(-.25);box(-104,-39,208,133,bg);box(-104,-39,208,27,iv)
  for(let i=-94;i<84;i+=35)path('M'+i+' -39 l18 0 -16 27 -18 0Z',bg)
  path('M-24 4 L34 36 -24 68Z',a);g.translate(-104,-44);g.rotate(-.31);box(0,-27,207,27,iv)
  for(let i=0;i<190;i+=35)path('M'+i+' -27 l18 0 16 27 -18 0Z',bg)
  break
 case 'eye':
  path('M-117 0 Q0 -133 117 0 Q0 133 -117 0Z',iv);dot(0,0,59,bg);dot(0,0,30,a);dot(11,-12,11,iv)
  for(let i=-2;i<3;i++)box(i*25,-88+Math.abs(i)*7,4,15,iv)
  break
 case 'plane':path('M-116 5 L-37 -11 -78 -93 -47 -93 20 -21 101 -11 Q140 0 101 12 L20 21 -47 93 -78 93 -37 11 -116 32 -98 5Z',iv);break
 case 'tower':case 'roof':
  for(let i=-2;i<3;i++){let x=i*44-20,y=-83+Math.abs(i)*36;box(x,y,40,90-y,bg);box(x+27,y-30,10,31,bg);path('M'+x+' '+y+' l20 -20 20 20Z',a);for(let j=y+8;j<84;j+=22)box(x+10,j,18,11,iv)}
  break
 case 'shield':path('M0 -105 L89 -72 Q95 55 0 112 Q-95 55 -89 -72Z',a);text('≠',-50,29,116,bg,100);break
 case 'bank':case 'stage':
  path('M-116 -46 L0 -105 116 -46Z',a);box(-109,-40,218,122,bg)
  for(let i=-3;i<=3;i++)if(i)box(i*31-7,-32,14,100,iv)
  box(-118,76,236,10,a);box(-104,62,208,9,a)
  text(icon==='bank'?'±':'♪',-21,31,43,a,42);break
 case 'fuse':case 'storm':
  path('M-4 -116 L-82 21 -15 12 -51 117 92 -31 17 -18 72 -116Z',iv)
  if(icon==='fuse')text('x',39,90,85,iv,72)
  break
 case 'seal':
  path('M-56 14 L-85 122 -38 97 -21 129 12 20 25 129 51 98 88 122 55 14Z',a)
  dot(0,-20,96,a);dot(0,-20,88,bg);dot(0,-20,78,a);dot(0,-20,75,bg)
  text('YL',-55,4,82,a,110,'bold Georgia');text('IX  •  X',-33,35,19,iv,68);break
 case 'train':case 'tram':
  path('M-71 74 L-100 117 M71 74 L100 117',iv,8)
  if(icon==='train'&&transit)dot(0,0,131,m)
  if(icon==='tram')path('M0 -62 L-42 -93 0 -123 42 -93Z',a,5)
  box(-87,-70,174,151,iv);box(-72,-51,144,76,bg);box(-4,-51,8,76,iv);box(-87,34,174,37,bg)
  for(let x of [-59,59])dot(x,52,10,a)
  box(-40,-83,80,11,a);break
 case 'heart':path('M0 102 C-237 -61 -46 -144 0 -58 C46 -144 237 -61 0 102Z',a);path('M-96 4 H-29 L-15 -28 10 36 25 4 H97',bg,6);break
 case 'door':box(-75,-111,150,222,iv);path('M-72 -108 L42 -70 V149 L-72 108Z',bg);dot(20,25,7,a);break
 case 'mic':
  path('M-63 0 A63 63 0 0 0 63 0 M0 63 V102 M-46 102 H46',iv,9)
  dot(0,-59,42,a);box(-42,-59,84,62,a);dot(0,0,42,a)
  for(let j=-69;j<=0;j+=14)box(-31,j,62,5,bg);break
 case 'burger':
  path('M-97 -26 Q-83 -132 53 -83 Q91 -68 97 -26Z',a)
  for(let j=0;j<7;j++)dot(-62+j*20,-52-j%2*14,3,iv)
  for(let j=0;j<3;j++){box(-98,-17+j*31,196,22,bg);path('M-86 '+(-15+j*31)+' l52 32 102 -32Z',a)}
  box(-92,74,184,19,a);break
 case 'bot':box(-97,-62,194,139,iv);box(-76,-41,152,73,bg);for(let x of [-40,40])dot(x,-6,14,a);box(-31,46,62,9,m);box(-4,-101,8,50,iv);dot(0,-103,14,a);break
 case 'sun':case 'road':
  dot(0,-29,75,a);box(-121,0,242,73,m)
  for(let i=0;i<5;i++)box(-96+i*10,i*15,192-i*20,5,iv)
  if(icon==='road'){path('M-12 0 H12 L94 120 H-94Z',bg);for(let j=1;j<5;j++)box(-4,j*25,8,14,a)}
  break
 case 'dove':path('M-116 43 L-33 9 -81 -103 13 -33 62 -74 117 -43 73 -35 Q45 77 -85 95 L-51 49Z',iv);dot(61,-54,5,bg);break
 case 'notes':path('M-49 57 V-61 L73 -92 V25',iv,13);for(let j of [-49,73])dot(j-18,j<0?57:25,27,a);break
 case 'star':for(let j=0;j<8;j++){path('M0 -118 L18 -47 0 0 -18 -47Z',j%2?a:iv);g.rotate(Math.PI/4)}dot(0,0,18,iv);break
 case 'drum':box(-96,-36,192,114,bg);for(let j=-96;j<96;j+=48)path('M'+j+' -33 l24 107 24 -107',a,5);box(-100,-45,200,11,iv);box(-100,73,200,11,iv);path('M-82 -106 L41 -18 M82 -106 L-41 -18',iv,7);break
 case 'ball':dot(0,0,108,iv);path('M0 -44 L42 -13 26 36 -26 36 -42 -13Z',bg);for(let i=0;i<5;i++){path('M0 -43 V-81 L-33 -102 33 -102 0 -81Z',bg,4);path('M0 -81 L-33 -102 Q0 -113 33 -102Z',bg);g.rotate(Math.PI*2/5)}break
 case 'map':path('M-88 85 V29 L3 -41 H85 V-97',a,11);for(let [x,y] of [[-88,85],[-88,29],[3,-41],[85,-41],[85,-97]]){dot(x,y,16,iv);dot(x,y,9,bg)}break
 case 'apple':dot(-33,4,69,a);dot(33,4,69,a);path('M0 -49 Q4 -118 72 -109 Q73 -53 0 -49Z',bg);break
 case 'signal':for(let i=0;i<4;i++)box(-92+i*51,49-i*42,32,41+42*i,iv);break
 case 'cup':dot(68,17,50,a);dot(68,17,35,m);path('M-96 -37 H69 Q74 78 -9 78 Q-96 78 -96 -37Z',iv);box(-106,81,212,9,a);for(const x of [-49,-12,25])path('M'+x+' -54 q-13 -16 0 -30 t0 -28',a,6);break
 }
 g.restore()
 const gold=concert?'bold Georgia':'900 Arial'
 g.strokeStyle=a;g.lineWidth=1.5;g.strokeRect(14,14,772,372)
 text(ad.kicker,37,59,23,a,413)
 box(38,80,62,5,a)
 const rows=ad.headline.split(' / '),top=ad.copy.length>2?139:rows.length===2?167:193
 rows.forEach((s,i)=>{
  g.font=gold.replace(' ',' 84px ')
  const size=Math.max(32,Math.min(84,84*410/g.measureText(s).width))
  text(s,34,top+i*(ad.copy.length>2?53:73),size,key==='boss'||key==='lava'?a:iv,414,gold)
 })
 ad.copy.forEach((s,i)=>text(s,38,ad.copy.length>2?238+i*30:296+i*34,24,a,film?397:426,concert?'normal Georgia':'bold Arial'))
 text((ad.group==='city'?'КИЇВ':'YAROSLIVKA')+'     /     '+key.toUpperCase(),38,367,14,iv,400)
}
