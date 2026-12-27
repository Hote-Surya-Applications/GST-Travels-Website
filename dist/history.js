(()=>{
 const items=[...document.querySelectorAll('.era')],rail=$('.eras div'),links=[...rail.children],bar=$('.eras i')
 let current=-1,queued=false
 function draw(){
  queued=false
  const y=innerHeight*.48
  let idx=0
  items.forEach((item,i)=>{
   const r=item.getBoundingClientRect()
   if(r.top<=y)idx=i
   if(r.bottom>0&&r.top<innerHeight*.94){
    item.classList.add('in')
    if(!motion.matches)item.style.setProperty('--drift',(-12*(innerHeight-r.top)/(innerHeight+r.height))+'%')
   }
  })
  const rect=$('.chronicle').getBoundingClientRect()
  bar.style.transform='scaleX('+Math.min(1,Math.max(0,(y-rect.top)/rect.height))+')'
  if(idx===current)return
  current=idx
  links.forEach((a,i)=>a.toggleAttribute('aria-current',i===idx))
  links[idx].setAttribute('aria-current','step')
  rail.scrollTo({left:rail.scrollLeft+links[idx].getBoundingClientRect().left-rail.getBoundingClientRect().left-rail.clientWidth/2+24,behavior:motion.matches?'instant':'smooth'})
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(draw)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);draw()
})()
