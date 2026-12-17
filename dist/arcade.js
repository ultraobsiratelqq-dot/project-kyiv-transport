// Public galleries share the venue transition, collision and lighting system.
const Arcade=(()=>{
 const locations=['Майдан Незалежності','Бессарабська площа','Площа Українських Героїв']
 const exits=[['Головпоштамт','Монумент Незалежності'],['вул. Хрещатик','Бессарабський ринок','Велика Васильківська','до ЦУМу','бульв. Т. Шевченка'],['вул. Гетьмана Павла Скоропадського','східна сторона','Велика Васильківська','західна сторона']]
 const groups=(osmIndex.passages||[]).map((points,k)=>{
  const doors=points.map(([osm,,,x,y],j)=>({osm,at:KyivGeo.world([x,y]),label:exits[k][j],x:(j-(points.length-1)/2)*288}))
  return {id:k===2?8:7,k,kind:'passage',name:locations[k]+' · перехід',doors,color:'#1b5867',open:0,close:24,floors:1}
 })
 const closed=(osmIndex.closed||[]).map(([,a,b,x,y])=>KyivGeo.world([x,y]))
 function down(osm){
  const v=groups.find(g=>g.doors.some(d=>d.osm===osm))
  const d=v.doors.find(d=>d.osm===osm)
  return doorTravel('Спуститися · Перехід','inside',d.x,22,v.id,v,1,'steps')
 }
 function action(v){
  const d=v.doors.find(d=>Math.abs(player.x-d.x)<99)
  if(d&&player.y< -68)return doorTravel('Вийти · '+d.label,'street',...d.at,v.id,null,1,'steps')
  if(v.k===0&&d&&player.y>78){
   const store=Podil.shops.find(s=>s.link===d.osm)
   if(!isOpen(store))return ['Зачинено · '+hours(store),()=>showToast(store.name)]
   return doorTravel('Увійти · '+store.name,'inside',0,198,v.id,store)
  }
  if(v.k===2&&Math.abs(player.x)<102&&player.y>75)return doorTravel('М2 · Вестибюль','hall',320,345,8,null)
 }
 function street(){
  for(const d of groups[1]?.doors||[])if(dist(player.x,player.y,...d.at)<64)return down(d.osm)
  if(closed.some(p=>dist(player.x,player.y,...p)<80))return ['М1 · Зачинено',()=>showToast('Хрещатик · Лінія М1 зачинена')]
 }
 function markers(l,u,r,b){
  for(const [a,locked] of [[groups[1]?.doors.map(d=>d.at)||[],false],[closed,true]])for(const [x,y] of a){
   if(x<l||x>r||y<u||y>b)continue
   rr(x-35,y-19,70,38,4,ink,'#cfbda5',5)
   for(let j=0;j<10;j++)rect(x-29+j*6,y-15,4,30,'hsl(200 12% '+(29+5*j)+'%)')
   if(locked){
    for(let i=0;i<8;i++)rect(x-32+i*8,y-6,8,12,i%2?ivoryColor:'#ad3d35')
   }
   plaque(x,y-42,locked?164:116,locked?'М1 · Зачинено':'↘ Перехід',locked?'#953833':'#265fa1')
  }
 }
 const ivoryColor='#fff4d8'
 function layout(v,add){
  bounds=[v.doors.length*144+55,210]
  for(const d of v.doors)add('stairwell',d.x,-163,176,88)
  for(let i=-bounds[0]+102;i<bounds[0];i+=202)add('kiosk',i,174,180,66)
 }
 function draw(v){
  const [w,h]=bounds
  rect(-w-12,-h-12,2*w+24,2*h+24,ink)
  rect(-w,-h,w*2,h*2,CityKit.surface('stone','#ada595',settings44.quality))
  for(let j=-w;j<w;j+=30)rect(j,-3,26,6,'#ebc857')
  for(const d of v.doors){
   rr(d.x-95,-205,190,92,6,'#364452','#d3cabb',4)
   for(let i=0;i<10;i++)rect(d.x-90,-199+i*8,180,5,'hsl(210 9% '+(82-4*i)+'%)')
   for(const a of [-80,0,80])rect(d.x+a,-201,4,83,'#e4e9e9')
   plaque(d.x,-96,264,'↑ '+d.label,'#164667','white',12)
   if(v.k===0)plaque(d.x,106,210,'↓ Globus · '+(d.x<0?'1':'2')+' лінія',v.color)
  }
  for(const o of objects)if(o.type==='kiosk'){
   const x=o.x
   rr(x-90,143,180,65,3,ink)
   for(let i=-3;i<=3;i++)rect(x+23*i-10,149,20,45,['#be7655','#93b3b0','#d3af78','#57818c'][i+3&3])
   rect(x-86,147,172,46,'#aff7ff33')
   if(v.k!==1)gallery.display('passage/'+v.k,x,x,175,82,x>0)
   if(v.k===1)plaque(x,164,154,['ПРЕСА','КАВА','КВІТИ','ВИПІЧКА'][Math.abs(x)%4],'#6f4330')
  }
  if(v.k===2)plaque(0,115,192,'↓ М2 · Вестибюль','#005598')
  for(let i=-w+44;i<w;i+=166){
   rect(i-33,-58,66,5,'#fffade')
   if(settings44.light)glow(i,-41,145,'255,244,197')
  }
  if(settings44.people)for(let i=0;i<settings44.people*2;i++){
   const a=state.clock*.21+i*2.7
   person(Math.sin(a)*(w-45),i%2?-28:54,colors[i%colors.length],0,state.clock*9,false,Math.sign(Math.cos(a)))
  }
 }
 function lobby(){
  if(zone==='hall'&&station===8&&dist(player.x,player.y,315,352)<87){
   const at=Podil.exitFor(8),distance=d=>dist(...at,...d.at)
   return down(groups[2].doors.reduce((a,b)=>distance(a)<distance(b)?a:b).osm)
  }
 }
 return {groups,closed,action,street,markers,layout,draw,down,lobby}
})()
