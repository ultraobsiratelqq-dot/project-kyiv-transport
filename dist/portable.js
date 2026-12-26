// Local journey files. Settings, diagnostics and audio never leave this browser.
const Portable=(()=>{
 const key='kyiv.m2.session.1',limit=262144
 function encode(){
  if(!Session.portable())throw Error('Дочекайтеся завершення переходу або завантаження карти.')
  return JSON.stringify({format:'yiv-trip',revision:1,game:'0.6.1',trip:Session.snapshot()})
 }
 function decode(raw){
  if(typeof raw!=='string'||raw.length>limit)throw Error('Завеликий файл.')
  const file=JSON.parse(raw),s=file?.trip
  if(file?.format!=='yiv-trip'||file.revision!==1||s?.version!==1||!Array.isArray(s.trains)||![63,68,trains.length].includes(s.trains.length)||
   ![s.station,s.money,s.trips,s.tickets].every(v=>Number.isSafeInteger(v)&&v>=0)||
   ![s.at?.x,s.at?.y,s.clock].every(v=>Number.isFinite(v)&&Math.abs(v)<1e10)||
   (s.zone==='car'&&(!Number.isInteger(s.ride)||!trains[s.ride]))||
   (s.zone==='inside'&&!Number.isInteger(s.passage??s.venue))||
   (s.sitting&&(!Array.isArray(s.sitting)||s.sitting.length!==2||!s.sitting.every(Number.isFinite)))||
   (s.target&&(!Array.isArray(s.target.point)||s.target.point.some(n=>!Number.isFinite(n)||Math.abs(n)>1e6))))throw Error('Невірний формат поїздки.')
  return s
 }
 function load(raw){
  const next=decode(raw),before=decode(encode())
  const original=JSON.stringify(before)
  try{
   Journey.reset()
   Session.restore(next)
   // Keep the exact pre-import checkpoint even if a later autosave rotates .previous.
   localStorage.setItem(key+'.beforeImport',original)
   localStorage.setItem(key+'.previous',original)
   localStorage.setItem(key,JSON.stringify(next))
  }catch(error){
   Journey.reset();Session.restore(before);throw error
  }
  keys.clear();touch.clear();setRun(false);hudAt=-1
 }
 const info=$('tripStatus')
 $('tripExport').onclick=()=>{
  try{
   const url=URL.createObjectURL(new Blob([encode()],{type:'application/json'}))
   const a=document.createElement('a')
   a.href=url;a.download='YIV-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
   info.textContent='Файл поїздки підготовлено.'
  }catch(e){info.textContent=e.message}
 }
 $('tripFile').onchange=async e=>{
  const field=e.target,file=field.files[0];field.value=''
  if(!file)return
  try{
   if(file.size>limit)throw Error()
   const raw=await file.text(),s=decode(raw)
   if(!paused||!confirm('Замінити поточну поїздку? Станція у файлі — '+(names[s.station]||'—')))return
   load(raw)
   info.textContent='Поїздку відновлено.';setHelp(false);last=performance.now();showToast(info.textContent)
  }catch{info.textContent='Не вдалося завантажити поїздку. Перевірте файл і вільне місце.'}
 }
 return {encode,load}
})()
