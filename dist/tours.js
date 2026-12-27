(()=>{
const tabs=[...document.querySelectorAll('.choose')],panels=[...document.querySelectorAll('.itinerary')]
const rail=$('.route-nav'),progress=$('.track-line')
let panel,days,stage,preview,active=-1,tick=0,over=-1,delay
const observer=new IntersectionObserver(events=>events.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('entered');observer.unobserve(e.target)}
}),{threshold:.08})
function displayDay(index){
 if(index===active)return
 active=index
 days.forEach((day,i)=>{
  day.classList.toggle('current',i===active)
  day.classList.toggle('passed',i<active)
 })
 const day=days[index].dataset
 stage.querySelector('b').textContent='Day '+(index+1)
 stage.querySelector('i').style.transform='scaleX('+((index+1)/days.length)+')'
 const img=new Image(),link=preview
 img.onload=()=>{
  if(link!==preview||index!==active)return
  link.querySelector('img').replaceWith(img)
  link.href=day.url
  link.querySelector('.caption span').textContent=day.caption
  if(!motion.matches)img.animate([{opacity:.18,scale:1.06},{opacity:1,scale:1}],{duration:570,easing:'ease-out'})
 }
 img.alt=''
 img.src=day.photo+'.webp'
}
function update(){
 tick=0
 const top=rail.getBoundingClientRect().bottom
 const box=panel.getBoundingClientRect()
 const line=innerWidth<=740?stage.getBoundingClientRect().bottom+80:top+(innerHeight-top)*.42
 let index=0
 days.forEach((day,i)=>{if(day.getBoundingClientRect().top<=line)index=i})
 if(box.bottom<=innerHeight+30)index=days.length-1
 const fraction=Math.min(1,Math.max(0,(top-box.top)/Math.max(1,box.height-innerHeight+top)))
 progress.style.transform='scaleX('+fraction+')'
 if(!motion.matches)preview.style.setProperty('--shift',(fraction*7-3.5)+'%')
 displayDay(over<0?index:over)
}
function schedule(){
 clearTimeout(delay);over=-1
 if(!tick)tick=requestAnimationFrame(update)
}
function choose(n,jump=false){
 clearTimeout(delay);over=-1;active=-1
 panel=document.getElementById('route-'+n)
 panels.forEach(p=>p.hidden=p!==panel)
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.length===n[0])))
 days=[...panel.querySelectorAll('li')]
 stage=panel.querySelector('.photo-side')
 preview=panel.querySelector('.photograph')
 days.forEach(d=>observer.observe(d))
 if(jump){
  history.replaceState(null,'','#route-'+n)
  panel.scrollIntoView({block:'start',behavior:'instant'})
 }
 update()
}
panels.forEach(p=>{
 const list=p.querySelector('ol')
 list.querySelectorAll('li').forEach((li,i)=>{
  li.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||innerWidth<=740)return
   clearTimeout(delay);delay=setTimeout(()=>{over=i;displayDay(i)},90)
  }
  li.onfocusin=()=>displayDay(i)
 })
 list.onpointerleave=schedule
 list.onfocusout=schedule
})
document.querySelectorAll('button[data-length]').forEach(b=>b.onclick=()=>choose(b.dataset.length,true))
function syncButtons(){
 document.querySelectorAll('.use-route').forEach(btn=>{
  let i=Number(btn.dataset.trip)
  btn.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
  btn.onclick=()=>{trip.route=i;save();plan()}
 })
}
syncButtons()
addEventListener('pageshow',syncButtons)
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
document.querySelectorAll('.picker select').forEach(el=>el.onchange=()=>{const key=el.value;el.selectedIndex=[...el.options].findIndex(o=>o.defaultSelected);choose(key,true);panel.querySelector('select').focus({preventScroll:true})})
const initial=panels.find(p=>'#'+p.id===location.hash)
choose(initial?initial.id.slice(6):'6')
if(initial)requestAnimationFrame(()=>initial.scrollIntoView({behavior:'instant'}))
})()
