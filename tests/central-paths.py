"""ROUTES=/tmp/routes.json node tests/central.cjs && python3 tests/central-paths.py /tmp/routes.json"""
import json,sys
from pathlib import Path
from shapely import STRtree,make_valid
from shapely.geometry import Polygon,LineString,MultiLineString,Point
root=Path('dist/osm')
m=json.loads((root/'index.js').read_text().split('=',1)[1])
items={}
for k in m['keys']:
 for a in json.loads((root/(k+'.js')).read_text().split(',',1)[1][:-1]):
  if a[0] in ('house','water','rail','path'):items[a[0],a[1]]=a
obstacles=[make_valid(Polygon(a[2][0],a[2][1:])) for a in items.values() if a[0] in ('house','water')]
tree=STRtree(obstacles)
rails=[a for a in items.values() if a[0]=='rail' and a[7]=='rail']
railTree=STRtree([LineString(a[2]) for a in rails])
paths=[a for a in items.values() if a[0]=='path']
pathTree=STRtree([LineString(a[2]) for a in paths])
routes=json.load(open(sys.argv[1]))
assert len(routes)==(45 if '--east' in sys.argv else 55)
crossings=STRtree([Point(x) for x in m['stationCrossings']])
for i,points in enumerate(routes):
 route=MultiLineString([(a[:2],b[:2]) for a,b in zip(points,points[1:]) if not b[2] and a[:2]!=b[:2]])
 assert not len(tree.query(route,predicate='intersects')),i
 for j in railTree.query(route,predicate='intersects'):
  r=rails[j]
  p=route.intersection(LineString(r[2]))
  near=pathTree.query(p,predicate='dwithin',distance=5)
  for pt in getattr(p,'geoms',[p]):
   assert r[6]!=0 or len(crossings.query(pt,predicate='dwithin',distance=5.5)) or any(paths[k][6]!=0 and LineString(paths[k][2]).distance(pt)<5 for k in near),(i,r[1],pt)
  print(i,'rail',r[1],r[6],p.wkt[:90],[(paths[k][1],paths[k][6]) for k in near][:8])
print('Checked',len(routes),'routes against',len(obstacles),'buildings and water polygons')
if '--east' in sys.argv:
 from shapely.ops import unary_union
 for points,layer,w in zip(routes,['crossing','east'],[418131087,43202195]):
  deck=items['path',str(w)]
  assert deck[6]==1
  river=unary_union([Polygon(p) for p in m[layer]['water']])
  over=LineString([p[:2] for p in points]).intersection(river)
  assert over.length>150 and LineString(deck[2]).buffer(3.2).covers(over),w
  print('Elevated sidewalk',w,'within deck',round(over.length,1))
