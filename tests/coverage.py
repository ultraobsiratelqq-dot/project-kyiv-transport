"""Audit the new footprint and OSM IDs. Optional second path: prior osm folder."""
import sys,json,collections
from pathlib import Path
from shapely import prepare,STRtree,make_valid
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
def load(p):
 m=json.loads((p/'index.js').read_text().split('=',1)[1])
 rows={}
 for k in m['keys']:
  for r in json.loads((p/(k+'.js')).read_text().split(',',1)[1][:-1]):
   rows[(r[0],r[1])]=r
 return m,rows
path=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/osm')
m,rows=load(path)
atlas=json.loads((path/'atlas.js').read_text().split('=',1)[1])
area=unary_union([Polygon(r) for r in [m['outline'],*m.get('islands',[])]])
assert area.is_valid and abs(m['area']-area.area)<.01
prepare(area)
print('surface',area.area,'chunks',len(m['keys']),'objects',len(rows),collections.Counter(k for k,i in rows))
print('vector',len(atlas['vector']),collections.Counter(v[0] for v in atlas['vector']))
print('street names',len({a[3] for a in rows.values() if a[0]=='road' and a[3]}))
print('station edge metres',*[round(Point(p).distance(area.boundary)) for p in atlas['centers']])
assert all(Point(p).distance(area.boundary)>(300 if i==6 else 500) and area.covers(Point(p)) for i,p in enumerate(atlas['centers']))
if len(sys.argv)>2:
 prev,old=load(Path(sys.argv[2]))
 legacy=unary_union([Polygon(r) for r in [prev['outline'],*prev.get('islands',[])]]) if 'outline' in prev else unary_union([box(*b) for b in prev['bands']])
 assert legacy.difference(area).area<.01
 print('old',legacy.area,len(old),'added',len(rows.keys()-old.keys()),'retired',collections.Counter(k for k,i in old.keys()-rows.keys()))
 print('area increase',round(100*(area.area/legacy.area-1),2))
 print('lost roofs',[i for k,i in old.keys()-rows.keys() if k=='house'][:15])
 print('entrances',len(m['exits']),'moved',len([e for e in m['exits'] if e not in prev['exits']]))
 print('new at stations',*[round(Point(p).buffer(950).intersection(area.difference(legacy)).area/1e6,3) for p in atlas['centers']])
 assert all(any(e[0]==t[0] for e in m['exits']) for t in prev['exits'])
 assert [s[0] for s in prev['shops']]==[s[0] for s in m['shops'][:len(prev['shops'])]]
roofs={i:make_valid(Polygon(a[2][0],a[2][1:])) for (k,i),a in rows.items() if k=='house'}
cuts=[(i,round(g.area),round(g.difference(area).area)) for i,g in roofs.items() if not area.covers(g) and g.difference(area).area>.01]
print('cut roofs',len(cuts),cuts[:14])
p=list(roofs.values());idx=STRtree(p)
over=[(i,j) for i,x in enumerate(p) for j in idx.query(x) if i>j and x.intersection(p[j]).area>4]
print('overlapping roofs > 4 m²',len(over))
assert not cuts and not over
