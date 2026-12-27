// The page of an island. How far each layer of the poster moves is set in templates/views.py; the same sum for the first moment is in island.css.
// The booklet is a paper concertina: its leaves unfold from the cover, then the strip travels sideways, a little squeezed while you scroll fast.
// With "reduce motion" on, the poster is a still picture and the leaves lie side by side.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,at,go,jump,reach,sized,refit,start}=poster,{saved,tell,stamp,fly}=postal
let vw,vh,small;sized(v=>({vw,vh,small}=v))

// --- A place you keep: its stamp flies into the trip
const spots=all('.fold [data-place]')
function dress(e){
 const i=+e.dataset.place,kept=saved(i);e.classList.toggle('kept',kept)
 q('.tear',e).setAttribute('aria-label',(kept?'Take '+places[i][0]+' out of':'Add '+places[i][0]+' to')+' my trip')
}
const refresh=()=>spots.forEach(dress)
spots.forEach(e=>{
 const i=+e.dataset.place,button=q('.tear',e)
 button.onclick=()=>{
  const was=saved(i),r=q('.photo',e).getBoundingClientRect(),b=button.getBoundingClientRect(),height=clamp(vh*.3,150,330),width=height*16/19
  toggle(i);dress(e);tell(i,was)
  if(live&&!was)fly(stamp(i),{left:clamp(b.left+b.width/2-width/2,8,vw-width-8),top:clamp(b.top+b.height/2-height*.3,8,vh-height-8),width,height})
 }
})
refresh();addEventListener('pageshow',e=>{if(e.persisted)refresh()})
if(!live){start();return}

// ============================ Motion from here on ============================
const vary=(el,k,v)=>{const was=el.now??={};if(was[k]!==v)el.style.setProperty(k,was[k]=v)}
// --- The poster
{
 // every layer gets its own transform: a variable on the whole poster would make the browser look at every leaf and star again
 const el=q('.view'),title=q('.title',el),tide=q('.tide',el),off=+getComputedStyle(title).getPropertyValue('--off')||-62
 const layers=all('.lay',el).map(l=>{const v=(k,d=0)=>+(l.style.getPropertyValue('--'+k)||d);return{l,x0:v('x0'),x1:v('x1'),y0:v('y0'),y1:v('y1'),s0:v('s0',1),s1:v('s1',1),px:v('px'),py:v('py'),side:v('side')}})
 let unit=1,sky=vh
 scene(el,p=>{
  for(const{l,x0,x1,y0,y1,s0,s1,px,py,side}of layers){
   const x=(small?px*unit:0)+side*Math.max(0,vw/2-800*unit)+mix(x0,x1,p)*vw/100,y=(small?py*unit:0)+mix(y0,y1,p)*sky/100
   put(l,'transform',`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${mix(s0,s1,p).toFixed(4)})`)
  }
  put(title,'transform',`translate3d(0,${(p*off*sky/100).toFixed(2)}px,0)`)
  if(tide)vary(tide,'--p',p.toFixed(3))
 },()=>{unit=parseFloat(getComputedStyle(layers[0].l).width)/1600;sky=q('.pin',el).offsetHeight})
 reach(q('.foot a',el),()=>at(el,0))
}

