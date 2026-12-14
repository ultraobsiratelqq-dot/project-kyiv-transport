"use strict";
const $=s=>document.getElementById(s);
const cv=$("world"), c=cv.getContext("2d"), W=1440,H=760;
const doors=[320,720,1120], TRAIN={x:148,y:397,w:1144,h:196}, DWELL=22,CLOSING=3,RIDE=24,LENGTH=264;
const p={x:330,y:327,aboard:false,seated:false,side:1,walk:0,vx:0,vy:0};
const state={station:0,trainAt:0,from:0,to:1,phase:"open",time:DWELL,clock:0,trips:0,seat:null};
const keys=new Set(), touch=new Set();
let width=0,height=0,dpr=1,camera={x:720,y:390,zoom:1},last=performance.now(),paused=false,muted=true,audio=null,toastTime=0,frameTime=0,nearAction=null,footTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
const colors=["#6f9cbb","#cc9065","#9a8fc2","#809e87","#738297","#b5965d","#a16f71"];
const seats=[];
const benchSpans=[[189,271],[369,670],[769,1070],[1169,1251]];
for(const [a,b] of benchSpans)for(let x=a+21;x<b-8;x+=42){seats.push({x,y:430,side:1});seats.push({x,y:558,side:-1});}
const occupied=new Set([2,8,15,21,29]);
const npcs=Array.from({length:11},(_,i)=>({x:165+i*108+(i%3)*17,y:240+(i%3)*31,origin:165+i*108,phase:i*1.67,color:colors[i%colors.length],speed:12+i%4*5}));
function size(){width=cv.clientWidth;height=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);}
addEventListener("resize",size);size();
function showToast(str,sec=2.7){$("toast").textContent=str;$("toast").classList.add("show");toastTime=sec;}
function beep(freq=700,dur=.1,delay=0,volume=.07){if(muted||!audio)return;try{const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+dur);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur+.03);}catch(e){}}
function chime(){beep(740,.19);beep(960,.23,.22)}
function closeChime(){for(let i=0;i<3;i++)beep(640,.16,i*.28)}
function toggleSound(){muted=!muted;if(!muted){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();chime()}catch(e){muted=true;}}$("soundWave").setAttribute("d",muted?"m16 9 5 6m0-6-5 6":"M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12");$("sound").setAttribute("aria-label",muted?"Включить звук":"Выключить звук");}
$("sound").addEventListener("click",toggleSound);
const keyMap={w:"up",ц:"up",arrowup:"up",s:"down",ы:"down",arrowdown:"down",a:"left",ф:"left",arrowleft:"left",d:"right",в:"right",arrowright:"right"};
addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(keyMap[k]||["e","у"," ","shift"].includes(k)){e.preventDefault();if(!paused){if((k==="e"||k==="у"||k===" ")&&!e.repeat)interact();if(keyMap[k])keys.add(keyMap[k]);if(k==="shift")keys.add("run");}}if(k==="escape")setHelp(!paused);});
addEventListener("keyup",e=>{keys.delete(keyMap[e.key.toLowerCase()]);if(e.key==="Shift")keys.delete("run");});addEventListener("blur",()=>{keys.clear();touch.clear();});
document.querySelectorAll("[data-move]").forEach(b=>{const k=b.dataset.move;function end(){touch.delete(k);b.classList.remove("active");}b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(k);b.classList.add("active");});b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);});
$("action").addEventListener("click",()=>interact());
function setHelp(v){paused=v;$("modal").hidden=!v;keys.clear();touch.clear();}
$("help").addEventListener("click",()=>setHelp(true));$("closeHelp").addEventListener("click",()=>setHelp(false));
function isDown(k){return keys.has(k)||touch.has(k);}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
function line(x1,y1,x2,y2,stroke,w=1){c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke();}}
function txt(t,x,y,size,color,weight=600,align="left"){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(t,x,y);}
function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
function drawTrack(y){rect(-200,y,W+400,215,"#202a2d");for(let x=-100;x<W+100;x+=34){rect(x,y+21,13,170,"#394343");rect(x+2,y+22,8,166,"#303a3b");}for(const d of [31,172]){rect(-200,y+d,W+400,8,"#111d22");rect(-200,y+d+1,W+400,3,"#8c999b");rect(-200,y+d+6,W+400,2,"#56666a");}for(let x=20;x<W;x+=34){rect(x,y+25,8,12,"#738384");rect(x,y+168,8,12,"#738384");}rect(-200,y+207,W+400,10,"#141e22");}
function person(x,y,color,highlight,walk,seated,side){c.save();c.translate(x,y);let st=seated?0:Math.sin(walk||0)*3.2;
 if(highlight){ellipse(0,9,18,8,"#0e334eaa");c.beginPath();c.ellipse(0,9,18,8,Math.PI*0,0,2*Math.PI);c.strokeStyle="#68ceff";c.lineWidth=2;c.stroke();}
 ellipse(3,10,12,6,"#132a3659");
 if(!seated){rr(-8,3+st,6,11,3,"#263344");rr(3,3-st,6,11,3,"#263344");}
 else {rr(-8,5*side,7,8,2,"#263344");rr(2,5*side,7,8,2,"#263344");}
 rr(-12,-7,24,16,6,color,"#263e4c",1);rr(-10,-6,5,12,2,"#ffffff20");rr(-14,-3,5,10,2,"#cfa788");rr(9,-3,5,10,2,"#cfa788");
 ellipse(0,-8*side,8.5,9,"#d9b395");ellipse(0,-10*side-2,8.2,6,"#443d38");if(highlight){txt("▼",0,-29,15,"#68d2ff",900,"center");}c.restore();}
