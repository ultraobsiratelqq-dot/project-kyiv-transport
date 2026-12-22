const {run}=require('./harness.cjs')
run(`
size()
{
const g=document.createElement('canvas').getContext('2d')
let checked=0
for(const [x,y] of osmIndex.outline.filter((p,i)=>i%41===0).concat([[4910,1956],[3638,2504],[4266,1954],[3096,2772]])){
 const path=KyivGeo.visibleBoundary(x-70,y-50,x+70,y+50)
 for(let i=-65;i<70;i+=13)for(let j=-47;j<48;j+=11){
  const [u,v]=KyivGeo.world([x+i+.38,y+j+.67])
  assert.equal(g.isPointInPath(path,u,v),g.isPointInPath(KyivGeo.boundary,u,v),JSON.stringify({x,y,i,j}))
  checked++
 }
}
console.log('PASS',checked,'clip samples')
}
`)
