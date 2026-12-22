"""Usage: python3 tests/corridor.py dist/osm previous/dist/osm"""
from pathlib import Path
import sys,json,collections,math
from shapely.geometry import Polygon
def read(root):
 index=json.loads((root/'index.js').read_text().split('=',1)[1])
 features={}
 for k in index['keys']:
  for row in json.loads((root/(k+'.js')).read_text().split(',',1)[1][:-1]):
   key=(row[0],row[1])
   if key in features:assert features[key]==row
   features[key]=row
 edges={t:set() for t in ('roads','paths','rails')}
 nodes={}
 for f in root.glob('network*.js'):
  net=json.loads(f.read_text().split(',',1)[1][:-1])
  nodes.update({int(k):p for k,p in net['nodes'].items()})
  for t in edges:edges[t].update(map(tuple,net[t]))
 streets={row[3] for row in features.values() if row[0]=='road' and row[3]}
 print(root,len(features),len(streets),{k:len(v) for k,v in edges.items()},index['counts']['stop'])
 return index,features,edges,nodes,streets
meta,rows,edges,pts,streets=read(Path(sys.argv[1]))
old,before,previous,unused,former=read(Path(sys.argv[2]))
for key in ('exits','redAccess','shops'):assert old[key]==meta[key][:len(old[key])],key
for t in edges:print(t,'added',len(edges[t]-previous[t]),'retired',len(previous[t]-edges[t]))
print('new street names',len(streets-former),'retired',former-streets)
print('retired base ids',collections.Counter(k for k,i in {(k,i.split('/')[0]) for k,i in before}-{(k,i.split('/')[0]) for k,i in rows}))
assert all(key in rows for key in before if key[0] in ('house','road','path'))
print('reordered roof vertices',sum(row[2]!=rows[key][2] for key,row in before.items() if key[0]=='house'))
for key,row in before.items():
 if key[0]=="house" and row[2]!=rows[key][2]:
  a,b=[Polygon(k[2][0],k[2][1:]) for k in (row,rows[key])]
  assert a.symmetric_difference(b).area<.001
  print(key,a.bounds,b.bounds,a.symmetric_difference(b).area)
for n in [23694675,151583167,579231083,146488012]:
 r=rows['house',str(n)+'/0'];p=Polygon(r[2][0])
 print(n,p.centroid.coords[:],p.minimum_rotated_rectangle.exterior.coords[:3])
print(sorted(s for s in streets if any(a in s for a in ('Берестей','Чорноба','Паллад','Вернад','Кричев','Святошин','Гетьмана','Довженка','Єфрем','Щербак','Політехн','Дегтяр'))))
graph=collections.defaultdict(set)
for u,v,osm,d,*_ in edges['roads']:
 if d>=0:graph[u].add(v)
 if d<=0:graph[v].add(u)
# Reach public road junctions close to each station in both directions.
meta['redDoors'].update(dict(zip(map(str,[7625853987,7625853988,3080215266,3109221972,1328523810,1798189702,1798189704,2028869476]),[22,22,23,23,24,24,24,24])))
portals=[(i,x,y) for i,x,y,*_ in meta['redAccess'] if 22<=meta['redDoors'].get(str(i),0)<=28]
for reverse in (False,True):
 root=min(graph,key=lambda n:math.dist(pts[n],(-11300,0) if reverse else (-3500,1700)))
 seen={root};q=[root]
 for n in q:
  for v in graph.get(n,()):
   if v not in seen:seen.add(v);q.append(v)
 gaps={st:min(math.dist(pts[n],(x,y)) for n in seen for i,x,y in portals if meta['redDoors'][str(i)]==st) for st in range(22,29)}
 print('Road reach',len(seen),[round(x) for x in gaps.values()])
 assert max(gaps.values())<200

# Compare the eastern, directed road component around all four mainland hubs.
from shapely.geometry import LineString,Point
for reverse in (False,True):
 root=min(graph,key=lambda n:math.dist(pts[n],(9260,135) if reverse else (5860,1540)))
 seen={root};q=[root]
 for n in q:
  for v in graph.get(n,()):
   if v not in seen:seen.add(v);q.append(v)
 gaps=[min(math.dist(pts[n],(x,y)) for n in seen) for x,y in [(5887,1555),(6927,1101),(8165,662),(9275,120),(8006,3316)]]
 print('East road reach',len(seen),[round(x) for x in gaps])
 assert max(gaps)<200
assert any(id==32488744 and level>0 for a,b,id,d,level,*_ in edges['roads'])
assert any(k=='road' and 'Солов' in a[3] for (k,i),a in rows.items())
assert all(i in rows for i in [('park','163735324/0'),('house','45041666/0')])
