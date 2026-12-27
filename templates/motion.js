function refresh(){
 if($('#planner'))renderPlan()
 const add=$('#add'),use=$('#use')
 if(add){
  let i=Number(add.dataset.id)
  add.textContent=trip.saved.includes(i)?'Remove from trip':'Add to trip'
  add.onclick=()=>toggle(i)
 }
 if(use){
  let i=Number(use.dataset.route)
  use.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
  use.onclick=()=>{trip.route=i;save();plan()}
 }
}
refresh()
addEventListener('pageshow',e=>{
 if(e.persisted){
 try{Object.assign(trip,JSON.parse(localStorage.andaman||'{}'))}catch{}
 save();refresh()
 }
})
function initCarousel(next){
 const btn=$('#play')
 let playing=!motion.matches,timer
 function reset(){
 clearInterval(timer)
 btn.textContent=playing?'Ⅱ':'▶'
 btn.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
 if(playing)timer=setInterval(()=>{if(!document.hidden&&!modal.open&&scrollY<100&&!head.classList.contains('open'))next(1)},9500)
 }
 btn.onclick=()=>{playing=!playing;reset()}
 document.querySelectorAll('.slider .circle').forEach(el=>el.addEventListener('click',reset))
 motion.addEventListener('change',()=>{playing=!motion.matches;reset()})
 reset()
}
const frames=Array.from(document.querySelectorAll('.frame')),journey=$('#journey')
const clamp=x=>Math.max(0,Math.min(x))
function updateScene(){
 if(!journey)return
 const bounds=journey.getBoundingClientRect()
 const travel=-bounds.top/Math.max(1,bounds.height-innerHeight)*2.6
 frames.forEach((f,i)=>{
  let reveal=motion.matches||!i?1:clamp((travel-i+.62)/.62)
  let active=motion.matches||i===Math.floor(clamp((travel+.32)/2)*2)
  f.inert=!active
  f.style.setProperty('--cut',(100-100*reveal)+'%')
  f.style.setProperty('--zoom',motion.matches?1:1.13-clamp((travel-i+.5)/1.4)*.13)
  f.style.setProperty('--shift',(1-reveal)*65+'px')
 })
}
if(journey){
 let pending=false
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;updateScene()})}},{passive:true})
 addEventListener('resize',updateScene)
 motion.addEventListener('change',updateScene)
 updateScene()
}
document.querySelectorAll('.card').forEach(el=>{
 el.style.animationDelay=(Array.from(el.parentElement.children).indexOf(el)%3)*.075+'s'
 el.onpointermove=e=>{
 if(motion.matches||e.pointerType!=='mouse')return
 let r=el.getBoundingClientRect()
 el.style.transform='perspective(850px) rotateY('+((e.clientX-r.left)/r.width-.5)*8+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*8+'deg)'
 }
 el.onpointerleave=()=>el.style.transform=''
})
function setupIslands(){
 const strip=$('.isle-strip')
 if(!strip)return
 const items=Array.from(strip.children),compact=matchMedia('(max-width: 930px)'),buttons=document.querySelectorAll('.isle-controls button')
 let active=0,hover,raf
 function select(i){
  active=i
  items.forEach((item,index)=>item.classList.toggle('selected',index===i))
  $('.isle-meter i').style.transform='translateX('+100*i+'%)'
 }
 function move(i){
  i=(i+items.length)%items.length
  if(compact.matches)strip.scrollTo({left:items[i].offsetLeft-items[0].offsetLeft,behavior:motion.matches?'instant':'smooth'})
  else select(i)
 }
 items.forEach((item,i)=>{
  item.addEventListener('pointerenter',e=>{
   if(compact.matches||e.pointerType!=='mouse')return
   clearTimeout(hover)
   hover=setTimeout(()=>select(i),105)
  })
  item.addEventListener('pointerleave',()=>clearTimeout(hover))
  item.addEventListener('focus',()=>{clearTimeout(hover);move(i)})
  item.addEventListener('click',e=>{
   if(!compact.matches&&!item.classList.contains('selected')&&matchMedia('(hover:none)').matches){e.preventDefault();select(i)}
  })
  item.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();items[(i+(e.key==='ArrowRight'?1:-1)+items.length)%items.length].focus({preventScroll:true})
  })
 })
 buttons[0].onclick=()=>move(active-1)
 buttons[1].onclick=()=>move(active+1)
 strip.addEventListener('scroll',()=>{
  if(!compact.matches||raf)return
  raf=requestAnimationFrame(()=>{
   const step=items[1].offsetLeft-items[0].offsetLeft
   select(Math.max(0,Math.min(items.length-1,Math.round(strip.scrollLeft/step))))
   raf=0
  })
 },{passive:true})
 compact.addEventListener('change',()=>move(active))
 const reveal=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){
   strip.classList.add('arrived');reveal.disconnect()
  }
 },{threshold:.12})
 reveal.observe(strip)
}
setupIslands()
