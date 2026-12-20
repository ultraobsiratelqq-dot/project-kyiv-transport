"""Plan the game's common coverage in local metres before emitting any scene tiles."""
import math
from shapely import make_valid, prepare, STRtree
from shapely.geometry import LineString, MultiLineString, Polygon, box, Point
from shapely.ops import unary_union, polygonize, linemerge

def waterfront(ways,nodes):
 # Western bank of relation 66398. The closing edge is outside the playable footprint.
 shore=linemerge([[nodes[n] for n in ways[k][0]] for k in (1520718734,1520718735,1228847812,120735924)])
 pts=list(shore.coords)
 if pts[0][1]>pts[-1][1]:pts.reverse()
 return make_valid(Polygon(pts+[(4000,pts[-1][1]),(4000,pts[0][1])]))

def footprint(legacy, corridors, ways, nodes, available, river, relations):
 # Union all lines before deduplicating and clipping, including future corridors.
 tracks=MultiLineString([[nodes[n] for n in ways[i][0]] for ids in corridors for i in sorted(ids) if i in ways and ways[i][1].get('railway')=='subway'])
 core=tracks.buffer(715).union(legacy)
 limit=tracks.buffer(910).union(legacy.buffer(95)).intersection(available)
 assert available.buffer(.01).covers(core),'missing OSM extracts'
 # Keep a visible strip of the Dnipro, without extending onto the opposite bank.
 core=core.difference(river.buffer(-90)).union(legacy)
 roads=[]; parcels=[];junctions={}
 for ids,t in ways.values():
  if len(ids)<2:continue
  kind=t.get('highway')
  if kind in ('residential','unclassified','tertiary','secondary','primary','trunk','living_street') and t.get('layer','0')=='0':
   roads.append(LineString([nodes[n] for n in ids]))
   for n in ids:junctions[n]=junctions.get(n,0)+1
  if len(ids)>3 and ids[0]==ids[-1] and (t.get('building') or t.get('leisure')=='playground' or t.get('amenity')=='parking' or t.get('landuse')=='residential'):
   p=make_valid(Polygon([nodes[n] for n in ids]))
   if p.area and (t.get('building') or p.area<150000):parcels.append(p)
 for i,m,t in relations:
  if not t.get('building'):continue
  outlines=[LineString([nodes[n] for n in ways[j][0]]) for role,j,k in m if role=='outer' and j in ways and len(ways[j][0])>1]
  parcels.extend(polygonize(outlines))
 blocks=list(polygonize(unary_union(roads)))
 prepare(core);prepare(limit)
 additions=[]
 for p in blocks:
  if p.area>350000 or not p.intersects(core.boundary) or not limit.covers(p):continue
  if p.intersection(core).area>p.area*.32:additions.append(p)
 area=unary_union([core,*additions]).buffer(19).intersection(limit)
 # Complete edge parcels, junctions and roofs, even when a newly added parcel touches another.
 parts=parcels+[Point(nodes[i]).buffer(21,quad_segs=4) for i,n in junctions.items() if n>=2]
 tree=STRtree(parts)
 for _ in range(8):
  more=[]
  for j in tree.query(area.boundary,predicate='intersects'):
   p=parts[j]
   if not area.covers(p) and limit.covers(p):more.append(p.buffer(3,quad_segs=2))
  if not more:break
  area=unary_union([area,*more])
 area=Polygon(area.exterior).simplify(.4).union(legacy)
 # Finish any adjacent building components without cutting a facade.
 roofs=[p for p in parcels if p.area<120000]
 tree=STRtree(roofs)
 for _ in range(60):
  edges=[roofs[j] for j in tree.query(area.boundary,predicate='intersects') if not area.covers(roofs[j]) and available.covers(roofs[j])]
  if not edges:break
  area=Polygon(unary_union([area,*[p.buffer(1.25,quad_segs=2) for p in edges]]).exterior)
 assert area.buffer(.001).covers(legacy)
 assert area.difference(available).area<1, 'Additional boundary extract needed'
 area=area.intersection(available)
 assert area.covers(legacy)
 assert area.geom_type=='Polygon' and not area.interiors
 return area

def network_extents(area):
 x,y,r,b=area.bounds
 limits=(math.floor(x/2)*2,math.floor(y/2)*2,math.ceil(r/2)*2,math.ceil(b/2)*2)
 bands=[]
 for t in range(limits[1],limits[3],100):
  bands.append(area.intersection(box(x-1,t,r+1,t+100)).bounds)
 return limits,bands

