// The page of a place. The postcard turns over as you scroll, its stamp goes into the trip, and the next place waits at the end.
// Where things stand and how far they move is in postcard.css (--x --y --tilt --k); this script sets how far along they are:
// --f the letters are gone and the photo is straight, --g the card is turning (0 photo, 1 edge, 2 written side).
// With "reduce motion" on, both sides of the card simply stand below each other.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,jump,reach,sized,refit,start}=poster,{saved,tell,fly}=postal
let vw,vh,small;sized(v=>({vw,vh,small}=v))
const vary=(el,k,v)=>{const was=el.now??={};if(was[k]!==v)el.style.setProperty(k,was[k]=v)}

// --- The stamp on the card is the place in the trip
const post=q('.post'),stamp=q('.stamp',post),keep=q('.keep'),id=+stamp.dataset.place
const dress=()=>{const gone=saved(id);post.classList.toggle('out',gone);keep.textContent=gone?'Take it out of my trip':'Add to my trip'}
keep.onclick=()=>{
 const was=saved(id),r=stamp.getBoundingClientRect(),width=stamp.offsetWidth,height=stamp.offsetHeight,copy=stamp.cloneNode(true)
 toggle(id);dress();tell(id,was)
 if(!live)return
 if(was){stamp.classList.add('back');stamp.addEventListener('animationend',()=>stamp.classList.remove('back'),{once:true})}
 else fly(copy,{left:r.left+(r.width-width)/2,top:r.top+(r.height-height)/2,width,height})
}
dress();addEventListener('pageshow',e=>{if(e.persisted)dress()})
if(!live){start();return}

// ============================ Motion from here on ============================
/** Pushes the lines of a name apart: one to the left, one to the right. away 0 = in place, 1 = off the screen. */
const push=(lines,away,calm)=>lines.forEach((l,n)=>{
 const e=clamp(away*1.25-n*.08),far=e*e*(n%2?1:-1)
 put(l,'transform',e?`translate3d(${(far*118).toFixed(2)}vw,0,0)${calm?'':` rotate(${(far*7).toFixed(2)}deg)`}`:'')
})

// --- The card. All steps are in screen heights: letters away, look at the photo, turn, read
{
 const el=q('.turn'),pin=q('.pin',el),lines=all('.name',el).map(n=>[...n.children]),sign=q('.sign',el),picture=q('.picture',el),message=q('.message',el),pattern=q('.pattern',el),calm=el.classList.contains('quiet'),tone=el.dataset.tone
 const AWAY=.85,LOOK=1.15,TURNED=1.95,READ=.75
 let from=0,to=0,tall=1
 const written=()=>at(el,0)+(TURNED+.05)*vh
 all('a,button',message).forEach(e=>reach(e,written))
 const over=q('.sign a',el);over.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();go(written(),{duration:2.6,easing:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2})})
 reach(over,()=>at(el,0))
 scene(el,(p,t,dt,into)=>{
  const s=into/vh,f=ease(part(s,.03,AWAY)),turn=part(s,LOOK,TURNED),g=2*(turn<.5?2*turn*turn:1-Math.pow(-2*turn+2,2)/2)
  for(const set of lines)push(set,part(s,0,AWAY),calm)
  put(sign,'transform',`translate3d(0,${(part(s,.02,.4)*30).toFixed(2)}vh,0)`)
  vary(picture,'--f',f.toFixed(4));vary(picture,'--g',Math.min(1,g).toFixed(4));vary(message,'--g',Math.max(1,g).toFixed(4))
  put(picture,'visibility',g<1?'':'hidden');put(message,'visibility',g>=1?'':'hidden')
  // on edge both sides are equally tall, so the change of shape does not show
  vary(picture,'--grow',mix(1,tall,Math.min(1,g)).toFixed(4));vary(message,'--grow',mix(1/tall,1,clamp(g-1)).toFixed(4))
  vary(message,'--up',mix(from,to,part(into,TURNED*vh,TURNED*vh+from-to+1)).toFixed(1)+'px')
  put(pattern,'transform',`translate3d(0,${(-s*2.2).toFixed(2)}vh,0)`)
  // a card taller than the screen runs under the header, so the logo gets its own piece of paper
  const now=from&&g>1.1?'paper':tone;if(el.dataset.tone!==now)el.dataset.tone=now
 },()=>{
  const H=pin.offsetHeight,h=message.offsetHeight,middle=H/2+26,bar=Math.max(0,H-innerHeight),top=small?72:86,low=bar+(small?14:22)
  const fits=h<=H-top-low
  from=fits?0:top-(middle-h/2);to=fits?0:H-low-(middle+h/2)
  tall=Math.sqrt(Math.min(h,H)/picture.offsetHeight)
  put(el,'height',Math.round(H+(TURNED+READ)*vh+from-to)+'px')
 })
}

// --- The neighbours are dealt onto the map
{
 const el=q('.near'),art=q('.map',el),say=q('.say',el),cards=all('.hand li',el)
 cards.forEach((c,n)=>reach(q('a',c),()=>at(el,1)));reach(q('.say a',el),()=>at(el,1))
 scene(el,(p,t,dt,into)=>{
  const come=1-Math.pow(1-clamp(1+into/vh),2)
  put(art,'transform',`translate3d(${((1-come)*-30).toFixed(2)}vw,0,0) rotate(${((1-come)*-14).toFixed(2)}deg)`)
  put(say,'transform',`translate3d(${((1-come)*40).toFixed(2)}vw,0,0)`)
  cards.forEach((c,n)=>{
   const g=1-Math.pow(1-part(p,n*.2,.42+n*.2),3)
   put(c,'transform',g<1?`translate3d(${((1-g)*(small?80:55)).toFixed(2)}vw,${((1-g)*60).toFixed(2)}vh,0) rotate(${((1-g)*(n%2?-50:44)).toFixed(1)}deg)`:'')
  })
 })
}

// --- The next place comes together while it scrolls in, and then looks like the first screen of its own page
{
 const el=q('.next'),lines=all('.name',el).map(n=>[...n.children]),link=q('a.pin',el),picture=q('.picture',el),calm=el.classList.contains('quiet')
 scene(el,(p,t,dt,into)=>{
  const away=clamp(-into/vh)
  for(const set of lines)push(set,away*.62,calm)
  put(picture,'translate',`${(away*30).toFixed(2)}vw ${(away*-12).toFixed(2)}vh`)
 })
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return
  e.preventDefault()
  const top=at(el,0),off=Math.abs(top-scrollY)
  addEventListener('pageswap',e=>e.viewTransition?.skipTransition(),{once:true})
  const leave=()=>{location.href=link.href}
  if(off<3)leave();else go(top,{duration:.45,force:true,lock:true,onComplete:leave})
 })
}
start()
})()
