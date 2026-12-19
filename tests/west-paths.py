"""ROUTES=/tmp/routes.json node tests/urban.cjs && python3 tests/west-paths.py /tmp/routes.json"""
import json,sys
from pathlib import Path
from shapely import STRtree,make_valid
from shapely.geometry import Polygon,LineString
root=Path('dist/osm')
m=json.loads((root/'index.js').read_text().split('=',1)[1])
items={}
for k in m['keys']:
 if int(k.split('_')[0])>-10:continue
 for a in json.loads((root/(k+'.js')).read_text().split(',',1)[1][:-1]):
  if a[0] in ('house','water','rail','path'):items[a[0],a[1]]=a
obstacles=[make_valid(Polygon(a[2][0],a[2][1:])) for a in items.values() if a[0] in ('house','water')]
tree=STRtree(obstacles)
rails=[a for a in items.values() if a[0]=='rail']
railTree=STRtree([LineString(a[2]) for a in rails])
paths=[a for a in items.values() if a[0]=='path']
pathTree=STRtree([LineString(a[2]) for a in paths])
routes=json.load(open(sys.argv[1]))
assert len(routes)==42
for i,points in enumerate(routes):
 route=LineString(points)
 assert not len(tree.query(route,predicate='intersects')),i
 for j in railTree.query(route,predicate='intersects'):
  r=rails[j]
  p=route.intersection(LineString(r[2]))
  near=pathTree.query(p,predicate='dwithin',distance=5)
  assert r[6]!=0 or any(paths[k][6]!=0 for k in near),(i,r[1],p)
  print(i,'rail',r[1],r[6],p.wkt[:90],[(paths[k][1],paths[k][6]) for k in near][:8])
print('Checked',len(routes),'routes against',len(obstacles),'buildings and water polygons')
