// Destinations page. The envelope finds a place, every island has a sheet of stamps, and a stamp you tear off goes into the trip.
// The menu, header and scroll loop are in poster.js, the flight into the trip in stamps.js, the trip (trip, toggle) in main.js, the places in places.js.
// With "reduce motion" on, everything works but nothing flies, slides or types.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,jump,reach,sized,refit,start}=poster,{node,some,areaName,saved,tell,fly}=postal
let vw,vh,small;sized(v=>({vw,vh,small}=v))
const root=document.documentElement,NAME=0,AREA=1,BASE=2,KIND=3,TEXT=4
const stamps=[];all('.stamp').forEach(li=>stamps[li.dataset.place]=li)

// --- The trip: a saved place is a stamp that has been torn off
function dress(li){
 const i=+li.dataset.place,gone=saved(i),name=places[i][NAME]
 li.classList.toggle('out',gone)
 q('.town',li).textContent=gone?'In your trip':places[i][BASE]
 q('.tear',li).setAttribute('aria-label',gone?'Put '+name+' back':'Add '+name+' to my trip')
}
/** A copy of a stamp to look at only: no size, no link, no button. */
function print(i){
 const c=stamps[i].cloneNode(true),kind=places[i][KIND].toLowerCase()
 c.className='stamp '+kind;q('.tear',c).remove();q('a',c).removeAttribute('href');q('.town',c).textContent=places[i][BASE];q('img',c).loading='eager'
 return c
}
function tear(li){
 const i=+li.dataset.place,was=saved(i),box=li.getBoundingClientRect(),copy=li.cloneNode(true)
 toggle(i);dress(li);address();tell(i,was)
 if(!live)return
 if(was){li.classList.add('back');li.addEventListener('animationend',()=>li.classList.remove('back'),{once:true})}
 else fly(copy,box)
}
document.addEventListener('click',e=>{const b=e.target.closest('.tear');if(b)tear(b.closest('.stamp'))})

// --- The last envelope carries the torn stamps
const picks=q('.picks'),tally=q('.tally'),plate=q('.plate')
/** How many lines the plate can show above the bottom of the screen. A line is 2.14 letters high, the title and edges 4.8. */
function room(){
 const box=plate.offsetParent,em=parseFloat(getComputedStyle(plate).fontSize)
 return clamp(Math.floor((box.offsetParent.offsetHeight-box.offsetTop-plate.offsetTop-12-4.8*em)/(2.14*em+1.5)),2,6)
}
function address(){
 const n=trip.saved.length,most=n>10?9:10,fit=room(),lines=n>fit?fit-1:fit
 picks.replaceChildren(...trip.saved.slice(0,most).map(print))
 if(n>most)picks.append(node('li',{className:'extra',textContent:'+'+(n-most)}))
 if(!n)picks.append(...Array.from({length:3},()=>node('li',{className:'free'})))
 tally.textContent=n?'Send us the list with your dates. We plan the rooms, ferries and permits around it.':'Tear off the stamps you like. They land here, ready to send to us.'
 q('b',plate).textContent=n?some(n):'No places yet'
 q('ol',plate).replaceChildren(...trip.saved.slice(0,lines).map(i=>{const li=node('li',{});li.append(node('a',{href:guides[i],textContent:places[i][NAME]}));return li}),...(n>lines?[node('li',{textContent:`and ${n-lines} more`})]:[]))
 const list=trip.saved.map(i=>'- '+places[i][NAME]+' ('+places[i][BASE]+')').join('\n')
 q('.send .btn.line').href='mailto:gsttravels25@gmail.com?subject=Andaman%20tour%20enquiry'+(n?'&body='+encodeURIComponent(('Hello GST Tour & Travels,\n\nPlease send us a quote for these places.\n\nPLACES WE WANT TO SEE ('+n+')\n'+list+'\n\nArrival date: \nTravellers: \n\nPlease confirm the current price, hotels, ferry times and how to pay.\n\nThank you,\nName: \nPhone: ').replace(/\n/g,'\r\n')):'')
}
const refresh=()=>{stamps.forEach(dress);address()}
refresh();sized(address);addEventListener('pageshow',e=>{if(e.persisted)refresh()})

