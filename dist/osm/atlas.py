"""Generate cartography, search and a compact worker grid from the scene import."""
from pathlib import Path
import math, json,base64,struct
from itertools import groupby
import numpy as np
from PIL import Image,ImageDraw
from shapely import STRtree,make_valid
from shapely.geometry import Polygon,LineString,Point
from scipy.ndimage import label

def compile_city(out,meta,chunks,ways,nodes,nt,area,arr,grid,stationNames,metro,keep_components):
 def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
 rows={(a[0],a[1]):a for v in chunks.values() for a in v}
 # Subtract overlapping parts from the larger roof. Physical union stays unchanged.
 roofs=[a for a in rows.values() if a[0]=='house']
 shapes=[make_valid(Polygon(a[2][0],a[2][1:])) for a in roofs]
 tree=STRtree(shapes)
 changed=set();duplicate=set()
 for i,shape in enumerate(shapes):
  for j in tree.query(shape):
   if j>=i or i in duplicate or j in duplicate:continue
   if shape.equals(shapes[j]):duplicate.add(j if roofs[i][3] else i)
 for i in duplicate:del rows['house',roofs[i][1]]
 if duplicate:
  for v in chunks.values():v[:]=[a for a in v if (a[0],a[1]) in rows]
 for i,shape in enumerate(shapes):
  for j in tree.query(shape):
   if j>=i or i in duplicate or j in duplicate or shape.intersection(shapes[j]).area<.01:continue
   large,small=(i,j) if shapes[i].area>shapes[j].area else (j,i)
   cut=shapes[large].difference(shapes[small])
   if cut.area>.001:
    shapes[large]=cut;changed.add(large)
 for i in changed:
  parts=sorted((z for z in getattr(shapes[i],'geoms',[shapes[i]]) if z.geom_type=='Polygon' and z.area>.00001),key=lambda z:-z.area)
  for n,z in enumerate(parts):
   a=roofs[i]
   if n:
    a=a.copy();a[1]+=':part'+str(n);a[3]=''
    rows['house',a[1]]=a
    for v in chunks.values():
     if roofs[i] in v:v.append(a)
   a[2]=[list(r.coords) for r in [z.exterior,*z.interiors]]
 # Cutting a composite roof may leave a component identical to a separate building.
 unique={};drop=set()
 for key,a in rows.items():
  if a[0]!='house':continue
  z=Polygon(a[2][0],a[2][1:]).normalize().wkb
  if z in unique:
   old=unique[z]
   if rows[old][3] or not a[3]:drop.add(key);continue
   drop.add(old)
  unique[z]=key
 for key in drop:del rows[key]
 for v in chunks.values():v[:]=[a for a in v if (a[0],a[1]) not in drop]
 meta['counts']['house']=sum(1 for k,i in rows if k=='house')
 print('Roof adjustments',len(changed))
 vector=[];candidates={};aliases={}
 def record(kind,line,title,attr):
  if not area.intersects(line):return
  part=line if area.covers(line) else line.intersection(area)
  for g in getattr(part,'geoms',[part]):
   if g.is_empty or g.geom_type not in ['LineString','Polygon']:continue
   g=g.simplify(.65)
   if g.is_empty:continue
   if title and (kind in ('road','park','plaza','sand','bazaar','residential') or kind=='house' and len(title)<64):
    size=g.area if kind!='road' else g.length
    if size>candidates.get(title,(0,))[0]:
     p=g.representative_point() if g.geom_type=='Polygon' else g.interpolate(.5,normalized=True)
     candidates[title]=(size,kind,p.x,p.y)
   paths=[g.exterior,*g.interiors] if g.geom_type=='Polygon' else [g]
   data=[[round(n,1) for p in r.coords for n in p] for r in paths]
   vector.append([kind,title,attr,*[round(x,1) for x in g.bounds],data])
 codes={'sand','park','water','house','path','road','plaza','parking','play','campus','bazaar','residential','industrial','retail'}
 for (kind,key),a in rows.items():
  if kind not in codes:continue
  name=a[3]
  if kind in ('path','road'):
   g=LineString(a[2]);attr=a[4] if kind=='road' else 0
   if name:
    v=ways[int(key)][1]
    if v.get('name:ru') or v.get('old_name'):aliases[name]=(' '.join([v.get('name:ru',''),v.get('old_name','')])).strip()
  else:
   g=make_valid(Polygon(a[2][0],a[2][1:]));attr=0
  record(kind,g,name,attr)
 # Keep only pedestrian-safe cells in the playable bands. Block explicitly closed
 # areas and inaccessible alignments. Public mapped crossings take precedence.
 h,w=arr.shape
 road=Image.new('L',(w,h));rd=ImageDraw.Draw(road)
 closed=Image.new('L',(w,h));cd=ImageDraw.Draw(closed)
 rails=Image.new('L',(w,h));tracks=ImageDraw.Draw(rails)
 crossings=Image.new('L',(w,h));passes=ImageDraw.Draw(crossings)
 walk=Image.new('L',(w,h));wd=ImageDraw.Draw(walk)
 # Keep restricted parcels separate from linear barriers. A mapped public crossing
 # may traverse a motorway at a different level, but never opens a private yard.
 restricted=Image.new('L',(w,h));pd=ImageDraw.Draw(restricted)
 for i,(ids,v) in ways.items():
  if not ids or not all(n in nodes for n in ids):continue
  typ=v.get('highway','')
  forbidden=v.get('foot',v.get('access')) in ('private','no','permit')
  wall=v.get('barrier') in ['wall','fence','retaining_wall','city_wall']
  if v.get('railway') in ('rail','tram','subway') and (nodes[ids[0]][0]<-2700 or (-3100<nodes[ids[0]][0]<-560 and 1940<nodes[ids[0]][1]<3700)) and v.get('layer','0')=='0' and v.get('tunnel')!='yes':
   tracks.line([grid(nodes[n]) for n in ids],1,2)
  if not (typ or forbidden or wall):continue
  if v.get('indoor')=='yes' or v.get('access')=='customers':continue
  pts=[grid(nodes[n]) for n in ids]
  if forbidden and len(ids)>3 and ids[0]==ids[-1] and not typ:
   pd.polygon(pts,1);continue
  if wall:cd.line(pts,1,1)
  elif forbidden and v.get('layer','0')=='0':rd.line(pts,31,1)
  if not forbidden and ('road',str(i)) in rows:
   lanes=rows['road',str(i)][4]
   rd.line(pts,25 if lanes>2 else 13,max(2,round(lanes*1.65)))
  if not forbidden and typ in ('path','footway','pedestrian','steps','living_street') and v.get('access')!='private':
   if 'tunnel' in v or 'bridge' in v or v.get('layer','0')!='0':passes.line(pts,1,3)
   wd.line(pts,2 if v.get('footway')=='crossing' else 1,3)
 for i,v in nt.items():
  if v.get('railway') in ('crossing','level_crossing'):
   x,y=grid(nodes[i]);passes.rectangle((x-2,y-2,x+2,y+2),1)
  if v.get('barrier') in ('gate','entrance','lift_gate') and v.get('access') not in ('no','private'):
   x,y=grid(nodes[i]);cd.rectangle((x-1,y-1,x+1,y+1),0)
 meta['stationCrossings']=[nodes[i] for i,v in nt.items() if v.get('railway') in ('crossing','level_crossing') and -2950<nodes[i][0]<-1190 and 2240<nodes[i][1]<3450]
 cost=arr.copy();asphalt=np.asarray(road);trails=np.asarray(walk)
 cost[asphalt>0]=asphalt[asphalt>0]
 cost[asphalt==31]=0
 cost[trails>0]=trails[trails>0]
 cost[np.asarray(closed)>0]=0
 cost[np.asarray(restricted)>0]=0
 cost[(np.asarray(rails)>0)&(np.asarray(crossings)==0)]=0
 cost[arr==0]=0
 left,top,right,bottom=meta['bounds']
 # Raster rounding at the east/south edge must not create holes in world collision.
 inside=Image.new('L',(w,h));draw=ImageDraw.Draw(inside)
 for part in getattr((safe:=area.buffer(-2)),'geoms',[safe]):
  draw.polygon([grid(p) for p in part.exterior.coords],1)
 cost[np.asarray(inside)==0]=0
 regions,_=label(cost)
 print('components',sorted(np.bincount(regions.ravel())[1:],reverse=True)[:6],flush=True)
 cost[~np.isin(regions,keep_components(regions))]=0
 del regions
 def snap(x,y):
  i,j=grid((x,y));z=cost[max(0,j-65):j+66,max(0,i-65):i+66]
  yy,xx=np.nonzero(z)
  if not len(xx):return
  k=np.argmin((xx+max(0,i-65)-i)**2+(yy+max(0,j-65)-j)**2+z[yy,xx]*.4)
  return [left+2*(int(xx[k])+max(0,i-65)),top+2*(int(yy[k])+max(0,j-65))]
 for e in meta.get('redAccess',[]):
  access=snap(*e[1:3])
  assert access and math.dist(access,e[1:3])<60,e
  e[3:]=access
 # Keep legacy keys in place. Resolve a mapped doorway to its reachable outdoor landing.
 if 3806504759 in nodes:
  for place in [v for file in ('western.json','central.json','eastern.json') for v in json.loads(Path(__file__).with_name(file).read_text())]:
   building=place['building'];door=place['door'];station=place['station']
   assert ('house',str(building)+'/0') in rows and ((door in ways[building][0] and nt[door].get('entrance')) or (place.get('approximate') and door in ways[place.get('approach',579466886)][0])),place
   point=nodes[door];landing=snap(*point)
   assert landing and math.dist(landing,point)<10,place
   meta['shops'].append([door,station,place['kind'],place['name'],*point,*landing,building,place['floors']])
 meta['infrastructure']=[[a[0],a[2]] for a in rows.values() if a[0] in ('rail','stop')]

 search=[]
 for title,(_,kind,x,y) in candidates.items():
  at=snap(x,y)
  if at:search.append([title,kind,*at,aliases.get(title,'')])
 # Existing landmark artwork is keyed by these OSM ways/relations.
 sights=[]
 for key,title in {
  'r179506':'Гостинний двір','45513954':'Києво-Могилянська академія','45444046':'Контрактовий будинок',
  '46974596':'Національна філармонія України','112474664':'Київський фунікулер',
  '173607149':'Головпоштамт','173607150':'Телерадіоцентр','171599273':'Монумент Незалежності',
  '27830362':'Український дім','62805181':'Готель «Дніпро»','30643028':'Готель «Україна»',
  '27830597':'Київська міська державна адміністрація','114572891':'Пасаж',
  '35486454':'ТРЦ Комод','997873200':'Готель Турист','23650489':'ТЦ Дитячий світ',
  '44631098':'Kyiv Food Market','32554448':'Павільйон Арсенальної','50805939':'Комплекс Арсенал',
  '1363146133':'GENESIS · Нивки','105072496':'Територія мінімальних цін · Святошин',
  '151583167':'ТЦ ХІТ MALL','690517555':'Баул · Академмістечко','151162995':'Інститут загальної та неорганічної хімії',
  'r189398':'Головний корпус КПІ','150632557':'Кіностудія імені Олександра Довженка',
  '279959396':'КПІ · Корпус №3','182584465':'Центральний залізничний вокзал Київ-Пасажирський','43383147':'Володимирський собор',
  '27830097':'Національна опера України','30601076':'Театр імені Лесі Українки',
  '27818316':'Київський річковий вокзал','260794544':'Будинок профспілок'
 }.items():
  a=rows.get(('house',key+'/0')) or rows.get(('feature',key+'/0'))
  if not a:continue
  p=Polygon(a[2][0],a[2][1:]).representative_point()
  # Public approach to the film studio is at the mapped gate, not in a sound stage.
  door={'150632557':2393060517,'r189398':1491964471}.get(key)
  access=snap(*nodes[door]) if door in nodes else snap(p.x,p.y)
  if access:sights.append([title,*access,key])
 if 9688798834 in nodes:
  access=snap(*nodes[9688798834])
  if access:sights.append(['Залізнична станція Святошин',*access,'n9688798834'])
 for i,title in [(12161067771,'Пузата Хата'),(13032211849,'Kebab and Shawarma'),(4019115763,'Фабор'),(4185923122,'Квеврі'),(7666743895,'Набережне шосе · Дніпро')]:
  if i in nodes:
   access=snap(*nodes[i])
   if access:sights.append([title,*access,'n'+str(i)])
 centers=[]
 for name in stationNames:
  i=next(i for i,v in nt.items() if v.get('railway')=='station' and v.get('station')=='subway' and v.get('name:uk',v.get('name','')).replace('«','').replace('»','')==name)
  centers.append(nodes[i])
 tracks=[[nodes[j] for j in ways[i][0]] for i in metro if i in ways and ways[i][1].get('railway')=='subway']
 from shapely.ops import linemerge,substring
 rails=[]
 for line in linemerge(tracks).geoms:
  if line.length<15000:continue
  if line.coords[0][1]>line.coords[-1][1]:line=LineString(list(line.coords)[::-1])
  at=[line.project(Point(p)) for p in centers]
  assert all(a<b for a,b in zip(at,at[1:]))
  rails.append([list(substring(line,a,b).coords) for a,b in zip(at,at[1:])])
 assert len(rails)==2
 rails.sort(key=lambda a:a[0][0][0])
 print('M2 tracks',len(tracks),'labels',len(search),'vectors',len(vector))
 (out/'atlas.js').write_text('const KyivAtlas='+compact(dict(centers=centers,tracks=tracks,rails=rails,sights=sights,search=search,vector=vector)))
 # Row-local horizontal coordinates let the worker avoid allocating a whole bounding box.
 blob=bytearray()
 for row in cost:
  indices=np.flatnonzero(row)
  lo,hi=(indices[0],indices[-1]+1) if len(indices) else (0,0)
  blob.extend(struct.pack('<HH',lo,hi-lo))
  for z,group in groupby(row[lo:hi]):
   length=len(list(group))
   while length>0:
    n=min(length,2047);blob.extend(struct.pack('<H',int(z)*2048+n));length-=n
 (out/'walk.js').write_text("const walkPack='"+base64.b64encode(blob).decode()+"'")
 print('shifted access points',[(e[0],snap(*e[3:5])) for e in meta['exits'] if snap(*e[3:5])!=e[3:5]])
 print('shifted shops',[(e[3],snap(*e[-2:])) for e in meta['shops'] if snap(*e[-2:])!=e[-2:]])
