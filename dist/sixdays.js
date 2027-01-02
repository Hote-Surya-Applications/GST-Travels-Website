// The guide to six days. Hangs the sheets of the days on a calendar and tears them off one by one as you scroll.
// Without JavaScript, or with "reduce motion" on, the six days stand below each other.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,reach,sized,start}=poster
function sync(){all('.use-route').forEach(b=>{
 const i=+b.dataset.trip;b.hidden=false
 b.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
 b.onclick=()=>{trip.route=i;save();plan()}
})}
sync();addEventListener('pageshow',e=>{if(e.persisted)sync()})
if(!live){start();return}

let vw,vh,small;sized(v=>({vw,vh,small}=v))
const el=q('.sd'),pin=q('.pin',el),hello=q('.sd-hello',el),days=all('.sd-days li',el),N=days.length
const make=(tag,cls,into,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;into.append(e);return e}
const cal=make('div','sd-cal',pin),pile=make('div','sd-pile',cal)
cal.insertAdjacentHTML('afterbegin','<svg class="sd-string" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M0 20 50 1 100 20"/></svg><i class="sd-nail"></i>')
const cover=make('div','sd-sheet sd-cover',pile,`<p class="sd-six">${N}</p><p class="sd-words"><span>days</span><span>${N-1} nights</span></p>`);cover.setAttribute('aria-hidden','true')
const sheets=[cover,...days.map(li=>q('.sd-sheet',li))];sheets.forEach((s,n)=>{s.style.zIndex=sheets.length-n;pile.append(s)})
make('div','sd-top',cal,'Andaman Islands<i></i><i></i>').setAttribute('aria-hidden','true')
const nav=make('div','sd-nav',pin);nav.setAttribute('role','group');nav.setAttribute('aria-label','Days')
const words=[hello,...days]
// 0 = the cover, 1 to 6 = the days. Every sheet hangs for a while before it is torn off
const REST=.3,END=.3,spot=n=>at(el,(n+(n?.12:0))/(N+END))
const ring='<svg viewBox="0 0 60 56" aria-hidden="true"><path pathLength="1" d="M44 9C26-1 6 8 5 28s18 25 32 22 20-18 16-29S34 3 18 9"/></svg>'
const stops=days.map((_,n)=>{const b=make('button','',nav,`${n+1}${ring}`);b.type='button';b.setAttribute('aria-label','Day '+(n+1));b.onclick=()=>go(spot(n+1),{duration:1.3});reach(b,()=>null);return b})
days.forEach((li,n)=>all('a',li).forEach(a=>reach(a,()=>spot(n+1))));all('a',hello).forEach(a=>reach(a,()=>at(el,0)))
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#day-"]'),n=a?days.findIndex(d=>'#'+d.id===a.hash):-1;if(n<0)return
 e.preventDefault();e.stopPropagation();go(spot(n+1),{duration:1.3});history.replaceState(null,'',a.hash)
},true)
let now=-1,far=1
scene(el,(p,t)=>{
 const s=clamp(p*(N+END),0,N),k=Math.min(N-1,Math.floor(s)),f=s-k,tear=part(f,REST,1)
 sheets.forEach((e,n)=>{
  const g=n<k?1:n===k&&s<N?tear:n===k&&s>=N?1:0,show=n>=k&&n<=k+1||n===N&&s>=N;put(e,'visibility',n<k||g>=1&&n<N?'hidden':show?'':'hidden');put(e,'display',n>k+2?'none':'')
  if(n<k||n>k)return put(e,'transform','')
  // first one corner comes loose, then the sheet drops: down on wide screens, to the side on phones
  const a=ease(part(g,0,.4)),b=part(g,.3,1),c=b*b
  put(e,'transform',g?small?`translate3d(${(c*far).toFixed(1)}px,${(-Math.sin(b*Math.PI)*vh*.05+c*vh*.04).toFixed(1)}px,0) rotate(${(a*6+c*16).toFixed(2)}deg)`:`translate3d(${(-c*vw*.1).toFixed(1)}px,${(a*8+c*far).toFixed(1)}px,0) rotate(${(-a*7-c*24).toFixed(2)}deg)`:'')
 })
 put(cal,'rotate',(Math.sin(t*.7)*.35+(tear&&tear<1?Math.sin(tear*9)*(1-tear)*.9:0)).toFixed(3)+'deg')
 const d=s>=N?N:k+(tear>.42?1:0)
 if(d!==now){now=d;words.forEach((w,n)=>{w.classList.toggle('on',n===d);w.classList.toggle('gone',n<d)});stops.forEach((b,n)=>n===d-1?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
},()=>{far=small?vw*1.25:pin.offsetHeight*1.15})
cal.style.transformOrigin='50% -6%'
// two sheets ahead are loaded at the start, the other photos with the first scroll
addEventListener('scroll',()=>all('img',pile).forEach(i=>i.loading='eager'),{once:true,passive:true})
el.classList.add('up')
const come=()=>{const n=days.findIndex(d=>'#'+d.id===location.hash);if(n>=0)scrollTo({top:spot(n+1),behavior:'instant'})}
addEventListener('load',()=>requestAnimationFrame(come));addEventListener('hashchange',come)
start()
})()
