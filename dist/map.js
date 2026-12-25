let selected=null,positionM2=0
const mapPanel=$('mapPanel')
function futureStops(first,last){
 for(const n of redScheme.slice(first,last)){
  const b=document.createElement('button')
  b.disabled=true;b.className='redStation';b.style.opacity='.54'
  b.innerHTML='<b>'+String(n.number).padStart(2,'0')+'</b><span>'+n.name+'<small>Незабаром</small></span><em></em>'
  $('mapList').append(b)
 }
}
const mapNodes=[]
for(const i of lines.flatMap(l=>l.order)){
 const s=stations[i]
 const b=document.createElement('button')
 b.innerHTML='<b>'+String(s.number||i+1).padStart(2,'0')+'</b><span>'+s.name+'<small>'+s.street+(surfaceOpen(i)?'':' · Вихід у місто закрито')+(interchanges[i]?'<br>Перехід на '+interchanges[i].line+' · '+interchanges[i].to+(interchanges[i].open?'':' — зачинено'):'')+'</small></span><em></em>'
 b.classList.toggle('redStation',lineOf(i).id==='M1')
 if(i>=38)b.style.borderLeft='4px solid #42bd8d'
 if(i===lineOf(i).first){
  const head=document.createElement('h3')
  head.textContent=i===38?'М3 · 4 з 16 станцій':i?'М1 · Реалізована · 18 з 18 станцій':'М2 · Реалізована · 18 станцій'
  head.style.color=i===38?'#62dcaa':i?'#ff8b89':'#7fcaff';$('mapList').append(head)
  if(i===38)plannedGreen(0,2)
  if(lineOf(i).id==='M1')futureStops(0,s.number-1)
 }
 b.onclick=()=>{Journey.cancel();selected=i;Journey.build(CityMap.stationsList[i],zone==='street'&&i<18?'walk':'metro');hudAt=-1;mapPanel.close();showToast('Обрано · '+s.name)}
 $('mapList').append(b)
 if(i===metroIndex.byId.get('M1').last)futureStops(s.number,redScheme.length)
 mapNodes[i]=b
}
function plannedGreen(a,b){
 for(const n of greenPlan.slice(a,b)){
  const btn=document.createElement('button')
  btn.disabled=true;btn.style.opacity='.55'
  btn.innerHTML='<b>'+String(n.number).padStart(2,'0')+'</b><span>'+n.name+'<small>У розробці</small></span><em></em>'
  $('mapList').append(btn)
 }
}
plannedGreen(6,16)
function showMap(){
 if(paused)return
 listPlaces();mapPanel.showModal();keys.clear();touch.clear();refreshMap(positionM2);mapPanel.scrollTop=0
}
function refreshMap(pos){
 positionM2=pos
 if(!mapPanel.open)return
 const i=Math.round(pos),between=ride&&ride.leg.kind==='run'
 $('where').textContent=between?names[station]+' → '+names[ride.leg.to]:zone==='street'?'На поверхні · '+names[i]:names[station]
 mapNodes.forEach((b,j)=>{
  b.classList.toggle('here',j===(between?station:i))
  b.classList.toggle('target',j===selected)
  b.lastElementChild.textContent=between&&j===ride.leg.to?'Наступна':j===(between?station:i)?'Ви тут':j===selected?'Ціль':''
 })
}
$('mapClose').onclick=()=>mapPanel.close()
$('cancelRoute').onclick=()=>{Journey.cancel();hudAt=-1;mapPanel.close()}
const bar=document.querySelector('.route')
bar.tabIndex=0;bar.role='button';bar.title='Схема лінії та вибір станції'
bar.onclick=showMap
bar.onkeydown=e=>{if(e.key==='Enter')showMap()}
for(let i=1;i<lastStop;i++){
 const dot=document.createElement('i');dot.className='nodeM2 blueNode';dot.style.left=100*i/lastStop+'%'
 document.querySelector('.route-line').append(dot)
}
for(const [x,n] of redScheme.entries()){
 const dot=document.createElement('i');dot.className='nodeM2 redNode';dot.style.left=100*x/17+'%'
 if(!n.open){dot.style.background='#6d717b';dot.style.borderColor='#515763';dot.title=n.name+' · Незабаром'}
 document.querySelector('.route-line').append(dot)
}
function routeAdvice(){
 if(Journey.active||selected===null||zone==='street')return ''
 if(ride){
  if(selected===station&&ride.leg.kind==='stop')return 'Ваша станція · Виходьте'
  if(ride.leg.kind==='turn')return 'Оборот поїзда'
  if(heading(station,nextGoal(station,selected))*ride.dir<=0)return 'Змініть напрямок на найближчій станції'
  return 'До '+names[selected]+' · '+Math.abs(rank(nextGoal(station,selected))-rank(station))+' зуп.'
 }
 if(zone==='hall')return ''
 if(selected===station)return 'Ваша станція · Вихід у центрі'
 return (heading(station,nextGoal(station,selected))>0?'↑ Колія 1':'↓ Колія 2')+' · '+names[selected]
}
greenSection.forEach((id,i)=>{
 const dot=document.createElement('i')
 dot.className='nodeM2 greenNode';dot.style.left=100*i/(greenSection.length-1)+'%'
 dot.title=names[id]
 document.querySelector('.route-line').append(dot)
})
