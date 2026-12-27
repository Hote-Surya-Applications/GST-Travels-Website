// Shared by the full-scroll pages: the menu, the header, smooth scrolling and the loop that moves the scenes.
// A page lists its moving scenes with poster.scene() and then calls poster.start(). Colours and sizes: poster.css.
// With "reduce motion" on there are no scenes: the page is a normal static page and only the header reacts.
const poster=(()=>{
const q=(s,e=document)=>e.querySelector(s),all=(s,e=document)=>[...e.querySelectorAll(s)]
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,part=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>t*t*(3-2*t)
const root=document.documentElement,live=root.classList.contains('live'),header=q('header'),main=q('main')
let lenis,vw=innerWidth,vh=innerHeight,small=false

// --- Full-screen menu
const openMenu=window.menu
window.menu=force=>{
 openMenu(force)
 const open=header.classList.contains('open')
 main.inert=open;q('footer').inert=open
 glide=null;lenis&&(open?lenis.stop():lenis.start())
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);q('.menu').focus()}})

// --- Which text colour the header needs (data-tone on each section), and hiding it on the way down
const toned=all('main [data-tone]');let lastY=scrollY,run=0,held=0
let zones=[]
const topOf=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y} // the place on the page, without tilt or movement
function mapTones(y){ // panels stay pinned until the end of their stack, so they count until there
 zones=toned.map(el=>{
  const slab=el.closest('.stack')
  if(!slab){const top=topOf(el);return{el,top,end:top+el.offsetHeight}}
  const s=slab.getBoundingClientRect();let top=s.top+y;for(let e=el.previousElementSibling;e;e=e.previousElementSibling)top+=e.offsetHeight
  return{el,top,end:s.bottom+y}
 })
}
function dressHeader(y){
 let tone='light'
 for(const z of zones)if(z.top<=y+46&&z.end>y+46)tone=z.el.dataset.tone
 if(header.dataset.tone!==tone)header.dataset.tone=tone
 const d=y-lastY;lastY=y
 run=Math.sign(d)===Math.sign(run)?run+d:d
 if(y<vh*.5||run<-40)header.classList.remove('away')
 else if(run>30&&performance.now()>held)header.classList.add('away')
}
// keep the header in view for a while, for example when something is added to the trip
const showHeader=ms=>{held=performance.now()+ms;run=0;header.classList.remove('away')}

// --- Smooth scrolling
if(live&&window.Lenis){
 lenis=new Lenis({lerp:.1,prevent:n=>!!n.closest?.('dialog')})
 new MutationObserver(()=>q('dialog').open?lenis.stop():lenis.start()).observe(q('dialog'),{attributes:true,attributeFilter:['open']})
}
const jump=y=>{glide=null;lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo({top:y,behavior:'instant'})}
const go=(top,opt)=>{
 if(!lenis)return scrollTo({top,behavior:live?'smooth':'instant'})
 if(touch){glide={from:scrollY,top:clamp(top,0,root.scrollHeight-innerHeight),t0:0,ms:(opt?.duration||1.2)*1000,curve:opt?.easing||(t=>1-Math.pow(1-t,3)),done:opt?.onComplete,lock:opt?.lock};return}
 if(lenis.isScrolling!=='smooth')lenis.animatedScroll=lenis.targetScroll=scrollY // start from where the page is now
 lenis.scrollTo(top,opt)
}
// Phones: a plain smooth scroll. It never asks the browser where the page is while it runs, because an iPhone answers late.
// After the last step it looks for a moment whether the page has really arrived, and puts it there if not. A finger on the screen stops it
const touch=matchMedia('(hover:none) and (pointer:coarse)').matches
let glide=null
function gliding(ms){
 const g=glide;g.t0||=ms
 const t=Math.min(1,(ms-g.t0)/g.ms)
 if(t<1||!g.end){scrollTo({top:mix(g.from,g.top,g.curve(t)),behavior:'instant'});if(t===1)g.end=g.look=ms;return}
 if(ms-g.look>120){g.look=ms;if(Math.abs(scrollY-g.top)>2)scrollTo({top:g.top,behavior:'instant'})}
 if(g.done){const f=g.done;g.done=null;f()}
 if(ms-g.end>700&&glide===g)glide=null
}
for(const e of['touchstart','wheel'])addEventListener(e,()=>{if(!glide?.lock)glide=null},{passive:true,capture:true})
// Keyboard: a link inside a scene may be out of sight, so tabbing to it moves the page to where it shows
const reach=(link,place)=>link.addEventListener('focus',()=>{if(link.matches(':focus-visible')){const y=place();if(y!=null)jump(y)}})
if(live)document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]'),t=a&&q(a.getAttribute('href'))
 if(t){e.preventDefault();go(t.getBoundingClientRect().top+scrollY,{duration:1.8});history.replaceState(null,'',a.getAttribute('href'))}
})

