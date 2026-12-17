const gallery=(()=>{
 const cache=new Map(),thumbs=new Map(),hits=[],dialog=$('posterDialog')
 function artwork(key){
  if(cache.has(key))return cache.get(key)
  const ad=posters[key],canvas=document.createElement('canvas')
  canvas.width=800;canvas.height=400
  const g=canvas.getContext('2d'),[bg,main,accent]=ad.colors||['#152842','#187bbc','#fcde75']
  function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function disc(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function label(msg,x,y,sz,color,font='900',limit=450){
   g.font=font+' '+sz+'px '+(['creep','liceo','ravenna'].includes(key)?'Georgia':'Arial')
   g.fillStyle=color;g.fillText(msg||'',x,y,limit)
  }
  if(ad.icon)archivePrint(g,ad,key)
  else {
  box(0,0,800,400,bg)
  g.save();g.translate(625,198)
  switch(ad.motif){
   case 'train':
    disc(62,-15,205,accent)
    g.rotate(-.09);box(-96,-126,255,293,main);box(-85,-113,233,196,'#081926')
    for(let i=0;i<3;i++){box(-78+75*i,-100,66,103,'#699aab');box(-74+75*i,-94,56,22,'#acddda')}
    for(const x of [-61,-4,20,44,68,124])disc(x,51,10,'#fff6d6')
    box(-96,95,255,12,accent);box(-44,138,150,29,bg);break
   case 'vinyl':
    disc(37,3,200,main);disc(37,3,184,'#0e0912')
    for(let r=76;r<182;r+=6){g.strokeStyle='#6d4058';g.beginPath();g.arc(37,3,r,.7,5.7);g.stroke()}
    disc(37,3,63,main);disc(37,3,9,bg)
    g.rotate(-.37);box(84,-237,10,218,accent);box(71,-32,36,47,accent);break
   case 'keys':
    g.rotate(.35)
    for(let i=0;i<9;i++)box(-124+i*46,-300,43,614,i===2?accent:'#fff9e8')
    for(let i of [1,2,4,5,6,8])box(-140+i*46,-300,30,360,bg)
    break
   case 'ball':
    g.rotate(.2)
    for(let i=-1;i<3;i++)box(i*100-4,-270,47,570,main)
    disc(12,6,110,bg);disc(12,6,99,accent)
    g.translate(12,6)
    for(let i=0;i<5;i++){
     g.rotate(2*Math.PI/5);g.fillStyle=bg;g.beginPath();g.moveTo(-26,-34);g.lineTo(26,-34);g.lineTo(0,0);g.fill()
     box(-4,-91,8,62,bg);disc(0,-95,22,bg)
    }break
   case 'choir':
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
     const x=-130+j*99+(i%2)*41,y=-115+i*132
     disc(x,y,39,accent);disc(x,y+15,13,bg)
     box(x-41,y+43,82,62,i%2?main:'#faf2d6');box(x-3,y+43,6,62,bg)
    }break
   case 'mic':
    disc(24,0,184,main)
    g.rotate(.3);box(-8,70,19,161,accent)
    disc(0,-70,67,bg);disc(0,9,67,bg);box(-67,-70,134,79,bg)
    for(let i=0;i<10;i++)box(-49,i*15-99,98,6,accent)
    g.strokeStyle=accent;g.lineWidth=12;g.beginPath();g.arc(0,0,96,0,Math.PI);g.stroke();break
   case 'tiles':
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
     const d=Math.hypot(i,j)
     if(d<6.35){g.save();g.translate(i*32+29,j*32);g.rotate(i*j*.06);box(-14,-14,28,28,[accent,main,'#fcf2d2',main][Math.floor(d)%4]);g.restore()}
    }break
   case 'city':
    disc(44,-39,132,accent)
    for(let i=-2;i<5;i++){
     const x=i*58-33,y=(i%3)*27-6
     box(x,y,54,170,main);disc(x+27,y,27,main)
     if(key==='riga'){g.fillStyle=main;g.beginPath();g.moveTo(x,y);g.lineTo(x+27,y-98);g.lineTo(x+54,y);g.fill()}
     else box(x+24,y-55,5,33,main)
     for(let j=0;j<3;j++)box(x+10+13*j,y+6,7,23,bg)
    }
    for(let i=0;i<10;i++)box(-159,122+i*10,363,6,i%2?bg:accent)
    break
   default:
    for(let j=-15;j<=16;j++){
     const h=32+106*Math.abs(Math.sin(j*.47))+28*Math.cos(j)
     box(j*11,-h,7,h*2,j%3?main:accent)
    }
  }
  g.restore()
  const fade=g.createLinearGradient(360,0,522,0);fade.addColorStop(0,bg);fade.addColorStop(1,bg+'00')
  box(0,0,522,400,fade)
  label(ad.kicker,34,52,21,accent,'700',420)
  box(36,80,54,6,accent)
  label(ad.title,30,212,ad.title.length<=6?128:91,'#fff9ec','900',425)
  label(ad.detail,36,275,37,accent,'bold',425)
  label(key==='archive'||key==='ravenna'?'YAROSLIVKA STUDIOS':'М2    /    КИЇВ',36,371,17,'#ffffffaa','700')
  }
  canvas.thumb=document.createElement('canvas')
  canvas.thumb.width=224;canvas.thumb.height=112
  const reduce=()=>{const thumb=canvas.thumb.getContext('2d');thumb.imageSmoothingQuality='high';thumb.drawImage(canvas,0,0,224,112)}
  reduce()
  if(ad.image){
   const image=new Image()
   image.onload=()=>{g.drawImage(image,0,0,800,400);reduce();if(dialog.open&&dialog.dataset.key===key)paint(key)}
   image.src=ad.image
  }
  thumbs.set(key,canvas.thumb)
  if(thumbs.size>72)thumbs.delete(thumbs.keys().next().value)
  cache.set(key,canvas)
  if(cache.size>4)cache.delete(cache.keys().next().value)
  return canvas
 }
 function thumb(key){return thumbs.get(key)||artwork(key).thumb}
 function hash(str){
  let h=2166136261
  for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619)
  h=Math.imul(h^(h>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return (h^(h>>>16))>>>0
 }
 function pick(seed,turn=0){
  const n=hash(seed+'/'+turn),p=n%100
  const pool=archivePools[p<60?'city':p<85?'story':p<97?'humor':'secret']
  return pool[(hash(seed)+turn)%pool.length]
 }
 function display(id,slot,x,y,w,dynamic=false){
  const h=w/2
  c.save();c.translate(x,y)
  const tr=c.getTransform(),px=tr.e/dpr,py=tr.f/dpr,r=w*Math.hypot(tr.a,tr.b)/dpr/2
  if(r<5||px+r<0||py+r<0||px-r>width||py-r>height){c.restore();return}
  const seed=id+':'+slot,n=hash(seed),period=11+n%10
  const phase=dynamic?state.clock/period+(n%997)/997:0
  const turn=Math.floor(phase),a=pick(seed,turn)
  const mix=clamp(1-(1-phase+turn)*period,0,1)
  let b=mix?pick(seed,turn+1):a
  const alpha=c.globalAlpha
  if(dynamic&&settings44.light&&darkness()>.15)glow(0,0,w*.84,'145,211,255')
  rr(-w/2-4,-h/2-4,w+8,h+8,4,'#101d27','#91a3ae',1.3)
  c.drawImage(thumb(a),-w/2,-h/2,w,h)
  if(mix){c.globalAlpha=alpha*mix;c.drawImage(thumb(b),-w/2,-h/2,w,h);c.globalAlpha=alpha}
  if(dynamic){rect(-w/2,h/2+1,w*(phase-turn),1.6,'#82ecd2');ellipse(w/2-1,h/2+2,1.3,1.3,'#74fbd4')}
  c.restore()
  hits.push({key:mix>.5?b:a,x:px,y:py,r})
 }
 function paint(key){
  $('posterArt').getContext('2d').drawImage(artwork(key),0,0)
 }
 function open(key){
  if(paused||mapPanel.open||dialog.open)return
  keys.clear();touch.clear();paused=true
  dialog.dataset.key=key;paint(key)
  $('posterName').textContent=posters[key].title
  $('posterInfo').textContent=posters[key].description||posters[key].detail
  dialog.showModal()
 }
 function at(x,y){return hits.findLast(h=>Math.abs(h.x-x)<=h.r+4&&Math.abs(h.y-y)<=h.r/2+5)}
 cv.addEventListener('pointermove',e=>cv.style.cursor=at(e.clientX,e.clientY)?'zoom-in':'')
 cv.addEventListener('click',e=>{const h=at(e.clientX,e.clientY);if(h)open(h.key)})
 $('posterClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{paused=false;keys.clear();touch.clear()}
 return {display,pick,artwork,begin:()=>{hits.length=0}}
})()
