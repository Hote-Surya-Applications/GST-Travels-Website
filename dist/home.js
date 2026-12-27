(()=>{
const stack=$('.stack'),prints=[...stack.children],dots=$('.dots')
let active=0,down
function turn(delta){
 active=(active+delta+prints.length)%prints.length
 prints.forEach((card,i)=>{
  let pos=(i-active+prints.length)%prints.length
  card.dataset.pos=pos
  card.inert=pos!==0
  dots.children[i].classList.toggle('on',pos===0)
 })
}
prints.forEach(()=>dots.append(document.createElement('i')))
turn(0)
$('.turns .prev').onclick=()=>turn(-1)
$('.turns .next').onclick=()=>turn(1)
stack.addEventListener('touchstart',e=>down=e.touches[0].clientX,{passive:true})
stack.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-down;if(Math.abs(dx)>50)turn(dx<0?1:-1)})
stack.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){turn(e.key==='ArrowRight'?1:-1);prints[active].focus()}}
$('.deck').onpointermove=e=>{
 if(motion.matches||e.pointerType!=='mouse')return
 let rect=stack.getBoundingClientRect()
 stack.style.transform='perspective(900px) rotateY('+(e.clientX-rect.x-rect.width/2)*.035+'deg) rotateX('+(rect.y+rect.height/2-e.clientY)*.025+'deg)'
}
$('.deck').onpointerleave=()=>stack.style.transform=''
document.querySelectorAll('#options details').forEach(el=>el.ontoggle=()=>{
 if(!el.open)return
 let img=$('.view img')
 img.src=el.dataset.photo+'.webp'
 img.alt=el.querySelector('summary').textContent
 if(!motion.matches)img.animate([{opacity:.15,transform:'scale(1.09)'},{opacity:1,transform:'scale(1)'}],{duration:760,easing:'ease-out'})
})
const cards=[...document.querySelectorAll('#tours .card')]
const controls=$('.lengths')
controls.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
 controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
 cards.forEach((card,j)=>card.hidden=i!==0&&!card.querySelector('small').textContent.startsWith(el.textContent))
 $('#tours .gallery').classList.toggle('single',i!==0)
})
})()
