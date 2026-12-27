(()=>{
const form=$('.finder'),query=$('#lookup'),interest=$('#interest'),matches=$('.matches'),guide=$('#guide')
const links=[...document.querySelectorAll('.region-links a')]
const chapters=[...document.querySelectorAll('.chapter')].map((el,index)=>({
 el,link:links[index],vista:el.querySelector('.vista'),more:el.querySelector('.more-places'),
 rows:[...el.querySelectorAll('.stop')],expanded:false,selected:-1
}))
const norm=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
let current,frame,editing=false,hovered=null,queued
function drawPhoto(c,row){
 if(!row)return
 const i=+row.dataset.place
 if(i===c.selected)return
 c.selected=i
 c.rows.forEach(r=>r.classList.toggle('active',r===row))
 const v=c.vista,old=v.querySelector('img')
 const set=()=>{
  v.href=guides[i]
  v.querySelector('.photo-credit span').textContent=(places[i][8]?'Regional view · ':'')+places[i][0]
 }
 if(old.getAttribute('src')===i+'.webp'){set();return}
 const img=new Image()
 img.alt=''
 img.onload=()=>{
  if(i!==c.selected)return
  old.replaceWith(img);set()
  if(!motion.matches)img.animate([{opacity:.25,scale:1.04},{opacity:1,scale:1}],{duration:480,easing:'ease-out'})
 }
 img.src=i+'.webp'
}
function heart(row){
 const i=+row.dataset.place,btn=row.querySelector('button'),saved=trip.saved.includes(i)
 btn.setAttribute('aria-pressed',String(saved))
 btn.setAttribute('aria-label',(saved?'Remove from trip, ':'Save to trip, ')+places[i][0])
}
function update(){
 frame=null
 const height=innerHeight,nav=$('.navigator').getBoundingClientRect(),line=nav.bottom+height*.19
 const available=chapters.filter(c=>!c.el.hidden)
 let active=available[0]
 for(const c of available){
  const box=c.el.getBoundingClientRect()
  if(box.top<line)active=c
  if(box.bottom<0||box.top>height)continue
  if(!motion.matches)c.vista.style.setProperty('--pan',((box.top-height/2+box.height/2)/(height+box.height)*8)+'%')
  if(innerWidth>880&&!hovered&&box.top<height*.6&&box.bottom>line){
   const rows=c.rows.filter(r=>!r.hidden)
   let closest=rows[0]
   for(const r of rows)if(r.getBoundingClientRect().top<=height*.58)closest=r
   drawPhoto(c,closest)
  }
 }
 if(active!==current){
  current=active
  links.forEach(a=>a.removeAttribute('aria-current'))
  if(active){
   active.link.setAttribute('aria-current','location')
   const bar=$('.region-links')
   bar.scrollTo({left:active.link.offsetLeft-(bar.clientWidth-active.link.offsetWidth)/2,behavior:motion.matches?'instant':'smooth'})
  }
 }
 const rect=guide.getBoundingClientRect()
 $('.meter').style.transform='scaleX('+Math.min(1,Math.max(0,(nav.bottom-rect.top)/Math.max(1,rect.height-height+nav.bottom)))+')'
}
function request(){if(!frame)frame=requestAnimationFrame(update)}
function filter(){
 const words=norm(query.value).split(' '),type=interest.value
 editing=!!(norm(query.value)||type)
 let total=0
 for(const c of chapters){
  const visible=[]
  for(const row of c.rows){
   const p=places[+row.dataset.place]
   const terms=norm([p[0],p[1],p[2],p[3],c.link.textContent,p[2]==='Sri Vijaya Puram'?'Port Blair':'',p[4]].join(' '))
   const match=(!type||type===p[3])&&words.every(w=>terms.includes(w))
   if(match)visible.push(row)
   row.hidden=!match||(!editing&&!c.expanded&&visible.length>4)
  }
  total+=visible.length
  c.el.hidden=c.link.hidden=!visible.length
  c.more.hidden=editing||visible.length<=4
  c.more.setAttribute('aria-expanded',String(c.expanded))
  c.more.textContent=c.expanded?'Show highlights':'Show all '+visible.length+' places'
  if(visible.length)drawPhoto(c,visible[0])
 }
 matches.hidden=!editing
 matches.querySelector('span').textContent=total?total+(total===1?' place found':' places found'):'No matches. Try a different place or interest.'
 request()
}
const io=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}
}),{rootMargin:'0px 0px -3% 0px'})
for(const c of chapters){
 io.observe(c.el)
 c.more.onclick=()=>{
  c.expanded=!c.expanded
  filter()
  if(!c.expanded)c.el.scrollIntoView({block:'start'})
 }
 c.el.querySelector('.stops').addEventListener('pointerleave',()=>{clearTimeout(queued);hovered=null})
 for(const row of c.rows){
  heart(row)
  row.querySelector('button').onclick=()=>{toggle(+row.dataset.place);heart(row)}
  row.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse'||innerWidth<=880)return
   clearTimeout(queued)
   hovered=row
   queued=setTimeout(()=>drawPhoto(c,row),85)
  })
  row.addEventListener('focusin',()=>{if(innerWidth>880)drawPhoto(c,row)})
 }
}
addEventListener('pageshow',()=>chapters.forEach(c=>c.rows.forEach(heart)))
addEventListener('scroll',()=>{clearTimeout(queued);hovered=null;request()},{passive:true})
addEventListener('resize',request)
query.oninput=interest.onchange=filter
form.onsubmit=e=>{e.preventDefault();filter();query.blur();$('.navigator').scrollIntoView()}
function edit(){form.scrollIntoView({block:'center'});query.focus({preventScroll:true})}
$('.edit-filter').onclick=edit
$('.matches button').onclick=()=>{query.value=interest.value='';filter();edit()}
filter()
})()
