// The Tours page. Part 1: the departure board, choosing a trip (tours.html#route-6 opens one) and the button that puts it into the visitor's trip.
// Part 2 is the ride: the photos of the days pass outside the ferry window, with a night between two days.
// Without JavaScript all eight trips stand below each other. With "reduce motion" on the days are a plain list.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,jump,reach,sized,refit,start}=poster,{node}=postal
let vw,vh,small;sized(v=>({vw,vh,small}=v))
const trips=all('.trip'),rows=all('.board tbody tr')

// --- Split flaps
const LETTERS='ABCDEFGHIJKLMNOPRSTUVWY&'
/** Lets the tiles of a word run through the alphabet until each one stops on its letter. */
function flutter(word,wait=0){
 if(!live)return
 const tiles=all('i:not(.gap)',word);word.words??=tiles.map(t=>t.textContent)
 clearInterval(word.timer);const from=performance.now()+wait
 word.timer=setInterval(()=>{
  const t=performance.now()-from;let busy=false
  tiles.forEach((e,n)=>{const end=180+n*38;if(t<end){busy=true;if(t>0)e.textContent=LETTERS[Math.random()*LETTERS.length|0]}else if(e.textContent!==word.words[n])e.textContent=word.words[n]})
  if(!busy)clearInterval(word.timer)
 },55)
}
/** Turns one tile over to a new sign. */
function turn(tile,sign){
 if(tile.textContent===sign)return
 tile.textContent=sign
 if(live)tile.animate([{transform:'perspective(4em) rotateX(-88deg)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.3,1.5,.5,1)'})
}
all('.hall h1 .flaps').forEach((w,n)=>flutter(w,n*160))
if(live){const o=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){flutter(e.target);o.unobserve(e.target)}}),{threshold:1});all('.dq-gate .flaps').forEach(w=>o.observe(w))}
rows.forEach((r,n)=>{const w=q('.flaps',r);flutter(w,220+n*90);r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')flutter(w)})})
{
 const clock=q('.clock'),tiles=all('i:not(.gap)',clock)
 const tick=()=>[...new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}).replace(':','')].forEach((c,n)=>turn(tiles[n],c))
 clock.hidden=false;tick();setInterval(tick,5000)
}
{
 const box=q('.sift'),buttons=all('button',box);box.hidden=false
 buttons.forEach(b=>b.onclick=()=>{
  buttons.forEach(o=>o.setAttribute('aria-pressed',o===b));let n=0
  rows.forEach(r=>{r.hidden=!!b.dataset.days&&r.dataset.days!==b.dataset.days;if(!r.hidden)flutter(q('.flaps',r),n++*70)})
 })
}

// --- One trip at a time
let now=''
function choose(key){
 if(key===now)return
 now=key
 document.body.classList.add('chosen');trips.forEach(t=>t.hidden=t.dataset.key!==key);rows.forEach(r=>r.classList.toggle('on',r.dataset.key===key))
 if(live&&ready)refit()
}
let ready=false
const asked=()=>trips.find(t=>'#'+t.id===location.hash)?.dataset.key
choose(asked()||(trip.route>=0?packages[trip.route].key:'6'))
all('a[href^="#route-"]').forEach(a=>a.addEventListener('click',e=>{
 choose(a.hash.slice(7))
 if(!live){e.preventDefault();history.replaceState(null,'',a.hash);q(a.hash).scrollIntoView();}
}))
addEventListener('hashchange',()=>{const k=asked();if(k){choose(k);jump(q(location.hash).getBoundingClientRect().top+scrollY)}})
if(asked())addEventListener('load',()=>requestAnimationFrame(()=>jump(q(location.hash).getBoundingClientRect().top+scrollY)))

function sync(){all('.use-route').forEach(b=>{
 const i=+b.dataset.trip;b.hidden=false
 b.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
 b.onclick=()=>{trip.route=i;save();plan()}
})}
sync();addEventListener('pageshow',e=>{if(e.persisted)sync()})
if(!live){start();return}

