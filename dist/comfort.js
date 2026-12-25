// Local preferences and diagnostics. No network or automatic clipboard access.
const Comfort=(()=>{
 const key='yiv.comfort.1',values={pace:24,ease:true,quiet:false,scale:100,music:100}
 const log=[],trail=[]
 let world,stall=0,stuck=false
 function record(reason){
  if(log.at(-1)===reason)return
  log.push(reason);if(log.length>6)log.shift()
 }
 function apply(){
  document.body.classList.toggle('quiet',values.quiet)
  document.body.style.setProperty?.('--ui',values.scale/100)
 }
 let stored
 try{stored=JSON.parse(localStorage.getItem(key))}catch{}
 for(const id in values){
  const el=$('pref-'+id),boolean=typeof values[id]==='boolean'
  function set(v){
   if(boolean)el.checked=values[id]=v===true
   else if(Number.isFinite(v)&&v>=+el.min&&v<=+el.max)el.value=values[id]=v
   if(!boolean)$('val-'+id).textContent=id==='pace'?(values.pace/16).toFixed(2)+' м/с':values[id]+'%'
  }
  set(stored?.[id]??values[id])
  el.oninput=()=>{
   set(boolean?el.checked:+el.value);apply()
   try{localStorage.setItem(key,JSON.stringify(values))}catch{record('Немає доступу до налаштувань')}
  }
 }
 apply()
 function reset(){trail.length=stall=0;world=objects;stuck=false;$('recover').disabled=true}
 function track(prev,dt){
  if(world!==objects)reset()
  if(ride||transfer||seat)return
  const gap=dist(prev.x,prev.y,player.x,player.y)
  if(gap){
   if(stall){stall=0;stuck=false;$('recover').disabled=true}
   const last=trail.at(-1)
   if(!last||dist(prev.x,prev.y,last.x,last.y)>7){
    trail.push(prev);if(trail.length>9)trail.shift()
   }
  }else if(!stuck&&(stall+=dt)>1.6){
   stuck=true
   record('Рух заблоковано · '+zone+' '+Math.round(player.x)+' / '+Math.round(player.y))
   $('recover').disabled=!trail.length
   if(trail.length)showToast('Рух заблоковано? У налаштуваннях можна зробити крок назад')
  }
 }
 $('recover').onclick=()=>{
  if(!stuck||world!==objects||ride||transfer||seat||zone==='street'&&!Podil.ready)return
  // Backtrack only on the same contiguous, still passable footprint.
  let a=player,length=0
  for(const b of trail.slice().reverse()){
   const d=dist(a.x,a.y,b.x,b.y)
   if(d>24||length+d>48)break
   for(let i=1;i<=Math.ceil(d);i++){
    const t=i/Math.ceil(d),x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t)
    if(blocked(x,y)||zone==='street'&&motors.some(m=>nearBody(m,x,y)))return
   }
   length+=d;a=b
   if(length>=18)break
  }
  if(length){player={...a};reset();setHelp(false);showToast('Повернення на останню вільну позицію')}
 }
 function details(){
  const i=zone==='street'?Podil.nearest(player.y):station
  return ['YIV 0.5.12 · M3-0512 · '+osmIndex.build+' · '+zone,
   (zone==='street'?Podil.currentStreet()||'Вулиця':venue?.name||'Метро')+' · '+names[i],
   'XY '+Math.round(player.x)+' / '+Math.round(player.y)+' · чанк '+Podil.chunk,FrameStats.report(),
   'Чанки '+Podil.tiles+' · NPC '+(zone==='street'?walkers.length:FrameStats.people)+' · Потяги '+trains.length+' · Авто '+motors.length+(performance.memory?' · JS '+Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB':''),
   'Рівень '+(zone==='street'?Podil.level:zone==='inside'?floorNo:zone)+(ride?' · №'+ride.id+' / '+car:''),
   ...log].join('\n')
 }
 $('copyIssue').onclick=async()=>{
  const area=$('issueResult')
  area.hidden=false;area.value=details()+'\n'+$('issueText').value.trim()
  try{await navigator.clipboard.writeText(area.value);$('copyState').textContent='Скопійовано'}
  catch{area.focus();area.select();$('copyState').textContent='Скопіюйте виділений текст вручну'}
 }
 return {values,track,record,details,reset,idle(){if(!stuck)stall=0}}
})()
