"""Audit duplicate chunk identities before reusing resident vector geometry."""
import glob, json, re
seen={}
copies=0
for path in glob.glob('dist/osm/*_*.js'):
    if not re.search(r'/-?\d+_-?\d+.js$',path):
        continue
    text=open(path,encoding='utf8').read()
    for feature in json.loads(text[text.index('['):text.rindex(']')+1]):
        k=tuple(feature[:2])
        if k in seen:
            assert seen[k]==feature, (k,path)
            copies+=1
        else:
            seen[k]=feature
assert copies>0
print('Unique',len(seen),'identical references',copies)
