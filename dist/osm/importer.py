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
nodes={};nt={};ways={};rels=[]
class Reader(osmium.SimpleHandler):
 def node(self,n):
  nodes[n.id]=xy(n.location.lon,n.location.lat)
  if n.tags:nt[n.id]=dict(n.tags)
 def way(self,w):ways[w.id]=([n.ref for n in w.nodes],dict(w.tags))
 def relation(self,r):
  if r.tags.get('type') in ['restriction','multipolygon']:rels.append((r.id,[(m.role,m.ref,m.type) for m in r.members],dict(r.tags)))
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
else:Reader().apply_file(osmium.io.File(str(src),'pbf' if src.suffix=='.pbf' else 'osm'))
B=tuple(map(float,sys.argv[3].split(","))) if len(sys.argv)>3 else (-662,-525,848,712.5);area=box(*B);chunks=collections.defaultdict(list);counts=collections.Counter()
name=lambda t:t.get('name:uk',t.get('name',''))
def emit(k,id,geom,*args):
 if geom.is_empty or not geom.intersects(area):return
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
def linegeom(ids):return LineString([nodes[i] for i in ids]) if len(ids)>1 and all(i in nodes for i in ids) else LineString()
houses=[];labels=[];access=[];segments=[];walk=[];tram=[];ban=[];used=set();entrances=[];chairs=[]
def poly(k,id,g,t):
 if not g.intersects(area):return
 for j,a in enumerate(getattr(g,'geoms',[g])):
  if not isinstance(a,Polygon) or a.is_empty:continue
  label=name(t)
  if label and (k=='campus' or 'Гостин' in label or 'Контрактова площа'==label):
   pt=a.representative_point();labels.append([label,pt.x,pt.y,a.area])
  if k in ['house','water']:houses.append(a)
  emit(k,str(id)+'/'+str(j),a,label,t.get('building',''),t.get('building:levels',''))
for i,m,t in rels:
 if t.get('restriction'):
  refs={r:v for r,v,k in m}
  if all(r in refs for r in ['from','via','to']) and ('via',refs['via'],'n') in m:ban.append([refs['from'],refs['via'],refs['to'],t['restriction']])
  continue
 k=typ(t)
 if not k:continue
 def rings(role):return unary_union(list(polygonize([linegeom(ways[v][0]) for r,v,_ in m if r==role and v in ways])))
 g=rings('outer').difference(rings('inner'))
 if g.is_empty:continue
 poly(k,'r'+str(i),g,t)
 used.update(v for r,v,_ in m if v in ways and typ(ways[v][1])==k)
for i,(ids,t) in ways.items():
 g=linegeom(ids)
 if g.is_empty or not g.intersects(area):continue
 k=typ(t)
 if k and ids[0]==ids[-1] and len(ids)>3:
  if i not in used:poly(k,i,make_valid(Polygon(g.coords)),t)
  continue
 h=t.get('highway','');rail=t.get('railway')=='tram'
 if not rail and h not in 'primary primary_link secondary secondary_link tertiary tertiary_link residential unclassified living_street service pedestrian footway path steps cycleway track'.split():continue
 if t.get('indoor')=='yes' or t.get('location')=='underground':continue
 road=h not in ['','footway','pedestrian','path','steps','cycleway']
 oneway=t.get('oneway','yes' if t.get('junction')=='roundabout' else 'no')
 d=-1 if oneway=='-1' else 1 if oneway in ['yes','1','true'] else 0
 level=int(t.get('layer',1 if 'bridge' in t else -1 if 'tunnel' in t else 0))
 try:lanes=max(1,int(t.get('lanes',1 if d or h=='service' else 2)))
 except:lanes=2
 kind='rail' if rail else 'road' if road else 'path'
 crossing=t.get('footway')=='crossing'
 emit(kind,i,g,name(t),lanes,d,level,h,crossing)
 for a,b in zip(ids,ids[1:]):
  p,q=nodes[a],nodes[b]
  if p==q or not area.covers(Point(p)) or not area.covers(Point(q)):continue
  if rail:tram.append([a,b,i,d,level])
  elif road:
   if t.get('access') not in ['private','no'] and t.get('motor_vehicle') not in ['no','private'] and h not in ['track'] and level>=0:segments.append([a,b,i,d,level,lanes,h=='service'])
  elif level>=0 and t.get('access') not in ['no','private']:walk.append([a,b,i,0,level,crossing])
for i,t in nt.items():
 p=Point(nodes[i])
 if not area.covers(p):continue
 h=t.get('highway','');r=t.get('railway','')
 k='metro' if r=='subway_entrance' and 'Контрактова' in name(t) else 'stop' if r=='tram_stop' or h=='bus_stop' or t.get('public_transport')=='platform' else 'tree' if t.get('natural')=='tree' else 'bench' if t.get('amenity')=='bench' else 'lamp' if h=='street_lamp' else 'signal' if h=='traffic_signals' else 'cross' if h=='crossing' else None
 if t.get('entrance') not in [None,'no','emergency','exit','service'] and t.get('access')!='private':access.append(p)
 if k=='metro':entrances.append([i,*nodes[i]])
 if k=='bench':chairs.append(nodes[i])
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
def free(p):
 x,y=grid(p)
 return x>=0 and y>=0 and x<W and y<H and im.getpixel((x,y))
def landing(p):
 x,y=grid(p)
 return min(((i*2+B[0],j*2+B[1]) for i in range(x-10,x+11) for j in range(y-10,y+11) if free((i*2+B[0],j*2+B[1]))),key=lambda q:math.dist(q,p)+free(q)*.24,default=p)
exits=[[i,x,y,*landing((x,y))] for i,x,y in entrances]
cafe=nodes.get(3359340193)
door=min(access,key=lambda p:p.distance(Point(cafe))) if cafe and access else None
def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
from itertools import groupby
mask=[v for val,group in groupby(im.tobytes()) for v in (val,len(list(group)))]
keys={n for e in segments+walk+tram for n in e[:2]}
net=dict(nodes={n:nodes[n] for n in sorted(keys)},roads=segments,paths=walk,rails=tram,restrictions=ban,lights=[n for n in keys if nt.get(n,{}).get('highway')=='traffic_signals' or nt.get(n,{}).get('crossing')=='traffic_signals'],cross=[n for n in keys if nt.get(n,{}).get('highway')=='crossing'],mask=mask,w=W,h=H)
meta=dict(origin=[lon,lat],units=[kx,ky],bounds=B,size=250,exits=exits,cafe=[door.x,door.y,*landing((door.x,door.y))] if door else None,labels=sorted(labels,key=lambda e:-e[-1]),counts=counts,keys=[str(a)+'_'+str(b) for a,b in chunks])
for (x,y),features in chunks.items():(out/f'{x}_{y}.js').write_text('Podil.receive('+compact(str(x)+'_'+str(y))+','+compact(features)+')',encoding='utf8')
(out/'index.js').write_text('const osmIndex='+compact(meta),encoding='utf8')
(out/'network.js').write_text('Podil.receive("network",'+compact(net)+')',encoding='utf8')
print(counts, len(chunks),len(tram),len(ban),meta['cafe'],meta['labels'][:6],exits)

