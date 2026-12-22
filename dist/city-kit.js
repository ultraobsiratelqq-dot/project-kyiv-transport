// Canvas assets in world units. District identifiers stay separate from materials.
const PodilDetails={
 'r179506/0':'arcade','45513954/0':'academy','45444046/0':'contracts','46606233/0':'dome'
}
const CityKit=(()=>{
 const tiles=new Map()
 let atlas
 function canvas(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h
  return el.getContext('2d')
 }
 function surface(type,base,q){
  if(!q)return base
  const key=type+base
  if(tiles.has(key))return tiles.get(key)
  const g=canvas(192,192)
  g.fillStyle=base;g.fillRect(0,0,192,192)
  let seed=733
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  if(type==='stone'||type==='brick'){
   const h=type==='stone'?16:6
   for(let y=0;y<192;y+=h)for(let x=-h+(y/h%2)*h;x<192;x+=h*2){
    g.fillStyle=rand()<.5?'#fff9df32':'#55483218';g.fillRect(x,y,h*2-1,h-1)
   }
  }
  for(let i=0;i<2700;i++){
   g.fillStyle=rand()<.5?'#20262925':'#fffee81a'
   g.fillRect(rand()*192,rand()*192,1+rand()*2,type==='grass'?4:1.6)
  }
  const p=c.createPattern(g.canvas,'repeat');tiles.set(key,p);return p
 }
 function tree(x,y,r,q,variant){
  if(!atlas){
   const g=atlas=canvas(768,128)
   for(let i=0;i<6;i++){
    g.save();g.translate(64+i*128,64);g.rotate(i*.36)
    const hues=[92,115,78,100,132,88]
    for(let n=0;n<165;n++){
     const a=n*2.4,d=Math.sqrt(n/165)*48,dx=d*Math.cos(a),dy=d*Math.sin(a)
     g.fillStyle='hsl('+hues[i]+' 30% '+(31+8*Math.sin(n*17)+n%8-dy*.27)+'%)'
     g.beginPath();g.arc(dx,dy,14-n*.046,0,7);g.fill()
    }
    g.restore()
   }
  }
  const i=variant??Math.abs(Math.floor(x*19+y*13))%6
  if(settings44.light&&q)ellipse(x+r*.36,y+r*.48,r,r*.94,'#172a2d50')
  c.drawImage(atlas.canvas,i*128,0,128,128,x-r,y-r,2*r,2*r)
 }
 function portico(o,academy){
  const [a,b]=academy?[o.pts[2],o.pts[0]]:[o.pts[4],o.pts[3]]
  const n=academy?6:4,w=academy?330:246
  c.save();c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
  rect(-w/2,-90,w,90,academy?'#bf914d':'#ac957a')
  for(let j=0;j<n;j++){
   const x=(j+.5)*w/n-w/2
   rect(x-12,-77,28,76,'#625443');rect(x-13,-80,18,76,'#fff6df')
   rect(x-17,-14,26,10,'#ded4c0')
  }
  c.beginPath();c.moveTo(-w*.54,-74);c.lineTo(0,-143);c.lineTo(w*.54,-74);c.closePath()
  c.fillStyle='#ded9ca';c.fill();c.strokeStyle='#fff9e9';c.lineWidth=9;c.stroke()
  ellipse(0,-100,12,12,academy?'#bd8b39':'#afa284');c.restore()
 }
 function house(o,q,night,model){
  const {seed:i,l:x,u:y,r,b,lanes:type}=o
  const floors=Math.min(24,Number(o.dir)||3)
  const shop=['retail','commercial','kiosk','shop'].includes(type)
  const flat=!model&&(floors>=6||shop||['office','industrial','apartments','government'].includes(type))
  const leftBank=x>KyivGeo.world([5070,0])[0]
  const wall=leftBank&&type==='apartments'?(floors>12?['#adc1c9','#cfac84','#b3babd'][i%3]:['#c9bba8','#b08166','#b4b5ac','#baaf99'][i%4]):model==='academy'?'#e1b356':model==='arcade'?'#c3aea0':model==='contracts'?'#e6d9bb':model==='dome'?'#ce8665':type==='office'?'#86a2a3':type==='government'?'#d2b88a':shop?'#ac7556':flat?'#bebcb3':['#c58a66','#dfbf80','#a4b9ac','#c3ab97','#e5d6b7'][i%5]
  const roof=model==='dome'?'#855047':flat?['#8a8e8d','#757d82','#8d857b'][i%3]:['#647874','#81675b','#69757c','#955e4b','#737669'][i%5]
  const [a,d]=o.axis
  c.save();c.clip(o.path,'evenodd')
  osmFill(o,surface('roof',roof,q))
  if(q){
   c.save();c.translate((x+r)/2,(y+b)/2);c.rotate(Math.atan2(d,a))
   const s=Math.hypot(r-x,b-y)/2
   if(leftBank&&type==='apartments'){
    for(let j=-s;j<s;j+=floors>12?119:80){
     rect(j,-s,3,2*s,'#454e5955')
     rect(j,-23,54,46,floors>12?'#75909b':'#9d9688')
     rect(j+2,-19,49,11,'#ffffff3b')
    }
   }
   if(!flat)rect(-s,-s,2*s,s,'#fff5ce2f')
   const pitch=flat?66:13
   for(let j=-s;j<s;j+=pitch)rect(j,-s,1.4,2*s,'#1f272c40')
   if(flat&&q>=2){
    for(let j=-s;j<s;j+=98){
     rect(-s,j,2*s,2,'#30363b42')
     if(type==='office'||shop){
      rect(-s,j+6,2*s,22,'#425762')
      for(let k=-s;k<s;k+=28)rect(k,j+8,25,17,'#88a4ae')
     }
    }
   }
   if(!flat){rect(-s,-5,2*s,11,'#35373388');rect(-s,-5,2*s,4,'#e1cdae99')}
   for(let j=-Math.floor(s/136);j<=s/136;j++){
    const p=j*136,t=j%2?34:-58
    rect(p-12,t+6,40,28,'#22232660');rect(p-18,t,38,26,'#d1cec0')
    rect(p-15,t+3,32,20,flat?'#555f62':'#426072')
    if(flat)ellipse(p,t+13,9,9,'#303a3e')
    else rect(p,t+3,2,20,'#b3c5c6')
   }
   c.restore()
  }
  const depth=model==='arcade'?100:Math.min(75,16+floors*7)
  c.lineCap='butt'
  osmStroke(o,'#493e3690',depth*2+10);osmStroke(o,wall,depth*2)
  if(model==='arcade'){
   // Inward normal reverses at the courtyard. Follow both real perimeters.
   for(const [index,ring] of o.rings.entries()){
    let area=0
    for(let j=1;j<ring.length;j++)area+=ring[j-1][0]*ring[j][1]-ring[j][0]*ring[j-1][1]
    for(let j=1;j<ring.length;j++){
     const [a,b]=ring[j-1],[x,y]=ring[j],len=Math.hypot(x-a,y-b)
     const bays=Math.round(len/66)
     c.save();c.translate(a,b);c.rotate(Math.atan2(y-b,x-a));c.scale(1,Math.sign(area)*(index?-1:1))
     c.translate(0,96);c.scale(1,-1)
     c.beginPath()
     for(let k=0;k<bays;k++){
      const m=(k+.5)*len/bays
      for(const h of [0,48]){
       c.moveTo(m-19,h+26);c.arc(m,h+26,19,Math.PI,2*Math.PI);c.lineTo(m+19,h+45);c.lineTo(m-19,h+45);c.closePath()
      }
     }
     c.fillStyle='#392f2c';c.fill();c.strokeStyle='#eee0cd';c.lineWidth=4;c.stroke()
     rect(0,46,len,4,'#e1ccae')
     c.restore()
    }
   }
  }else if(q||model){
   const rows=Math.min(q+1,Math.ceil(floors),2)
   for(let j=rows;j>0;j--){
    const w=2*depth/rows
    osmStroke(o,wall,j*w)
    osmStroke(o,'#34454c',(j-.22)*w,[19,21])
    if(night){
     c.save();c.globalAlpha=night*.94;c.lineDashOffset=(i+j)%3*40
     osmStroke(o,'#ffce76',(j-.27)*w,[17,103]);c.restore()
    }
    osmStroke(o,'#f1dfbf',(j-.76)*w)
   }
  }
  osmStroke(o,'#645a50',6)
  if(model==='academy'||model==='contracts')portico(o,model==='academy')
  if(model==='dome'){
   c.translate((x+r)/2,(y+b)/2)
   for(const [radius,col] of [[108,'#704f42'],[88,'#d49271'],[73,'#4b403c'],[65,'#645950'],[12,'#cc9b46']])ellipse(0,0,radius,radius,col)
   line(0,-21,0,21,'#ffd776',4);line(-12,-8,12,-8,'#ffd776',4)
  }
  if(shop&&q)plaque((x+r)/2,(y+b)/2,134,'КРАМНИЦЯ','#773e32')
  c.restore()
 }
 function streetscape(o,width,clear,q){
  // Decorative planting only. No changes to the routing graph.
  for(let j=1;j<o.pts.length;j++){
   const [x,y]=o.pts[j-1],[a,b]=o.pts[j],len=Math.hypot(a-x,b-y)
   const dx=(a-x)/len,dy=(b-y)/len
   for(let i=72+o.seed%54;i<len-54;i+=160+o.seed%47){
    const side=(o.seed+j)%2?1:-1,d=side*(width/2+21)
    const u=x+i*dx-d*dy,v=y+i*dy+d*dx
    if(!clear(u,v))continue
    c.save();c.translate(u,v);c.rotate(Math.atan2(dy,dx))
    rr(-18,-10,36,20,4,'#938b77')
    rr(-16,-8,32,16,3,'#635340')
    if(q>1&&Math.floor(i/160)%4===2){
     rect(-16,-8,32,16,'#2d4454');rect(-14,-6,28,12,'#ba6144')
     center('ПОДІЛ',0,0,8)
    }else tree(0,0,27+(o.seed+j)%14,q,(o.seed+j+Math.floor(i))%6)
    c.restore()
   }
  }
 }
 function shelter(x,y,a){
  c.save();c.translate(x,y);c.rotate(a)
  rr(-33,-9,80,31,4,'#172a374a')
  rect(-36,-12,72,24,'#243b4b');rect(-34,-10,68,20,'#91b5bd')
  for(let j=-30;j<=30;j+=20)rect(j,-11,2,22,'#476070')
  rect(-36,10,72,3,'#eab855');rect(29,-10,5,20,'#f4f2dc')
  rr(-53,-12,16,22,2,'#275e9f','white',2);rect(-50,-8,10,10,'white')
  c.restore()
 }
 return {surface,tree,house,shelter,streetscape}
})()
