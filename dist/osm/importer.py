import sys,json,math,osmium,collections
from pathlib import Path
from shapely.geometry import Point,LineString,Polygon,box,shape,mapping
from shapely.ops import polygonize,unary_union,nearest_points
from shapely import make_valid
from PIL import Image,ImageDraw
# WGS84 tangent plane for all Kyiv districts, east/right and south/down.
lon,lat=30.5150809,50.4658354
kx,ky=111320*math.cos(math.radians(lat)),111320
def xy(a,b,*z):return (round((a-lon)*kx,2),round((lat-b)*ky,2))
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
nodes={};nt={};ways={};rels=[];metro=set()
class Reader(osmium.SimpleHandler):
 def node(self,n):
  nodes[n.id]=xy(n.location.lon,n.location.lat)
  if n.tags:nt[n.id]=dict(n.tags)
 def way(self,w):ways[w.id]=([n.ref for n in w.nodes],dict(w.tags))
 def relation(self,r):
  if r.id in (3598362,3602959):metro.update(m.ref for m in r.members if m.type=="w" and not m.role)
  if r.tags.get('type') in ['restriction','multipolygon'] or r.tags.get('garden:type')=='botanical' and r.tags.get('type')=='boundary':rels.append((r.id,[(m.role,m.ref,m.type) for m in r.members],dict(r.tags)))
src=Path(sys.argv[1])
if src.suffix.lower() in ['.geojson','.json']:
 idx={}
 for i,f in enumerate(json.loads(src.read_text(encoding="utf-8-sig"))['features']):
  p=f.get('properties') or {};t=p.get('tags',p);g=shape(f['geometry'])
  for a in getattr(g,'geoms',[g]):
   def refs(coords):
    ids=[]
    for coord in coords:
     q=xy(*coord);k=idx.setdefault((q,t.get('layer','0'),t.get('bridge',''),t.get('tunnel','')),len(idx)+1);nodes[k]=q;ids.append(k)
    return ids
   j=len(ways)+1
   if a.geom_type=='Point':nt[refs(a.coords)[0]]=t
   elif a.geom_type=='LineString':ways[j]=(refs(a.coords),t)
   elif a.geom_type=='Polygon':
    ways[j]=(refs(a.exterior.coords),t)
    if a.interiors:
     members=[('outer',j,'w')]
     for ring in a.interiors:
      k=len(ways)+1;ways[k]=(refs(ring.coords),{});members.append(('inner',k,'w'))
     rels.append((j,members,t))
elif src.is_dir():
 for file in sorted(src.glob('*.osm')):Reader().apply_file(str(file))
 rels=list({i:(i,m,t) for i,m,t in rels}.values())
else:Reader().apply_file(osmium.io.File(str(src),'pbf' if src.suffix=='.pbf' else 'osm'))
B=tuple(map(float,sys.argv[3].split(","))) if len(sys.argv)>3 else (-662,-525,848,712.5);area=box(*B);chunks=collections.defaultdict(list);counts=collections.Counter()
bands=[]
if src.is_dir():
 bands=[(-2030,-6680,-490,-2680),(-2830,-2680,-490,-2270),(-2420,-2270,-490,-2000),(-2180,-2000,-490,-1800),(-2000,-1800,-180,-1510),(-1750,-1510,-180,-1040),(-1330,-1040,270,-525),(-662,-525,848,712.5)]
 bands.extend([(848,570,1250,712.5),(280,712.5,1250,1350),(340,1350,1120,1590),(170,1590,1120,1950),(30,1950,1030,2240),(-90,2240,805,2720),(-290,2720,370,3150)])
 bands.extend([(-286,3150,840,4260),(-233,4260,825,5400),(22,5400,1080,6430),
  (5,6430,910,6800),(-684,6800,752,7230),(-995,7230,334,7470),(-2180,7470,180,7890),
  (-2510,7890,-125,8090),(-2730,8090,-640,8460),(-2990,8460,-1480,8930),
  (-3140,8930,-1890,9550),(-4500,9550,-2010,9980),(-5280,9980,-2220,10200),
  (-5300,10200,-3200,10640),(-4830,10640,-3770,11290)])
 B=(-5300,-6680,1250,11290)
 from districts import footprint,network_extents,waterfront
 from shapely import prepare
 legacy=unary_union([box(*b) for b in bands])
 extracts=[]
 for f in sorted(src.glob('*,*.osm')):
  l,b,r,t=map(float,f.stem.split(','))
  extracts.append(box(*xy(l,t),*xy(r,b)))
 river=waterfront(ways,nodes)
 area=footprint(legacy,[metro],ways,nodes,unary_union(extracts),river,rels)
 districts=[]
 if 1302493986 in nodes:
  from districts import station_districts
  area,districts=station_districts(area,ways,nodes,rels,unary_union(extracts),xy)
 parts=sorted(getattr(area,'geoms',[area]),key=lambda p:-p.area)
 B,bands=network_extents(area)
 print('coverage',legacy.area,area.area,B,len(parts),flush=True)
 prepare(area)