// ============================ Part 2: motion ============================
{
 const boat=q('.boat'),hall=q('.hall')
 scene(hall,(p,t)=>put(boat,'transform',`translate3d(${((t*26)%(vw+520)-260).toFixed(1)}px,${(Math.sin(t*1.3)*5).toFixed(1)}px,0) rotate(${(Math.sin(t*1.1)*2).toFixed(2)}deg)`))
}
const crest=cls=>{const s=q('#swell').content.firstElementChild.cloneNode(true);if(cls)s.classList.add(cls);return s}
trips.forEach(el=>{
 const ride=q('.ride',el),pin=q('.pin',ride),log=q('.daylog',ride),items=all('li',log),entries=all('.entry',log),N=items.length
 const add=(tag,cls,into=pin)=>{const e=node(tag,{className:cls});into.append(e);return e}
 // the wall, the window and what is outside
 const sill=add('div','sill'),rim=add('div','rim'),glass=add('div','glass'),outside=add('div','outside',glass),shots=items.map((li,n)=>{const f=q('figure',li);f.style.left=n*150+'%';outside.append(f);return f}),imgs=shots.map(f=>q('img',f))
 const dark=add('div','dark',glass),stars=add('div','stars',glass),moon=add('i','moon',glass);glass.append(crest('b'),crest())
 ;[sill,rim,glass].forEach(e=>e.setAttribute('aria-hidden','true'))
 const dial=add('p','dial');dial.setAttribute('aria-hidden','true');dial.innerHTML=`<span class="day-word">Day</span><span class="flaps"><i>1</i></span><small>of ${N}</small>`
 const tile=q('i',dial);pin.append(log)
 // the way below, with a stop for each day
 const pier=add('div','pier');pier.setAttribute('role','group');pier.setAttribute('aria-label','Days')
 const line=add('div','ferryline',pier),ferry=add('span','',line);ferry.append(q('#ferry').content.firstElementChild.cloneNode(true))
 const spot=n=>at(ride,(n+.12)/(N-1+.24))
 const stops=items.map((_,n)=>{const b=add('button','',pier);b.type='button';b.textContent=n+1;b.setAttribute('aria-label','Day '+(n+1));b.onclick=()=>go(spot(n),{duration:1.4});reach(b,()=>null);return b})
 entries.forEach((e,n)=>all('a',e).forEach(a=>reach(a,()=>spot(n))))
 let day=-1,wide=1,run=1
 scene(ride,(p,t,dt,into)=>{
  // every day rests in the window for a while, then the ferry sails on through the night
  const s=clamp(p*(N-1+.24)-.12,0,N-1),k=Math.min(N-2,Math.floor(s)),f=s-k,u=k+ease(part(f,.26,.74)),night=Math.sin(Math.PI*part(f,.2,.8))
  put(outside,'transform',`translate3d(${(-u*1.5*wide).toFixed(1)}px,0,0)`)
  shots.forEach((e,n)=>{const d=n-u,seen=Math.abs(d)<.72;put(e,'visibility',seen?'':'hidden');if(seen)put(imgs[n],'transform',`translate3d(${(d*-9).toFixed(2)}%,0,0)`)})
  put(dark,'opacity',(night*.72).toFixed(3));put(stars,'opacity',(night*night).toFixed(3));put(moon,'opacity',part(night,.15,.5).toFixed(3))
  const m=part(f,.2,.8);put(moon,'transform',`translate3d(${mix(wide*.95,wide*-.08,m).toFixed(1)}px,${(wide*(.24-.17*Math.sin(Math.PI*m))).toFixed(1)}px,0)`)
  put(glass,'transform',`rotate(${(Math.sin(t*.8)*.35).toFixed(3)}deg)`);put(rim,'transform',glass.style.transform)
  put(ferry,'transform',`translate3d(${(u/(N-1)*run).toFixed(1)}px,${(Math.sin(t*2)*2).toFixed(1)}px,0) rotate(${(Math.sin(t*1.4)*2.5).toFixed(2)}deg)`)
  const d=Math.round(u)
  if(d!==day){
   day=d;turn(tile,String(d+1))
   entries.forEach((e,n)=>{e.classList.toggle('on',n===d);e.classList.toggle('gone',n<d)})
   stops.forEach((b,n)=>n===d?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
  }
 },()=>{
  wide=glass.offsetWidth;run=line.offsetWidth
  // the window is two panes with a post between them
  const w=wide,h=glass.offsetHeight,post=Math.max(12,w*.022),r=parseFloat(getComputedStyle(pin).getPropertyValue('--r'))||Math.min(70,Math.max(26,vw*.034)),pane=(x,a)=>`M${x+r} 0H${x+a-r}Q${x+a} 0 ${x+a} ${r}V${h-r}Q${x+a} ${h} ${x+a-r} ${h}H${x+r}Q${x} ${h} ${x} ${h-r}V${r}Q${x} 0 ${x+r} 0Z`
  glass.style.clipPath=`path('${pane(0,w/2-post/2)}${pane(w/2+post/2,w/2-post/2)}')`
 })
 // the route is drawn on the map while the head of the trip comes by
 const way=q('.sea-way',el),head=q('.trip-head',el)
 scene(head,(p,t,dt,into)=>put(way,'strokeDashoffset',(1-clamp((into+vh*.7)/(head.offsetHeight*.72))).toFixed(4)))
})
start();ready=true
})()
