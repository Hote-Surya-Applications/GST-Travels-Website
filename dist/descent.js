// The Experiences page. A traveller climbs down with you and changes gear in every zone. The figure itself is held in place by CSS (sticky).
// The drawings are made in templates/descent.py. With "reduce motion" on there is no traveller and nothing moves.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,sized,start}=poster,{saved,tell,stamp,fly}=postal
let vw,vh,small;sized(v=>({vw,vh,small}=v))

// --- Keep an activity for the trip
const keeps=all('.keep')
const dress=b=>{const i=+b.dataset.place,on=saved(i);b.hidden=false;b.classList.toggle('in',on);b.textContent=on?'In my trip':'Add to my trip';b.setAttribute('aria-label',on?'Take '+places[i][0]+' out of my trip':'Add '+places[i][0]+' to my trip')}
keeps.forEach(b=>b.onclick=()=>{
 const i=+b.dataset.place,was=saved(i),r=b.getBoundingClientRect(),height=clamp(vh*.3,150,330),width=height*16/19
 toggle(i);dress(b);tell(i,was)
 if(live&&!was)fly(stamp(i),{left:clamp(r.left+r.width/2-width/2,8,vw-width-8),top:clamp(r.top-height*.7,8,vh-height-8),width,height})
})
const refresh=()=>keeps.forEach(dress)
refresh();addEventListener('pageshow',e=>{if(e.persisted)refresh()})
if(!live){start();return}

// --- The summit: the title sinks behind the mountain
{
 const el=q('.summit'),h1=q('h1',el),back=q('.back',el),words=q('.start',el)
 scene(el,(p,t,dt,into)=>{const y=clamp(into,0,vh);put(h1,'transform',`translate3d(0,${(y*.62).toFixed(1)}px,0)`);put(back,'transform',`translate3d(0,${(y*.2).toFixed(1)}px,0)`);put(words,'opacity',(1-part(y,vh*.07,vh*.24)).toFixed(2))})
}
// --- The traveller
{
 const el=q('.world'),man=q('.figure',el),guide=q('.guide',el),hill=q('.summit .hill:not(.back)',el),zones=all('.zone',el).map(z=>({z,key:z.id})),marks=all('.gauge a'),gauge=q('.gauge')
 const gear=Object.fromEntries(zones.map(({key})=>[key,q('.g-'+key,man)]))
 let now='',on=false,tilt=0,side=0
 scene(el,(p,t,dt,into)=>{
  const line=into+vh*.55;let key='peak'
  for(const g of zones)if(g.top<=line)key=g.key
  if(key!==now){gear[now]?.classList.remove('on');gear[key].classList.add('on');marks.forEach(a=>a.dataset.zone===key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));now=key}
  const wet=key==='shallow'||key==='reef',sea=wet||key==='creek'
  tilt=mix(tilt,clamp(poster.speed*(wet?.9:.35),-24,24),Math.min(1,dt*6))
  // on phones he walks from the summit to the left side
  const x=small?side*(1-ease(clamp(into/(vh*.55)))):0
  const step=sea?Math.sin(t*1.5)*5:-Math.abs(Math.sin(into/46))*7
  put(man,'transform',`translate3d(${(x+(sea?Math.sin(t*.8)*4:0)).toFixed(1)}px,${step.toFixed(1)}px,0) rotate(${(tilt+(sea?Math.sin(t*1.1)*3:0)).toFixed(2)}deg)`)
  const show=into>vh*.5&&p<.985
  if(show!==on)gauge.classList.toggle('on',on=show)
 },()=>{
  // he starts with his feet on the summit, which is drawn at 92 of 900
  const hero=q('.summit',el).offsetHeight,h=parseFloat(getComputedStyle(hill).height)
  put(guide,'top',(hero-h+92*Math.max(vw/1600,h/900)-man.offsetHeight*.9).toFixed(0)+'px')
  for(const g of zones)g.top=g.z.offsetTop;side=vw/2-man.offsetLeft-man.offsetWidth/2})
}
// --- Photos drift a little inside their frames
all('.shape').forEach(s=>{
 const img=q('img',s),z=s.closest('.zone');let mid=0
 scene(z,(p,t,dt,into)=>put(img,'transform',`translate3d(0,${(clamp((into+vh/2-mid)/vh,-1,1)*-5-5).toFixed(2)}%,0)`),()=>{mid=s.parentNode.offsetTop+s.offsetTop+s.offsetHeight/2})
})
// --- The lamp in the cave follows the pointer. Without a mouse it shines from the helmet
{
 const el=q('.cavern'),lamp=q('.finds',el);let mx=null,my=0,x=0,y=0
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}},{passive:true})
 scene(el,(p,t,dt,into)=>{
  const tx=mx??vw*(small?.42:.6),ty=(mx===null?vh*.5:my)+into,k=Math.min(1,dt*9)
  x=mix(x,tx,k);y=mix(y,ty,k);lamp.style.setProperty('--x',x.toFixed(0)+'px');lamp.style.setProperty('--y',y.toFixed(0)+'px')
 })
}
start()
})()