stationNames=['Героїв Дніпра','Мінська','Оболонь','Почайна','Тараса Шевченка','Контрактова площа','Поштова площа','Майдан Незалежності','Площа Українських Героїв','Олімпійська','Палац Україна','Либідська','Деміївська','Голосіївська','Васильківська','Виставковий центр','Іподром','Теремки']
transit=[]
name=lambda t:t.get('name:uk',t.get('name','')).replace('плтаного паркінгу','платного паркінгу')
def emit(k,id,geom,*args,clipped_once=False):
 if geom.is_empty or not area.intersects(geom):return
 if bands and k in ('park','residential','industrial','retail') and not clipped_once:
  if isinstance(geom,Polygon) and not area.covers(geom):
   clipped=geom.intersection(area)
   for j,a in enumerate(getattr(clipped,'geoms',[clipped])):
    if isinstance(a,Polygon) and not a.is_empty:emit(k,str(id)+'c'+str(j),a,*args,clipped_once=True)
   return
 l,u,r,b=geom.bounds
 f=[k,str(id),mapping(geom)['coordinates'],*args]
 counts[k]+=1
 for x in range(math.floor(max(B[0],l)/250),math.floor(min(B[2],r)/250)+1):
  for y in range(math.floor(max(B[1],u)/250),math.floor(min(B[3],b)/250)+1):
   if geom.intersects(box(x*250,y*250,x*250+250,y*250+250)):chunks[x,y].append(f)
def typ(t):
 if t.get('location')=='underground' or t.get('subway')=='yes' and t.get('public_transport')=='platform':return
 if t.get('building') not in [None,'no','roof','underground'] and t.get('location')!='underground':return 'house'
 if t.get('amenity')=='university':return 'campus'
 if t.get('leisure') in ['park','garden','playground'] or t.get('landuse') in ['grass','recreation_ground','forest'] or t.get('natural') in ['wood','scrub']:return 'park'
 if t.get('amenity')=='parking' and t.get('parking')!='underground':return 'parking'
 if t.get('natural')=='water' or t.get('waterway')=='riverbank':return 'water'
 if t.get('place')=='square' or t.get('highway')=='pedestrian' and t.get('area')=='yes':return 'plaza'
 if t.get('public_transport')=='platform' or t.get('railway')=='platform':return 'platform'
 if not t.get('highway'):
  return {'residential':'residential','retail':'retail','commercial':'retail','industrial':'industrial'}.get(t.get('landuse'))
