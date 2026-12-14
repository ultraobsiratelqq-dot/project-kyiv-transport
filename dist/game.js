"use strict";
const $=s=>document.getElementById(s);
const cv=$("world"), c=cv.getContext("2d"), W=1440,H=760;
const names=["Контрактова площа","Тараса Шевченка"], doors=[320,720,1120], TRAIN={x:148,y:397,w:1144,h:196}, DWELL=22,CLOSING=3,RIDE=24,LENGTH=264;
const p={x:330,y:327,aboard:false,seated:false,side:1,walk:0,vx:0,vy:0};
const state={station:0,trainAt:0,from:0,to:1,phase:"open",time:DWELL,clock:0,trips:0,seat:null};
const keys=new Set(), touch=new Set();
let width=0,height=0,dpr=1,camera={x:720,y:390,zoom:1},last=performance.now(),paused=false,muted=true,audio=null,toastTime=0,frameTime=0,nearAction=null,footTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
const colors=["#6f9cbb","#cc9065","#9a8fc2","#809e87","#738297","#b5965d","#a16f71"];
const seats=[];
const benchSpans=[[189,271],[369,670],[769,1070],[1169,1251]];
const platformSeats=[224,780,1224].flatMap(x=>[-25,0,25].map(d=>({x:x+d,y:275,side:1,platform:true})));
for(const [a,b] of benchSpans)for(let x=a+21;x<b-8;x+=42){seats.push({x,y:430,side:1});seats.push({x,y:558,side:-1});}
const occupied=new Set([2,8,15,21,29]);
const npcs=Array.from({length:11},(_,i)=>({x:165+i*108+(i%3)*17,y:240+(i%3)*31,origin:165+i*108,phase:i*1.67,color:colors[i%colors.length],speed:12+i%4*5}));
function size(){width=cv.clientWidth;height=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);}
addEventListener("resize",size);size();
function canBoard(){return state.phase==="open" && state.trainAt===state.station;}
function atDoor(x,pad=0){return doors.find(d=>Math.abs(x-d)<32+pad);}
function showToast(str,sec=2.7){$("toast").textContent=str;$("toast").classList.add("show");toastTime=sec;}
function beep(freq=700,dur=.1,delay=0,volume=.07){if(muted||!audio)return;try{const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+dur);osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur+.03);}catch(e){}}
function chime(){beep(740,.19);beep(960,.23,.22)}
function closeChime(){for(let i=0;i<3;i++)beep(640,.16,i*.28)}
function toggleSound(){muted=!muted;if(!muted){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();chime()}catch(e){muted=true;}}$("soundWave").setAttribute("d",muted?"m16 9 5 6m0-6-5 6":"M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12");$("sound").setAttribute("aria-label",muted?"Включить звук":"Выключить звук");}
$("sound").addEventListener("click",toggleSound);
function board(x){p.aboard=true;p.x=x;p.y=466;p.seated=false;showToast("Ты в вагоне! Можно найти свободное место.");beep(460,.08);}
function exitTrain(x){p.aboard=false;p.seated=false;state.station=state.trainAt;p.x=x;p.y=367;showToast("Ты на станции «"+names[state.station]+"»");beep(460,.08);}
function getAction(){if(p.seated)return {label:"Встать",kind:"stand"};
 if(p.aboard){if(canBoard()&&p.y<462&&atDoor(p.x,17))return {label:"Выйти на платформу",kind:"exit",x:atDoor(p.x,17)};
 let best=null,dd=57;for(let i=0;i<seats.length;i++){if(occupied.has(i))continue;const s=seats[i],d=dist(p.x,p.y,s.x,s.y);if(d<dd){best=s;dd=d;}}if(best)return {label:"Сесть",kind:"sit",seat:best};
 return {label:state.phase==="ride"?"Поезд в пути":state.phase==="closing"?"Двери закрываются":"Подойди к свободному сиденью или двери",kind:null};}
 if(canBoard()&&p.y>334&&atDoor(p.x,21))return {label:"Зайти в вагон",kind:"board",x:atDoor(p.x,21)};
 let best=null,dd=43;for(const s of platformSeats){const d=dist(p.x,p.y,s.x,s.y);if(d<dd){best=s;dd=d;}}if(best)return {label:"Сесть на скамейку",kind:"sit",seat:best};
 return {label:canBoard()?"Подойди к открытой двери": "Ожидай поезд на платформе",kind:null};}
