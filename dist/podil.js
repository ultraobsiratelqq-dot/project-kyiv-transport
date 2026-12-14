const shops=['КНИГАРНЯ','КАВ’ЯРНЯ','ПЕКАРНЯ','КВІТИ','МАЙСТЕРНЯ','ГАЛЕРЕЯ']
const facades=['#c98e65','#729596','#c59b75','#a46751','#8c9da7','#cbab77']
function building(w,h,i){
 const a=-w/2,b=-h/2,paint=facades[i%facades.length]
 rect(a,b,w,h,ink);rect(a+4,b+4,w-8,h-8,paint)
 const roof=h-142
 rect(a+3,b+3,w-6,roof,'#435765')
 for(let j=12;j<w-15;j+=24)rect(a+j,b+4,3,roof-4,'#586e78')
 rect(a+10,b+12,w-20,7,'#72878b')
 for(let j=34;j<w-50;j+=136){
  rect(a+j,b+22,48,34,'#304554');rect(a+j-4,b+17,46,32,steel)
  for(let l=0;l<4;l++)rect(a+j+3,b+22+l*6,31,3,'#455a61')
 }
 rect(a,b+roof,w,10,'#f1e4c8')
 for(let j=16;j<w-48;j+=52){
  rect(a+j,-b-120,37,44,'#e6d9bb');rect(a+j+4,-b-116,29,36,'#35566a')
  rect(a+j+18,-b-116,2,36,'#cebfa9')
  rect(a+j,-b-57,37,48,'#294a59');rect(a+j+4,-b-54,29,38,'#e9bf7e')
 }
 for(let j=5;j<w-16;j+=14)rect(a+j,-b-69,14,16,j%28===5?'#faf0ce':'#a44b39')
 rect(-31,-b-60,62,60,ink);rect(-26,-b-53,52,48,'#547282');rect(-2,-b-53,4,48,ink)
 plaque(0,-b-66,160,shops[i%shops.length])
}
