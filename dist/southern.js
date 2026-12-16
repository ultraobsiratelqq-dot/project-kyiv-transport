// Local drawings in metres, anchored to OSM roof outlines and surveyed entrances.
const Southern=(()=>{
 const ivory='#fff3d4',bronze='#a97839',slate='#354958'
 function at(x,y,angle,paint){
  c.save();c.translate(...KyivGeo.world([x,y]));c.scale(16,16);c.rotate(angle);paint();c.restore()
 }
 function oval(x,y,a,b,col,edge,w=.4){
  ellipse(x,y,a,b,col)
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function stadium(o,night,q){
  osmFill(o,'#81929d')
  at(480,3611,-.013,()=>{
   oval(0,0,108,140,'#d7e2e1',slate,1)
   for(let j=0;j<80;j++){
    const a=j*Math.PI/40,x=Math.cos(a),y=Math.sin(a)
    line(77*x,105*y,107*x,139*y,'#99acb5',.7)
    if(q)for(let k=0;k<4;k++){
     const v=a+.039
     oval(Math.cos(v)*(82+6*k),Math.sin(v)*(111+7*k),1.6,1.6,'#a4b9c3',ivory,.32)
    }
    oval(106*x,138*y,1.1,1.1,slate)
   }
   for(let j=0;j<12;j++)oval(0,0,81-1.6*j,108-j*1.72,j%4===0?'#364754':j<5?'#3566a0':j<9?'#e7bb46':'#63a9ca')
   for(let j=0;j<36;j++){
    const a=j*Math.PI/18
    line(62*Math.cos(a),87*Math.sin(a),80*Math.cos(a),107*Math.sin(a),'#bec8cd',.9)
   }
   oval(0,0,60,87,'#426f9d',ivory,.7)
   for(let j=0;j<8;j++)rr(-48+j,-81+j,96-2*j,162-2*j,48-j,null,'#bbd4dc',.18)
   for(let i=0;i<14;i++)rect(-35,-54+i*7.7,70,7.77,i%2?'#62974b':'#70a658')
   rr(-34,-52.5,68,105,0,null,'white',.24);line(-34,0,34,0,'white',.25)
   oval(0,0,9.15,9.15,'#ffffff00','white',.23)
   for(const d of [-1,1]){
    c.save();c.scale(1,d)
    rr(-20,36,40,16.5,0,null,'white',.25);rr(-9,47,18,5.5,0,null,'white',.25)
    rect(-3.7,52.5,7.4,2,'#dde4e3')
    c.restore()
   }
   if(night)for(let i=0;i<16;i++)glow(83*Math.cos(i*.393),110*Math.sin(i*.393),23,'194,235,255')
  })
 }
 function ground(o,q){
  if(o.seed===436160459){
   c.save();c.clip(o.path);osmFill(o,'#799453')
   at(-3890,10057,-.815,()=>{
    rr(-363,-165,726,330,165,'#a47b52',ivory,2)
    for(let i=0;i<6;i++)rr(-360+i*4,-162+i*4,720-i*8,324-i*8,162-i*4,null,'#d3ad7d',1)
    rr(-336,-138,672,276,138,'#88a85c',ivory,2)
    rr(-303,-104,606,208,104,null,'#b89768',9)
    for(let i=-1;i<=1;i++)rr(i*108-47,-54,94,108,2,'#7b9b52','#cfce94',1)
    for(let i=-12;i<=12;i++)rect(i*14,139,1,25,'#f8e6bf')
   })
   c.restore();return true
  }
  if(o.seed===13240056){
   osmFill(o,CityKit.surface('stone','#c5bca9',q));c.save();c.clip(o.path,'evenodd')
   at(152,3686,-.105,()=>{
    for(let i=-16;i<=16;i++)rect(6*i,-90,.35,180,'#88756b')
    for(let i=-6;i<=6;i++)rect(-90,14*i,180,.55,'#897a68')
    for(const i of [25,23,17,15,7])oval(0,0,i,i,'#9b9183',ivory,.55)
   })
   c.restore();return true
  }
  return false
 }
 function portico(n,wide,night){
  rect(-wide/2,-4,wide,9,'#c8af85')
  for(let i=0;i<n;i++){
   const x=(i/(n-1)-.5)*(wide-3)
   rect(x-1,-3,2,7,'#695539')
   oval(x,1,1,1,ivory,'#a6793f',.2)
   if(night)glow(x,3,6,'255,200,101')
  }
  rect(-wide/2,-4,wide,2,ivory);rect(-wide/2,4,wide,1,ivory)
 }
 function atrium(x,y,r,col,night){
  oval(x,y,r,r,col,ivory,.75)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),'#e5f3ed',.42)
  }
  for(const z of [.36,.71])oval(x,y,r*z,r*z,'#c1e9fa33',ivory,.45)
  if(night)glow(x,y,r*2,'241,197,124')
 }
 const special=new Map([
  [73385824,['#506576','#92cedf']],[30919864,['#938675',ivory]],
  [191681151,['#687d8e','#389eda']],[316513505,['#7e7974','#f3d9b8']],
  [109882350,['#4a5559','#c9d5bf']],[293888317,['#aaa7a6','#a85a8e']]
 ])
 function building(o,q,night){
  if(o.seed===1641145){stadium(o,night,q);return true}
  if(o.kind==='canopy'){
   osmFill(o,ivory);osmStroke(o,bronze,6)
   at(...(o.seed===315589075?[-2650,9558]:[-2673,9572]),1.03,()=>portico(7,19,night))
   return true
  }
  const pavilion=o.lanes==='pavilion',college=['university','dormitory'].includes(o.lanes)||o.seed===33123375
  if(!special.has(o.seed)&&!pavilion&&!college)return false
  const [roof,edge]=special.get(o.seed)||(college?['#8e8d85',o.lanes==='dormitory'?'#d8a782':'#e2d7b6']:[['#87958c','#739194','#a88c72'][o.seed%3],ivory])
  c.save();c.clip(o.path,'evenodd')
  osmFill(o,CityKit.surface('roof',roof,q))
  const [a,b]=o.axis,angle=Math.atan2(b,a),s=Math.hypot(o.b-o.u,o.r-o.l)/32
  at(...KyivGeo.metres((o.l+o.r)/2,(o.u+o.b)/2),angle,()=>{
   for(let i=-s;i<s;i+=pavilion?2:6)rect(-s,i,2*s,.16,'#19263955')
   if(pavilion){
    rect(-s,-s,2*s,s,'#ffecbb42');rect(-s,0,2*s,.7,ivory)
    for(let i=-1;i<=1;i++)oval(i*8,0,2,2,'#546a70',ivory,.45)
   }else if(q)for(let x=-s+14;x<s;x+=26)for(let y=-s+12;y<s;y+=31){
    rr(x,y,7,4,.4,'#58636b',ivory,.3)
    for(let i=0;i<3;i++)oval(x+1.6+1.9*i,y+2,.84,.84,'#263947','#b3bab6',.18)
   }
  })
  osmStroke(o,edge,146);osmStroke(o,night>.35?'#ffda88':slate,101,[30,12]);osmStroke(o,edge,27)
  if(o.seed===30919864){
   at(399,4854,1.15,()=>{
    for(let i=-20;i<=20;i++){
     const y=-i*i*.028
     rect(i*3-1.5,y-14,3,14,'#5f554c');rect(i*3-1.5,y-14,1.1,15,ivory)
     if(night)glow(i*3,y,6,'255,207,125')
    }
    for(let j=0;j<6;j++)rect(-53,-24-j*6,106,2,'#c5b89f')
    center('У К Р А Ї Н А',0,-7,4,ivory)
   })
  }else if(o.seed===191681151){
   at(521,5976,.92,()=>{
    rr(-95,-58,190,116,43,'#406583','#bfd5de',2)
    for(let j=-4;j<=4;j++)rr(-86,-44+j*10,172,7,3,j%2?'#5ea4cb':'#41769a')
    atrium(0,0,28,'#0c597c',night)
    for(let j=-7;j<=7;j++)oval(j*11,-50+5*Math.sin(j),2.6,2.6,'#b8e4fa')
   })
  }else if(o.seed===293888317){
   at(-4873,10256,-.76,()=>{
    rr(-202,-67,404,134,59,'#d8d6ca','#808d98',2)
    for(let i=-14;i<=14;i++)rr(i*13-4,-44,8,88,3,'#69858b','#f4e3d2',1)
    atrium(0,0,49,'#693667',night)
    for(const d of [-1,1])atrium(d*127,0,27,'#388991',night)
   })
  }else if(o.seed===73385824){
   at(9,3738,-.13,()=>{for(let j=-3;j<=3;j++)rect(j*9-4,-11,8,22,'#34586a');atrium(0,0,11,'#3692ac',night)})
  }else if(o.seed===316513505){
   at(327,6605,-.69,()=>{
    for(const d of [-1,1])rr(d*14-3,-20,6,40,.4,'#d1b795',ivory,.6)
    rr(-16,-11,32,8,0,'#527180',ivory,.6)
    for(let i=-7;i<=7;i++)rect(i*2,-11,.38,8,ivory)
   })
  }else if(o.seed===109882350){
   at(-3690,10179,-.816,()=>{
    for(let i=-7;i<=7;i++)rect(-89,i*1.6,178,1.2,i%3?'#aab5ae':'#456e77')
    for(let i=-8;i<=8;i++)rect(i*10,-15,1.3,30,ivory)
    rect(-78,-10,156,2,'#192431')
   })
  }
  c.restore();osmStroke(o,slate,7)
  if(pavilion){
   if(o.seed===41320291){
    at(-2514,9806,-.54,()=>{
     portico(12,48,night)
     for(const r of [17,15,12,10,7,4])oval(0,-6,r,r,r%2?ivory:bronze,ivory,.5)
     for(let i=0;i<16;i++)oval(10*Math.cos(i*.393),-6+10*Math.sin(i*.393),.82,.82,ivory)
     line(0,-6,0,-36,bronze,1.3);oval(0,-36,1.7,1.7,gold,ivory,.4)
    })
   }else at(...KyivGeo.metres((o.l+o.r)/2,(o.u+o.b)/2),angle,()=>portico(6+o.seed%4,Math.min(31,s),night))
  }
  return true
 }
 function detail(o,night){
  if(o.seed===293888317)at(-4774,10350,-.76,()=>{
   atrium(0,0,15,'#ad668a',night);center('Respublika',0,0,4)
  })
  if(o.seed===191681151)at(566,5902,.92,()=>{
   rr(-33,-4,66,8,2,'#144e83');center('OCEAN PLAZA',0,0,4)
  })
  if(o.seed===316513505)at(337,6626,-.69,()=>{
   rr(-24,0,48,7,.6,'#50717d',ivory,.6);center('К И Ї В',0,3.4,3)
  })
 }
 function lights(all,night,l,u,r,b){
  c.save();c.globalAlpha=.88*night;c.globalCompositeOperation='screen'
  for(const o of all){
   if(o.kind!=='house'&&o.kind!=='canopy')continue
   if(!special.has(o.seed)&&o.seed!==1641145&&o.lanes!=='pavilion'&&o.kind!=='canopy')continue
   c.save();c.clip(o.path,'evenodd')
   const color=o.seed===191681151?'74,191,255':o.seed===293888317?'255,133,212':'255,203,112'
   osmStroke(o,'rgba('+color+',.48)',49)
   osmStroke(o,'rgb('+color+')',13,[40,7])
   c.restore()
   let budget=24
   for(let j=1;j<o.pts.length&&budget>0;j++){
    const [x,y]=o.pts[j-1],[a,z]=o.pts[j],len=Math.hypot(a-x,z-y)
    for(let d=0;d<len;d+=148){
     const px=x+d*(a-x)/len,py=y+d*(z-y)/len
     if(px>l-120&&px<r+120&&py>u-120&&py<b+120){glow(px,py,155,color);budget--}
    }
   }
  }
  c.restore()
 }
 // OSM pedestrian approach points, distinct from interactive doors.
 const sights=[
  [9,'НСК «Олімпійський»',949391341,353.09,3573.51],
  [10,'Палац мистецтв «Україна»',135812579,354.99,4872.30],
  [13,'Голосіївський парк · ставки',1148968514,-386.25,7737.72],
  [14,'Університетське містечко',807271497,-2401.02,8600.77],
  [15,'ВДНГ · головний вхід',1349855870,-2664.46,9560.16],
  [16,'Іподром · трибуна',121273118,-3673.76,10206.90]
 ].map(([id,name,way,x,y])=>({id,name,way,at:KyivGeo.world([x,y])}))
 return {ground,building,detail,lights,sights}
})()
