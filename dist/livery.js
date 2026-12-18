// Atlas layers use identical body, door and cab coordinates at 2x resolution.
const textures=new Map()
function loadStock(model){
 if(textures.has(model))return textures.get(model)
 const layers=['roof','inside'].map(name=>{
  const img=new Image()
  img.src=model.assets+name+'.webp'
  return img
 })
 textures.set(model,layers)
 return layers
}
loadStock(trains[0].model)
function warmStock(t,s){
 if(Math.abs(offset(t,s)-viewX)<width/camera.zoom/2+4100)loadStock(t.model)
}
function reveal(t,cx){
 if(!t.cut)t.cut=new Map()
 const goal=ride===t&&car===cx?1:0
 const prev=t.cut.get(cx)||{at:state.clock,value:0,goal:0}
 const delta=clamp((state.clock-prev.at)/.36,0,1)
 const value=lerp(prev.value,prev.goal,delta*delta*(3-2*delta))
 if(goal!==prev.goal)t.cut.set(cx,{at:state.clock,value,goal})
 return value
}
function skin(t,cx,img,inside){
 const end=Math.abs(cx)===2312,sign=end?Math.sign(cx):1
 c.save();c.scale(sign,t.dir*doorSide(t.s))
 const section=(sx,sy,w,h,x,y)=>c.drawImage(img,2*(573+sx),2*(98+sy),2*w,2*h,x,y,w,h)
 if(end)c.drawImage(img,-573,-98,1146,196)
 else{
  section(-573,-98,1028,196,-573,-98)
  c.save();c.scale(-1,1);section(-573,-98,118,196,-573,-98);c.restore()
 }
 const f=aperture(t)
 const h=inside?[0,34,50,33,39,42][t.model.id]:[0,85,48,30,53,106][t.model.id]
 for(const d of portals){
  if(f>0){
   const y=98-h
   rect(d-35,y,70,h,inside?'#989590':'#273445')
   if(!inside){
    c.drawImage(textures.get(t.model)[1],(573+d-31)*2,66,124,188,d-32,y+1,64,h-4)
    const shade=c.createLinearGradient(0,y,0,98)
    shade.addColorStop(0,'#0c182ac0');shade.addColorStop(.85,'#ffe7a52a')
    rect(d-33,y,66,h,shade)
   }else{
    for(let i=0;i<4;i++)rect(d-34,89+i*2,68,1,'#57595a')
   }
   rect(d-35,94,70,4,'#ffe074')
   for(const side of [-1,1]){
    const x=d+(side===1?0:-35)
    section(x,y,35,h,x+side*35*f,y)
   }
  }
  rr(d-10,94,20,5,2,f===1?'#5cffc9':f?'#ff8148':'#162936')
 }
 if(end){
  for(const yy of [-51,51]){
   const x=[0,558,549,552,545,555][t.model.id]
   ellipse(x,yy,4,6,sign===t.dir?'#fffbd9':'#ff4034')
   if(sign===t.dir)glow(x,yy,30,'255,244,184')
  }
 }
 c.restore()
}
function carriage(t,cx){
 const [roof,inside]=loadStock(t.model)
 if(!roof.naturalWidth||!inside.naturalWidth)return legacyCar(t,cx)
 const number=cars.indexOf(cx)+1,openness=reveal(t,cx)
 rect(-582,-20,1164,40,'#182630')
 if(openness<1)skin(t,cx,roof,false)
 if(openness>0){
  c.save();c.globalAlpha*=openness
  skin(t,cx,inside,true)
  for(const x of [-270,0,270])for(const y of [-24,24]){
   ellipse(x+1,y+1,6,6,'#23384483');ellipse(x,y,4,4,[1,3,5].includes(t.model.id)?gold:'#d4e5e9')
  }
  for(const side of [-1,1])if(cx!==side*2312)gallery.display('car/'+t.id+'/'+number,side<0?2:3,side*489,-54,56)
  if(t.s>=8&&t.s<29)gallery.display('ceiling/'+t.id,number,0,-115,76,true)
  c.restore()
 }
 for(const side of [-1,1]){
  if(East.field(t)>0)continue
  const panelX=side*307
  if(ride===t&&t.dir>0&&height/camera.zoom<700&&Math.abs(cx+panelX-car-cam.x)<295)continue
  gallery.display('car/'+t.id+'/'+number,side<0?0:1,panelX,-t.dir*129,112,side===1)
 }
 drawRiders(t,cx)
}