def linegeom(ids):return LineString([nodes[i] for i in ids]) if len(ids)>1 and all(i in nodes for i in ids) else LineString()
houses=[];labels=[];access=[];segments=[];walk=[];tram=[];ban=[];used=set();entrances=[];chairs=[]
def poly(k,id,g,t):
 if not area.intersects(g):return
 parts_to_emit=getattr(g,'geoms',[g])
 # Skip remote members of multi-campus relations before assigning their local part indices.
 if k=='campus':parts_to_emit=[p for p in parts_to_emit if area.intersects(p)]
 for j,a in enumerate(parts_to_emit):
  if not isinstance(a,Polygon) or a.is_empty:continue
  label=name(t)
  if label and (k=='campus' or 'Гостин' in label or 'Контрактова площа'==label):
   pt=a.representative_point();labels.append([label,pt.x,pt.y,a.area])
  if k in ['house','water','feature','fountain']:houses.append(a)
  detail=[t.get('building:material',''),t.get('start_date',''),t.get('shop','')] if k=='house' and (a.centroid.y<-525 or a.centroid.y>3150 or a.centroid.x>4900) else []
  emit(k,str(id)+'/'+str(j),a,label,t.get('building',''),t.get('building:levels',''),*detail)
# Ground-level railway reserve, with two grade-separated passenger walkways.
if 3803423898 in nodes:
 pair=[23250627,160681152,160681163,266169023,160681142]
 tunnels=[155015132,160681160]
 tracks=unary_union([linegeom(ways[k][0]).buffer(3.2) for k in pair]+[Polygon(linegeom(ways[160681139][0]).coords)])
 protected=tracks.difference(unary_union([linegeom(ways[k][0]).buffer(6) for k in tunnels]))
 poly('feature','m160681139',protected.intersection(area),{})
 if 3803636265 in nodes:
  eastRail=[];yard=[];protected=[];links=[]
  for k,(ids,t) in ways.items():
   if not ids or not (4500<nodes[ids[0]][0]<9700 and -400<nodes[ids[0]][1]<2350):continue
   if t.get('railway')=='subway':
    if t.get('service')=='yard':yard.append([nodes[n] for n in ids]);continue
    eastRail.append([nodes[n] for n in ids])
    if not t.get('bridge') and not t.get('tunnel'):protected.append(linegeom(ids).buffer(3.4))
   if t.get('highway') and (t.get('bridge') or t.get('tunnel') or t.get('layer','0')!='0'):links.append(linegeom(ids).buffer(4))
  poly('feature','m160674688',unary_union(protected).difference(unary_union(links)).intersection(area),{})
for i,m,t in rels:
 if t.get('restriction'):
  refs={r:v for r,v,k in m}
  if all(r in refs for r in ['from','via','to']) and ('via',refs['via'],'n') in m:ban.append([refs['from'],refs['via'],refs['to'],t['restriction']])
  continue
 k=typ(t)
 if not k:continue
 def rings(role):return unary_union(list(polygonize([linegeom(ways[v][0]) for r,v,_ in m if r==role and v in ways])))
 g=rings('outer').difference(rings('inner'))
 if i==1601508:g=g.difference(linegeom(ways[32488744][0]).buffer(7))
 if g.is_empty:continue
 poly(k,'r'+str(i),g,t)
 used.update(v for r,v,_ in m if v in ways and typ(ways[v][1])==k)