def station_districts(base,ways,nodes,relations,available,xy):
 # Entrance-centred catchments. Complete roofs touching either boundary, including relation members.
 from shapely.geometry import MultiPolygon
 circles=[Point(nodes[i]).buffer(r,quad_segs=24) for i,r in [(1302493986,315),(255368753,310),(3806396836,388),(3806407690,355),(3806424761,358),(3806440513,355),(10726245823,375),(3806462121,345),(3806504759,365),(3804612585,338),(3804139642,345),(3803423898,365),(3803383803,340),(3803601761,355),(3803615569,300),(3803636265,330)] if i in nodes]
 roofs=[];landmarks={}
 for osm_id,(ids,t) in ways.items():
  if not t.get('building') or len(ids)<4 or ids[0]!=ids[-1]:continue
  if not all(i in nodes for i in ids):continue
  x,y=nodes[ids[0]]
  if not ((1600<x<10000 and -600<y<3300) or (-3700<x<2950 and 900<y<3900) or (-12600<x<-2220 and -1050<y<2700)):continue
  geom=make_valid(Polygon([nodes[i] for i in ids]))
  if geom.area:roofs.append(geom)
  if osm_id==150632557:landmarks[3]=geom
 for osm_id,members,t in relations:
  if t.get('building'):
   members_geo=list(polygonize([LineString([nodes[i] for i in ways[k][0]]) for role,k,kind in members if k in ways and role=='outer' and len(ways[k][0])>1]))
   roofs.extend(members_geo)
   if osm_id==189398:landmarks[2]=unary_union(members_geo)
 for i,p in enumerate(circles):
  # Keep a walkable apron around the two long landmark buildings at the edge.
  if i in landmarks:
   landmark=landmarks[i]
   p=p.union(landmark.buffer(80).intersection(p.buffer(102)))
  for _ in range(32):
   extra=[z for z in roofs if p.intersects(z) and not p.covers(z)]
   if not extra:break
   p=Polygon(unary_union([p]+[z.buffer(1.5,quad_segs=2) for z in extra]).exterior)
  if i in (10,11):
   # Land on the right bank and Venetian island, including the channel to the north.
   shore=[120735924,120735950] if i==10 else [114929831,30053891,120735941,141119305]
   path=list(linemerge([[nodes[n] for n in ways[k][0]] for k in shore]).coords)
   edge=0 if i==10 else 6000
   land=make_valid(Polygon(path+[(edge,path[-1][1]),(edge,path[0][1])]))
   zone=p.intersection(land.buffer(-2))
   p=max(getattr(zone,'geoms',[zone]),key=lambda v:v.area)
  assert available.covers(p),(p.bounds,p.difference(available).bounds)
  circles[i]=p
 if len(circles)==16:
  west=LineString([nodes[i] for i in (3806396836,3806407690,3806424761,3806440513,10726245823,3806462121,3806504759)])
  zone=unary_union([*circles[2:9],west.buffer(715).intersection(available.buffer(-3))])
  tree=STRtree(roofs)
  for _ in range(60):
   add=[roofs[j].buffer(1.5) for j in tree.query(zone.boundary,predicate='intersects') if not zone.covers(roofs[j]) and available.covers(roofs[j].buffer(1.5))]
   if not add:break
   zone=unary_union([zone,*add])
  circles[2:9]=[Polygon(zone.exterior)]
 # Join only the western and central catchments. Keep a gap before Dnipro.
 if len(circles)==10:
  central_axis=[xy(a,b) for a,b in [(30.466127,50.4507932),(30.489635,50.441217),(30.503871,50.442834),(30.515876,50.44474),(30.524961,50.447256),(30.5454331,50.4444878)]]
  spine=LineString(central_axis)
  limit=available.buffer(-1).intersection(box(-3840,900,2670,3920))
  central=spine.buffer(715).union(box(414,2530,1190,3070)).intersection(limit)
  surface=unary_union([base,*circles[:4],central])
  assert surface.geom_type=='Polygon'
  tree=STRtree(roofs)
  for _ in range(60):
   add=[roofs[j].buffer(1.3,quad_segs=3) for j in tree.query(surface.boundary,predicate='intersects') if -3650<roofs[j].centroid.x<2740 and 950<roofs[j].centroid.y<3800 and not surface.covers(roofs[j]) and roofs[j].bounds[2]<2740 and available.covers(roofs[j].buffer(1.3))]
   if not add:break
   surface=unary_union([surface,*add])
  surface=Polygon(surface.exterior)
  assert available.buffer(.01).covers(surface)
  return MultiPolygon([surface,*sorted(circles[4:],key=lambda p:-p.area)]),[surface.area,*[z.area for z in circles[4:]]]
 result=unary_union([base,*circles])
 parts=sorted(result.geoms,key=lambda z:-z.area)
 assert len(parts)==len(circles)
 merged=MultiPolygon([Polygon(z.exterior) for z in parts])
 return merged,[round(z.area,2) for z in circles]
