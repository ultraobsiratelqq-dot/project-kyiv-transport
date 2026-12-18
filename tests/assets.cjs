const {run}=require('./harness.cjs')
const assert=require('node:assert/strict'),fs=require('fs')
const html=fs.readFileSync('dist/index.html','utf8')
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size)
for(const [,file]of html.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g))assert(fs.existsSync('dist/'+file),file)
const samples=run('samples')
for(let i=0;i<36;i++)for(const type of ['arr','next']){
 const key=type+i,b=Buffer.from(samples[key],'base64')
 assert.equal(b.toString('ascii',0,4),'RIFF',key);assert.equal(b.toString('ascii',8,12),'WAVE',key)
 assert.equal(b.readUInt32LE(4)+8,b.length,key)
}
for(const key of ['arr32','arr33','arr34','arr35','next32','next33','next34','next35','route35','forestEnd']){
 const wav=Buffer.from(samples[key],'base64')
 assert.deepEqual([20,22,34].map(i=>wav.readUInt16LE(i)),[1,1,16])
 assert.equal(wav.readUInt32LE(24),22050)
 assert(wav.length>44100)
}
assert(samples.route31&&samples.eastEnd)
const m=run('osmIndex'),features=new Map()
for(const k of m.keys){
 const raw=fs.readFileSync('dist/osm/'+k+'.js','utf8')
 for(const record of JSON.parse(raw.slice(raw.indexOf(',')+1,-1))){
  const key=record[0]+record[1]
  if(features.has(key))assert.deepEqual(features.get(key),record,key)
  else features.set(key,record)
 }
}
const roads=new Set()
for(const r of features.values())if(r[0]==='road'&&r[3]){assert(!/[ыъэёa-z]/i.test(r[3].replace(/ [IVXLCDM]+$/,'')),r[3]);roads.add(r[3])}
const onMap=new Set(run("KyivAtlas.vector.filter(v=>v[0]==='road').map(v=>v[1])"))
const missing=[...roads].filter(name=>!onMap.has(name))
assert.deepEqual(missing,[])
assert.equal(run('KyivAtlas.centers.length'),18)
assert(run('KyivAtlas.rails.every(direction=>direction.length===17)'))
console.log('PASS',ids.length,'ids, 72 WAV,',m.keys.length,'chunks,',roads.size,'road names,',features.size,'features')