for i,(ids,t) in ways.items():
 g=linegeom(ids)
 if g.is_empty or not area.intersects(g):continue
 buskeys=[k for k in t if k.startswith(('busway','lanes:bus','bus:lanes','psv:lanes','lanes:psv','trolley_wire'))]
 if bands and (buskeys or t.get('junction') in ['roundabout','circular'] or t.get('trolley_wire') or t.get('railway')=='tram' or t.get('highway') in ('turning_loop','turning_circle') or t.get('public_transport')=='platform' or t.get('electrified')=='contact_line'):
  transit.append(['way',i,list(g.coords),{k:t[k] for k in (*buskeys,'name','railway','electrified','trolley_wire','highway','junction','oneway','public_transport') if k in t}])
 k=typ(t)
 if bands and t.get('railway')=='rail' and g.bounds[0]<-8200 and g.bounds[2]>-9400:
  emit('rail',i,g,name(t),1,0,int(t.get('layer',0)),'rail',False)
  continue
 if bands and t.get('natural')=='beach':k='sand'
 if bands and i==1391271169:k='fountain'
 if bands and i in (315589075,315589104):k='canopy'
 if bands and i in (436160459,163735324):k='park'
 if bands and i==102154922:k='campus'
 if bands and (t.get('leisure')=='playground' or (t.get('leisure')=='pitch' and (g.centroid.x<-2700 or g.centroid.x>2600))):k='play'
 if bands and t.get('amenity')=='marketplace' and not t.get('building'):k='bazaar'
 if bands and i==1228847812:
  # Kyiv branch of the Dnipro, relation 66398. Close on the east edge of the extract only.
  # Limit river collision to the right bank. The actual river under
  # elevated paths is painted from crossing.water below the bridge.
  shore=river.intersection(parts[0].buffer(8)).intersection(box(-6000,-9000,4000,2700))
  if 418131087 in ways and len(parts)==1:
   shore=shore.intersection(box(-6000,-9000,3160,2700))
  poly('water',i,shore,{'name:uk':'Дніпро'})
 if bands and g.centroid.y>570:
  if i==101164909:k='feature'
  if t.get('amenity')=='fountain':k='fountain'
  if i in (667916635,667916665,171509715,171599273):k='feature'
  if t.get('building') and t.get('layer')=='-1':continue
  if t.get('highway')=='pedestrian' and t.get('area')=='yes' and t.get('layer')=='-1':continue
 if bands and g.centroid.y<-525 and k!='house':
  if t.get('amenity')=='marketplace' or i==47905316:k='bazaar'
  if t.get('leisure')=='playground':k='play'
 if bands and i==130279870:emit('incline',i,g,name(t));continue
 if i==163735324:k='park'
 if k and ids[0]==ids[-1] and len(ids)>3:
  if i not in used:poly(k,i,make_valid(Polygon(g.coords)),t)
  continue
 west=bands and -12600<g.centroid.x<-2650 and -1050<g.centroid.y<2700
 h=t.get('highway','');rail=t.get('railway')=='tram' or (west and t.get('railway') in ('rail','light_rail'))
 central=bands and -3150<g.centroid.x<2680 and 1250<g.centroid.y<3600
 east=bands and g.centroid.x>2640
 if (central or east) and t.get("railway")=="rail":rail=True
 under=(west or central or east) and h in ('steps','footway','pedestrian','path')
 if not rail and h not in 'trunk trunk_link primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street service pedestrian footway path steps cycleway track'.split():continue
 if t.get('indoor')=='yes' or (not under and t.get('location')=='underground'):continue
 road=h not in ['','footway','pedestrian','path','steps','cycleway']
 oneway=t.get('oneway','yes' if t.get('junction')=='roundabout' else 'no')
 d=-1 if oneway=='-1' else 1 if oneway in ['yes','1','true'] else 0
 level=float(str(t.get('layer',1 if 'bridge' in t else -1 if 'tunnel' in t else 0)).replace(',','.'))
 if level.is_integer():level=int(level)
 try:lanes=max(1,int(t.get('lanes',1 if d or h=='service' else 2)))
 except:lanes=2
 kind='rail' if rail else 'road' if road else 'path'
 crossing=t.get('footway')=='crossing'
 # A service driveway's destination note is not a street name.
 street='' if h=='service' and (name(t).startswith('до ') or name(t)=='C2') else name(t)
 emit(kind,i,g,street,lanes,d,level,'rail' if rail and t.get('railway')=='rail' else h,crossing)
 for a,b in zip(ids,ids[1:]):
  p,q=nodes[a],nodes[b]
  if p==q or not area.covers(Point(p)) or not area.covers(Point(q)):continue
  if rail:tram.append([a,b,i,d,level])
  elif road:
   if t.get('access') not in ['private','no'] and t.get('motor_vehicle') not in ['no','private'] and h not in ['track'] and (level>=0 or (h in ('primary','secondary','trunk') and t.get('tunnel')=='yes')):segments.append([a,b,i,d,level,lanes,h=='service'])
  elif (level>=0 or under) and t.get('access') not in ['no','private']:walk.append([a,b,i,0,level,crossing])
