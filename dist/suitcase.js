// The planner page. The trip (trip, save, toggle, estimate, savePDF) is in main.js, the trips and islands too, the places in places.js.
// Part 1 fills the page with the visitor's own trip. Part 2 moves it: the lid falls open, the tags swing, a suitcase rolls along the days.
// With "reduce motion" on only part 1 runs: the case stays closed and everything stands still.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,jump,reach,sized,refit,start}=poster,{node,some,areaName,saved,tell,stamp}=postal
const NAME=0,AREA=1,ORDER=['North','Middle','Havelock','Neil','South','Little Andaman'] // .r1 to .r6 in stamps.css
const MAIL='gsttravels25@gmail.com'
let vw,vh,small;sized(v=>({vw,vh,small}=v))
const chosen=()=>packages[trip.route]
const dated=n=>{ // the date of day n, or nothing without an arrival date
 const d=new Date(trip.date+'T12:00:00');d.setDate(d.getDate()+n)
 return isNaN(d)?'':d.toLocaleDateString('en-IN',{dateStyle:'medium'})
}
const travellers=()=>trip.people+(trip.people===1?' traveller':' travellers')
const length=x=>`${x.days.length} days, ${x.days.length-1} nights`

// ============================ Part 1: the visitor's trip ============================
// --- The closed case: the newest saved places are its stickers. x and y in % of the lid, then the tilt
const SPOTS=[[4,9,-8],[28,5,5],[60,30,-4],[40,42,-7],[7,51,7],[73,3,9]],SPOTS_TALL=[[4,8,-8],[37,4,5],[70,16,8],[5,52,7],[39,50,-6]]
function stick(){
 const box=q('.stuck'),spots=small?SPOTS_TALL:SPOTS,ids=trip.saved.slice(-spots.length).reverse();box.textContent=''
 const put=(el,[x,y,r])=>{el.style.cssText=`--x:${x}%;--y:${y}%;--r:${r}deg`;box.append(el)}
 if(ids.length)ids.forEach((id,n)=>put(stamp(id),spots[n]))
 else spots.slice(0,3).forEach((s,n)=>put(node('span',{className:'ghost',textContent:['Your','places','go here'][n]}),s))
 all('a',box).forEach(a=>a.replaceWith(Object.assign(node('div',{className:'face'}),{innerHTML:a.innerHTML})))
 const more=trip.saved.length-ids.length
 if(more>0)box.append(node('span',{className:'extra',textContent:'+'+more}))
}
function label(){
 const x=chosen(),n=trip.saved.length,el=q('.label-tag')
 q('b',el).textContent=x?x.name:'My own trip'
 q('span',el).textContent=[x&&x.days.length+' days',n&&some(n)].filter(Boolean).join(' · ')||'Your places, your dates'
 const words=n?some(n)+' packed':'Nothing packed yet'
 q('#count').textContent=words
 const inside=q('.inside');inside.textContent=''
 if(n)inside.append(node('b',{textContent:n}),(n===1?'place':'places')+' packed');else inside.append('Nothing packed yet')
 q('.packed .hint').textContent=n?'Take out what you don’t want. Your list stays in this browser.':'Look around and press + on the places you like. They land here.'
 q('.packed>.btn').textContent=n?'Add more places':'Explore places'
}
// --- The packed places. A stamp you take out leaves its hole until you leave the page, so you can put it back
function cubes(){
 const box=q('.cubes');box.textContent=''
 if(!trip.saved.length){
  const c=node('div',{className:'cube none'});c.innerHTML='<ul aria-hidden="true"><li></li><li></li><li></li></ul>';box.append(c);return
 }
 for(const key of[...ORDER].sort((a,b)=>count(b)-count(a))){
  const ids=trip.saved.filter(i=>places[i][AREA]===key);if(!ids.length)continue
  const cube=node('div',{className:'cube r'+(ORDER.indexOf(key)+1)}),list=node('ul',{}),h=node('h3',{textContent:areaName(ids[0])})
  h.append(node('small',{}));list.setAttribute('role','list')
  for(const i of ids){
   const li=stamp(i),b=node('button',{type:'button',className:'tear'});b.innerHTML='<i aria-hidden="true"></i><span>Put back</span>'
   li.dataset.place=i;q('.photo',li).append(...regional(i));q('a',li).href=guides[i];li.append(b);list.append(li)
   b.onclick=()=>{const was=saved(i);toggle(i);dress(li);if(!was)li.classList.add('back');tell(i,was);mine()}
   dress(li)
  }
  cube.append(h,list);box.append(cube)
 }
 tally()
}
const regional=i=>places[i][8]?[node('span',{className:'regional',textContent:places[i][8]===true?'Regional view':places[i][8]})]:[] // the photo shows the area, not the place itself
const count=key=>trip.saved.filter(i=>places[i][AREA]===key).length
function dress(li){
 const i=+li.dataset.place,kept=saved(i);li.classList.toggle('out',!kept);li.classList.remove('back')
 q('.tear',li).setAttribute('aria-label',kept?'Take '+places[i][NAME]+' out of my trip':'Put '+places[i][NAME]+' back in my trip')
}
const tally=()=>all('.cube:not(.none)').forEach(c=>{const n=all('.stamp:not(.out)',c).length;q('small',c).textContent=some(n)})

