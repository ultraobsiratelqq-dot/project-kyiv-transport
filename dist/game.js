"use strict";
const $=s=>document.getElementById(s);
const cv=$("world"), W=1440,H=760; let c=cv.getContext("2d");
const p={x:330,y:327,aboard:false,seated:false,side:1,walk:0,vx:0,vy:0};
const state={station:0,trainAt:0,from:0,to:1,phase:"open",time:26,clock:0,trips:0,seat:null};
const keys=new Set(), touch=new Set();
let width=0,height=0,dpr=1,camera={x:720,y:390,zoom:1},last=performance.now(),paused=false,muted=false,audio=null,toastTime=0,frameTime=0,nearAction=null,footTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
const colors=["#6f9cbb","#cc9065","#9a8fc2","#809e87","#738297","#b5965d","#a16f71"];
function size(){width=cv.clientWidth;height=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);}
addEventListener("resize",size);size();
function showToast(str,sec=2.7){$("toast").textContent=str;$("toast").classList.add("show");toastTime=sec;}
function beep(freq=700,dur=.1,delay=0,volume=.07){soundscape.tone(freq,dur,delay,volume)}
function chime(){beep(740,.19);beep(960,.23,.22)}
function closeChime(){soundscape.warning()}
function toggleSound(){muted=!muted;soundscape.settings()}
$("sound").addEventListener("click",toggleSound);
const keyMap={w:"up",ц:"up",arrowup:"up",s:"down",і:"down",ы:"down",arrowdown:"down",a:"left",ф:"left",arrowleft:"left",d:"right",в:"right",arrowright:"right"};
const gameKey=e=>({KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyE:'e'})[e.code]||e.key.toLowerCase()
addEventListener("keydown",e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==="TEXTAREA")return;if($("cityMap").open||!$("welcome").hidden||$("liftPanel").open||e.target.tagName==="SELECT")return;if(e.target.type==="range"&&e.key.startsWith("Arrow"))return;if(mapPanel.open||$("posterDialog").open)return;const k=gameKey(e);if(e.code==='KeyM')return;if(keyMap[k]||["e","у"," ","shift"].includes(k)){e.preventDefault();if(!paused){if((k==="e"||k==="у"||k===" ")&&!e.repeat)interact();if(keyMap[k])keys.add(keyMap[k]);if(k==="shift")keys.add("run");}}if(k==="escape")setHelp(!paused);});
addEventListener("keyup",e=>{keys.delete(keyMap[gameKey(e)]);if(e.key==="Shift")keys.delete("run");});addEventListener("blur",()=>{keys.clear();touch.clear();});
document.querySelectorAll("[data-move]").forEach(b=>{const k=b.dataset.move;function end(){touch.delete(k);b.classList.remove("active");}b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(k);b.classList.add("active");});b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);});
$("action").addEventListener("click",()=>interact());
function setHelp(v){paused=v;$("modal").hidden=!v;keys.clear();touch.clear();}
$("help").addEventListener("click",()=>setHelp(true));$("closeHelp").addEventListener("click",()=>setHelp(false));
$('backToTrip').onclick=()=>setHelp(false)
function isDown(k){return keys.has(k)||touch.has(k);}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
function line(x1,y1,x2,y2,stroke,w=1){c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke();}}
function txt(t,x,y,size,color,weight=600,align="left"){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(t,x,y);}
function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
function drawTrack(y){rect(-200,y,W+400,215,"#202a2d");for(let x=-100;x<W+100;x+=34){rect(x,y+21,13,170,"#394343");rect(x+2,y+22,8,166,"#303a3b");}for(const d of [31,172]){rect(-200,y+d,W+400,8,"#111d22");rect(-200,y+d+1,W+400,3,"#8c999b");rect(-200,y+d+6,W+400,2,"#56666a");}for(let x=20;x<W;x+=34){rect(x,y+25,8,12,"#738384");rect(x,y+168,8,12,"#738384");}rect(-200,y+207,W+400,10,"#141e22");}
function person(x,y,color,highlight,walk,seated,side){if(!highlight)FrameStats.person();c.save();c.translate(x,y);if(zone==="street"&&Podil.active)c.scale(.55,.55);let st=seated?0:Math.sin(walk||0)*3.2;
 if(highlight&&zone==='street'&&Podil.active){
  // A fixed screen-space outline remains readable over station entrances and trees.
  c.save();const scale=1/(.55*camera.zoom);c.scale(scale,scale)
  c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.strokeStyle='#102935cc';c.lineWidth=4;c.stroke()
  c.strokeStyle='#fff4c9';c.lineWidth=2;c.stroke();c.restore()
 }
 if(highlight){ellipse(0,9,18,8,"#0e334eaa");c.beginPath();c.ellipse(0,9,18,8,Math.PI*0,0,2*Math.PI);c.strokeStyle="#68ceff";c.lineWidth=2;c.stroke();}
 ellipse(3,10,12,6,"#132a3659");
 if(!seated){rr(-8,3+st,6,11,3,"#263344");rr(3,3-st,6,11,3,"#263344");}
 else {rr(-8,5*side,7,8,2,"#263344");rr(2,5*side,7,8,2,"#263344");}
 rr(-12,-7,24,16,6,color,"#263e4c",1);rr(-10,-6,5,12,2,"#ffffff20");rr(-14,-3,5,10,2,"#cfa788");rr(9,-3,5,10,2,"#cfa788");
 ellipse(0,-8*side,8.5,9,"#d9b395");ellipse(0,-10*side-2,8.2,6,"#443d38");if(highlight){txt("▼",0,-29,15,"#68d2ff",900,"center");}c.restore();}
// Frame intervals include stalls before the gameplay timestep cap. No allocations per sample.
const FrameStats=(()=>{
 const samples=new Float64Array(600)
 let prev=null,n=0,head=0,peak=0,people=0,resource=0,slowest=0
 function frame(t){
  if(prev!==null&&t>prev){
   const ms=t-prev
   samples[head]=ms;head=(head+1)%samples.length
   n=Math.min(n+1,samples.length);peak=Math.max(peak,ms)
  }
  prev=t
 }
 document.addEventListener('visibilitychange',()=>{prev=null})
 function report(){
  const sorted=samples.slice(0,n).sort()
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
  const p=q=>sorted[Math.ceil(q*n)-1]
  const nav=performance.getEntriesByType?.('navigation')[0]
  const ms=v=>v>0?v.toFixed(1):'—'
  return [
   n?'FPS '+ms(1000/samples[(head+599)%600])+' · сер. '+ms(1000/avg(sorted))+' · 1% low '+ms(1000/avg(sorted.slice(-Math.ceil(n/100)))):'FPS —',
   n?'Кадр '+ms(avg(sorted))+' · p95 '+ms(p(.95))+' · p99 '+ms(p(.99))+' мс':'Кадр —',
   'Пік '+ms(peak)+' мс · вікно '+n+' кадрів',
   'Старт '+ms(nav?.loadEventEnd)+' · ресурс '+ms(resource)+' · пік '+ms(slowest)+' мс'
  ].join('\n')
 }
 return {frame,report,start(){people=0},person(){people++},get people(){return people},
  loaded(ms){resource=ms;slowest=Math.max(slowest,ms)}}
})()
function loop(t){FrameStats.frame(t);let elapsed=Math.min((t-last)/1000,.5),dt=Math.min(elapsed,.065);last=t;update(dt,elapsed);draw(dt);requestAnimationFrame(loop);}addEventListener("load",()=>requestAnimationFrame(loop));