// --- Search. The envelope is the form, the results are loose stamps
const form=q('.finder'),input=q('#lookup'),hint=q('.hint'),answer=q('.answer'),send=q('.finder .btn'),chips=all('.chip'),found=q('#found'),heading=q('h2',found),pile=q('.stamps',found)
const norm=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const terms=places.map((p,i)=>({name:norm(p[NAME]),all:norm([p[NAME],p[BASE],p[KIND],areaName(i),areas.find(a=>a[0]===p[AREA])[3],p[BASE]==='Sri Vijaya Puram'?'Port Blair':'',p[TEXT]].join(' '))}))
const sheets=all('.sheet .stamps').map(ul=>({ul,items:[...ul.children].map(li=>[li,li.className.replace(/ (out|back)/g,'')])}))
let kind='',hits=[],finding=false
function find(){
 const words=norm(input.value).split(' ').filter(Boolean),text=words.join(' ')
 const rank=i=>{const n=terms[i].name;return n.startsWith(text)?0:n.includes(text)?1:words.every(w=>n.includes(w))?2:3}
 return places.map((p,i)=>i).filter(i=>(!kind||places[i][KIND]===kind)&&words.every(w=>terms[i].all.includes(w))).sort((a,b)=>text?rank(a)-rank(b)||a-b:a-b)
}
function look(){
 const asked=!!(norm(input.value)||kind),n=(hits=asked?find():[]).length
 hint.textContent=''
 answer.textContent=!asked?'':!n?'No match. Try a beach, an island or a museum.':n===1?places[hits[0]][BASE]+', '+areaName(hits[0]):some(n)
 send.textContent=n===1?'Show this place':n?`Show ${n} places`:'Show places'
 if(asked)stick(hits.slice(0,3))
 if(finding)asked?lay():clear()
 return asked
}
function home(){for(const s of sheets){s.ul.append(...s.items.map(([li,cls])=>{li.className=cls;dress(li);return li}))}}
function lay(){
 home();finding=true;root.classList.add('finding');found.hidden=false
 heading.textContent=kind?`${kind}: ${some(hits.length)}`:hits.length?`${some(hits.length)} for “${input.value.trim()}”`:`Nothing for “${input.value.trim()}”`
 pile.append(...hits.map(i=>{const li=stamps[i];li.classList.remove('big','wide','tab');return li}))
 remember();refit()
}
function clear(){
 home();finding=false;kind='';input.value='';hits=[];root.classList.remove('finding');found.hidden=true
 chips.forEach(c=>c.setAttribute('aria-pressed',false));send.textContent='Show places';answer.textContent=''
 remember();refit()
}
// the search stays in the address, so coming back from a place shows the same stamps
function remember(){
 const u=new URL(location);u.search='';if(finding){u.hash='';u.searchParams.set(kind?'kind':'q',kind||input.value.trim())}
 try{history.replaceState(null,'',u)}catch{} // not allowed when the page is opened as a file
}
const showFound=()=>go(found.getBoundingClientRect().top+scrollY,{duration:1.1})
form.addEventListener('submit',e=>{
 e.preventDefault()
 if(!look()||!hits.length){input.focus();return}
 lay();input.blur();showFound();heading.focus({preventScroll:true})
})
input.addEventListener('input',()=>{kind='';chips.forEach(c=>c.setAttribute('aria-pressed',false));look()})
chips.forEach(c=>c.onclick=()=>{
 input.value='';kind=c.dataset.kind;chips.forEach(b=>b.setAttribute('aria-pressed',b===c))
 look();lay();showFound();heading.focus({preventScroll:true})
})
q('.found-head .btn').onclick=()=>{clear();jump(0);input.focus({preventScroll:true})}
window.directory=()=>{go(0,{duration:1});input.focus({preventScroll:true})} // the search button in the header