// --- The days of the chosen trip
let shown=null
function days(){
 const x=chosen(),el=q('.trek'),head=q('.plan-head')
 if(shown===trip.route)return
 shown=trip.route;head.textContent='';q('.legs',el)?.remove();el.classList.toggle('free',!x)
 if(!x){
  head.append(node('h2',{textContent:'Your own trip'}),node('p',{textContent:'No set route. Send us your places and dates, and we plan the days around them.'}));return
 }
 const intro=node('div',{}),price=node('div',{className:'price'})
 intro.append(node('h2',{textContent:x.name}))
 price.innerHTML='<b class="long"></b><strong class="sum"></strong><p class="each"></p><details><summary>Package details</summary><p class="has"></p><p class="note"></p></details>'
 q('.long',price).textContent=length(x);q('.has',price).textContent=x.includes+' '+x.extra;q('.note',price).textContent=x.note;if(!x.note)q('.note',price).remove()
 const acts=node('div',{className:'acts'});acts.append(node('a',{className:'more',href:itineraries[trip.route],textContent:'Open the page of this trip'}))
 head.append(intro,price,acts)
 const legs=node('ol',{className:'legs'});legs.setAttribute('role','list')
 legs.innerHTML='<svg class="road" aria-hidden="true"><path/><path/></svg><li class="roller" role="none" aria-hidden="true"><svg viewBox="0 0 80 84"><path d="M28 20V9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v11" fill="none" stroke="var(--ink)" stroke-width="7"/><rect x="3" y="19" width="74" height="54" rx="10" fill="var(--button)" stroke="var(--ink)" stroke-width="6"/><path d="M20 19v54M60 19v54" stroke="var(--gold)" stroke-width="7"/><path d="M12 73v8h12v-8M56 73v8h12v-8" fill="var(--ink)"/></svg></li>'
 x.days.forEach(([pic,title,text,base],n)=>{
  const li=node('li',{className:'leg'}),shot=node('figure',{className:'shot'}),words=node('div',{className:'words'}),day=node('p',{className:'day'})
  shot.append(node('img',{src:pic+'.webp',alt:'',loading:'lazy',width:1500,height:1000}))
  shot.append(...regional(pic))
  day.append('Day ',node('b',{textContent:n+1}),node('span',{className:'on-date'}))
  words.append(day,node('h3',{textContent:title}),node('p',{textContent:text}));if(base)words.append(node('p',{className:'night',textContent:'Overnight in '+base}))
  li.append(shot,words);legs.append(li)
 })
 el.append(legs)
}
/** What the enquiry letter says about the trip (letter.js). */
function enquiry(){
 const x=chosen(),from=dated(0),groups=ORDER.map(k=>trip.saved.filter(i=>places[i][AREA]===k)).filter(l=>l.length)
 return{name:x?x.name:'My own trip',length:x?length(x):'',short:from,dates:from&&x?from+' to '+dated(x.days.length-1):from&&'From '+from,people:travellers(),
  price:x?(x.price?x.rate+' per person. ':'')+estimate(x).replace(' · ',': '):'',stay:x?x.hotel+'. '+x.meals:'',
  count:trip.saved.length,places:groups.map(l=>[areaName(l[0]),l.map(i=>places[i][NAME])]),picture:trip.saved.at(-1)??(x?x.days[1][0]:55)}
}
/** Everything that follows from the trip, the date and the number of travellers. */
function mine(){
 const x=chosen(),each=x?(x.price?x.rate+' per person × '+trip.people+' · ':'')+x.hotel+' · '+x.meals:''
 label();tally();days()
 all('[data-key]').forEach(e=>{if(e!==document.activeElement||e.value!=trip[e.dataset.key])e.value=trip[e.dataset.key];e.classList.toggle('empty',!e.value)})
 all('.tag input').forEach(e=>e.checked=+e.value===trip.route)
 all('.on-date').forEach((e,n)=>{const d=dated(n);e.textContent=d?'· '+d:''})
 if(x){q('.price .sum').textContent=estimate(x);q('.price .each').textContent=each}
 // the card
 const box=q('.answers'),fact=(name,big,small)=>{const p=node('p',{});p.append(node('span',{textContent:name}),node('b',{textContent:big}));if(small)p.append(small);box.append(p);return p}
 box.textContent=''
 fact('Trip',x?x.name:'My own trip',x?length(x)+(dated(0)?' · '+dated(0)+' to '+dated(x.days.length-1):''):'')
 if(x)fact('Cost',estimate(x),each)
 if(trip.saved.length){
  fact('Saved places','','Confirm any extra costs.').children[1].textContent=some(trip.saved.length)
  const list=node('ul',{});trip.saved.forEach(i=>list.append(node('li',{textContent:places[i][NAME]})));box.append(list)
 }
 q('#mail').href=letter.link(enquiry())
 q('#keep').hidden=!x&&!trip.saved.length
 const line=q('.tally p');line.textContent='';line.append(node('b',{textContent:x?x.name:'My own trip'}),node('span',{textContent:x?(x.price?estimate(x).replace('Group estimate · ','')+' · ':'')+travellers():(trip.saved.length?some(trip.saved.length)+' · ':'')+travellers()}))
}
const refresh=()=>{cubes();stick();mine()}
all('[data-key]').forEach(e=>e.addEventListener('change',()=>{
 const key=e.dataset.key;trip[key]=key==='date'?e.value:+e.value;save();mine()
}))
all('.tag input').forEach(e=>e.addEventListener('change',()=>{trip.route=+e.value;save();mine()}))
q('#mail').addEventListener('click',e=>{if(letter.can){e.preventDefault();letter.open(enquiry())}})
q('#keep').onclick=e=>savePDF(e.currentTarget,trip.route,true)
// the trip button in the header is already on its own page, so it goes to the card
window.plan=()=>{go(q('#send').getBoundingClientRect().top+scrollY,{duration:1.8})}
let shape;sized(()=>{if(shape!==small){shape=small;stick()}})
refresh();addEventListener('pageshow',e=>{if(e.persisted)refresh()})