for i,t in nt.items():
 p=Point(nodes[i])
 if not area.covers(p):continue
 h=t.get('highway','');r=t.get('railway','')
 st=name(t)
 if r=='subway_entrance' and bands:
  if st=='Палац «Україна»':st='Палац Україна'
  # Unnamed stairwell and lift nodes at the same concourses.
  lifts={1874537513:9,5288814395:13,2860383893:14,8838223033:15,5288856022:17,5288856876:17}
  if i in lifts:st=stationNames[lifts[i]]
 if not st and r=='subway_entrance' and bands:st={747746433:'Оболонь',5575923217:'Героїв Дніпра',5575923220:'Героїв Дніпра'}.get(i,'')
 k='metro' if r=='subway_entrance' and st in (stationNames if bands else stationNames[5:]) else 'stop' if r=='tram_stop' or h=='bus_stop' or t.get('public_transport')=='platform' else 'tree' if t.get('natural')=='tree' else 'bench' if t.get('amenity')=='bench' else 'lamp' if h=='street_lamp' else 'signal' if h=='traffic_signals' else 'cross' if h=='crossing' else None
 if t.get('entrance') not in [None,'no','emergency','exit','service'] and t.get('access')!='private':access.append(p)
 if k=='metro':entrances.append([i,*nodes[i],stationNames.index(st)])
 if bands and (k=='stop' or h in ('turning_circle','turning_loop') or t.get('public_transport')=='stop_position'):
  transit.append(['node',i,nodes[i],{k:t[k] for k in ('name','railway','highway','bus','trolleybus','tram','public_transport') if k in t}])
 if k=='bench':chairs.append(nodes[i])
 if bands and i==3760586760:
  poly('fountain',i,p.buffer(6,quad_segs=6),t)
 if k:emit(k,i,p,name(t),t.get('crossing',''))
# Two-metre routing raster, kept separately from exact polygon collision.
W,H=[math.ceil((B[i+2]-B[i])/2)+1 for i in [0,1]]
im=Image.new('L',(W,H),4);draw=ImageDraw.Draw(im)
def grid(p):return (round((p[0]-B[0])/2),round((p[1]-B[1])/2))
for a,b,*_ in segments:draw.line([grid(nodes[a]),grid(nodes[b])],fill=13,width=4)
for a,b,*_ in walk:draw.line([grid(nodes[a]),grid(nodes[b])],fill=1,width=2)
for g in houses:
 g=g.buffer(1.7,quad_segs=2)
 for a in getattr(g,'geoms',[g]):
  draw.polygon([grid(p) for p in a.exterior.coords],0)
  for ring in a.interiors:draw.polygon([grid(p) for p in ring.coords],4)
if bands:
 import numpy as np
 from scipy.ndimage import label
 arr=np.array(im)
 legal=Image.new('L',(W,H))
 for part in parts:ImageDraw.Draw(legal).polygon([grid(p) for p in part.exterior.coords],1)
 arr[np.array(legal)==0]=0
 regions,_=label(arr)
 def keep_components(regions):
  keep=[]
  for part in parts:
   x,y=grid(part.bounds);r,b=grid(part.bounds[2:])
   # Label counts in each surface component. Boundaries are separated by an inaccessible gap.
   z=regions[max(0,y):b+1,max(0,x):r+1]
   if part==parts[0]:z=regions
   keep.append(np.bincount(z.ravel())[1:].argmax()+1)
  return keep
 arr[~np.isin(regions,keep_components(regions))]=0
 im=Image.fromarray(arr)
def free(p):
 x,y=grid(p)
 return x>=0 and y>=0 and x<W and y<H and im.getpixel((x,y))