function interact(){if(paused)return;const a=getAction();if(a.kind==="board")board(a.x);else if(a.kind==="exit")exitTrain(a.x);else if(a.kind==="sit"){p.seated=true;state.seat=a.seat;p.x=a.seat.x;p.y=a.seat.y+(a.seat.side===1?4:-4);p.side=a.seat.side;beep(370,.06);showToast("Ты сидишь. Нажми E, чтобы встать.");}else if(a.kind==="stand"){p.seated=false;p.y=state.seat.y+state.seat.side*31;state.seat=null;}}
const keyMap={w:"up",ц:"up",arrowup:"up",s:"down",ы:"down",arrowdown:"down",a:"left",ф:"left",arrowleft:"left",d:"right",в:"right",arrowright:"right"};
addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(keyMap[k]||["e","у"," ","shift"].includes(k)){e.preventDefault();if(!paused){if((k==="e"||k==="у"||k===" ")&&!e.repeat)interact();if(keyMap[k])keys.add(keyMap[k]);if(k==="shift")keys.add("run");}}if(k==="escape")setHelp(!paused);});
addEventListener("keyup",e=>{keys.delete(keyMap[e.key.toLowerCase()]);if(e.key==="Shift")keys.delete("run");});addEventListener("blur",()=>{keys.clear();touch.clear();});
document.querySelectorAll("[data-move]").forEach(b=>{const k=b.dataset.move;function end(){touch.delete(k);b.classList.remove("active");}b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(k);b.classList.add("active");});b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);});
$("action").addEventListener("click",interact);
function setHelp(v){paused=v;$("modal").hidden=!v;keys.clear();touch.clear();}
$("help").addEventListener("click",()=>setHelp(true));$("closeHelp").addEventListener("click",()=>setHelp(false));
$("reset").addEventListener("click",()=>{Object.assign(p,{x:330,y:327,aboard:false,seated:false,side:1,walk:0,vx:0,vy:0});Object.assign(state,{station:0,trainAt:0,from:0,to:1,phase:"open",time:DWELL,clock:0,trips:0,seat:null});camera.x=p.x;camera.y=390;showToast("Новая поездка");});
function isDown(k){return keys.has(k)||touch.has(k);}
function nextPhase(){if(state.phase==="open"){state.phase="closing";state.time=CLOSING;if(state.trainAt===state.station)closeChime();if(p.aboard||state.trainAt===state.station)showToast("Обережно, двері зачиняються!");}
 else if(state.phase==="closing"){state.phase="ride";state.time=RIDE;state.from=state.trainAt;state.to=1-state.from;if(p.aboard)showToast("Наступна станція — "+names[state.to]);}
 else{state.trainAt=state.to;state.phase="open";state.time=DWELL;if(p.aboard){state.station=state.to;state.trips++;showToast("Станція «"+names[state.to]+"». Двері відчиняються!",4);chime();}else if(state.trainAt===state.station){showToast("Поезд прибыл. Двери открыты.");chime();}}}