// --- The line through the days, from photo to photo. On phones it runs down the left side
let road=null
function pave(){
 const legs=q('.legs');road=null;if(!legs)return
 const shots=all('.shot',legs).map(s=>({x:s.offsetLeft+s.offsetWidth/2,y:s.offsetTop+s.parentNode.offsetTop+s.offsetHeight/2,h:s.offsetHeight/2}))
 const last=shots.length-1,side=parseFloat(getComputedStyle(legs).paddingLeft)*.32
 let d=small?`M${side} ${shots[0].y-shots[0].h}L${side} ${legs.offsetHeight}`:`M${shots[0].x} ${shots[0].y}`
 if(!small)for(let n=1;n<=last;n++){const a=shots[n-1],b=shots[n],from=a.y+a.h*.8,to=b.y-b.h*.8,mid=(from+to)/2;d+=`L${a.x} ${from}C${a.x} ${mid+(to-from)*.45},${b.x} ${mid-(to-from)*.45},${b.x} ${to}L${b.x} ${b.y}`}
 const lines=all('.road path',legs);lines.forEach(l=>l.setAttribute('d',d))
 const line=lines[1],total=line.getTotalLength(),steps=240,points=Array.from({length:steps+1},(_,n)=>line.getPointAtLength(total*n/steps))
 line.style.strokeDasharray=total;road={legs,line,total,points,roller:q('.roller',legs)};line.was=road.roller.was=null
 if(!live)road.roller.style.display='none'
}
if(!live){sized(()=>pave());all('.tag input').forEach(e=>e.addEventListener('change',pave));start();return}

