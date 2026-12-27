// The Travel tips page. The lamp turns once between two tips. The beam is one shape cut out of a pale layer that holds the words,
// so the words appear only where the light falls. The sky goes from night to morning. Words: templates/lighthouse.py.
// With "reduce motion" on nothing turns: the tower stands beside the list of tips.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,go,jump,sized,start}=poster
const bands=all('.tower a'),boxes=all('.morning input'),count=q('.count')

// --- The list at the end remembers its ticks
let done=[];try{done=JSON.parse(localStorage.andamanReady||'[]')}catch{}
const tell=()=>{const n=boxes.filter(b=>b.checked).length;count.textContent=n===boxes.length?'All done. Have a good trip!':n?`${n} of ${boxes.length} done`:''}
boxes.forEach(b=>{b.checked=done.includes(b.value);b.onchange=()=>{try{localStorage.andamanReady=JSON.stringify(boxes.filter(b=>b.checked).map(b=>b.value))}catch{};tell()}});tell()

let vw,vh,small;sized(v=>({vw,vh,small}=v))
if(!live){q('.night').dataset.tone='light';start();return}
const night=q('.night'),pin=q('.night .pin'),beam=q('.beam'),glow=q('.glow'),glass=q('.glass'),panels=all('.panel'),N=panels.length,boat=q('.boat'),stars=q('.stars'),head=q('.lamp')

// --- Colours from the palette, mixed for the sky
const rgb=name=>{const e=document.createElement('i');e.style.color=`var(--${name})`;pin.append(e);const c=getComputedStyle(e).color.match(/[\d.]+/g).slice(0,3).map(Number);e.remove();return c}
const blend=(a,b,t)=>a.map((v,i)=>Math.round(mix(v,b[i],t))),css=c=>`rgb(${c})`
const P={};for(const n of['ink','deep','button','sea','gold','cream'])P[n]=rgb(n)
const SKY=[P.ink,P.ink,blend(P.ink,P.deep,.4),blend(P.ink,P.deep,.8),blend(P.deep,P.button,.25),blend(P.deep,P.button,.8),blend(P.button,P.sea,.45),blend(P.button,P.sea,.85),P.gold]
const WATER=[P.deep,P.deep,P.deep,blend(P.deep,P.ink,.35),P.ink,P.ink,P.deep,P.deep,P.deep]
const along=(list,x)=>{const i=Math.min(list.length-2,Math.floor(x));return blend(list[i],list[i+1],clamp(x-i))}
for(let i=0;i<46;i++){const s=document.createElement('i'),z=.5+(i*7%10)/10;s.style.cssText=`left:${(i*61.8)%100}%;top:${(i*37.7)%78}%;scale:${z}`;stars.append(s)}

// --- Where the beam has to reach, so that every word lies in the light
let lx,ly,up,low,reach,rise,run,now=-1,tone=''
const cut=(c,wide)=>{ // c: 1 the light points at the words, 0 it points at you, -1 it points away
 const a=Math.abs(c),k=reach*c,thin=.35+.65*a
 const p=small?[[-rise*wide*thin,-1],[rise*wide*thin,-1]].map(([x,y])=>[lx+x*reach*a,ly+y*reach*a]):[[1,-up*wide*thin],[1,low*wide*thin]].map(([x,y])=>[lx+x*k,ly+y*Math.abs(k)])
 return`polygon(${lx.toFixed(1)}px ${ly.toFixed(1)}px,${p.map(v=>v.map(n=>n.toFixed(1)+'px').join(' ')).join()})`
}
const posAt=y=>clamp(y/run*N,0,N)
scene(night,(p,t,dt,into)=>{
 const pos=posAt(into),i=Math.min(N-1,Math.floor(pos)),f=pos-i,last=i===N-1
 const turn=last?ease(part(f,.42,.8)):ease(part(f,.3,.8)),c=last?1-turn:small?Math.cos(turn*Math.PI):Math.cos(turn*2*Math.PI)
 const n=!last&&turn>.5?i+1:i,sky=along(SKY,pos*(SKY.length-1)/N)
 put(pin,'background',css(sky));put(q('.water'),'background',css(along(WATER,pos*(WATER.length-1)/N)))
 put(glow,'background',css(blend(sky,P.gold,.38)))
 const out=last&&turn>=1;put(beam,'visibility',out?'hidden':'visible');put(glow,'visibility',out?'hidden':'visible')
 if(!out){put(beam,'clipPath',cut(c,1));put(glow,'clipPath',cut(c,1.16))}
 put(glass,'fill',css(blend(P.cream,P.sea,last?turn:0)))
 put(stars,'opacity',(1-part(pos,3,5.5)).toFixed(2))
 put(boat,'transform',`translate3d(${mix(-.12*vw,vw*1.02,pos/N).toFixed(1)}px,${(Math.sin(t*1.3)*2).toFixed(1)}px,0)`)
 if(n!==now){now=n;panels.forEach((e,m)=>e.classList.toggle('on',m===n));bands.forEach((b,m)=>m===n-1?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
 const want=pos>6.4||small&&c>.5?'light':'dark';if(want!==tone)night.dataset.tone=tone=want
},()=>{
 const h=pin.offsetHeight,r=pin.getBoundingClientRect(),g=glass.getBoundingClientRect();lx=g.left-r.left+g.width/2;ly=g.top-r.top+g.height/2;run=Math.max(1,night.offsetHeight-h)
 const b=panels.map(e=>{const s=e.getBoundingClientRect();return{l:s.left-r.left,t:s.top-r.top,b:s.bottom-r.top}}),top=Math.min(...b.map(s=>s.t))-vh*.03,end=Math.max(...b.map(s=>s.b))+vh*.03,left=b[0].l-vw*.02
 if(small){rise=Math.max(lx,vw-lx)/Math.max(18,ly-end);reach=ly*1.05}
 else{up=(ly-top)/(left-lx);low=(end-ly)/(left-lx);reach=(vw-lx)*1.04}
})
// --- Links: a stripe of the tower, or an address such as travel-tips.html#ferries
const place=n=>night.getBoundingClientRect().top+scrollY+(n+.12)/N*run
const find=hash=>panels.findIndex(e=>e.id&&'#'+e.id===hash)
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]'),n=a?find(a.getAttribute('href')):-1;if(n<0)return
 e.preventDefault();e.stopPropagation();go(place(n),{duration:Math.min(3,1.4+Math.abs(n-now)*.3)});history.replaceState(null,'',a.hash)
},true)
panels.forEach((e,n)=>all('a',e).forEach(a=>poster.reach(a,()=>n===now?null:place(n))))
const come=()=>{const n=find(location.hash);if(n>0)jump(place(n))}
addEventListener('load',()=>requestAnimationFrame(come));addEventListener('hashchange',come)
start()
})()
