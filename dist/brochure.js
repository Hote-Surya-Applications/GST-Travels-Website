// The itinerary as a PDF in the look of the site. It is made in the visitor's browser: nothing is sent anywhere.
// Part 1 writes PDF files (fonts, drawings, photos, links). Part 2 is the design: cover, days, price, saved places.
// The drawings, maps and fonts come from brochure-data.js (templates/brochure.py). The trips and places are in main.js and places.js.
// itineraryPDF(route, own): route = number of the trip or -1. own = true: with the visitor's dates, travellers and saved places.
const itineraryPDF=(()=>{
// ============================ Part 1: the PDF writer ============================
const W=595.28,H=841.89
const f2=v=>(Math.round(v*100)/100).toString()
const latin=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255)
async function pack(bytes){ // smaller, where the browser can
 if(!window.CompressionStream)return null
 try{return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())}catch{return null}
}
/** Reads what the PDF must know about a TrueType font: which glyph a character has and how wide it is. */
function readFont(b64){
 const bytes=latin(atob(b64)),v=new DataView(bytes.buffer),t={}
 for(let i=0,n=v.getUint16(4);i<n;i++){const p=12+i*16;t[String.fromCharCode(...bytes.slice(p,p+4))]=v.getUint32(p+8)}
 const em=v.getUint16(t.head+18),box=[36,38,40,42].map(o=>v.getInt16(t.head+o)*1000/em),count=v.getUint16(t.hhea+34),glyphs=v.getUint16(t.maxp+4)
 const wide=g=>v.getUint16(t.hmtx+Math.min(g,count-1)*4)*1000/em,map=new Map
 for(let i=0,n=v.getUint16(t.cmap+2);i<n;i++){
  const p=t.cmap+v.getUint32(t.cmap+4+i*8+4);if(v.getUint16(p)!==4)continue
  const segs=v.getUint16(p+6)/2,end=p+14,first=end+segs*2+2,delta=first+segs*2,range=delta+segs*2
  for(let s=0;s<segs;s++)for(let c=v.getUint16(first+s*2),z=v.getUint16(end+s*2);c<=z&&c<65535;c++){
   const r=v.getUint16(range+s*2);let g=r?v.getUint16(range+s*2+r+(c-v.getUint16(first+s*2))*2):c
   if(g||!r)g=g+v.getInt16(delta+s*2)&65535
   if(g)map.set(c,g)
  }
  break
 }
 return{bytes,box,up:v.getInt16(t.hhea+4)*1000/em,down:v.getInt16(t.hhea+6)*1000/em,glyphs,wide,map,used:new Map}
}
function writer(fonts,title){
 const objects=[],pages=[],photos=[]
 let out,links
 const add=o=>objects.push(o)
 const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>f2(v/255)).join(' ')}
 // every letter in the first font that has it: the rupee sign is only in DM Sans
 const runs=(s,font)=>{const list=[];for(const ch of s){const c=ch.codePointAt(0),use=fonts[font].map.has(c)?font:fonts.bold.map.has(c)?'bold':null;if(!use)continue;const l=list[list.length-1];l&&l[0]===use?l[1].push(c):list.push([use,[c]])}return list}
 const measure=(s,size,font,gap=0)=>runs(s,font).reduce((n,[f,cs])=>n+cs.reduce((m,c)=>m+fonts[f].wide(fonts[f].map.get(c))*size/1000+gap,0),0)
 const round=(x,y,w,h,r)=>{const k=r*.4477;return r?`${f2(x+r)} ${f2(y)} m ${f2(x+w-r)} ${f2(y)} l ${f2(x+w-k)} ${f2(y)} ${f2(x+w)} ${f2(y+k)} ${f2(x+w)} ${f2(y+r)} c ${f2(x+w)} ${f2(y+h-r)} l ${f2(x+w)} ${f2(y+h-k)} ${f2(x+w-k)} ${f2(y+h)} ${f2(x+w-r)} ${f2(y+h)} c ${f2(x+r)} ${f2(y+h)} l ${f2(x+k)} ${f2(y+h)} ${f2(x)} ${f2(y+h-k)} ${f2(x)} ${f2(y+h-r)} c ${f2(x)} ${f2(y+r)} l ${f2(x)} ${f2(y+k)} ${f2(x+k)} ${f2(y)} ${f2(x+r)} ${f2(y)} c h`:`${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)} re`}
 const pen={
  page(){out=[`1 0 0 -1 0 ${H} cm`];links=[];pages.push({out,links})}, // from here y counts down from the top
  measure,
  rect(x,y,w,h,colour,r=0){out.push(hex(colour)+' rg',round(x,y,w,h,r),'f')},
  frame(x,y,w,h,colour,width,r=0){out.push(hex(colour)+' RG',f2(width)+' w',round(x,y,w,h,r),'S')},
  path(d,colour,width=0){out.push(hex(colour)+(width?' RG 1 J 1 j '+f2(width)+' w':' rg'),d,width?'S':'f')},
  inside(shape,draw){out.push('q',shape,'W n');draw();out.push('Q')},
  moved(x,y,sx,sy,draw){out.push('q',`${f2(sx)==='0'?sx:sx.toFixed(4)} 0 0 ${sy.toFixed(4)} ${f2(x)} ${f2(y)} cm`);draw();out.push('Q')},
  tilted(x,y,deg,draw){const a=deg*Math.PI/180,c=Math.cos(a).toFixed(4),s=Math.sin(a).toFixed(4);out.push('q',`${c} ${s} ${-s} ${c} ${f2(x)} ${f2(y)} cm`);draw();out.push('Q')},
  dash(x1,y,x2,colour,width,on,off){out.push('q',hex(colour)+' RG',f2(width)+' w',`[${on} ${off}] 0 d`,`${f2(x1)} ${f2(y)} m ${f2(x2)} ${f2(y)} l S`,'Q')},
  /** y is the line the letters stand on */
  text(s,x,y,size,font,colour,gap=0){
   out.push('BT',hex(colour)+' rg',f2(gap)+' Tc')
   for(const[f,cs]of runs(s,font)){
    const F=fonts[f];let codes='',w=0
    for(const c of cs){const g=F.map.get(c);F.used.set(g,c);codes+=g.toString(16).padStart(4,'0');w+=F.wide(g)*size/1000+gap}
    out.push(`/${f} ${f2(size)} Tf 1 0 0 -1 ${f2(x)} ${f2(y)} Tm <${codes}> Tj`);x+=w
   }
   out.push('ET');return x
  },
  lines(s,width,size,font){const list=[];let line='';for(const word of s.split(/\s+/)){const next=line?line+' '+word:word;if(line&&measure(next,size,font)>width){list.push(line);line=word}else line=next}if(line)list.push(line);return list},
  /** Short titles: the same number of lines, but about equally long */
  even(s,width,size,font){const n=pen.lines(s,width,size,font).length;let w=width;while(w>width*.4&&pen.lines(s,w-6,size,font).length===n&&Math.max(...pen.lines(s,w-6,size,font).map(l=>measure(l,size,font)))<=width)w-=6;return pen.lines(s,w,size,font)},
  /** Text in lines. Gives back the y below the last line */
  para(s,x,y,width,size,font,colour,lead=1.45){for(const l of pen.lines(s,width,size,font)){pen.text(l,x,y+size*.8,size,font,colour);y+=size*lead}return y},
  photo(p,x,y,w,h,r){let k=photos.indexOf(p);if(k<0)k=photos.push(p)-1;pen.inside(round(x,y,w,h,r),()=>out.push(`q ${f2(w)} 0 0 ${f2(-h)} ${f2(x)} ${f2(y+h)} cm /P${k} Do Q`))},
  round,
  link(x,y,w,h,url){links.push([x,H-y-h,x+w,H-y,url])}
 }
 pen.save=async()=>{
  const stream=async(dict,bytes,tight=true)=>{const small=tight&&await pack(bytes);const b=small||bytes;return[latin(`<<${dict}${small?'/Filter/FlateDecode':''}/Length ${b.length}>>\nstream\n`),b,latin('\nendstream')]}
  const str=s=>'<FEFF'+[...s].flatMap(c=>c.codePointAt(0)>65535?[]:[c.codePointAt(0).toString(16).padStart(4,'0')]).join('')+'>'
  add('<</Type/Catalog/Pages 2 0 R/Lang(en-IN)/ViewerPreferences<</DisplayDocTitle true>>>>');add('');add(`<</Title${str(title)}/Author${str('GST Tour & Travels')}>>`)
  const names={}
  for(const[name,F]of Object.entries(fonts)){
   const file=add(await stream(`/Length1 ${F.bytes.length}`,F.bytes)),base='GST'+name[0].toUpperCase()+name.slice(1)
   const desc=add(`<</Type/FontDescriptor/FontName/${base}/Flags 4/FontBBox[${F.box.map(f2).join(' ')}]/ItalicAngle 0/Ascent ${f2(F.up)}/Descent ${f2(F.down)}/CapHeight 700/StemV 90/FontFile2 ${file} 0 R>>`)
   const used=[...F.used].sort((a,b)=>a[0]-b[0]),h4=n=>n.toString(16).padStart(4,'0');let rows=''
   for(let i=0;i<used.length;i+=100){const part=used.slice(i,i+100);rows+=`${part.length} beginbfchar\n${part.map(([g,c])=>`<${h4(g)}> <${h4(c)}>`).join('\n')}\nendbfchar\n`}
   const words=add(await stream('',latin(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def\n/CMapName/Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${rows}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`)))
   const kid=add(`<</Type/Font/Subtype/CIDFontType2/BaseFont/${base}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${desc} 0 R/CIDToGIDMap/Identity/W[${used.map(([g])=>`${g}[${f2(F.wide(g))}]`).join('')}]>>`)
   names[name]=add(`<</Type/Font/Subtype/Type0/BaseFont/${base}/Encoding/Identity-H/DescendantFonts[${kid} 0 R]/ToUnicode ${words} 0 R>>`)
  }
  const pics=[];for(const p of photos)pics.push(add(await stream(`/Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,p.bytes,false)))
  const all=add(`<</Font<<${Object.entries(names).map(([n,i])=>`/${n} ${i} 0 R`).join('')}>>/XObject<<${pics.map((i,k)=>`/P${k} ${i} 0 R`).join('')}>>>>`),kids=[]
  for(const p of pages){
   const body=add(await stream('',latin(p.out.join('\n'))))
   const marks=p.links.map(([a,b,c,d,u])=>`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[a,b,c,d].map(f2).join(' ')}]/A<</S/URI/URI(${u.replace(/[\\()]/g,'\\$&')})>>>>`).join('')
   kids.push(add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources ${all} 0 R/Contents ${body} 0 R/Annots[${marks}]>>`))
  }
  objects[1]=`<</Type/Pages/Kids[${kids.map(k=>k+' 0 R').join(' ')}]/Count ${kids.length}>>`
  const parts=[latin('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n')],spots=[];let at=parts[0].length
  const push=b=>{parts.push(b);at+=b.length}
  objects.forEach((o,i)=>{spots.push(at);push(latin(`${i+1} 0 obj\n`));for(const b of Array.isArray(o)?o:[latin(o)])push(b);push(latin('\nendobj\n'))})
  const start=at;push(latin(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${spots.map(s=>String(s).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${objects.length+1}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${start}\n%%EOF`))
  return new Blob(parts,{type:'application/pdf'})
 }
 return pen
}