// --- Stamps on the envelope: the best matches, or a suggestion while nobody is typing
const corner=q('.corner'),stuck=q('.stuck'),mark=q('.postmark'),show=corner.dataset.show.split(',').map(Number)
function stick(ids){
 const have=new Map([...stuck.children].filter(e=>!e.leaving).map(e=>[+e.dataset.place,e]))
 have.forEach((e,i)=>{if(!ids.includes(i)){
  e.leaving=true
  if(live)e.animate([{},{transform:'translate(24%,-46%) rotate(24deg) scale(.92)',opacity:0}],{duration:260,easing:'ease-in'}).finished.then(()=>e.remove());else e.remove()
 }})
 let fresh=0
 ids.forEach((i,n)=>{
  let e=have.get(i)
  if(!e){
   e=print(i);stuck.append(e)
   if(live)e.animate([{transform:'scale(1.75) rotate(13deg)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.62},{transform:'none'}],{duration:400,delay:fresh++*90,easing:'cubic-bezier(.4,0,.3,1)',fill:'backwards'})
  }
  e.dataset.n=n
 })
 if(live&&fresh)mark.animate([{scale:1.4,opacity:0},{scale:.95,opacity:.86,offset:.6},{scale:1,opacity:.86}],{duration:320,delay:330,easing:'ease-out',fill:'backwards'})
 mark.style.visibility=ids.length?'':'hidden'
}
stick([show[0]])
const plain='Beach, island, museum…',wait=ms=>new Promise(r=>setTimeout(r,ms))
const idle=()=>!input.value&&!kind&&document.activeElement!==input
async function suggest(){
 for(let n=0;;n=(n+1)%show.length){
  const p=places[show[n]]
  while(!idle()||document.hidden||scrollY>vh*.5)await wait(300)
  hint.textContent='';for(let k=input.placeholder.length;k>=0&&idle();k-=2){input.placeholder=input.placeholder.slice(0,k);await wait(18)}
  for(let k=1;k<=p[NAME].length&&idle();k++){input.placeholder=p[NAME].slice(0,k);await wait(mix(38,86,Math.random()))}
  if(idle()){hint.textContent=p[BASE]+', '+areaName(show[n]);stick([show[n]])}
  for(let k=0;k<26&&idle();k++)await wait(100)
 }
}
input.addEventListener('focus',()=>{input.placeholder=plain;if(!input.value&&!kind)hint.textContent=''})
if(live)suggest();else input.placeholder=plain

// --- The bar with the islands
const dock=q('.dock'),docked=all('a',dock),regions=all('.region'),last=q('.post')
let here=-1
function steer(){
 const h=innerHeight;let n=-1
 if(!finding&&last.getBoundingClientRect().top>h*.85)regions.forEach((r,i)=>{if(r.getBoundingClientRect().top<h*.45)n=i})
 if(n===here)return
 here=n;dock.classList.toggle('on',n>=0)
 docked.forEach((a,i)=>i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',steer,{passive:true});steer()

// --- A search in the address
{
 const u=new URLSearchParams(location.search),k=chips.find(c=>c.dataset.kind===u.get('kind'))
 if(k){kind=k.dataset.kind;k.setAttribute('aria-pressed',true)}else input.value=u.get('q')||''
 if(look()&&hits.length){lay();if(performance.getEntriesByType('navigation')[0]?.type==='navigate')addEventListener('load',()=>jump(found.getBoundingClientRect().top+scrollY))}
}
if(!live){start();return}

// ============================ Motion from here on ============================
// --- The envelope shrinks onto the table and the six islands arrive
{
 const el=q('.ask'),mail=q('.mail',el),title=q('.pick h2'),tokens=all('.token')
 const shown=p=>()=>finding?null:at(el,p)
 all('input,button',mail).forEach(e=>reach(e,()=>scrollY>vh*.25?0:null));tokens.forEach(t=>reach(t,shown(1)))
 scene(el,(p,t)=>{
  if(finding){put(mail,'transform','');el.dataset.tone='light';return}
  const f=ease(part(p,.02,.6)),k=mix(1,small?.42:.41,f),x=(small?-.235:-.235)*f,y=(small?-.2:-.185)*f
  put(mail,'transform',f?`translate3d(${(x*vw).toFixed(1)}px,${(y*vh).toFixed(1)}px,0) rotate(${(-7*f).toFixed(2)}deg) scale(${k.toFixed(4)})`:'')
  tokens.forEach((e,i)=>{const g=1-Math.pow(1-part(p,.3+i*.045,.62+i*.045),3);put(e,'transform',g<1?`translate3d(${((1-g)*(small?0:70)).toFixed(2)}vw,${((1-g)*(small?70:46)).toFixed(2)}vh,0) rotate(${((1-g)*(i%2?-22:26)).toFixed(1)}deg)`:'')})
  const h=1-Math.pow(1-part(p,.42,.78),3);put(title,'transform',`translate3d(${((1-h)*60).toFixed(1)}vw,0,0)`)
  const tone=f>.5?'dark':'light';if(el.dataset.tone!==tone)el.dataset.tone=tone
 })
}

// --- Islands: the two words of the name meet, the shallow water spreads, and the sheet arrives a little crooked
regions.forEach((el,n)=>{
 const art=q('.cover .isle-art',el),lines=all('h2 span',el),words=q('.words',el),sheet=q('.sheet',el),more=q('.words .btn',el);let off=0
 reach(more,()=>at(el,0))
 scene(el,(p,t,dt,into)=>{
  const come=clamp(1+into/vh),e=1-Math.pow(1-come,2),leave=part(into,vh*.45,vh*1.5)
  lines.forEach((l,i)=>put(l,'transform',e<1?`translate3d(${((1-e)*(i?46:-46)).toFixed(2)}vw,0,0)`:''))
  put(art,'transform',`translate3d(0,${((1-e)*34-leave*10).toFixed(2)}vh,0) rotate(${((1-e)*(n%2?16:-16)).toFixed(2)}deg)`)
  put(words,'transform',leave?`translate3d(0,${(-leave*16).toFixed(2)}vh,0)`:'')
  const g=small?1:clamp((into+vh-off)/(vh*.8));put(sheet,'transform',g<1?`rotate(${((1-g)*(n%2?-4:4)).toFixed(2)}deg)`:'')
 },()=>{off=sheet.offsetParent?sheet.offsetParent.offsetTop+sheet.offsetTop:0}) // no size while a search hides the islands
})

// --- The last envelope drops into the slot
{
 const el=q('.post'),letter=q('.letter')
 all('.send a',el).forEach(a=>reach(a,()=>at(el,.6)))
 scene(el,(p,t)=>{
  const f=ease(part(p,.04,.86))
  put(letter,'transform',`translate3d(0,${mix(small?-58:-118,46,f).toFixed(2)}%,0) rotate(${((1-f)*-9).toFixed(2)}deg)`)
 })
}
start()
})()