// ============================ Part 2: motion ============================
{
 const el=q('.case'),pin=q('.pin',el),bag=q('.bag',el),lid=q('.lid',el),lining=q('.lining',el),h1=q('h1',el),floor=q('.floor',el),ask=q('.ask',el),tag=q('.label-tag',el),latches=all('.latch',el),things=all('.thing',el),outer=q('.outer',el),inner=q('.inner',el)
 let far=900,above=300,z=2.6,dx=0,dy=0,sway=0,kick=0
 all('a,input,select',el).forEach(e=>reach(e,()=>at(el,0)))
 scene(el,(p,t,dt)=>{
  const snap=part(p,.02,.12),fall=part(p,.1,.46),near=ease(part(p,.34,.88)),s=mix(1,z,near)
  latches.forEach(l=>put(l,'transform',`rotateX(${(snap*165).toFixed(1)}deg)`))
  // seen from a point above the hinge; past a certain angle we look at the inside of the lid
  const turn=101*fall*fall*(1.6-.6*fall),r=turn*Math.PI/180,front=above*Math.sin(r)<far*Math.cos(r)
  put(lid,'transform',turn?`translateY(${-above.toFixed(1)}px) perspective(${far.toFixed(1)}px) translateY(${above.toFixed(1)}px) rotateX(${-turn.toFixed(2)}deg)`:'')
  put(outer,'display',front?'':'none');put(inner,'display',front?'':'block');latches.forEach(l=>put(l,'display',front?'':'none'))
  put(lid,'visibility',near>.8?'hidden':'')
  put(bag,'transform',`translate3d(${(dx*near).toFixed(1)}px,${(dy*near).toFixed(1)}px,0) scale(${s.toFixed(4)})`)
  put(h1,'transform',`translate3d(0,${(-p*vh*.95).toFixed(1)}px,0)`)
  put(floor,'transform',near?`translate3d(0,${(near*vh*.5).toFixed(1)}px,0)`:'')
  const away=part(p,.03,.17);put(ask,'transform',away?`translate3d(0,${(away*110).toFixed(1)}%,0)`:'')
  // the label swings on its string
  kick+=(-sway*34-kick*2.6+clamp(poster.speed,-60,60)*3)*dt;sway=clamp(sway+kick*dt,-26,26)
  const off=part(p,.08,.3);put(tag,'transform',`translate3d(${(off*vw*.4).toFixed(1)}px,${(-off*off*vh*1.1).toFixed(1)}px,0) rotate(${(-7+sway+Math.sin(t*1.3)*1.6+off*50).toFixed(2)}deg)`)
  things.forEach((e,n)=>put(e,'transform',`translate3d(0,${((1-part(p,.12+n*.03,.36+n*.03))*(n%2?26:-26)).toFixed(1)}%,0)`))
  el.dataset.tone=near>.86?'dark':'light'
 },()=>{
  // how big the lining must get to fill the screen, and the way to the middle of it
  bag.style.transform='none';bag.was=null
  const b=bag.getBoundingClientRect(),screen=pin.getBoundingClientRect(),u=b.width/100
  far=b.width*2.1;above=b.bottom-screen.top-screen.height*.38
  const w=lining.offsetWidth-u*3,h=lining.offsetHeight-u*3
  z=Math.max(screen.width/w,screen.height/h);pin.style.setProperty('--z',z.toFixed(3))
  const cy=q('.trunk',el).offsetTop+lining.offsetTop+lining.offsetHeight/2
  dx=screen.left+screen.width/2-(b.left+b.width/2);dy=screen.height/2-(b.top-screen.top+b.height/2)-(cy-b.height/2)*z
 })
}
// --- The cubes drop into the case
{
 const el=q('.packed');let list=[]
 scene(el,(p,t,dt,into)=>list.forEach(({c,top},n)=>{
  const e=1-Math.pow(1-clamp((into+vh-top)/(vh*.5)),3)
  put(c,'transform',e<1?`translate3d(0,${((1-e)*34).toFixed(2)}vh,0) rotate(${((1-e)*(n%2?8:-8)).toFixed(2)}deg)`:'')
 }),()=>{list=all('.cube',el).map(c=>({c,top:c.offsetTop}))})
}
// --- The tags hang on the rail and swing when the page moves
{
 const el=q('.choose'),tags=all('.hang',el).map((e,n)=>({e,n,a:0,v:0}))
 scene(el,(p,t,dt)=>{for(const g of tags){
  g.v+=(-g.a*(30+g.n*2.3)-g.v*2.2+clamp(poster.speed,-60,60)*(g.n%2?1.5:-1.5))*dt;g.a=clamp(g.a+g.v*dt,-9,9)
  put(g.e,'transform',`rotate(${(g.a+Math.sin(t*1.1+g.n*1.7)*.7).toFixed(2)}deg)`)
 }})
 all('.tag',el).forEach((l,n)=>l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')tags[n].v+=22}))
}
// --- The suitcase rolls along the days
{
 const el=q('.trek');let top=0
 scene(el,(p,t,dt,into)=>{
  if(!road)return
  const{line,total,points,roller,legs}=road,reachY=into+vh*.62-top,end=points.length-1
  let lo=0,hi=end;while(hi-lo>1){const m=lo+hi>>1;points[m].y<reachY?lo=m:hi=m} // the line only goes down
  const a=points[lo],b=points[hi],f=clamp((reachY-a.y)/Math.max(.1,b.y-a.y)),n=lo+f
  put(line,'strokeDashoffset',(total*(1-n/end)).toFixed(1))
  put(roller,'transform',`translate3d(${mix(a.x,b.x,f).toFixed(1)}px,${mix(a.y,b.y,f).toFixed(1)}px,0) rotate(${clamp((b.x-a.x)*.8,-16,16).toFixed(1)}deg)`)
 },()=>{pave();top=q('.legs',el)?.offsetTop||0})
}
// --- The card comes up onto the case
{
 const el=q('.send'),card=q('.form-card',el)
 scene(el,(p,t,dt,into)=>{const e=1-Math.pow(1-clamp((into+vh*.8)/(vh*.75)),3);put(card,'transform',e<1?`translate3d(0,${((1-e)*46).toFixed(2)}vh,0) rotate(${((1-e)*-7).toFixed(2)}deg)`:'')})
 // the bar with the chosen trip: from the tags to the card
 const bar=q('.tally'),from=q('.choose');let on=false
 addEventListener('scroll',()=>{
  const now=from.getBoundingClientRect().top<vh*.5&&el.getBoundingClientRect().top>vh*.8
  if(now!==on)bar.classList.toggle('on',on=now)
 },{passive:true})
}
start()
})()