// --- Scenes. draw(progress 0-1, seconds, seconds since the last frame, pixels scrolled into the section)
const scenes=[],sizers=[]
const scene=(sel,draw,setup)=>{const el=sel.nodeType?sel:q(sel);scenes.push({el,draw,setup,seen:null});return el}
const at=(sel,p)=>{const el=sel.nodeType?sel:q(sel),s=scenes.find(s=>s.el===el);return s.top+p*s.run}
// write a style only when it changes
const put=(el,k,v)=>{const was=el.was??={};if(was[k]!==v)el.style[k]=was[k]=v}
// tells a page script the screen size, now and whenever it changes
const sized=f=>{sizers.push(f);f({vw,vh,small})}
function measure(){
 vw=root.clientWidth;vh=innerHeight;small=matchMedia('(max-aspect-ratio:1/1),(max-width:760px) and (max-aspect-ratio:3/2)').matches
 for(const f of sizers)f({vw,vh,small})
 for(const s of scenes)s.setup?.()
 mapTones(scrollY)
 for(const s of scenes){const r=s.el.getBoundingClientRect(),pin=q('.pin',s.el);s.top=r.top+scrollY;s.h=r.height;s.run=Math.max(1,r.height-(pin?pin.offsetHeight:vh))}
}
let before=0,trail=[]
function frame(ms){
 // Did the browser move the page itself during a smooth scroll? Then stay there. An iPhone tells the scroll position a few frames late,
 // so a place the scroll passed in the last half second is not a reason to stop
 if(lenis?.isScrolling==='smooth'){
  trail.push(lenis.animatedScroll);if(trail.length>30)trail.shift()
  if(scrollY<Math.min(...trail)-3||scrollY>Math.max(...trail)+3){trail=[];jump(scrollY)}
 }else if(trail.length)trail=[]
 lenis?.raf(ms);if(glide)gliding(ms)
 const t=ms/1000,dt=Math.min(.033,t-before||.016),y=scrollY;before=t
 for(const s of scenes){
  const near=s.h>0&&y+vh*1.15>s.top&&y<s.top+s.h+vh*.15
  if(near||s.seen||s.fresh){s.draw(clamp((y-s.top)/s.run),t,dt,y-s.top);s.fresh=false}
  if(s.seen!==near)s.el.classList.toggle('off',!near)
  s.seen=near
 }
 dressHeader(y)
 requestAnimationFrame(frame)
}
let size=''
function resized(){const now=root.clientWidth+'x'+(small?screen.height:innerHeight);if(now!==size){size=now;refit()}}
function refit(){measure();scenes.forEach(s=>s.fresh=true)}
function start(){
 if(!live){
  const now=()=>{mapTones(scrollY);dressHeader(scrollY)}
  addEventListener('scroll',now,{passive:true});addEventListener('resize',()=>{measure();now()});measure();now();return
 }
 new ResizeObserver(()=>requestAnimationFrame(refit)).observe(main)
 addEventListener('resize',resized)
 document.fonts?.ready.then(refit)
 measure();size=root.clientWidth+'x'+innerHeight;scenes.forEach(s=>s.fresh=true)
 requestAnimationFrame(frame)
}
return{q,all,clamp,mix,part,ease,live,header,main,put,scene,at,jump,go,reach,sized,showHeader,start,refit,get speed(){return lenis?.velocity||0}}
})()
