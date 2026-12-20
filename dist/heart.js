// Sculpted roof plans. Coordinates below are metres in the importer's common tangent plane.
const Heart=(()=>{
 const styles=new Map([
 // Baseina courtyard blocks and the red university quadrangle, keyed by their actual footprints.
 [31531,['#b32e26','#703b35','#421f26',.236,3]],
 [32036744,['#dfc99e','#54776e','#406654',1.39,4]],
 [233152900,['#dbc8a7','#6b7b76','#826f4c',1.38,3]],
 [233152901,['#dba783','#835e56','#914329',1.38,3]],
 [233152903,['#dfc090','#747168','#83503f',1.38,3]],
 [233152904,['#b37154','#60453f','#dcb08a',1.38,3]],
 [233152906,['#e2cb9c','#566c65','#8f4e3e',1.38,4]],
 [233152907,['#c5937b','#8b6656','#953d2b',1.38,3]],
 [48522456,['#e7d4a9','#69726f','#764c3d',1.33,4]],
 [48522453,['#e0ad91','#605c55','#7f4647',.76,3]],
 [48522454,['#efd6b1','#737573','#3a887b',.76,4]],
 [48522452,['#dfa27b','#706760','#784632',.76,3]],
 [48522458,['#ddbc91','#886b52','#784234',.76,4]],
 [45782792,['#e0bb84','#776660','#723b28',.76,4]],
 // walls, roof, accent, facing in radians, floors visible in the top-down projection
 [27830362,['#e7e2cc','#929da0','#3878a2',.724,3]],
 [62805181,['#d5bb90','#716967','#376476',.137,4]],
 [46974596,['#ffe0ab','#696c67','#996345',-.15,2]],
 [30643028,['#c89168','#886c63','#dbc29d',-.91,5]],
 [173607149,['#dbc4a1','#938274','#946b42',-.96,3]],
 [27830597,['#ddd4b5','#707f82','#79644a',-1.37,4]],
 [30601064,['#bf765c','#685554','#ce9546',.21,3]],
 [114572891,['#dec099','#797269','#986641',.416,3]],
 [114573038,['#eed3a5','#82786c','#986641',.416,3]],
 [173607150,['#d8cbb8','#757d87','#81776b',-1.21,3]],
 [152028455,['#be7654','#71867e','#813b31',.2,2]],
 [112474664,['#faf0ce','#546965','#3a5e58',.49,1]],
 [27818316,['#dae1d7','#749298','#20768a',1.27,2]],
 [260794544,['#e5e0cb','#879392','#23648e',.43,3]]
 ])
 const avenue=o=>o.name==='вулиця Хрещатик'||o.name==='Хрещатик'
 const local=(x,y,a,fn)=>{
  c.save();c.translate(...KyivGeo.world([x,y]));c.rotate(a);fn();c.restore()
 }
 function polygon(col,...points){
  c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p)
  c.closePath();c.fillStyle=col;c.fill()
 }
 function disk(x,y,r,fill,edge,w=2){
  ellipse(x,y,r,r,fill)
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 const brass='#edb957',ivory='#fff3d4',lead='#314754'
 function ground(o,q){
  if(o.kind==='water'&&o.seed===1228847812){
   osmFill(o,CityKit.surface('river','#347c93',q))
   c.save();c.clip(o.path,'evenodd')
   for(let j=0;j<390;j++){
    const x=o.l+(j*349)%(o.r-o.l),y=o.u+(j*991)%(o.b-o.u)
    rect(x,y,28+j%121,3,'#c9ffff45')
   }
   c.restore();osmStroke(o,'#817568',24);osmStroke(o,'#d7cdb5',13);return true
  }
  if(o.kind!=='plaza'||o.u<32000)return false
  osmFill(o,CityKit.surface('stone',o.seed===9287875?'#c2af9e':'#c6bdb0',q))
  c.save();c.clip(o.path,'evenodd')
  const maid=o.seed===9287875
  c.translate(...KyivGeo.world(maid?[647,1762]:[791,758]));c.rotate(maid?.73:.21)
  const span=Math.min(4900,Math.hypot(o.b-o.u,o.r-o.l))
  for(let i=-span;i<span;i+=86){
   rect(i,-span,4,2*span,'#8e73614d');rect(-span,i,2*span,4,'#8e73614d')
  }
  for(const k of (maid?[-1260,0,1260]:[0])){
   for(const radius of [160,195,400,434,632]){
    c.beginPath();c.arc(k,0,radius,0,7);c.lineWidth=radius%2?7:13;c.strokeStyle=radius%2?'#f4e3c9':'#916e5e80';c.stroke()
   }
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    line(k+200*Math.cos(a),200*Math.sin(a),k+630*Math.cos(a),630*Math.sin(a),'#fff1d959',5)
   }
  }
  c.restore();return true
 }
 function boulevard(roads,q,near,all){
  const special=roads.filter(avenue)
  if(!special.length)return
  const clear=all.filter(o=>['tree','lamp','cross','stop','metro','bench','signal'].includes(o.kind))
  for(const o of special){
   if(!o.dir)continue
   const edge=podilWidth(o)/2
   let phase=o.seed%90+48
   for(let j=1;j<o.pts.length;j++){
    const [x,y]=o.pts[j-1],[u,v]=o.pts[j],len=Math.hypot(u-x,v-y)
    if(!len)continue
    const a=Math.atan2(v-y,u-x),dx=Math.cos(a),dy=Math.sin(a)
    for(;phase<len;phase+=148){
     const d=(edge+51)*o.dir,px=x+phase*dx-d*dy,py=y+phase*dy+d*dx
     if(!near(px,py)||Podil.blocked(px,py)||clear.some(t=>Math.hypot(t.l-px,t.u-py)<52))continue
     if(roads.some(t=>t!==o&&t.distance(px,py)<podilWidth(t)/2+22))continue
     c.save();c.translate(px,py);c.rotate(a)
     rr(-24,-23,48,46,5,'#948570',ivory,2);rr(-20,-19,40,38,4,'#595647')
     c.restore()
     CityKit.tree(px,py,43+Math.abs(Math.round(12*Math.cos(phase))),q)
     if(q>=2)for(let k=0;k<8;k++)ellipse(px+Math.cos(k*11)*24,py+Math.sin(k*7)*22,2,3,'#edeabeaf')
    }
    phase-=len
   }
  }
 }
 function dome(x,y,rx,ry,col){
  c.save();c.translate(x,y);c.scale(1,ry/rx)
  disk(7,11,rx,'#27364066')
  const g=c.createRadialGradient(-rx*.28,-rx*.32,1,0,0,rx)
  g.addColorStop(0,'#e1f3eb');g.addColorStop(.52,col);g.addColorStop(1,'#29414e')
  disk(0,0,rx,g,ivory,6)
  for(let i=0;i<16;i++){
   c.rotate(Math.PI/8);line(0,0,0,rx,'#dee2d4aa',2.5)
  }
  disk(0,0,rx*.74,'#ffffff08','#d1d8ce',2)
  disk(0,0,rx*.38,'#ffffff14',lead,2);disk(0,0,rx*.1,brass)
  c.restore()
 }
 function glass(o){
  const w=o.r-o.l,h=o.b-o.u
  c.save();c.clip(o.path,'evenodd')
  osmFill(o,'#537784')
  if(o.seed===101164909){
   for(let j=o.l;j<o.r;j+=46){
    rect(j,o.u,40,h,'#8cb7c3');rect(j+5,o.u,6,h,'#dff9f550')
   }
   for(let j=o.u;j<o.b;j+=46)rect(o.l,j,w,5,lead)
  }else dome((o.l+o.r)/2,(o.u+o.b)/2,w*.49,h*.49,'#75a7b5')
  c.restore();osmStroke(o,'#e8ebde',6)
 }
 function fountain(o){
  const x=(o.l+o.r)/2,y=(o.u+o.b)/2,rx=(o.r-o.l)/2,ry=(o.b-o.u)/2
  osmFill(o,'#34869b');osmStroke(o,'#705c51',18);osmStroke(o,'#f7e6be',11)
  c.save();c.clip(o.path);c.translate(x,y);c.scale(rx/80,ry/80)
  for(let k=0;k<12;k++){
   c.rotate(Math.PI/6)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-16,-32,0,-58);c.strokeStyle='#e2f6f7b0';c.lineWidth=3;c.stroke()
   disk(0,-58,7,'#e1ffffb0','#d3fffd')
  }
  disk(0,0,23,'#8bd3d9',ivory,2);disk(0,0,10,'#ecffff')
  c.restore()
 }
 function wings(size){
  c.save();c.scale(size,size)
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   for(let j=0;j<6;j++)polygon(j%2?'#eeb94f':'#ffe094',[4,7],[37-j*3,-28+j*6],[22-j*2,4+j*3],[5,18])
   c.restore()
  }
  polygon('#805432',[-5,1],[4,1],[12,32],[-12,32]);disk(0,-4,7,brass,ivory)
  line(0,2,0,28,brass,3);c.restore()
 }
 function pillar(o){
  const x=(o.l+o.r)/2,y=(o.u+o.b)/2
  c.save();c.translate(x,y)
  polygon('#2c25394a',[-23,10],[22,10],[142,215],[108,222])
  for(const [r,col] of [[113,'#9b8270'],[105,ivory],[96,'#d0b596'],[83,ivory],[77,'#847365'],[66,'#eee0c3']]){
   c.beginPath();for(let j=0;j<8;j++)c.lineTo(Math.cos(j*Math.PI/4)*r,Math.sin(j*Math.PI/4)*r)
   c.closePath();c.fillStyle=col;c.fill()
  }
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);rr(-11,44,22,18,4,ivory,brass,3)}
  disk(0,0,44,'#987746',brass,5)
  for(let j=0;j<3;j++)rr(-37+j*4,-23-j*10,74-j*8,14,4,ivory,'#a37b4c',2)
  const g=c.createLinearGradient(-18,0,18,0)
  g.addColorStop(0,'#b5a291');g.addColorStop(.35,'#fffff8');g.addColorStop(1,'#b19e88')
  polygon(g,[-19,-41],[-14,-218],[14,-218],[19,-41])
  for(const y of [-219,-212,-56])rr(-23,y,46,7,2,brass,'#856438',2)
  rr(-30,-230,60,11,3,ivory,brass,3)
  polygon('#285b52',[-18,-232],[0,-280],[9,-261],[22,-232]);disk(0,-278,8,'#346854',brass)
  for(const d of [-1,1]){line(0,-264,d*24,-292,'#324e40',6);line(d*22,-294,0,-300,brass,5)}
  for(let i=-3;i<=3;i++)ellipse(i*8,-304+Math.abs(i)*2,4,6,brass)
  c.restore()
 }
 function gate(o){
  local(556.5,1656,.72,()=>{
   rr(-104,-27,208,83,8,'#3a302a66')
   for(const d of [-1,1]){
    rect(d*69-32,-55,64,116,'#e5b36c')
    for(const z of [-18,18])rr(d*69+z-6,-52,12,111,3,ivory,'#bc935d',2)
   }
   c.beginPath();c.arc(0,13,44,Math.PI,2*Math.PI);c.lineWidth=11;c.strokeStyle=ivory;c.stroke()
   rr(-102,-68,204,20,3,'#904535',ivory,5)
   polygon('#e6bb86',[-54,-65],[-28,-92],[28,-92],[54,-65])
   rect(-35,-96,70,7,lead);c.translate(0,-124);wings(1)
  })
 }
 function portico(n,pitch,h,col,arch=false){
  const w=n*pitch
  rect(-w/2,-h,w,h,col)
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*pitch
   rect(x-pitch*.35,-h*.8,pitch*.7,h*.77,lead)
   if(arch)ellipse(x,-h*.8,pitch*.35,pitch*.34,lead)
   rect(x-2,-h*.75,4,h*.73,'#9fb5b0')
   rect(x-pitch*.5,-h,pitch*.14,h,ivory)
   rect(x-pitch*.5,-h,pitch*.2,10,brass)
  }
  rect(-w/2-9,-h-9,w+18,10,ivory);rect(-w/2-6,-6,w+12,7,'#ad936f')
 }
 function detail(id){
  switch(id){
   case 27830362:
    local(828,1404,.73,()=>{
     disk(0,0,292,'#32435555');disk(0,0,271,'#e4e6d9',lead,10)
     for(let i=0;i<56;i++){c.rotate(Math.PI/28);rect(-9,181,18,87,'#556971');rect(-14,181,5,86,ivory)}
     disk(0,0,183,'#c7c8bb',ivory,9);dome(0,0,114,114,'#90a8ae')
    })
    local(810,1426,.73,()=>{portico(9,65,136,'#e8e4d7');for(let j=-1;j<2;j++)rect(j*65-25,-147,50,135,'#215c93')})
    break
   case 62805181:
    local(878,1596,.1,()=>{
     rr(-270,-86,540,186,8,'#82766a',ivory,8)
     for(let j=-3;j<=3;j++){rect(j*69-29,-63,58,119,'#596266');rect(j*69-25,-59,49,103,'#a7a29a')}
     plaque(0,-95,280,'Д Н І П Р О','#272f39','#fff5d5',28)
    });break
   case 46974596:
    local(934,1393,-.15,()=>{
     for(let d of [-1,1])dome(d*162,108,62,62,'#889a8e')
     rr(-137,-173,274,282,3,'#554c45',ivory,5)
     polygon('#86786b',[-132,-166],[132,-166],[0,-40])
     rect(-4,-158,8,251,'#c6af8a');c.translate(0,222);portico(5,59,126,'#efd5ae',true)
     polygon(ivory,[-155,-136],[0,-189],[155,-136]);disk(0,-147,15,brass)
    });break
   case 30643028:
    local(863,1919,-.9,()=>{
     for(let j=0;j<4;j++){
      const w=405-j*65
      rr(-w,-198+j*48,2*w,432-j*92,6,j%2?'#966e58':'#c6906c','#ead3ac',9)
     }
     rect(-151,-33,302,78,'#615248')
     plaque(0,-95,257,'У К Р А Ї Н А','#63483b',ivory,22)
    });break
   case 173607149:
    local(566,1771,-.93,()=>{
     portico(3,76,108,'#e7cfaf',true);c.translate(0,-126);portico(5,48,88,ivory)
     disk(0,-123,29,'#315887',brass,6);ellipse(0,-123,19,10,brass)
    });break
   case 27830597:
    local(416,2181,-1.37,()=>{
     portico(11,54,143,'#c6b8a1',true);rect(-330,-169,660,19,ivory)
     for(let j=-5;j<=5;j++)rect(j*54-7,-268,14,100,ivory)
     line(0,-269,0,-445,lead,6);rect(0,-446,106,32,'#267dcc');rect(0,-414,106,32,'#ffda33')
    });break
   case 30601064:
    local(412,2249,.21,()=>{
     for(let j=0;j<4;j++){
      const w=158-27*j
      rr(-w,-w,2*w,2*w,8,'#864936','#fbc776',8)
     }
     rect(-56,-46,112,92,lead);center('ЦУМ',0,0,36,ivory)
    });break
   case 114572891:case 114573038:break
   case 173607150:
    local(471,1887,-1.22,()=>{
     portico(5,62,125,'#aaa399');rect(-38,-128,76,114,'#7096a5')
     for(let d of [-1,1])for(let i=0;i<3;i++)rect(d*(59+i*39)-8,-158,16,167,ivory)
     for(let i=0;i<5;i++)rect(-152,-160-i*10,304,6,'#c2bbac')
    });break
   case 152028455:
    local(459,2605,.2,()=>{
     rr(-481,-272,962,544,56,'#754435','#f5c295',14)
     for(let d of [-1,1]){
      rect(-455,d*187-55,910,110,'#728177')
      for(let j=-7;j<=7;j++)rect(j*60,d*187-55,5,110,'#e9cd9f')
      for(const z of [-1,1])rr(d*413-44,z*212-43,88,86,6,'#aa6348','#e7ba8a',9)
     }
     rr(-450,-106,900,212,87,'#35535a',ivory,7)
     for(let j=-12;j<=12;j++)rect(j*33-12,-92,24,184,'#81a9aa')
     c.translate(-438,0);c.rotate(Math.PI/2);portico(7,51,95,'#b16e48',true)
     dome(0,-102,125,62,'#98b2aa');disk(0,-105,26,ivory,lead,5);line(0,-105,13,-115,lead,3)
    });break
   case 112474664:
    local(656,787,-2.62,()=>{
     for(let j=0;j<3;j++){
      c.beginPath();c.arc(0,6,123-j*19,Math.PI,2*Math.PI);c.lineWidth=13;c.strokeStyle=j===1?'#537465':ivory;c.stroke()
     }
     for(let j=0;j<=10;j++)line(0,6,76*Math.cos(j*Math.PI/10),6-76*Math.sin(j*Math.PI/10),'#c7d7c9',3)
    });break
   case 27818316:
    local(847,751,1.27,()=>{
     portico(12,65,110,'#dae4db')
     for(let j=0;j<3;j++){
      const w=216-j*53
      rr(-w,-w*.58,2*w,w*1.16,10,'#446670',ivory,12)
     }
     disk(0,0,44,'#4e8d98',ivory,8);line(0,0,-98,-123,lead,6);disk(-98,-123,11,brass)
    });break
   case 260794544:
    local(662,1666,0,()=>{rr(-52,-52,104,104,5,lead,ivory,8);disk(0,0,42,ivory);line(0,0,17,-22,lead,5);line(0,0,-20,-9,lead,4)})
  }
 }
 function building(o,style,q,night){
  const [wall,roof,accent,a,n]=style,s=Math.hypot(o.b-o.u,o.r-o.l)/2
  c.save();c.clip(o.path,'evenodd');osmFill(o,CityKit.surface('roof',roof,q))
  c.save();c.translate((o.l+o.r)/2,(o.u+o.b)/2);c.rotate(a)
  if(q){
   const g=c.createLinearGradient(0,-s,0,s)
   g.addColorStop(0,'#fce5a94d');g.addColorStop(.5,'#fff5cd18');g.addColorStop(.51,'#251d2740');g.addColorStop(1,'#33445311')
   rect(-s,-s,2*s,2*s,g)
   for(let j=-s;j<s;j+=22)rect(j,-s,2,2*s,'#201e262d')
   rect(-s,-5,2*s,10,'#eee5ca99')
   for(let j=-Math.floor(s/175);j<=s/175;j++){
    rect(j*175-21,-52,55,42,'#20272d77');rect(j*175-27,-59,54,42,accent);rect(j*175-21,-54,42,30,lead)
   }
  }
  c.restore();c.lineCap='butt'
  const pitch=o.seed===27830362?33:o.seed===30601064?43:48
  osmStroke(o,'#493f39',n*52+35);osmStroke(o,ivory,n*52+26)
  for(let j=n;j>0;j--){
   osmStroke(o,wall,j*52+12);osmStroke(o,lead,j*52,[pitch*.57,pitch*.43])
   if(night){
    c.save();c.globalAlpha=night;osmStroke(o,'#ffcb71',j*52-2,[pitch*.55,pitch*(j===1?.45:2.45)]);c.restore()
   }
   osmStroke(o,j===1?accent:ivory,j*52-32)
  }
  osmStroke(o,'#594635',6)
  if(o.seed===30601064||o.seed===27830362||o.seed===27830597){
   c.lineCap='butt';osmStroke(o,o.seed===30601064?'#edb369':ivory,n*52+8,[7,pitch-7])
  }
  if(o.seed===32036744){
   local(562,2653,-.17,()=>{
    rr(-176,-80,352,160,6,'#355849',ivory,8)
    center('А-БА-БА-ГА-ЛА-МА-ГА',0,-27,22,ivory)
    center('Самовивіз · 2 поверх',0,17,18,'#ffde84')
    center('Басейна, 1/2',0,49,16,ivory)
   })
  }
  if(o.seed===31531)local(-320,2641,.23,()=>{
   for(const d of [-1,1])for(let i=-9;i<=9;i++){
    rect(d*631-56,i*65-19,112,38,'#641f22')
    rect(d*631-42,i*65-16,84,32,'#b64433')
   }
  })
  detail(o.seed);c.restore()
  if(o.seed===114572891)local(589,1986,-1.15,()=>{
   rr(-145,-51,290,88,5,'#d7b585',ivory,6)
   c.beginPath();c.arc(0,42,71,Math.PI,2*Math.PI);c.lineWidth=13;c.strokeStyle='#7d583d';c.stroke()
   rect(-132,-63,264,14,ivory)
  })
 }
 function paint(o,q,night){
  if(o.kind==='fountain'){fountain(o);return true}
  if(o.id.startsWith('m160'))return true
  if(o.kind==='feature'){if(o.seed===171599273)pillar(o);else glass(o);return true}
  if(o.kind!=='house')return false
  if(o.seed===667916640){gate(o);return true}
  const style=styles.get(o.seed)
  if(style){building(o,style,q,night);return true}
  return false
 }
 function lights(all,night,q,l,u,r,b){
  if(!night||!settings44.light||!q)return
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=night*.86
  for(const o of all){
   if(o.id.startsWith('m160'))continue
   if(o.kind==='feature'||o.kind==='fountain'||o.seed===667916640){
    glow((o.l+o.r)/2,(o.u+o.b)/2,o.kind==='fountain'?121:232,o.kind==='fountain'?'112,219,255':'255,188,93')
   }else if(o.kind==='house'&&styles.has(o.seed)){
    c.save();c.clip(o.path,'evenodd');osmStroke(o,'#ffaf4366',24);osmStroke(o,'#ffdd9b',7)
    for(const [x,y] of o.pts)if(x>l&&x<r&&y>u&&y<b)glow(x,y,102,'255,192,107')
    c.restore()
   }
  }
  c.restore()
 }
 return {styles,ground,paint,avenue,boulevard,lights}
})()
