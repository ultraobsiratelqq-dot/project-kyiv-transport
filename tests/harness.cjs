// Run from the repository root with @napi-rs/canvas. Browser UI and audio are stubbed.
const vm=require('vm'),fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas')
function boot(storage=new Map()){
const nodes={},noop=()=>{},el=()=>Object.assign(createCanvas(1000,620),{clientWidth:1000,clientHeight:620,previousElementSibling:{},value:50,style:{},dataset:{},addEventListener:noop,setAttribute:noop,add:noop,append:noop,appendChild:noop,replaceChildren:noop,remove:noop,querySelector:()=>({}),querySelectorAll:()=>[],classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({width:1000,height:620})})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const ctx=vm.createContext({confirm:()=>true,console,performance,Path2D,Option:class{},Image:class{},atob,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},addEventListener:noop,devicePixelRatio:1,matchMedia:()=>({matches:false}),setTimeout:noop,requestAnimationFrame:noop,document:{createElement:el,body:el(),getElementById:id=>nodes[id]??=el(),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,head:{append(t){vm.runInContext(read(t.src),ctx);t.onload()}}}})
ctx.window=ctx
for(const [,tag,id] of read('index.html').matchAll(/(<input[^>]+id="(pref-[^"]+)"[^>]*>)/g)){
 const input=ctx.document.getElementById(id)
 for(const [,attr,value] of tag.matchAll(/(min|max|step|value)="([^"]+)"/g))input[attr]=value
}
for(const [,f]of read('index.html').matchAll(/script src="([^"]+)"/g))vm.runInContext(read(f),ctx,{filename:f})
ctx.assert=require('node:assert/strict')
return {ctx,nodes,run:s=>vm.runInContext(s,ctx)}
}
module.exports={boot,...boot()}