function update(dt,elapsed=dt){frameTime+=dt;if(toastTime>0){toastTime-=dt;if(toastTime<=0)$("toast").classList.remove("show");}if(paused)return;
 state.clock+=elapsed;state.time-=elapsed;while(state.time<=0){const overflow=-state.time;nextPhase();state.time-=overflow;}
 for(const n of npcs){n.x=clamp(n.origin+Math.sin(state.clock*.15+n.phase)*52,95,1345);n.y=245+Math.sin(state.clock*.18+n.phase*2)*34;}
 let dx=(isDown("right")?1:0)-(isDown("left")?1:0),dy=(isDown("down")?1:0)-(isDown("up")?1:0);
 if(p.seated){p.vx=p.vy=0;return;}
 const mag=Math.hypot(dx,dy);if(mag){let speed=isDown("run")?220:138;dx=dx/mag*speed*dt;dy=dy/mag*speed*dt;p.walk+=dt*13;p.side=dy<-.01?-1:dy>.01?1:p.side;footTime+=dt;if(footTime>.32){footTime=0;beep(100,.045,0,.014);}}else p.walk=0;
 p.vx=dx;p.vy=dy;
 if(p.aboard){const nx=clamp(p.x+dx,TRAIN.x+26,TRAIN.x+TRAIN.w-26),onBench=(x,y)=>benchSpans.some(([a,b])=>x>a-7&&x<b+7)&&(y<453||y>539);if(!onBench(nx,p.y))p.x=nx;let y=p.y+dy;if(onBench(p.x,y))y=clamp(y,453,539);if(y<TRAIN.y+13){if(canBoard()&&atDoor(p.x)&&dy<0){exitTrain(p.x);return;}y=TRAIN.y+13;}p.y=clamp(y,TRAIN.y+13,TRAIN.y+TRAIN.h-15);}
 else{const nx=clamp(p.x+dx,60,W-60),onBench=(x,y)=>[224,780,1224].some(a=>Math.abs(x-a)<54&&y>254&&y<296);if(!onBench(nx,p.y))p.x=nx;let y=clamp(p.y+dy,151,383);if(onBench(p.x,y))y=p.y;if(p.y+dy>383&&canBoard()&&atDoor(p.x)&&dy>0){board(p.x);return;}p.y=y;
 for(let x=112;x<W;x+=244){if(p.y<231&&p.y>174&&Math.abs(p.x-x)<31){if(Math.abs(dx)>Math.abs(dy))p.x=x+(p.x<x?-31:31);else p.y=p.y<202?174:231;}}}
}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
function line(x1,y1,x2,y2,stroke,w=1){c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke();}}
function txt(t,x,y,size,color,weight=600,align="left"){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(t,x,y);}
function ellipse(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();}
function drawTrack(y){rect(-200,y,W+400,215,"#202a2d");for(let x=-100;x<W+100;x+=34){rect(x,y+21,13,170,"#394343");rect(x+2,y+22,8,166,"#303a3b");}for(const d of [31,172]){rect(-200,y+d,W+400,8,"#111d22");rect(-200,y+d+1,W+400,3,"#8c999b");rect(-200,y+d+6,W+400,2,"#56666a");}for(let x=20;x<W;x+=34){rect(x,y+25,8,12,"#738384");rect(x,y+168,8,12,"#738384");}rect(-200,y+207,W+400,10,"#141e22");}
function sign(x,y,w,label, sub,accent){rr(x,y,w,42,3,"#101b25","#627380",1);rect(x+1,y+1,6,40,accent);txt(label,x+15,y+14,16,"#edf7ff",700);txt(sub,x+15,y+30,9,"#a5bac9",600);}
function floorTile(x,y,accent){const v=((x*29+y*67)%19)/19;return accent===0?["#9a9e99","#a6aaa2","#a4a8a0","#a0a49c"][Math.floor(v*4)]:["#839c94","#8ca39c","#829b94","#91a8a0"][Math.floor(v*4)];}
function drawStation(){let s=state.station,accent=s===0?"#bc9765":"#489b85",wall=s===0?"#c5b28a":"#7aa99b";
 rect(-300,-400,W+600,H+900,"#102028");rect(-50,78,W+100,70,"#4c5858");rect(0,89,W,55,wall);for(let x=0;x<W;x+=60){line(x,89,x,144,s===0?"#a39470":"#638f84",2);line(x+2,91,x+2,142,"#ffffff15");}rect(0,139,W,8,accent);rect(0,147,W,6,"#53645f");
 for(let y=151;y<384;y+=33)for(let x=0;x<W;x+=48){rect(x,y,48,33,floorTile(x,y,s));line(x,y,x+48,y,"#6e817b66");line(x,y,x,y+33,"#6e817b55");}
 rect(0,363,W,22,"#cac19a");for(let x=0;x<W;x+=9){rect(x,366,3,14,"#d8c443");rect(x,366,1,14,"#fff0a3");}rect(0,383,W,12,"#e3dbb7");line(0,383,W,383,"#fff8df",2);rect(0,395,W,5,"#222d32");
 drawTrack(380);rect(0,380,W,15,"#e3dbb7");line(0,380,W,380,"#fcf3d9",2);rect(0,396,W,5,"#1b2a2e");
 for(let x=112;x<W;x+=244){ellipse(x+15,218,49,20,"#23363435");rr(x-26,176,52,48,4,s===0?"#d4c6a9":"#9dccc0","#526b65",2);rect(x-25,178,11,45,"#ffffff22");rect(x+17,179,8,44,"#394b4944");rect(x-30,174,60,8,"#536f68");rect(x-30,221,60,8,"#526760");}
 sign(255,97,292,names[s],"М2   •   СИНЯ ЛІНІЯ", "#18a4de");sign(904,97,278,s===0?"Тараса Шевченка":"Контрактова площа","НАСТУПНА СТАНЦІЯ   ▸","#18a4de");
 for(let x of [142,1300]){rr(x-72,96,115,40,3,"#2b3c43","#71858b");rect(x-67,101,21,29,"#6f9f92");txt("ВИХІД",x-40,111,12,"#daeee4",800);txt("EXIT",x-40,124,9,"#91b6a7",600);}
 for(let x of [665,740]){rr(x-26,93,52,44,2,"#213a46","#b7c8c0");rect(x-20,99,40,16,x===665?"#2c9dec":"#d4b660");txt(x===665?"КИЇВ":"МЕТРО",x,107,9,"#f2f6f7",800,"center");rect(x-20,121,40,4,"#9eb1b4");rect(x-20,129,28,2,"#79929a");}
 for(let x of [224,780,1224]){rr(x-45,263,90,19,4,"#584b3d","#413a30");rect(x-39,265,78,10,"#b39771");for(let i=0;i<5;i++)line(x-38,266+i*2,x+39,266+i*2,"#795f42",.7);rect(x-39,282,7,9,"#424b48");rect(x+32,282,7,9,"#424b48");}
 for(let x of [48,1392]){rr(x-13,237,26,34,4,"#3d5052","#bcc0a5");rect(x-11,239,22,6,"#94a6a4");rect(x-6,240,12,4,"#263638");}
 for(let d of doors){rect(d-23,354,46,6,"#ffffffb0");txt("▼",d,346,15,"#edefe5",850,"center");}
 for(let x=45;x<W;x+=125){rr(x,68,70,7,3,"#ecf0d7");rect(x-10,74,90,8,"#efffd20c");}
 rect(0,609,W,17,"#151f24");rect(0,626,W,86,"#354748");for(let x=0;x<W;x+=70){rect(x,630,65,66,"#425754");rect(x+3,632,59,61,"#3a4d4a");}rect(0,714,W,32,"#213133");
 txt("КИЇВСЬКИЙ МЕТРОПОЛІТЕН",W/2,672,24,"#748c88",850,"center");txt("СИНЯ ЛІНІЯ • М2",W/2,695,12,"#829c96",700,"center");
 for(const n of npcs)person(n.x,n.y,n.color,0,Math.sin(state.clock*5+n.phase),false,1);
}
function drawTunnel(){rect(-200,-300,W+400,H+600,"#111c22");const prog=(RIDE-state.time)/RIDE,off=state.clock*340%130;
 for(let x=-200-off;x<W+200;x+=130){rect(x,95,14,285,"#27363d");rect(x,106,130,16,"#202f35");rect(x+10,146,52,8,"#f8eabd");rect(x+7,155,60,12,"#e1cd8d0d");rect(x,623,14,180,"#27363d");rect(x,634,130,10,"#202f35");}
 for(let i=0;i<4;i++){rect(-200,280+i*15,W+400,3,i%2?"#51646b":"#30464e");}
 drawTrack(380);for(let x=-100-off;x<W+150;x+=60){rect(x,409,15,159,"#52636866");}
 txt("ПЕРЕГІН",W/2,220,32,"#71868e",800,"center");txt(names[state.from]+"  —  "+names[state.to],W/2,255,16,"#a9b9be",600,"center");
}
function person(x,y,color,highlight,walk,seated,side){c.save();c.translate(x,y);let st=seated?0:Math.sin(walk||0)*3.2;
 if(highlight){ellipse(0,9,18,8,"#0e334eaa");c.beginPath();c.ellipse(0,9,18,8,Math.PI*0,0,2*Math.PI);c.strokeStyle="#68ceff";c.lineWidth=2;c.stroke();}
 ellipse(3,10,12,6,"#132a3659");
 if(!seated){rr(-8,3+st,6,11,3,"#263344");rr(3,3-st,6,11,3,"#263344");}
 else {rr(-8,5*side,7,8,2,"#263344");rr(2,5*side,7,8,2,"#263344");}
 rr(-12,-7,24,16,6,color,"#263e4c",1);rr(-10,-6,5,12,2,"#ffffff20");rr(-14,-3,5,10,2,"#cfa788");rr(9,-3,5,10,2,"#cfa788");
 ellipse(0,-8*side,8.5,9,"#d9b395");ellipse(0,-10*side-2,8.2,6,"#443d38");if(highlight){txt("▼",0,-29,15,"#68d2ff",900,"center");}c.restore();}