def landing(p):
 x,y=grid(p)
 return min(((i*2+B[0],j*2+B[1]) for i in range(x-24,x+25) for j in range(y-24,y+25) if free((i*2+B[0],j*2+B[1]))),key=lambda q:math.dist(q,p)+free(q)*.24,default=p)
exits=[[i,x,y,*landing((x,y)),st] for i,x,y,st in entrances]
shops=[]
if bands:
 for i,st,kind,title in [
  (10798905450,0,'market',''),(5770576294,0,'home','Під’їзд · Героїв Дніпра'),(5880846149,2,'market',''),
  (6334147699,2,'coffee',''),(6531697147,0,'market',''),(4326075512,4,'pharmacy',''),(5880942176,1,'home','Під’їзд · Мінська'),
  (3201649014,1,'mall','Dream Yellow'),(10589826636,1,'mall','Dream Berry'),(10031182968,3,'market',''),
  (11087510924,1,'pharmacy',''),(5517564229,3,'coffee',''),(5254768821,4,'market',''),
  (13050105977,7,'mall','Globus · 1 лінія'),(13063384075,7,'mall','Globus · 2 лінія'),
  (4693203833,7,'mall','ЦУМ'),(13794544489,8,'market','Бессарабський ринок'),
  (5046268323,7,'coffee',''),(9010630117,7,'coffee',''),(3052033862,7,'coffee',''),
  (741389846,7,'burger',''),(11952211052,7,'burger',''),(3052033859,7,'pharmacy',''),
  (11952212088,7,'pharmacy',''),(5926720193,7,'books',''),(4070091310,8,'books',''),
  (13981460170,10,'home','Під’їзд · Палац Україна'),(835335191,10,'market',''),
  (2022812752,11,'mall','Ocean Plaza'),(13094646055,17,'mall','Respublika Park'),
  (9034988066,9,'coffee',''),(7812628975,11,'pharmacy',''),(1427389255,12,'terminal','Центральний автовокзал'),
  (10393355275,12,'coffee',''),(14409458402,13,'market',''),(2931590574,13,'home','Під’їзд · Голосіїв'),
  (7795307388,14,'pharmacy',''),(8274581346,15,'coffee',''),(13128185687,15,'expo','ВДНГ · Павільйон 1'),
  (4239102431,15,'expo','ВДНГ · Павільйон 5'),(11165352994,15,'expo','ВДНГ · Павільйон 8'),
  (2440252975,16,'market',''),(1752584326,17,'home','Під’їзд · Теремки'),(8556175872,17,'books',''),
  ]:
  if i not in nodes:continue
  p=nodes[i];q=(596,1778) if i==5046268323 else landing(p)
  assert free(q),(i,p)
  shops.append([i,st,kind,title or name(nt[i]),*p,*q])
 for e in exits:assert free(e[3:5]),e

