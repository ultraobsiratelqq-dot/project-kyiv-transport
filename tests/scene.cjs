// Run from the repository root with @napi-rs/canvas. Browser UI and audio are stubbed.
const vm=require('vm'),fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas')
const nodes={},noop=()=>{},el=()=>Object.assign(createCanvas(1000,620),{clientWidth:1000,clientHeight:620,previousElementSibling:{},value:50,style:{},dataset:{},addEventListener:noop,setAttribute:noop,add:noop,append:noop,appendChild:noop,replaceChildren:noop,remove:noop,querySelector:()=>({}),querySelectorAll:()=>[],classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({width:1000,height:620})})
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const ctx=vm.createContext({console,performance,Path2D,Option:class{},Image:class{},localStorage:{getItem:()=>null},addEventListener:noop,devicePixelRatio:1,matchMedia:()=>({matches:false}),setTimeout:noop,requestAnimationFrame:noop,document:{createElement:el,body:el(),getElementById:id=>nodes[id]??=el(),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,head:{append(t){vm.runInContext(read(t.src),ctx);t.onload()}}}})
ctx.window=ctx
for(const [,f]of read('index.html').matchAll(/script src="([^"]+)"/g))vm.runInContext(read(f),ctx,{filename:f})
for(const mobile of [false,true]){
 if(mobile){nodes.world.clientWidth=390;nodes.world.clientHeight=740}
 vm.runInContext("size();$('podilStart').onclick();for(let i=0;i<30;i++){update(.03);draw(.03)};console.log(width,Podil.ready,stations.length,Podil.list.length)",ctx)
 fs.writeFileSync('/tmp/game'+mobile+'.jpg',nodes.world.toBuffer('image/jpeg'))
}
vm.runInContext(`
for(let i=0;i<18;i++){
 station=i;ride=null;enter('platform',0,165);update(.03);draw(.03)
 enter('hall',0,345);update(.03);draw(.03)
}
console.log("18 halls and platforms")
$('podilStart').onclick()
daySeconds=43200;enter('street',...Podil.coffee);update(.03);draw(.03);Podil.action()[1]()
for(let j=0;j<90;j++){update(.03);draw(.03)}
if(zone!=="inside")throw Error("cafe");console.log(zone)
`,ctx)
