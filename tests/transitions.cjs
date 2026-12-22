const {ctx,run}=require('./harness.cjs')
const fs=require('fs')
ctx.atob=atob
run(fs.readFileSync('dist/osm/walk.js','utf8'))
run(`
const solve=createRouter(walkPack,osmIndex.bounds,osmIndex.passages.map(group=>group.map(e=>e.slice(3))))
class Worker{
 postMessage(req){this.onmessage({data:solve(req)})}
 terminate(){}
}
function step(n=.25){update(.04,n);Journey.tick()}
function act(re){
 const a=interaction()
 assert(a&&re.test(a[0]),JSON.stringify([station,zone,player,a?.[0],re.source,Journey.indoorTarget(),$('guideText').textContent]))
 a[1]();step(1.6);assert(!blocked(player.x,player.y))
}
function follow(re){
 const path=Journey.indoorPath()
 assert(path.length,JSON.stringify([station,zone,'path',Journey.indoorTarget(),Journey.active?.status]))
 for(const [x,y] of path){assert(!blocked(x,y));player={x,y}}
 step();act(re)
}
settings44.rate=1
for(let i=0;i<18;i++){
 resetGame(true,i);step();Journey.build(CityMap.stationsList[i>8?0:17],'metro');step()
 act(/Увійти/);follow(/Купити/);follow(/Прикласти/)
 const echo=escalatorField();follow(/Ескалатор/);assert(escalatorField()>echo)
 assert.equal(zone,'platform')
 const path=Journey.indoorPath()
 assert(path.length);assert.equal(Math.sign(path.at(-1)[1]),i>8?1:-1)
 Journey.build(CityMap.stationsList[i],'walk');step()
 follow(/Ескалатор/);follow(/Пройти/);follow(/Вийти/);assert.equal(zone,'street')
}
console.log('18 stations both escalator directions, ticketing, acoustics, correct side')
for(const hour of [12,23])for(const g of Arcade.groups)for(const dir of [1,-1]){
 resetGame(true,g.id);daySeconds=hour*3600;step()
 const [a,b]=dir===1?g.doors:g.doors.slice().reverse()
 enter('street',...a.at);step()
 Journey.build({name:g.name,point:Journey.at(b)},'walk');step()
 const leg=Journey.passage()
 assert.equal(leg?.group,g)
 act(/Увійти|Спуститися/)
 if(zone==='hall'||venue?.link)follow(/Спуститися/)
 assert.equal(venue,g);follow(/Вийти/);step()
 assert.equal(zone,'street');assert.equal(player.x,b.at[0]);assert(Journey.active.arrived)
}
console.log('passages both ways day/night')
for(const [q,n] of Object.entries({'ул. Крещатик':'вулиця Хрещатик','Льва Толстого':'Площа Українських Героїв','Лыбедская':'Либідська','Гостиный двор':'Гостинний двір','площадь независимости':'Майдан Незалежності','ТРЦ Оушен Плаза':'Ocean Plaza','улица Маршала Малиновского':'вулиця Левка Лукʼяненка','метро Петровка':'Почайна'}))assert.equal(CityMap.matches(q)[0]?.name,n)
for(const v of CityMap.stationsList)assert.equal(CityMap.matches(v.name)[0].name,v.name)
for(const v of CityMap.catalog.filter(t=>t.kind==='Орієнтир'||t.key!=null||t.kind==='М2')){
 if(v.viewOnly){CityMap.choose(v);assert($('startRoute').disabled,v.name);continue}
 const from=Journey.at(Podil.exits.reduce((a,b)=>dist(...Journey.at(a),...v.point)<dist(...Journey.at(b),...v.point)?a:b))
 const path=solve({pairs:[[from,v.point]]}).paths?.[0]
 assert(path,v.name)
 assert(dist(...v.point,...path.at(-1))<4,v.name)
}
console.log('catalog',CityMap.catalog.length,'destinations PASS')
`)