cafe=nodes.get(3359340193)
door=min(access,key=lambda p:p.distance(Point(cafe))) if cafe and access else None
def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
from itertools import groupby
mask=[v for val,group in groupby(im.tobytes()) for v in (val,len(list(group)))]
keys={n for e in segments+walk+tram for n in e[:2]}
net=dict(nodes={n:nodes[n] for n in sorted(keys)},roads=segments,paths=walk,rails=tram,restrictions=ban,lights=[n for n in keys if nt.get(n,{}).get('highway')=='traffic_signals' or nt.get(n,{}).get('crossing')=='traffic_signals'],cross=[n for n in keys if nt.get(n,{}).get('highway')=='crossing'],mask=mask,w=W,h=H)
meta=dict(origin=[lon,lat],units=[kx,ky],bounds=B,size=250,exits=exits,cafe=[door.x,door.y,*landing((door.x,door.y))] if door else None,labels=sorted(labels,key=lambda e:-e[-1]),counts=counts,keys=[str(a)+'_'+str(b) for a,b in chunks])
if bands:
 # Overlap includes the longest route generated by the local traffic simulator.
 def anchor(i):
  p=nodes[i]
  return [i,*p,*landing(p)]
 meta.update(bands=bands,outline=list(parts[0].exterior.coords),islands=[list(z.exterior.coords) for z in parts[1:]],districtAreas=districts,redAccess=[anchor(i) for i in [1302493955,1302493986,255368753,7625853987,7625853988,3080215266,3109221972,1328523810,1798189702,1798189704,2028869476,1291907347,1752257609,1752257612,1752257614,1752257621,1752257623,3077955119,1639203064,1639203096,1678902677,1678902688,1678902706,1678902723,1678902752,1678902753,1678902766,3767470666,3767470667,6520554562,6520554566,3130950720,3168330170,3168330171,3168330177,3168330179,3168330221,1727933858,1727933865,1727933898,3766794999,3881490422,3881585097,3924962610,3924962611,4134386725,500876931,1456227564,8935638795,1727184518,1727184531,1674619963,1727164864,1727164919,1011176934,1670473289,1727103251,1727103255,256370846,278878704,278878705,278878707,1152597360,1793734139,9872205231,9872205234,9876721734,9876721735,1322052816,1322052835,1322052848,1484941554,2917053647] if i in nodes],redDoors={1011176934: 32, 1670473289: 32, 1727103251: 32, 1727103255: 32, 256370846: 33, 278878704: 33, 278878705: 33, 278878707: 33, 1152597360: 33, 1793734139: 33, 9872205231: 34, 9872205234: 34, 9876721734: 34, 9876721735: 34, 1322052816: 35, 1322052835: 35, 1322052848: 35, 1484941554: 35, 2917053647: 35, 500876931: 29, 1456227564: 29, 8935638795: 29, 1727184518: 30, 1727184531: 30, 1674619963: 31, 1727164864: 31, 1727164919: 31, 1291907347: 25, 1752257609: 25, 1752257612: 25, 1752257614: 25, 1752257621: 25, 1752257623: 25, 3077955119: 26, 1639203064: 26, 1639203096: 26, 1678902677: 26, 1678902688: 26, 1678902706: 26, 1678902723: 26, 1678902752: 26, 1678902753: 26, 1678902766: 26, 3767470666: 26, 3767470667: 26, 6520554562: 26, 6520554566: 26, 3130950720: 27, 3168330170: 27, 3168330171: 27, 3168330177: 27, 3168330179: 27, 3168330221: 27, 1727933858: 28, 1727933865: 28, 1727933898: 28, 3766794999: 28, 3881490422: 28, 3881585097: 28, 3924962610: 28, 3924962611: 28, 4134386725: 28},area=area.area,previousArea=legacy.area,shops=shops,
  closed=[anchor(i) for i in [4621837155,1485646305,3916013414,10312790277] if i in nodes],
  passages=[[anchor(i) for i in group if i in nodes] for group in [
   [13050105977,13063384075],
   [1297629729,1297629734,1297629643,6189750092,1297629748],
   [1297629722,1297629750,1297629630,2667011149]]])
 if 3803423898 in nodes:
  def points(ids):return [nodes[n] for k in ids for n in ways[k][0]]
  from shapely.ops import linemerge
  def seq(ids):return list(linemerge([[nodes[n] for n in ways[k][0]] for k in ids]).coords)
  track=seq([160683803,160684852,23250627,160681152])
  if track[0][0]>track[-1][0]:track.reverse()
  banks=[seq(ids) for ids in ([120735924,120735950],[114929831,30053891,120735941,141119305])]
  for bank in banks:
   if bank[0][1]>bank[-1][1]:bank.reverse()
  water=make_valid(Polygon(banks[0]+banks[1][::-1])).intersection(box(2800,1910,4720,3190))
  bankLine=linemerge([linegeom(ways[k][0]) for k in (120735924,120735950)]).intersection(box(2320,2110,3720,3490))
  meta['crossing']=dict(bank=[list(bankLine.interpolate(m).coords[0]) for m in range(0,int(bankLine.length),6)],pair=[points([i]) for i in pair],tunnels=[points([i]) for i in tunnels],track=track,roads=[points([i]) for i in [23260778,37558185]],water=[list(g.exterior.coords) for g in getattr(water,'geoms',[water]) if g.area>1])
  if 3803636265 in nodes:
   route=[160681163,8742081,8742132,160674700,23240076,23240075,160674698,23386280,23386281,1475989912,1475989913,99693131,99693126,117430786,320848911]
   shore=seq([114929827,120735933])
   if shore[0][1]>shore[-1][1]:shore.reverse()
   bay=make_valid(Polygon(shore+points([549011117])[::-1])).intersection(box(4550,1740,5350,2150))
   meta['east']=dict(track=sorted(set(points(route))),rails=eastRail,yard=yard,roads=[points([i]) for i in [23278430,107288485]],water=[list(g.exterior.coords) for g in getattr(bay,'geoms',[bay]) if g.area>1])
 (out/'transit.json').write_text(compact(transit))
 # Tie navigation across overlapping strips to a shared accessible point.
 meta['gates']=[[landing((x,y-150)),landing((x,y+150))] for x,y in [(-1200,-6000),(-1200,-5000),(-1200,-4000),(-1200,-3000),(-1200,-2000),(-810,-1000),(857,1000),(505,2000),(90,3000),(180,4000),(397,5000),(650,6000),(110,7000),(-1680,8000),(-2440,9000),(-3350,10000),(-4360,11000)]]
 for j in range(min(-11,-math.floor(B[3]/1000)),max(7,math.ceil(-B[1]/1000))):
  mid=-1000*j
  lo=max(B[1],mid-(1650 if j>=0 else 650))
  hi=min(B[3],mid+(650 if j>0 else 1650))
  y0,y1=grid((0,lo))[1],grid((0,hi))[1]
  intersecting=[b for b in bands if b[3]>=lo and b[1]<=hi]
  x0=max(0,min(grid(b)[0] for b in intersecting)-1)
  x1=min(W,max(grid(b[2:])[0] for b in intersecting)+2)
  part=dict(w=x1-x0,h=y1-y0+1,top=B[1]+y0*2,left=B[0]+x0*2)
  part['mask']=[v for val,group in groupby(arr[y0:y1+1,x0:x1].tobytes()) for v in (val,len(list(group)))]
  keep=set()
  for k in ('roads','paths','rails'):
   part[k]=[e for e in net[k] if any(lo<=nodes[n][1]<=hi for n in e[:2])]
   keep.update(n for e in part[k] for n in e[:2])
  part.update(nodes={n:nodes[n] for n in sorted(keep)},lights=[n for n in net['lights'] if n in keep],cross=[n for n in net['cross'] if n in keep],restrictions=[a for a in ban if a[1] in keep])
  key='network'+(str(j) if j else '')
  (out/(key+'.js')).write_text('Podil.receive('+compact(key)+','+compact(part)+')')
if bands:
 from atlas import compile_city
 compile_city(out,meta,chunks,ways,nodes,nt,area,arr,grid,stationNames,sorted(metro),keep_components)
for (x,y),features in chunks.items():(out/f'{x}_{y}.js').write_text('Podil.receive('+compact(str(x)+'_'+str(y))+','+compact(features)+')',encoding='utf8')
if 418131087 in ways and 3803636265 in nodes and len(parts)==1:
 import hashlib
 from districts import island_water,approach_landscape
 meta['channelWater']=island_water(nodes,ways)
 meta["approachLandscape"]=approach_landscape(nodes,ways)
 meta['build']='E59-'+hashlib.sha256(compact(meta).encode()).hexdigest()[:10]
(out/'index.js').write_text('const osmIndex='+compact(meta),encoding='utf8')
if not bands:(out/'network.js').write_text('Podil.receive("network",'+compact(net)+')',encoding='utf8')
print(counts, len(chunks),len(tram),len(ban),meta['cafe'],meta['labels'][:6],exits)