function drawTrain(offset,state){c.save();c.translate(offset,0);const {x,y,w,h}=TRAIN;
 rr(x+9,y+10,w,h+12,26,"#071318b0");rr(x,y,w,h,24,"#8faeb9","#14272f",3);rr(x+6,y+6,w-12,h-12,20,"#267ea8");rect(x+22,y+9,w-44,h-18,"#80b3c6");rr(x+17,y+14,w-34,h-29,15,"#293e47","#172934",2);
 // Floor and passenger aisle
 rr(x+24,y+18,w-48,h-36,10,"#657a7a");rect(x+33,y+54,w-66,h-108,"#758a88");for(let xx=x+34;xx<x+w-30;xx+=44){line(xx,y+55,xx,y+h-54,"#535f6038");}line(x+31,y+57,x+w-31,y+57,"#9fb5af66");line(x+31,y+h-57,x+w-31,y+h-57,"#9fb5af66");
 // Wall panels and windows
 for(let xx=x+49;xx<x+w-60;xx+=81){rr(xx,y+7,57,9,3,"#183c53","#4d95bb",1);rr(xx,y+h-17,57,9,3,"#173f54","#4d95bb",1);rect(xx+3,y+8,24,2,"#c1e6f5aa");rect(xx+3,y+h-16,24,2,"#c1e6f5aa");}
 rect(x+19,y+18,5,h-36,"#abc2c4");rect(x+w-24,y+18,5,h-36,"#a5bfc4");
 for(const [a,b] of [[189,271],[369,670],[769,1070],[1169,1251]]){for(const yy of [416,547]){rr(a,yy,b-a,28,5,"#254f60","#172d38",1.5);rect(a+3,yy+4,b-a-6,19,"#3d9aa6");for(let xx=a+41;xx<b-6;xx+=42)line(xx,yy+3,xx,yy+24,"#276773",1.7);rect(a+3,yy+3,b-a-6,4,"#7bc6c5");rr(a-6,yy+2,7,25,3,"#c9d6d4");rr(b-1,yy+2,7,25,3,"#c9d6d4");}}
 for(const xx of [410,627,810,1027]){ellipse(xx,495,8,5,"#354f5a66");ellipse(xx,492,4,4,"#dfebdf");ellipse(xx,491,2,2,"#899b98");}
 for(let i=0;i<seats.length;i++)if(occupied.has(i)){const s=seats[i];person(s.x,s.y+s.side*4,colors[(i+2)%colors.length],0,0,true,s.side);}
 for(const d of doors){let openness=state.phase==="open"?1:state.phase==="closing"?clamp(state.time/1.3,0,1):0;let open=openness*30;
 rect(d-38,y-4,76,23,"#142c36");rect(d-34,y-4,68,23,"#8ea6a9");rect(d-34,y+19,68,7,"#b5b5a4");rect(d-34,y+23,68,2,"#ebd25c");
 for(const shift of [-1,1]){let dx=d+(shift===-1?-34:open);let len=34-open;if(len>0){rr(dx,y-5,len,26,2,"#457f9d","#206181",1);rect(dx+2,y,Math.max(0,len-4),9,"#bedbe6");}}
 rect(d-39,y-4,5,24,"#d0e3e3");rect(d+34,y-4,5,24,"#d0e3e3");rect(d-39,y+19,5,7,"#a6c0c4");rect(d+34,y+19,5,7,"#a6c0c4");
 rect(d-20,y+h-17,40,12,"#277999");line(d,y+h-17,d,y+h-5,"#112e40",1.5);
 if(openness===1){const g=c.createLinearGradient(0,y-18,0,y+23);g.addColorStop(0,"#75fff10a");g.addColorStop(1,"#86fee840");rect(d-30,y-18,60,41,g);ellipse(d,y-8,3,3,"#85ffc4");}else ellipse(d,y-8,3,3,"#ffb76c");
 }
 // Exterior band and number
 rect(x+38,y+h-5,w-76,4,"#93d5e6");rr(x+1,y+33,18,h-67,8,"#244d62");rr(x+w-19,y+33,18,h-67,8,"#244d62");rr(x+4,y+43,9,35,3,"#b3e4ee");rr(x+w-13,y+43,9,35,3,"#b3e4ee");txt("81-717",x+56,y+h-7,10,"#e7f2ef",850);
c.restore()}
function updateHUD(state,p){const aboard=p.aboard,ride=state.phase==="ride";const local=state.trainAt===state.station&&!ride;let tt=state.time, label="",col="#61d89d";
 $("placeType").textContent=aboard?"В ВАГОНЕ · "+(p.seated?"СИДИШЬ":"СТОИШЬ"):(p.seated?"ПЛАТФОРМА · СИДИШЬ":"ПЛАТФОРМА");
 $("station").textContent=aboard&&ride?"Следующая: "+names[state.to]:names[state.station];
 if(local){label=state.phase==="open"?"Двери открыты":"Двери закрываются";if(state.phase==="closing")col="#ffc26c";}
 else if(aboard&&ride){label="Поезд в пути";col="#5cc6ff";}
 else {label="До прибытия поезда";col="#5cc6ff";if(ride&&state.to!==state.station)tt+=DWELL+CLOSING+RIDE;else if(!ride)tt+=state.phase==="open"?CLOSING+RIDE:RIDE;}
 let sec=Math.max(0,Math.ceil(tt));$("phaseText").textContent=label;$("countdown").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");$("countdown").style.color=col;$("liveDot").style.background=col;$("timerFill").style.background=col;const denom=local?(state.phase==="open"?DWELL:CLOSING):aboard?RIDE:DWELL+CLOSING+RIDE*2;$("timerFill").style.width=clamp(tt/denom*100,0,100)+"%";
 $("direction").textContent=aboard&&ride?"В направлении "+names[state.to]:local?"В направлении "+names[state.to]:"Следующий поезд в сторону "+names[next(station,state.dir)];
 let minutes=8*60+Math.floor(state.clock/3);$("clock").textContent=String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
 const pr=ride?clamp(1-state.time/RIDE,0,1):0;let traveled=ride?LENGTH*(pr-Math.sin(pr*2*Math.PI)/(2*Math.PI)):0;let speed=ride?LENGTH/RIDE*(1-Math.cos(pr*2*Math.PI))*3.6:0;
 let pos=ride?(state.from===0?traveled/LENGTH:1-traveled/LENGTH):state.trainAt;
 $("routeProgress").style.width=(pos*100)+"%";$("routeTrain").style.left="calc("+pos*100+"% - "+(pos*21)+"px)";
 $("speed").innerHTML=Math.round(aboard&&ride?speed:0)+" <small>км/ч</small>";$("distance").innerHTML=Math.floor(aboard?(ride?traveled:state.trips?LENGTH:0):0)+" <small>м</small>";
 $("task").textContent=state.trips?"Поездок: "+state.trips:"Свободная поездка";
contextHUD(state)}
function loop(t){let elapsed=Math.min((t-last)/1000,.5),dt=Math.min(elapsed,.065);last=t;update(dt,elapsed);draw(dt);requestAnimationFrame(loop);}addEventListener("load",()=>requestAnimationFrame(loop));
