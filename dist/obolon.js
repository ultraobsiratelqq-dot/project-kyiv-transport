// North M2. Only explicit OSM footprints receive landmark art.
const ObolonArt=(()=>{
 const malls=new Map([
  [314119691,['DREAM YELLOW','#f9c23f']],[1066535879,['DREAM BERRY','#cc406d']],
  [127732720,['ОАЗИС','#36a698']],[24526347,['ГОРОДОК','#e05f38']],
  [522146911,['РІТЕЙЛ ПАРК','#457caf']],[589152095,['ПОЧАЙНА','#457caf']]
 ])
 const awnings=new Map()
 function yard(o,q){
  const play=o.kind==='play',books=o.seed===47905316,market=o.seed===23686027
  c.save();c.clip(o.path,'evenodd')
  osmFill(o,play?'#bb8062':'#ada596')
  if(play){
   const x=(o.l+o.r)/2,y=(o.u+o.b)/2
   ellipse(x,y,76,63,'#e4b578');ellipse(x+58,y+34,39,39,'#589994')
   rr(x-30,y-24,53,49,6,'#274c60')
   rect(x-22,y-18,38,34,'#d24936');rr(x+15,y-11,60,21,6,'#f1cb56')
   for(const k of [-1,1])line(x-74,y+k*18,x-22,y+k*18,'#20404d',4)
   for(let j=0;j<5;j++)rect(x-70+j*10,y-17,4,34,'#e2efe9')
  }else{
   const cols=market?['#9c503b','#cc784c','#789898']:books?['#355977','#51738b','#799497']:['#707b89','#628a8a','#a25245']
   const [dx,dy]=o.axis,s=Math.hypot(o.b-o.u,o.r-o.l)/2
   c.translate((o.l+o.r)/2,(o.u+o.b)/2);c.rotate(Math.atan2(dy,dx))
   const key=cols[0]+!!q
   if(!awnings.has(key)){
    const tile=document.createElement('canvas');tile.width=162;tile.height=136
    const g=tile.getContext('2d')
    g.fillStyle='#333d4166';g.fillRect(0,8,162,88)
    for(let i=0;i<3;i++){
     g.fillStyle=cols[i];g.fillRect(i*54,0,52,84)
     g.fillStyle='#ffffff25';g.fillRect(i*54,0,52,40)
     if(q){
      g.fillStyle='#e6d5aa';g.fillRect(i*54,39,52,4)
      g.fillStyle='#f2e7d0';g.fillRect(i*54,77,52,6)
     }
    }
    awnings.set(key,c.createPattern(tile,'repeat'))
   }
   rect(-s,-s,2*s,2*s,awnings.get(key))
  }
  c.restore()
 }
 function building(o,q,night){
  const mall=malls.get(o.seed),floors=Number(o.dir)||0
  const housing=['apartments','residential','dormitory'].includes(o.lanes)||o.lanes==='yes'&&floors>=5
  if(!mall&&!housing)return false
  const modern=floors>=17||parseInt(o.h)>=2000
  const wall=mall?mall[1]:modern?['#d98a50','#779ead','#cdad75'][o.seed%3]:['#d2cfbb','#c1b3a5','#c6c7bd'][o.seed%3]
  const x=(o.l+o.r)/2,y=(o.u+o.b)/2,[a,b]=o.axis
  c.save();c.clip(o.path,'evenodd')
  osmFill(o,CityKit.surface('roof',mall?'#667681':modern?'#819099':'#90908b',q))
  c.save();c.translate(x,y)
  const angle=Math.atan2(b,a)
  c.rotate(a<0?angle+Math.PI:angle)
  const s=Math.hypot(o.r-o.l,o.b-o.u)/2
  if(mall){
   const dream=o.name.startsWith('Dream')
   for(let j=-Math.ceil(s/288);j<=s/288;j++){
    const u=j*288
    if(dream){
     rr(u-132,-75,264,150,62,'#344e5b',mall[1],8)
     rr(u-124,-65,248,130,56,'#83adbb')
     for(let k=-96;k<=96;k+=32)rect(u+k,-58,4,116,'#cee4df')
     rect(u-120,-6,240,12,'#517b92')
    }else{
     rect(u-104,-110,208,220,'#435565')
     for(let k=-90;k<100;k+=38)rect(u+k,-100,30,200,'#88a4aa')
    }
    for(const d of [-1,1]){
     rect(u-134,d*158,268,16,mall[1])
     if(q)for(let k=-108;k<=108;k+=72){
      rr(u+k-25,d*222-23,50,46,4,'#c4c6bf')
      ellipse(u+k,d*222,17,17,'#414d54');ellipse(u+k,d*222,6,6,'#99a5a7')
     }
    }
    if(j%3===0)plaque(u,0,234,mall[0],'#193141',mall[1],21)
   }
  }else if(q){
   for(let j=-s;j<s;j+=64)rect(j,-s,2,2*s,'#454e5244')
   for(let j=-Math.floor(s/218);j<=s/218;j++){
    const u=j*218
    rect(u-27,-17,78,56,'#26384366');rect(u-36,-28,72,56,'#d6d1bc')
    rect(u-29,-22,58,43,'#657276');rect(u-19,-12,32,12,'#364855')
    for(const d of [-1,1])rect(u+76,d*48,20,16,'#f0ece1')
   }
  }
  c.restore();c.lineCap='butt'
  osmStroke(o,'#424e50',106);osmStroke(o,wall,99)
  if(q||mall){
   osmStroke(o,'#284251',81,modern?[30,7]:[20,12])
   if(night){c.save();c.globalAlpha=night;osmStroke(o,'#ffcb71',78,modern?[27,84]:[18,78]);c.restore()}
   osmStroke(o,wall,51);osmStroke(o,modern?'#ece7d9':'#717d82',41,[65,63])
   osmStroke(o,'#354554',22,[18,14])
  }
  osmStroke(o,'#f4ecda',6)
  c.restore()
  return true
 }
 return {yard,building}
})()