function trainOffset(){if(state.phase!=="ride")return state.trainAt===state.station?0:null;
 if(p.aboard)return 0;const elapsed=RIDE-state.time;
 if(state.from===state.station&&elapsed<3)return (state.from===0?1:-1)*ease(elapsed/3)*1800;
 if(state.to===state.station&&state.time<3)return (state.to===1?-1:1)*ease(state.time/3)*1800;return null;}
function ease(t){return t*t;}
function drawTrain(offset){c.save();c.translate(offset,0);const {x,y,w,h}=TRAIN;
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
 if(p.aboard)person(p.x,p.y,"#e8b44e",1,p.walk,p.seated,p.side);c.restore();
}
function updateHUD(){const aboard=p.aboard,ride=state.phase==="ride";const local=state.trainAt===state.station&&!ride;let tt=state.time, label="",col="#61d89d";
 $("placeType").textContent=aboard?"В ВАГОНЕ · "+(p.seated?"СИДИШЬ":"СТОИШЬ"):(p.seated?"ПЛАТФОРМА · СИДИШЬ":"ПЛАТФОРМА");
 $("station").textContent=aboard&&ride?"Следующая: "+names[state.to]:names[state.station];
 if(local){label=state.phase==="open"?"Двери открыты":"Двери закрываются";if(state.phase==="closing")col="#ffc26c";}
 else if(aboard&&ride){label="Поезд в пути";col="#5cc6ff";}
 else {label="До прибытия поезда";col="#5cc6ff";if(ride&&state.to!==state.station)tt+=DWELL+CLOSING+RIDE;else if(!ride)tt+=state.phase==="open"?CLOSING+RIDE:RIDE;}
 let sec=Math.max(0,Math.ceil(tt));$("phaseText").textContent=label;$("countdown").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");$("countdown").style.color=col;$("liveDot").style.background=col;$("timerFill").style.background=col;const denom=local?(state.phase==="open"?DWELL:CLOSING):aboard?RIDE:DWELL+CLOSING+RIDE*2;$("timerFill").style.width=clamp(tt/denom*100,0,100)+"%";
 $("direction").textContent=aboard&&ride?"В направлении "+names[state.to]:local?"В направлении "+names[1-state.trainAt]:"Следующий поезд в сторону "+names[1-state.station];
 let minutes=8*60+Math.floor(state.clock/3);$("clock").textContent=String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
 const pr=ride?clamp(1-state.time/RIDE,0,1):0;let traveled=ride?LENGTH*(pr-Math.sin(pr*2*Math.PI)/(2*Math.PI)):0;let speed=ride?LENGTH/RIDE*(1-Math.cos(pr*2*Math.PI))*3.6:0;
 let pos=ride?(state.from===0?traveled/LENGTH:1-traveled/LENGTH):state.trainAt;
 $("routeProgress").style.width=(pos*100)+"%";$("routeTrain").style.left="calc("+pos*100+"% - "+(pos*21)+"px)";
 $("speed").innerHTML=Math.round(aboard&&ride?speed:0)+" <small>км/ч</small>";$("distance").innerHTML=Math.floor(aboard?(ride?traveled:state.trips?LENGTH:0):0)+" <small>м</small>";
 $("task").textContent=state.trips?"Поездок: "+state.trips:"Свободная поездка";
 const a=getAction();if(!nearAction||a.label!==nearAction.label||a.kind!==nearAction.kind){$("interaction").querySelector("span").textContent=a.label;$("interaction").classList.toggle("ready",!!a.kind);$("action").classList.toggle("ready",!!a.kind);$("actionLabel").textContent=a.kind?({board:"Войти",exit:"Выйти",sit:"Сесть",stand:"Встать"}[a.kind]):"Действие";nearAction=a;}
}
function draw(dt){c.setTransform(dpr,0,0,dpr,0,0);rect(0,0,width,height,"#101c22");const compact=width<780, landscape=height<500&&width>height;
 const targetZ=compact?(landscape?Math.max(.7,height/600):clamp(width/540,.68,1.08)):Math.min(width/1450,height/730);
 const z=lerp(camera.zoom||targetZ,targetZ,Math.min(1,dt*7));camera.zoom=z;
 const viewW=width/z,viewH=height/z;let tx=viewW>=W?W/2:clamp(p.x,viewW*.42,W-viewW*.42);let ty=compact?clamp(p.y+30,270,515):385;
 camera.x=lerp(camera.x,tx,Math.min(1,dt*6));camera.y=lerp(camera.y,ty,Math.min(1,dt*6));
 c.save();c.translate(width/2-camera.x*z,height*.52-camera.y*z);c.scale(z,z);if(p.aboard&&state.phase==="ride")drawTunnel();else drawStation();
 const offset=trainOffset();if(offset!==null)drawTrain(offset);
 if(!p.aboard)person(p.x,p.y,"#e8b44e",1,p.walk,p.seated,p.side);
 c.restore();
 const vignette=c.createRadialGradient(width*.5,height*.5,Math.min(width,height)*.26,width*.5,height*.5,Math.max(width,height)*.76);vignette.addColorStop(0,"#07101700");vignette.addColorStop(1,"#07101788");rect(0,0,width,height,vignette);
}
function loop(t){let elapsed=Math.min((t-last)/1000,.5),dt=Math.min(elapsed,.065);last=t;update(dt,elapsed);draw(dt);updateHUD();requestAnimationFrame(loop);}requestAnimationFrame(loop);
showToast("Зайди в вагон, пока двери открыты.",4);