// ============================ Part 2: the design ============================
const MAIL='gsttravels25@gmail.com',PHONE='+91 96795 53545',CALL='+919679553545',M=36 // M: the margin of the pages
const NAME=0,BASE=2,TIP=5,INFO=6,REGIONAL=8
/** A photo cut to the shape of its frame. Null when the browser does not allow it (a page opened as a file): then a drawing stands there. */
async function photo(src,w,h,px){
 try{
  const i=new Image;i.src=src;await i.decode()
  const c=document.createElement('canvas'),r=w/h,cut=i.naturalWidth/i.naturalHeight>r?[i.naturalHeight*r,i.naturalHeight]:[i.naturalWidth,i.naturalWidth/r]
  c.width=Math.round(Math.min(px,cut[0]));c.height=Math.round(c.width/r);const g=c.getContext('2d');g.imageSmoothingQuality='high'
  g.drawImage(i,(i.naturalWidth-cut[0])/2,(i.naturalHeight-cut[1])/2,...cut,0,0,c.width,c.height)
  const b=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.84))
  return{w:c.width,h:c.height,bytes:new Uint8Array(await b.arrayBuffer())}
 }catch{return null}
}
return async(route,own=true)=>{
 const D=brochureData,x=packages[route],saved=own?trip.saved.filter(i=>places[i]):[],fonts=Object.fromEntries(Object.entries(D.fonts).map(([k,v])=>[k,readFont(v)]))
 const name=x?x.name:'My own trip',n=x?x.days.length:0,pdf=writer(fonts,name+' · GST Tour & Travels')
 // the colours of the site, from style.css
 const look=getComputedStyle(document.documentElement),tone=k=>look.getPropertyValue('--'+k).trim()
 const C={ink:tone('ink'),deep:tone('lagoon-ink'),button:tone('button'),coral:tone('coral'),gold:tone('gold'),cream:tone('cream'),sea:tone('lagoon')}
 const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
 C.water=blend(C.sea,C.coral,.42)
 const date=k=>{if(!own||!trip.date)return'';const d=new Date(trip.date+'T12:00:00');d.setDate(d.getDate()+k);return isNaN(d)?'':d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}
 const people=trip.people+(trip.people===1?' traveller':' travellers')
 const {text,para,rect,link,measure}=pdf
 /** A drawing that stands on the line y. col: other colours for this drawing */
 const art=(key,left,y,h,col={},wide)=>{const[w,box,shapes]=D.art[key],s=h/box;pdf.moved(left,y-h,wide?wide/w:s,s,()=>shapes.forEach(([c,line,d])=>pdf.path(d,col[c]||C[c],line)));return left+(wide||w*s)}
 const logo=(left,top,size,colour,leaf)=>{art('mark',left,top+size,size,{pen:colour,leaf,tail:blend(leaf,colour,.6)});link(left,top,size*2.61,size,'mailto:'+MAIL)}
 const hills=(y,h,colour,shift=0)=>pdf.inside(pdf.round(0,y-h,W,h,0),()=>art('hills',-shift,y,h,{far:colour},1500))
 const pill=(s,left,top,size,back,front,font='display')=>{const w=measure(s,size,font)+size*1.7;rect(left,top,w,size*2,back,size*.55);text(s,left+size*.85,top+size*1.34,size,font,front);return w}
 /** A sign on two posts, like the ones beside the road. ground: where the posts stand */
 const sign=(left,top,w,h,ground)=>{for(const p of[.16,.84])rect(left+w*p-3.5,top+h-8,7,ground-top-h+8,C.ink);rect(left,top,w,h,C.cream,13)}
 let page=0;const total={}
 const foot=colour=>{page++;const s=String(page);text(s,W-M-measure(s,9,'bold'),H-20,9,'bold',colour)}

 // --- The photos, a few at a time
 const need=new Map,ask=(i,w,h,px)=>{const src=px<600?`stamps/${i}.webp`:i+'.webp',key=src+w;need.set(key,{src,w,h,px});return key}
 const BOX={w:246,h:188},keys=x?x.days.map(d=>ask(D.days[d[1]]?.[0]??d[0],BOX.w,BOX.h,900)):[]
 const GAP=12,cw=(W-2*M-GAP)/2,ch=(H-118-46-GAP*3)/4,PIC={w:92,h:ch-16},stampKeys=saved.map(i=>ask(i,PIC.w,PIC.h,480))
 const list=[...need],shots={};await Promise.all([0,1,2,3].map(async()=>{for(let e;e=list.shift();)shots[e[0]]=await photo(e[1].src,e[1].w,e[1].h,e[1].px)}))
 const picture=(key,i,left,top,w,h,r)=>{
  if(shots[key])pdf.photo(shots[key],left,top,w,h,r)
  else pdf.inside(pdf.round(left,top,w,h,r),()=>{rect(left,top,w,h,C.gold);art('cloud',left+w*.1,top+h*.38,h*.17);art('cloud',left+w*.58,top+h*.52,h*.12);art('palms',left+w*.2,top+h*.86,h*.72);rect(left,top+h*.85,w,h*.15,C.deep)})
  if(shots[key]&&places[i][REGIONAL])pill('Regional view',left+5,top+h-20,w<120?6:7.5,C.cream,C.ink,'bold')
 }

 // ------------------------------ Cover
 pdf.page();rect(0,0,W,H,C.gold)
 const ground=716
 for(const[a,b,s]of[[452,66,26]])art('cloud',a,b,s)
 hills(ground+4,120,C.sea,240)
 logo(M,26,54,C.ink,C.button)
 { // the name of the trip as large as it can be
  const words=name.toUpperCase().split(' ');let best={size:0}
  for(let m=0;m<1<<words.length-1;m++){
   const ls=[[words[0]]];words.slice(1).forEach((w,i)=>m>>i&1?ls.push([w]):ls[ls.length-1].push(w));if(ls.length>3||ls.slice(0,-1).some(l=>l[l.length-1]==='&'))continue
   const all=ls.map(l=>l.join(' ')),size=Math.min((W-2*M)/Math.max(...all.map(l=>measure(l,1,'display'))),232/(all.length*.84),132);if(size>best.size*1.04)best={size,all}
  }
  let y=112;for(const l of best.all){y+=best.size*.84;text(l,M-2,y-best.size*.08,best.size,'display',C.deep)}
  y=para(x?x.route+'.':'Your places and your dates. We plan the days around them.',M,y+14,390,13.5,'bold',C.ink,1.4)
  art('cloud',W-330,y+54,30);art('cloud',W-96,y+86,22);art('plane',W-190,y+66,62)
  // the facts on a sign
  const facts=x?[['Length',`${n} days, ${n-1} nights`]]:[];if(own){if(date(0))facts.unshift(['Dates',x?date(0)+' to '+date(n-1):'From '+date(0)]);facts.push(['Travellers',people])}
  if(x)facts.push([x.price&&own?'Group estimate':'Price',x.price?own?estimate(x).split(' · ')[1]:x.rate+' per person':'Price on request']);if(saved.length)facts.push(['Saved places',String(saved.length)])
  const rows=Math.ceil(facts.length/2),h=rows*41+20,top=Math.max(y+84,ground-h-158);sign(M,top,W-2*M,h,ground)
  facts.forEach(([a,b],i)=>{const last=i===facts.length-1&&i%2===0,left=M+20+(i%2)*(W-2*M)/2,yy=top+25+(i>>1)*41,room=(W-2*M)/(last?1:2)-30;text(a,left,yy,9,'bold',C.button);let s=17;while(measure(b,s,'display')>room)s-=.5;text(b,left,yy+19,s,'display',C.ink)})
 }
 rect(0,ground,W,H-ground,C.deep);art('jail',W-262,ground+1,128);art('palms',M+18,ground+1,104);art('van',M+142,ground+9,46)
 pdf.dash(0,ground+22,W,C.gold,2.4,22,18)
 text(PHONE,M,ground+66,22,'display',C.gold);link(M,ground+44,150,30,'tel:'+CALL);text(MAIL,M,ground+88,12,'bold',C.cream);link(M,ground+76,190,18,'mailto:'+MAIL)
 { const s='Made for you by GST Tour & Travels';text(s,W-M-measure(s,10,'bold'),ground+88,10,'bold',C.cream) }
 page++

 // ------------------------------ The map
 const map=(left,top,h,isles,line,words,back)=>{const[a,b,bw,bh]=D.box,s=h/bh,w=bw*s;if(x)pdf.inside(pdf.round(left,top,w,h,10),()=>{pdf.moved(left-a*s,top-b*s,s,s,()=>{pdf.path(D.isles,isles);pdf.path(D.maps[route][0],line,2/s);for(const[px,py]of D.maps[route][1])pdf.path(`${px} ${py} m ${px} ${py+.1} l`,words,7.5/s)})
   for(const[px,py,word,side]of D.maps[route][1]){const size=9.5,wx=left+(px-a)*s+(side>0?8:-8-measure(word,size,'bold')),wy=top+(py-b)*s;rect(wx-3,wy-6.5,measure(word,size,'bold')+6,13,back,4);text(word,wx,wy+3.4,size,'bold',words)}});return w}

 // ------------------------------ The days: two on a page, each a piece of the road
 const half=H/2;let mapped=false
 if(x)x.days.forEach(([pic,title,words,base],k)=>{
  if(k%2===0)pdf.page()
  const top=k%2?half:0,road=top+half-54,boat=D.days[title]?.[2],i=D.days[title]?.[0]??pic,sky=k%2?C.sea:C.gold
  rect(0,top,W,half,sky);art('cloud',k%2?210:330,top+40,22);art('cloud',500,top+30,15);if(!(k%2))logo(M-6,10,42,C.ink,C.button);hills(road+6,70,k%2?blend(C.sea,C.coral,.2):C.sea,k%5*170)
  rect(0,road+(boat?5:0),W,top+half-road,boat?C.water:C.deep)
  if(boat)pdf.inside(pdf.round(W*.42,road,W,half,0),()=>rect(W*.42,road,W,130,C.deep,46))
  // the words
  const lw=264,inner=lw-38,size=12.5,heads=pdf.even(title,inner,29,'display'),text3=pdf.lines(words,inner,size,'text'),when=date(k),h=20+20+heads.length*28+13+text3.length*size*1.45+(base?38:0)+16
  const low=road-54,t=Math.max(top+48,low-Math.max(h,BOX.h+48));sign(M-6,t,lw,h,road)
  let y=t+32;const after=text('Day '+(k+1),M+14,y,19,'display',C.button);if(when)text(when,after+9,y-1,10,'bold',C.ink)
  y+=8;for(const l of heads){y+=28;text(l,M+14,y-3,29,'display',C.deep)}
  y=para(words,M+14,y+11,inner,size,'text',C.ink);if(base)pill('Overnight in '+base,M+14,y+6,12,C.ink,C.gold)
  // the photo
  const px=W-M+6-BOX.w-16,label=pdf.even(places[i][NAME],BOX.w-6,14,'display'),bh=BOX.h+18+label.length*15+8;sign(px,t,BOX.w+16,bh,road)
  picture(keys[k],i,px+8,t+8,BOX.w,BOX.h,8);label.forEach((l,m)=>text(l,px+11,t+BOX.h+25+m*15,14,'display',C.ink))
  // the road
  pdf.dash(boat?W*.42+42:0,road+19,W,k%2?C.gold:C.gold,2.2,20,16)
  if(k===n-1&&!base){art('plane',W*.36,road-2,44)}else if(boat)art('ferry',60,road+14,50);else art('van',k%2?W*.5:W*.36,road+8,40)
  if(k%2||k===n-1&&n%2===0)foot(C.cream)
 })
 if(n%2){ // half a page is left: the route
  const top=half,road=H-54;rect(0,top,W,half,C.sea);art('cloud',W/2-122,top+212,20);hills(road+3,80,blend(C.sea,C.coral,.2),420);rect(0,road,W,60,C.deep);pdf.dash(0,road+19,W,C.gold,2.2,20,16)
  sign(W/2-40,top+26,W/2-M+46,306,road);map(W/2-18,top+38,282,C.gold,C.button,C.ink,C.cream);mapped=true
  let y=top+92;for(const l of['The whole','route']){text(l,M,y,46,'display',C.deep);y+=42}
  para(x.route+'.',M,y-20,200,12,'bold',C.ink);art('palms',M+10,road+1,120);art('van',M+150,road+8,40);foot(C.cream)
 }

 // ------------------------------ The saved places
 for(let s=0;s<saved.length;s+=8){
  pdf.page();rect(0,0,W,H,C.sea);logo(M,12,34,C.ink,C.button);text('My places',M,98,46,'display',C.deep);{const t=saved.length+(saved.length===1?' place':' places')+' saved. Ask us which ones fit your days.';para(t,W-M-190,72,190,11,'bold',C.ink)}
  saved.slice(s,s+8).forEach((i,k)=>{
   const left=M+k%2*(cw+GAP),top=112+(k>>1)*(ch+GAP),a=left+PIC.w+18,room=cw-PIC.w-28;rect(left,top,cw,ch,C.cream,12);picture(stampKeys[s+k],i,left+8,top+8,PIC.w,PIC.h,7)
   let y=top+12;for(const l of pdf.lines(places[i][NAME],room,14,'display')){y+=13.5;text(l,a,y-2,14,'display',C.deep)}
   text(places[i][BASE],a,y+10,8.5,'bold',C.button)
   let size=10;while(pdf.lines(places[i][TIP],room,size,'text').length*size*1.38>top+ch-8-y-18&&size>6.5)size-=.25
   para(places[i][TIP],a,y+18,room,size,'text',C.ink,1.38);link(left,top,cw,ch,places[i][INFO])
  })
  foot(C.ink)
 }

 // ------------------------------ The price
 pdf.page();rect(0,0,W,H,C.ink);logo(M,26,48,C.cream,C.gold)
 {
  let y=150;text(x?'What it costs':'Plan it with us',M,y,58,'display',C.gold)
  if(x){
   y+=48;const price=x.price?own?estimate(x).split(' · ')[1]:x.rate:'Price on request',end=text(price,M,y,30,'display',C.cream)
   if(x.price){const s=own?`for ${people} · ${x.rate} per person`:'per person',fits=end+10+measure(s,11.5,'bold')<W-M;if(!fits)y+=20;text(s,fits?end+10:M,y,11.5,'bold',C.cream)}
   y+=20;const full=mapped?W-2*M:300
   for(const[a,b]of[['Hotels',x.hotel],['Meals',x.meals],['Included',x.includes],['Extra',x.extra],['Please note',x.note]]){if(!b)continue;rect(M,y,full,1,C.deep);text(a,M,y+20.2,11.5,'bold',C.gold);y=para(b,M+86,y+11,full-86,11.5,'text',C.cream)+9}
   if(!mapped)map(W-M-190,218,208*D.box[3]/D.box[2]*.92,C.deep,C.gold,C.cream,C.ink)
   rect(M,y,full,1,C.deep);y=para('GST Tour & Travels brochure terms. Confirm the current rate, hotel, flights, taxes and ferry schedule before booking. No reservation is made with this PDF.',M,y+14,full,10,'text',C.gold)
  }else art('plane',W/2-190,520,150),y=para('No set route yet. Send us your places and dates, and we plan the rooms, ferries and permits around them.',M,y+28,400,14,'text',C.cream)
  // contact, in front of the hotel at night
  const road=H-96;hills(road+3,90,blend(C.ink,C.deep,.45),600);for(let i=0;i<26;i++){const a=(Math.abs(Math.sin(i*127.1+3.3)*43758.5)%1)*W,b=road-250+(Math.abs(Math.sin(i*311.7+1.1)*9631.7)%1)*170;if(b>y+20)rect(a,b,1.8,1.8,C.gold)}
  rect(0,road,W,H-road,C.deep);art('hotel',W-M-150,road+1,150);art('palms',W-M-262,road+1,128);pdf.dash(0,road+22,W,C.gold,2.4,22,18);art('van',M+196,road+8,42)
  const cy=Math.max(y+26,road-150);text('Ready to go? Call or write to us.',M,cy,19,'display',C.gold)
  const w=pill(PHONE,M,cy+14,15,C.gold,C.ink);link(M,cy+14,w,30,'tel:'+CALL);const w2=pill(MAIL,M,cy+52,12,C.button,C.cream,'bold');link(M,cy+52,w2,24,`mailto:${MAIL}?subject=${encodeURIComponent('Andaman tour enquiry: '+name)}`)
  foot(C.cream)
 }
 const file='GST-'+name.replace(/&/g,'and').replace(/[^A-Za-z0-9]+/g,'-')+'.pdf',blob=await pdf.save()
 return{file,blob}
}
})()