// --- The booklet
{
 const el=q('.fold'),pin=q('.pin',el),strip=q('.strip',el),leaves=all('.leaf',el),map=q('.map',el),dock=q('.towns',el),tabs=dock?all('a',dock):[],each=!!dock?.classList.contains('each')
 const N=leaves.length,REST=17*Math.PI/180,SHUT=88*Math.PI/180
 let w=1,far=1,eye=0,step=1,edge=0,from=0,to=1,open=1,travel=1,squeeze=0,here=-1
 /** Scroll position where leaf n stands at the left (side 0) or in the middle (side .5) of the screen. */
 const place=(n,middle)=>at(el,0)+open+clamp((middle?n+.5-from:n)/(to-from))*travel
 const dusk=leaves.map(l=>q('.dusk',l))
 leaves.forEach((l,n)=>all('a,button',l).forEach(e=>reach(e,()=>place(n,true))))
 tabs.forEach(t=>t.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();go(place(+t.dataset.leaf,each),{duration:1.4})}))
 scene(el,(p,t,dt,into)=>{
  const o=part(into,0,open),u=from+(to-from)*part(into,open,open+travel)
  squeeze+=((o<1?0:clamp(Math.abs(poster.speed)*.006,0,.42))-squeeze)*Math.min(1,dt*7)
  if(squeeze<.002)squeeze=0
  const rest=REST+squeeze,wide=w*Math.cos(rest),deep=w*Math.sin(rest);let x=edge,z=0
  leaves.forEach((l,n)=>{
   let a=rest,left,back
   if(o<1){ // unfolding: every leaf starts at the edge of the one before it
    a=n?mix(SHUT,REST,ease(clamp(o*1.5-(n-1)/N*.5))):REST*ease(o)
    if(!n)z=-w*Math.sin(a)
    left=x;back=z;x+=w*Math.cos(a);z+=(n%2?-1:1)*w*Math.sin(a)
   }else{left=vw/2+(n-u)*wide;back=n%2?0:-deep}
   const seen=left>-w*1.6&&left<vw+w*.6
   put(l,'visibility',seen?'':'hidden')
   if(seen){
    // the leaf seen from the middle of the screen, as a flat shape: nothing on the page has real depth. Leaves nearer the middle cover the others
    const turn=n%2?a:-a,s=Math.sin(turn)/far,k=back/far,mid=vw/2
    put(l,'transform',`matrix3d(${(Math.cos(turn)+mid*s).toFixed(5)},${(eye*s).toFixed(5)},0,${s.toFixed(8)},0,1,0,0,0,0,1,0,${(left-mid*k).toFixed(2)},${(-eye*k).toFixed(2)},0,${(1-k).toFixed(5)})`)
    put(l,'zIndex',String(Math.max(1,999-Math.round(Math.abs(left+w*Math.cos(a)/2-mid)/4))))
    if(dusk[n])put(dusk[n],'opacity',((n%2?.42:.1)*Math.sin(a)).toFixed(3))}
  })
  const come=1-Math.pow(1-clamp(1+into/vh),2),gone=(u-from)/(to-from)
  put(map,'transform',`translate(${((1-come)*30-gone*34-ease(o)*6).toFixed(2)}vw,0) rotate(${((1-come)*12-gone*8).toFixed(2)}deg)`)
  put(strip,'transform',come<1?`translate(${((1-come)*-40).toFixed(2)}vw,0)`:'')
  if(dock){
   let n=-1;const lead=u-from+.35;if(o===1||o>.7)tabs.forEach((t,i)=>{if(+t.dataset.leaf<=(each?u:lead+.65))n=i});if(o>.7&&n<0)n=0
   const on=o>.7&&into<open+travel+vh*.3
   dock.classList.toggle('on',on)
   if(n!==here){here=n;tabs.forEach((t,i)=>i===n?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current'))}
  }
 },()=>{
  w=leaves[0].offsetWidth;far=w*3.4;eye=pin.offsetHeight*.4-strip.offsetTop-leaves[0].offsetHeight/2;edge=small?vw*.06:vw*.08;step=w*Math.cos(REST)
  from=(vw/2-edge)/step;to=Math.max(from+.01,N-from)
  open=vh*.95;travel=(to-from)*step/(small?.95:1.3)
  put(el,'height',Math.round(pin.offsetHeight+open+travel+vh*.3)+'px')
 })
 // pull the strip with a finger or the mouse, or push it sideways on a touch pad
 let grab=null,moved=0
 const pull=dx=>jump(clamp(scrollY-dx*(small?1/.95:1/1.3),at(el,0),at(el,0)+open+travel))
 pin.addEventListener('pointerdown',e=>{moved=0;if(e.button||e.target.closest('button,.dock'))return;grab={x:e.clientX,y:e.clientY,on:false,v:0,t:e.timeStamp}})
 addEventListener('pointermove',e=>{
  if(!grab)return
  const dx=e.clientX-grab.x
  if(!grab.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-grab.y))return;grab.on=true;pin.classList.add('pulled')}
  grab.v=mix(grab.v,dx/Math.max(1,e.timeStamp-grab.t),.5);grab.t=e.timeStamp;grab.x=e.clientX;moved+=Math.abs(dx);pull(dx)
 })
 const drop=()=>{if(grab?.on){pin.classList.remove('pulled');if(Math.abs(grab.v)>.15)go(clamp(scrollY-grab.v*320,at(el,0),at(el,0)+open+travel),{duration:.9})}grab=null}
 addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
 pin.addEventListener('click',e=>{if(moved>10){e.preventDefault();e.stopPropagation()}moved=0},true)
 pin.addEventListener('dragstart',e=>e.preventDefault())
 pin.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();pull(-e.deltaX)}},{passive:false})
}

// --- The tickets slide in one after another
{
 const el=q('.sail'),slips=all('.tickets li,.blank',el);let tops=[]
 slips.forEach((s,n)=>all('a',s).forEach(a=>reach(a,()=>at(el,0)+tops[n]-vh*.4)))
 scene(el,(p,t,dt,into)=>slips.forEach((s,n)=>{
  const e=1-Math.pow(1-clamp((into+vh*.96-tops[n])/(vh*.42)),3)
  put(s,'transform',e<1?`translate3d(${((1-e)*62).toFixed(2)}vw,0,0) rotate(${((1-e)*(n%2?-9:9)).toFixed(2)}deg)`:'')
 }),()=>{tops=slips.map(s=>s.offsetTop)})
}

// --- The next island. The link lands on the same picture, so it feels like scrolling on
{
 const el=q('.next'),link=q('a.view',el),title=q('.title',el)
 scene(el,(p,t,dt,into)=>{const away=clamp(-into/vh);put(title,'transform',away?`translate3d(0,${(away*26).toFixed(2)}vh,0)`:'')})
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return
  e.preventDefault()
  const top=at(el,0);addEventListener('pageswap',e=>e.viewTransition?.skipTransition(),{once:true})
  const leave=()=>{location.href=link.href}
  if(Math.abs(top-scrollY)<3)leave();else go(top,{duration:.45,force:true,lock:true,onComplete:leave})
 })
}
start()
})()
