// Home page. Each scene moves with the scroll position. The menu, header and scroll loop are in poster.js.
// Without these files, or with "reduce motion" on, the page is a normal static page.
(()=>{
const{q,all,clamp,mix,part,ease,live,header,main,put,scene,at,go,reach}=poster
let vw,vh,small;poster.sized(v=>({vw,vh,small}=v))

// --- Port Blair time and today's sunrise and sunset (NOAA formula, Indian time)
const PLACE=[11.667,92.74]
function sunTimes(){
 const now=new Date(Date.now()+198e5),start=Date.UTC(now.getUTCFullYear(),0,0),day=Math.floor((now-start)/864e5)
 const g=2*Math.PI/365*(day-.5),R=Math.PI/180
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))
 const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g)
 const ha=Math.acos(Math.cos(90.833*R)/(Math.cos(PLACE[0]*R)*Math.cos(dec))-Math.tan(PLACE[0]*R)*Math.tan(dec))/R
 const noon=720-4*PLACE[1]-eq+330
 return{rise:noon-4*ha,set:noon+4*ha,now:now.getUTCHours()*60+now.getUTCMinutes()}
}
const clock=m=>{m=Math.round(m);const h=Math.floor(m/60);return(h%12||12)+':'+String(m%60).padStart(2,'0')+(h<12?' am':' pm')}
const sun=sunTimes()

// --- Trips: pointing at one draws its route
all('.slab').forEach(slab=>{
 const line=q('.line',slab),cover=q('.reveal-line',slab),links=all('.fares a',slab)
 slab.pick=(link,draw=true)=>{
  links.forEach(a=>a.classList.toggle('on',a===link))
  line.setAttribute('d',link.dataset.route);cover.setAttribute('d',link.dataset.route)
  q('h4',slab).textContent=q('b',link).textContent+', day by day'
  q('.plan',slab).replaceChildren(...link.dataset.days.split('|').map(d=>Object.assign(document.createElement('li'),{textContent:d})))
  all('.spot',slab).forEach(s=>s.toggleAttribute('hidden',['BT','CT'].includes(s.dataset.stop)&&!link.dataset.stops.includes(s.dataset.stop)))
  if(live&&draw)cover.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:2200,easing:'cubic-bezier(.4,0,.3,1)'})
 }
 links.forEach(a=>{
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!a.classList.contains('on'))slab.pick(a)})
  a.addEventListener('focus',()=>{if(!a.classList.contains('on'))slab.pick(a)})
 })
 slab.pick(links[0],false)
})

// --- Months
const dial=q('.dial'),rays=all('.ray')
function month(i){
 const r=rays[i]
 rays.forEach(b=>{b.setAttribute('aria-pressed',b===r);b.tabIndex=b===r?0:-1}) // one tab stop, arrow keys move between months
 q('h3',dial).textContent=r.dataset.name;q('.verdict',dial).textContent=r.dataset.title;q('.advice',dial).textContent=r.dataset.text
}
rays.forEach((b,i)=>{
 b.onclick=()=>month(i)
 b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(i+d+12)%12;month(n);rays[n].focus()}}
})
month(new Date(Date.now()+198e5).getUTCMonth())

// --- The trip picker on the first screen: 5, 6 or 7 days, then one of the trips of that length.
{
 const el=q('.rise'),{trips,at:first}=JSON.parse(q('.ho-data',el).textContent),days=all('[data-days]',el),steps=q('.ho-steps',el),price=q('.ho-price',el),title=q('.ho-trip h2',el),way=q('.ho-trip p',el)
 let now=first
 const fit=()=>{title.style.fontSize='';const room=title.clientWidth,need=title.scrollWidth;if(need>room&&room)title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*Math.max(.62,room/need*.985)+'px'} // a long name gets smaller letters
 const show=(k,quiet)=>{
  now=k;const x=trips[k],same=trips.filter(t=>t.d===x.d)
  days.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.days===x.d))
  title.textContent=x.n;way.textContent=x.r;q('b',price).textContent=x.p;price.classList.toggle('long',x.p.length>8);q('span',price).hidden=!/\d/.test(x.p)
  q('.acts a',el).href=x.u;steps.hidden=same.length<2;q('small',steps).textContent=same.indexOf(x)+1+' of '+same.length
  fit()
  if(!quiet)for(const e of[title,way,price]){e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')}
 }
 days.forEach(b=>b.addEventListener('click',()=>show(trips.findIndex(t=>t.d===+b.dataset.days))))
 all('[data-step]',el).forEach(b=>b.addEventListener('click',()=>{const same=trips.map((t,i)=>i).filter(i=>trips[i].d===trips[now].d);show(same[(same.indexOf(now)+ +b.dataset.step+same.length)%same.length])}))
 show(first,true);poster.sized(fit);document.fonts?.ready.then(fit)
 if(live)all('button',el).forEach(b=>reach(b,()=>0))
}

if(!live){q('.reef').dataset.tone='dark';poster.start();return}

// The photos inside the big day numbers load two screens before the trips arrive
{const nums=all('.num'),near=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){near.disconnect();nums.forEach(n=>n.classList.add('near'))}},{rootMargin:'200% 0px'});all('.slab').forEach(s=>near.observe(s))}

// ============================ Motion from here on ============================
// --- letters that float on the swell
function floats(sel,{amp=.011,tilt=2.1}={}){
 const box=q(sel),set=all('.ltr',box).map((el,i)=>({el,i,y:0,v:0,a:0,w:0,out:'',air:false,wait:0}))
 const api={set,extra:()=>'',
  measure(){set.forEach(l=>{const keep=l.el.style.transform;l.el.style.transform='none';const r=l.el.getBoundingClientRect();l.x=r.left+r.width/2;l.h=r.height;l.el.style.transform=keep})},
  drop(){set.forEach((l,n)=>{l.y=-vh*1.05;l.v=0;l.air=true;l.wait=.25+n*.09;l.a=(n%2?1:-1)*9})},
  poke(x,force){set.forEach(l=>{const d=(x-l.x)/(vw*.075);const k=Math.exp(-d*d);l.v+=force*k;l.w+=clamp(d,-1.4,1.4)*k*force*.055})},
  step(t,dt){
   set.forEach(l=>{
    if(l.wait>0){l.wait-=dt}
    else{
     const rest=(Math.sin(t*1.15+l.i*.95)+Math.sin(t*.7+l.i*1.9)*.6)*amp*vh
     if(l.air){l.v+=3300*dt;if(l.y>rest-4){l.air=false;l.v*=.62;api.splash?.(l)}}
     else l.v+=((rest-l.y)*46-l.v*5.4)*dt
     l.y+=l.v*dt
     l.w+=((Math.sin(t*.95+l.i*1.35)*tilt-l.a)*34-l.w*4.6)*dt
     l.a+=l.w*dt
    }
    const s=`translate3d(0,${l.y.toFixed(1)}px,0) ${api.extra(l)} rotate(${l.a.toFixed(2)}deg)`
    if(s!==l.out)l.el.style.transform=l.out=s
   })
  }}
 return api
}

// Wake the drawing system before the first frame. Without this, Chrome often waits 150 ms in the first frame with the foam, and the page scores lower at Google
{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.fillRect(0,0,1,1);c.getImageData(0,0,1,1)}

// --- 1. The bay from the air: the word comes up at once while the boat sails in. Scroll, and it takes you to the shore
{
 const el=q('.rise'),world=q('.ho-world',el),boat=q('.ho-boat',el),card=q('.offer',el),shade=q('.ho-shade',el),canvas=q('.ho-wake',el),pen=canvas.getContext('2d'),letters=all('.ltr',el)
 const AREA=[.3,.42,.7,.5],TALL=1454/3200,N=260 // AREA: where the canvas lies on the picture
 // the course, in parts of the picture: from the open sea to the resting place, then on to the beach
 // the resting place is the fourth point; build() moves the course up or down so that it lies between the word and the picker
 const wide=[[1.08,.62],[.96,.79],[.80,.86],[.64,.825],[.54,.803],[.44,.79],[.362,.72]],tall=[[.80,.50],[.73,.62],[.66,.68],[.585,.655],[.54,.645],[.49,.65],[.435,.625]],deck=all('.ho-pick,.ho-ask',el)
 const foam=Array.from({length:1500},(_,i)=>({k:i%5<2?0:i%2?1:-1,s:Math.random(),o:(Math.random()+Math.random()+Math.random())/1.5-1,r:.3+Math.random()**3*1.05}))
 let way,rest,W,H,size,len,born=0,quiet=0,passed=[],view
 const build=()=>{
  const base=small?tall:wide,mid=(card.offsetTop+deck.find(d=>d.offsetHeight).offsetTop-size*.0235-world.at[1])/size/TALL-base[3][1],c=base.map(([x,y],i)=>[x,y+mid*[1,1,1,1,.7,.35,0][i]]),b=(P,t)=>[0,1].map(k=>(1-t)**3*P[0][k]+3*(1-t)**2*t*P[1][k]+3*(1-t)*t*t*P[2][k]+t**3*P[3][k]),raw=[]
  for(let i=0;i<=400;i++)raw.push(i<200?b(c.slice(0,4),i/200):b(c.slice(3),(i-200)/200))
  // even steps, so the boat keeps its speed
  const far=[0];for(let i=1;i<=400;i++)far.push(far[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],(raw[i][1]-raw[i-1][1])*TALL))
  len=far[400];rest=far[200]/len;way=[];let j=0
  for(let i=0;i<=N;i++){const d=i/N*len;while(j<399&&far[j+1]<d)j++;const f=(d-far[j])/(far[j+1]-far[j]||1);way.push([mix(raw[j][0],raw[j+1][0],f),mix(raw[j][1],raw[j+1][1],f)*TALL])}
 }
 const on=u=>{const x=clamp(u)*N,i=Math.min(N-1,Math.floor(x)),a=way[i],b=way[i+1],f=x-i,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[mix(a[0],b[0],f),mix(a[1],b[1],f),dx/l,dy/l]}
 all('a',card).forEach(a=>reach(a,()=>0))
 scene('.rise',(p,t)=>{
  if(!born){born=t;if(p>.04)quiet=1}
  const come=quiet?1:1-Math.pow(1-part(t-born,0,2.4),2.2),fly=ease(part(p,.16,1)),trip=Math.sin(part(p,.02,1)*Math.PI/2),u=mix(rest*come,1,trip)
  // the boat
  const[x,y,dx,dy]=on(u),near=mix(.8,1.06,clamp((y/TALL-.45)/.33)),turn=clamp((Math.atan2(-dy,-dx)*57.3+8)*.35,-5,5),grow=1-fly*.3
  boat.style.transform=`translate3d(${(x*size).toFixed(1)}px,${((y+Math.sin(t*2.3)*.0006)*size).toFixed(1)}px,0) rotate(${(turn+Math.sin(t*1.7)*.8).toFixed(2)}deg) scale(${(near*grow).toFixed(3)})`
  // its foam: one white track in the middle and a wave to each side, wider and fainter with the distance
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,W,H);pen.fillStyle='#fff'
  const go=W/AREA[2],long=.36,fade=1
  if(fade>0){
   // a soft veil under the spray
   pen.strokeStyle='#dffcff';pen.lineCap='butt'
   for(let i=0;i<36;i++){const b0=i/36*long,v=u-(b0+.012)/len;if(v<0)break
    const A=on(v),B=on(Math.max(0,v-long/36/len)),z=mix(.6,1.1,clamp((A[1]/TALL-.45)/.33));pen.globalAlpha=.34*Math.pow(1-i/36,1.5)*fade
    for(const k of[0,1,-1]){const s0=k*.0225*(1-Math.exp(-b0/.09))*z,s1=k*.0225*(1-Math.exp(-(b0+long/36)/.09))*z
     pen.lineWidth=go*(k?.0032:.0056)*z*(1+b0*3);pen.beginPath();pen.moveTo((A[0]-A[3]*s0-AREA[0])*go,(A[1]+A[2]*s0*.62-AREA[1]*TALL)*go);pen.lineTo((B[0]-B[3]*s1-AREA[0])*go,(B[1]+B[2]*s1*.62-AREA[1]*TALL)*go);pen.stroke()}
   }
  }
  if(fade>0)for(const f of foam){
   const back=Math.pow((f.s+t*.045)%1,1.35)*long,v=u-(back+.012)/len;if(v<0)continue
   const[a,b,c,d]=on(v),z=mix(.6,1.1,clamp((b/TALL-.45)/.33)),w=.0225*(1-Math.exp(-back/.09))*z,side=f.k*w+f.o*(f.k?.0062:.0072)*z*(.55+back*7)
   const X=(a-d*side-AREA[0])*go,Y=(b+c*side*.62-AREA[1]*TALL)*go,r=go*.00068*f.r*z*(1+back*2)
   pen.globalAlpha=(f.k?.85:.72)*Math.pow(1-back/long,1.6)*fade
   pen.beginPath();pen.ellipse(X,Y,r*2.3,r*.8,Math.atan2(d,c),0,7);pen.fill()
  }
  // the letters come up at once, from the first to the last, and go down one after the other
  letters.forEach((l,i)=>{
   if(passed[i]===undefined&&(quiet||t-born>=i%7*.05+(i>6?.12:0)))passed[i]=quiet?t-9:t
   const a=passed[i]===undefined?0:clamp((t-passed[i])/.55),up=a?1+2.2*Math.pow(a-1,3)+1.2*Math.pow(a-1,2):0,down=ease(part(p,.1+(6-i%7)*.035,.32+(6-i%7)*.035))
   const wave=Math.sin(t*1.25+i*.9)*.012+(a<1?0:Math.exp(-(t-passed[i]-.55)*.8)*Math.sin((t-passed[i])*5)*.02)
   put(l,'opacity',Math.min(1,a*2.2)*(1-down));l.style.transform=`translate3d(0,${((wave+(1-up)*.35+down*.3)*100).toFixed(2)}%,0) scale(${(.72+.28*up-down*.22).toFixed(4)})`
  })
  // the flight down to the shore
  // the camera stays with the boat, but never leaves the picture
  const k=1+fly*1.25,to=(n,here,aim,whole,view)=>clamp(mix(here,aim,fly)-here*k+(k-1)*n,view-n-whole*k,-n)
  const tx=to(world.at[0],x*size+world.at[0],vw*.5,size,vw),ty=to(world.at[1],y*size+world.at[1],view*.54,size*TALL,view)
  world.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${k.toFixed(4)})`
  put(card,'opacity',1-part(p,.05,.17));put(shade,'opacity',1-part(p,.05,.26));card.style.transform=`translateY(${(part(p,0,.2)*60).toFixed(1)}px)`;put(card,'pointerEvents',p>.13?'none':'')
 },()=>{
  size=world.offsetWidth;world.at=[world.offsetLeft,world.offsetTop];view=q('.pin',el).offsetHeight;build()
  W=canvas.width=Math.round(Math.min(1700,size*AREA[2]*Math.min(devicePixelRatio||1,1.5)));H=canvas.height=Math.round(W*AREA[3]*TALL/AREA[2])
 })
}

// --- 2. Words light up as they are read
{
 const el=q('.tell'),bits=all('.w,.peek',el)
 bits.forEach(b=>b.classList.add(b.classList.contains('peek')?'shut':'dim'))
 let edge=[]
 scene('.tell',(p,t,dt,into)=>{
  const read=into+vh*.74
  bits.forEach((b,i)=>b.classList.toggle(b.classList.contains('peek')?'shut':'dim',edge[i]>read))
 },()=>{const top=el.getBoundingClientRect().top;edge=bits.map(b=>{const r=b.getBoundingClientRect();return r.top-top+r.height*.4+(r.left/vw)*r.height*.95})})
}

// --- 3. Swing through a day: a traveller swings from the sun, and the rope wipes the next photo over the one before
// The drawing. Everything hangs from the seat: 0,0 is the middle of the seat, the rope runs up (-y), the traveller looks right (+x).
// traveller(svg) returns a function that draws one position: a is the place on the way (-1 left end, 1 right end), dir the speed (-1 to the left, 1 to the right),
// t the time in seconds, long the length of the rope and gear what the traveller wears
function traveller(svg){
 const R=Math.PI/180,f1=v=>v.toFixed(1),add=(p,q)=>[p[0]+q[0],p[1]+q[1]],mul=(p,k)=>[p[0]*k,p[1]*k],mid=(p,q,t=.5)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
 const down=d=>[Math.sin(d*R),Math.cos(d*R)] // a direction in degrees from straight down, + is forward
 // a smooth line through points
 const soft=(P,closed=true)=>{
  const n=P.length,at=i=>closed?P[(i+n)%n]:P[clamp(i,0,n-1)],q=1/6;let d=`M${f1(P[0][0])} ${f1(P[0][1])}`
  for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);d+=`C${f1(b[0]+(c[0]-a[0])*q)} ${f1(b[1]+(c[1]-a[1])*q)} ${f1(c[0]-(e[0]-b[0])*q)} ${f1(c[1]-(e[1]-b[1])*q)} ${f1(c[0])} ${f1(c[1])}`}
  return d+(closed?'Z':'')
 }
 // an arm or a leg from a to b, thick at one end and thin at the other, and the place of its elbow
 const limb=(a,b,r,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=Math.atan2(dy,dx),o=Math.acos(clamp((r-s)/l,-1,1)),p=(c,q,g)=>f1(c[0]+Math.cos(g)*q)+' '+f1(c[1]+Math.sin(g)*q);return`M${p(a,r,w+o)}A${r} ${r} 0 1 1 ${p(a,r,w-o)}L${p(b,s,w-o)}A${s} ${s} 0 0 1 ${p(b,s,w+o)}Z`}
 const elbow=(a,b,l,m)=>{const dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy),d=Math.min(D,l+m-.5),x=(l*l-m*m+d*d)/(2*d),h=Math.sqrt(Math.max(0,l*l-x*x));return[a[0]+dx/D*x-dy/D*h,a[1]+dy/D*x+dx/D*h]}
 const parts=l=>l.split(' ').map(k=>{const[n,...c]=k.split('.');return`<path data-k="${n}" class="${c.map(x=>x==='far'?x:'sw-'+x).join(' ')}"/>`}).join('')
 const head=`<g data-k="head"><path class="sw-dark" d="M-20 6Q-27-10-18-20Q0-31 15-18L10-2L2 4L-2 16Q-12 18-20 6Z"/><path class="sw-skin" d="M-7 2Q-4-16 14-17Q20-12 20-6Q20-3 22 0L26.500 6.500Q27 8.500 23.500 9L22.500 11.500Q25 13 22.800 15Q24 17 21.500 18.500Q21.500 25 14 25.500Q4 25-3 17Z"/><path class="sw-dark" d="M-10-14Q4-22 13-14Q7-2-1 1Q2 8-1 15Q-8 14-10 0Z"/><path class="sw-face" d="M12.500 1.500q3 2.200 5.500 .2M17 14.600q2.400 .6 4.600-.6"/><circle class="sw-gold" cx="-2.500" cy="12.500" r="2.600"/>
<g data-g="hat"><path class="sw-gold" d="M-22-13Q-23-37-1-38Q21-38 21-14Z"/><path class="sw-red" d="M-22.300-13Q-22.800-18-22.200-22Q0-27 20.500-22.500Q21.300-18 21-14Z"/><path class="sw-gold" d="M-54-5Q-34-17-1-17T54-8Q56-5 52-5Q24-11-1-10T-50-1Q-56-1-54-5Z"/><path class="sw-straw" d="M-50-1Q-24-10-1-10T52-5Q26-4-1-4T-50-1Z"/></g>
<g data-g="mask"><path class="sw-tube" d="M21 16Q17 26 4 24Q-9 20-10-2V-42"/><path class="sw-tip" d="M-10-42v-9"/><path class="sw-strip" d="M8-3L-22-9"/><path class="sw-gold" d="M8-11Q20-14 25-9Q31-2 30 6Q29 11 23 10Q10 11 8 4Q6-4 8-11Z"/><path class="sw-glass" d="M12-7.500Q20-9.500 23-6Q27 0 26.500 4.500Q25 7 21 6.500Q13 7 11.500 2.500Q10.500-3 12-7.500Z"/><path class="sw-shine" d="M15-4l3 7"/></g>
<g data-g="helmet"><path class="sw-beam" style="fill:url(#sw-light)" d="M26-26L400-150V150L26-16Z"/><path class="sw-chin" d="M-9-8Q-8 16 9 25"/><path class="sw-gold" d="M-27-6Q-30-38 0-39Q28-39 27-9Q0-15-27-6Z"/><path class="sw-rib" d="M-14-35Q-20-22-18-9M0-39V-12M13-36Q18-24 17-11"/><path class="sw-straw" d="M-29-7Q0-17 34-10Q36-6 31-5Q0-10-27-1Q-31-3-29-7Z"/><circle class="sw-dark" cx="23" cy="-22" r="8.500"/><circle class="sw-pale" cx="25" cy="-22" r="5.200"/></g>
<g data-g="flower"><path class="sw-dark" d="M-20-4Q-28-26-4-31Q16-32 19-13Q10-20-2-14Z"/><g transform="translate(-7 -8)">${[0,72,144,216,288].map(a=>`<path class="sw-gold" transform="rotate(${a})" d="M0 0Q-9-8-4-15Q0-18 4-15Q9-8 0 0Z"/>`).join('')}<circle class="sw-red" r="3.400"/></g></g></g>`
 const LINES=/<path class="sw-(face|beam|shine|rib)"[^>]*>/g,EDGE='arm2 cloth leg2 hair seat leg skirt body top tails arm hand'.split(' ')
 // the pale edge lies below the drawing: one thick line around all the parts, one around the ropes, and the head once more
 svg.innerHTML=`<defs><radialGradient id="sw-light" gradientUnits="userSpaceOnUse" cx="25" cy="-22" r="330"><stop stop-color="#fff2db" stop-opacity=".8"/><stop offset=".4" stop-color="#fff2db" stop-opacity=".36"/><stop offset="1" stop-color="#fff2db" stop-opacity="0"/></radialGradient></defs><g class="sw-rim">${parts('ropes.rope edge.edge')+head.replace(LINES,'')}</g><g>${parts('rope2.rope.far arm2.skin.far cloth.shade fold2.fold trim2.trim leg2.skin.far hair.dark seat.seat leg.skin skirt.red fold.fold trim.trim body.skin top.red strap.strap vest.gold lace.lace sash.sash tails.gold')+head+parts('rope.rope twist.twist arm.skin hand.skin grip.grip')}</g>`
 const el=Object.fromEntries(all('path[data-k]',svg).map(e=>[e.dataset.k,e])),heads=all('[data-k=head]',svg),gears=all('[data-g]',svg),now={};let worn
 const set=(k,d)=>{if(now[k]!==d)el[k].setAttribute('d',now[k]=d)}
 return({a,dir,t,long,gear})=>{
  if(gear!==worn){worn=gear;for(const g of gears)g.style.display=g.dataset.g===(gear==='vest'?'hat':gear)?'':'none';el.vest.style.display=el.lace.style.display=gear==='vest'?'':'none'}
  const sway=(s,p)=>Math.sin(t*s+p),out=clamp(.52+.4*a+.26*dir+.02*sway(1.3,0)),lean=17+9*a+5*dir // out: how far the legs are stretched
  const H=[-19,-17],up=[-Math.sin(lean*R),-Math.cos(lean*R)],fw=[Math.cos(lean*R),-Math.sin(lean*R)],T=(u,v)=>add(H,add(mul(up,u),mul(fw,v))),P=(u,v)=>T(u,v).map(f1).join(' ')
  const shin=mix(-38,70,out),thigh=mix(-3,13,out),leg=(g,lift,x)=>{
   const h=add(H,[x,0]),k=add(h,[Math.cos((thigh+lift)*R)*84,-Math.sin((thigh+lift)*R)*84+3]),n=add(k,mul(down(shin+g),80)),p=(x,y)=>add(n,add(mul(down(shin+g+52),x),mul(down(shin+g-38),y)))
   return{k,g:shin+g,d:limb(k,n,10.5,5.6)+soft([p(-4,-6),p(8,-5.5),p(20,-1.5),p(30,1.5),p(34,4.5),p(31,7),p(20,7),p(8,5.5),p(-3,7.5),p(-8.5,4),p(-8,-2)])}}
  const near=leg(0,0,0),K=near.k;set('leg',near.d);set('leg2',leg(mix(10,-14,out),-2,4).d)
  // the dress around the legs, and the part of it that falls behind the seat
  const wind=-dir*14+sway(1.9,1)*2.4,gf=Math.max(near.g,-4)+8+wind*.4,gb=mix(Math.min(near.g,46)-18,18,out*.55)+wind,o=down((gf+gb)/2)
  const hf=add(K,mul(down(gf),64)),hb=add(add(K,[-18,8]),mul(down(gb),mix(50,66,out))),hem=q=>add(mid(hf,hb,q),mul(o,7+4*Math.sin(q*9+t*2.2))),kt=add(K,[2,-15]),kf=add(K,mul(down(gf+68),15))
  set('skirt',soft([T(30,12),T(13,18),add(mid(T(4,20),kt),[2,-3]),kt,kf,add(mid(kf,hf),mul(down(gf+90),2)),hf,hem(.22),hem(.5),hem(.78),hb,add(mid(hb,[26,3]),[mix(-4,2,out),out*7]),[26,3],[-24,1],T(-8,-20),T(8,-24),T(28,-16)]))
  set('trim',soft([hf,hem(.22),hem(.5),hem(.78),hb].map((p,i)=>add(p,add(mul(o,-6),[i?0:-3,0]))),false))
  const line=(p,g,l,c)=>{const q=add(p,mul(down(g),l));return`M${f1(p[0])} ${f1(p[1])}Q${f1((p[0]+q[0])/2+c)} ${f1((p[1]+q[1])/2)} ${f1(q[0])} ${f1(q[1])}`}
  set('fold',line(add(K,[-7,2]),mix(gb,gf,.25),50,-3)+line(add(K,[2,-3]),mix(gb,gf,.62),55,2)+line(T(14,8),62,30,3)+line(T(12,-10),52,24,-3))
  const c=-dir*44+sway(1.5,0)*5-5,c0=[-42,-8],c1=add(c0,mul(down(c*.5-8),32)),c2=add(c1,mul(down(c*.95+sway(2.1,2)*6),32)),c3=add(c2,mul(down(c*1.25+sway(2.1,1)*9),27)),b0=[14,3],b1=add(b0,mul(down(c*.45+3),25)),b2=add(b1,mul(down(c*.9+sway(2.1,1.4)*6),28)),b3=add(b2,mul(down(c*1.15+sway(2.1,.4)*9),22)),co=down(c*1.2),low=q=>add(mid(c3,b3,q),mul(co,5*Math.sin(q*12+t*2.6)))
  set('cloth',soft([c0,c1,c2,c3,low(.25),low(.5),low(.75),b3,b2,b1,b0]));set('trim2',soft([c3,low(.25),low(.5),low(.75),b3].map(p=>add(p,mul(co,-6))),false))
  set('fold2',soft([[-26,2],mid(c1,b1,.33),mid(c2,b2,.3),mid(mid(c2,b2,.3),mid(c3,b3,.3),.8)],false)+soft([[-4,4],mid(c1,b1,.68),mid(c2,b2,.64),mid(mid(c2,b2,.64),mid(c3,b3,.66),.8)],false))
  // body, sash and arms
  set('body',soft([T(106,5),T(96,7),T(86,10),T(74,15),T(60,10),T(58,-12),T(70,-16),T(82,-15),T(91,-11),T(106,-7)]))
  set('top',soft([T(76,14),T(66,20),T(56,19),T(42,13),T(30,12),T(18,13),T(16,-18),T(32,-15),T(50,-17),T(64,-17.5),T(71,-14),T(75,0)]))
  set('strap',`M${P(74,11)}Q${P(88,9)} ${P(91,-2)}Q${P(84,-14)} ${P(68,-15.5)}`);set('sash',`M${P(30,13)}Q${P(25,-2)} ${P(28,-16)}`)
  const s=-dir*46-22+sway(2.4,1)*9,s0=T(28,-16),s1=add(s0,mul(down(s),18)),s2=add(s1,mul(down(s*1.2-6+sway(2.4,0)*10),17)),s3=add(s0,mul(down(s+26),15)),s4=add(s3,mul(down(s+14+sway(2.4,2)*10),14)),end=(y,z)=>soft([s0,add(y,[3,-2]),add(z,[4,1]),add(z,[-3,2]),add(y,[-3,2])])
  set('tails',end(s1,s2)+end(s3,s4))
  if(worn==='vest'){set('vest',soft([T(80,13),T(66,23),T(50,22),T(30,17),T(27,0),T(28,-19),T(50,-21),T(70,-20),T(84,-13),T(82,0)]));set('lace',`M${P(62,23)}L${P(60,-20)}M${P(44,20)}L${P(42,-20)}`)}
  const A=T(85,-2),h=[4,-121],A2=T(86,4),h2=[-2,-133],E=elbow(A,h,46,43),E2=elbow(A2,h2,46,43)
  set('arm',limb(A,E,8.4,6)+limb(E,h,6,4.2));set('arm2',limb(A2,E2,8,5.8)+limb(E2,h2,5.8,4.4)+limb(add(h2,[0,-4]),add(h2,[0,5]),6,6))
  set('hand',soft([[-7,-7],[2,-9],[7,-5],[7,4],[4,9],[-3,9],[-7,4]].map(p=>add(h,p))));set('grip','M-3-124h8M-3-119.500h8M-2-115.500h7')
  // head and hair
  const C=add(T(105,-1),mul(down(180-6+lean*.5),19)),turn=a*17-4,tc=Math.cos(turn*R),ts=Math.sin(turn*R),on=(x,y)=>[C[0]+x*tc-y*ts,C[1]+x*ts+y*tc]
  for(const e of heads)e.setAttribute('transform',`translate(${f1(C[0])} ${f1(C[1])}) rotate(${f1(turn)})`)
  const w=-dir*38-6+sway(1.7,.6)*4,w0=on(-19,-10),w1=add(w0,mul(down(w*.5-9),30)),w2=add(w1,mul(down(w+sway(2,0)*5),30)),w3=add(w2,mul(down(w*1.2+6+sway(2,-1)*8),26)),v0=on(2,13),v1=add(v0,mul(down(w*.5-16),20)),v2=add(v1,mul(down(w*.9-4+sway(2,0)*5),24))
  set('hair',soft([on(-6,-18),w0,w1,w2,w3,add(mid(w3,v2),[1,-3]),v2,v1,v0]))
  set('seat','M-41-.5H30Q33-.5 33 2.500V5Q33 8 30 8H-41Q-44 8-44 5V2.500Q-44-.5-41-.5Z');set('rope2',`M-5 4L-3-${long}`);set('rope',`M4 11L2-${long}M0 13h8M1 17h6`);set('twist',`M4 8L2-${long}`)
  set('ropes',now.rope2+now.rope);set('edge',EDGE.map(k=>now[k]).join('')+(worn==='vest'?now.vest:''))
 }
}
{
 const el=q('.swing'),pin=q('.pin',el),days=all('.sw-days>li',el),views=days.map(d=>q('picture',d)),photos=days.map(d=>q('img',d)),cards=days.map(d=>q('.sw-card',d)),hello=q('.sw-hello',el),cut=q('.sw-cut',el),sheet=q('.sw-sheet',el),ride=q('.sw-ride',el),svg=q('svg',ride),sol=q('.sw-sun',el),hour=q('b',sol),hand=q('i',sol)
 const N=days.length,END=N+.3,gear=['hat',...days.map(d=>d.dataset.gear)],light=[0,...days.map(d=>+d.dataset.sun)],FAR=6e3
 const hold=g=>{const i=Math.floor(g),f=g-i;return i+f-.84*Math.sin(2*Math.PI*f)/(2*Math.PI)} // slower near each day, so there is time to read
 let W,long,tilt,spots,pose,shown,was,skip,dir=0 // tilt: how far the swing goes to the left and to the right, in degrees
 const lean=a=>a*(tilt[0]+tilt[1]+a*(tilt[1]-tilt[0]))/2
 // sizes and the drawing wait until the section comes near: measuring while the page loads would slow it down
 let old=true
 const fit=()=>{
  old=false;W=vw;el.style.removeProperty('--sheet');for(const e of[...cards,...views])put(e,'clipPath','none')
  let H=ride.offsetHeight,k=H*.00153,L=H*.76,far=[.25,.25] // k: size of the traveller, L: from the top of the screen to the seat, far: the two ends, in parts of the width
  if(small){const top=Math.min(...cards.map(c=>c.offsetTop));el.style.setProperty('--sheet',pin.offsetHeight-top+'px');k=Math.min((top-sol.offsetHeight)/360,W/450);L=top-76*k;far=[.19,.1]}
  tilt=far.map(v=>Math.asin(Math.min(.66,W*v/L))*180/Math.PI);long=L/k+12;was=undefined;spots=cards.map(c=>[c.offsetLeft,c.offsetTop])
  svg.setAttribute('viewBox',`-175 ${-L/k} 390 ${L/k+125}`);svg.style.cssText=`width:${390*k}px;height:${L+125*k}px;left:${-175*k}px;top:0`
 }
 scene('.swing',(p,t,dt,into)=>{
  if(into<-vh*1.6)return
  pose??=traveller(svg);if(old)fit()
  // day i swings in over the one before it, from the left (side 1) or from the right (side -1); f says how far it has come
  const g=hold(Math.min(N,p*END)),i=Math.min(N-1,Math.floor(g)),f=g-i,side=i%2?-1:1,a=-Math.cos(Math.PI*g),told=f>.5?i:i-1
  const speed=(a-(was??a))/Math.max(dt,.008);was=a;dir+=(clamp(speed*1.15,-1,1)-dir)*Math.min(1,dt*6)
  // the line between the two photos runs along the rope in the middle and hurries ahead of it at both ends
  const turn=lean(a)+Math.sign(a)*(90-Math.abs(lean(Math.sign(a))))*Math.abs(a)**3,r=turn*Math.PI/180,dx=Math.sin(r)*FAR,dy=Math.cos(r)*FAR
  const edge=(s,[l,o])=>{const nx=-dy*s*side,ny=dx*s*side;return`polygon(${[[-dx,-dy],[dx,dy],[dx+2*nx,dy+2*ny],[2*nx-dx,2*ny-dy]].map(c=>(W/2-l+c[0]).toFixed(1)+'px '+(c[1]-o).toFixed(1)+'px').join()})`} // the new side of the line (s 1) or the old one (s -1), for something that stands at l,o
  days.forEach((d,n)=>{
   const on=n===i&&f>0||n===i-1&&f<1;d.classList.toggle('out',!on);cards[n].classList.toggle('on',n===told);if(!on)return
   put(views[n],'clipPath',n===i&&f<1?edge(1,[0,0]):'none')
   if(!small)put(cards[n],'clipPath',f>0&&f<1?edge(n===i?1:-1,spots[n]):'none') // on phones the words stand still
   photos[n].style.transform=`translate3d(${(-a*W*.016).toFixed(1)}px,0,0) scale(${(1.045+.05*Math.abs(g-n-1)).toFixed(4)})`
  })
  put(hello,'visibility',i?'hidden':'')
  put(cut,'visibility',f>.002&&f<.998?'':'hidden');cut.style.transform=`rotate(${(-turn).toFixed(2)}deg)`
  if(small){put(sheet,'visibility',g>.002?'':'hidden');put(sheet,'transform',`translateY(${i?0:(104-104*ease(part(f,0,.5))).toFixed(1)}%)`)}
  const b=a+Math.sin(t*1.05)*.013 // never quite still
  ride.style.transform=`rotate(${(-lean(b)).toFixed(3)}deg) scale(${(1+.05*(1-a*a)).toFixed(4)})`
  if(!small||(skip=!skip))pose({a:b,dir,t,long,gear:gear[f>.5?i+1:i]}) // phones draw the traveller anew in every second frame, the swing itself moves in every one
  const now=mix(light[i],light[i+1],f),time=clock(mix(sun.rise,sun.set,now));if(time!==shown)hour.textContent=shown=time
  hand.style.transform=`rotate(${mix(76,-76,now).toFixed(2)}deg)`
 },()=>{old=true})
 all('a',el).forEach((e,n)=>reach(e,()=>at('.swing',(n+1)/END)))
}

// --- 4. The chart: north to south, one region at a time
{
 const el=q('.chart'),svg=q('.sheet',el),names=q('.names',el),wake=q('.wake',el),dot=q('.dot',el),ports=all('.port',el),title=q('.chart-title',el),towns=all('.town',el),pieces=all('.isl',svg)
 const views=ports.map(p=>p.dataset.view.split(',').map(Number)),N=ports.length
 const length=wake.getTotalLength(),shoreX=720
 // where along the route each region sits
 const samples=Array.from({length:241},(_,i)=>{const s=i/240,q=wake.getPointAtLength(s*length);return[s,q.x,q.y]})
 const stops=views.map(v=>samples.reduce((a,b)=>Math.hypot(b[1]-v[0]-60,b[2]-v[1])<Math.hypot(a[1]-v[0]-60,a[2]-v[1])?b:a)[0])
 let now=-1
 reach(q('a',title),()=>at('.chart',0));ports.forEach((e,n)=>reach(q('a',e),()=>at('.chart',(n+1.2)/(N+.55))))
 scene('.chart',(p,t)=>{
  const g=p*(N+.55),i=Math.min(N,Math.floor(g)),f=ease(part(g-i,.58,1)),whole=[shoreX,1660,small?4300:3700]
  const a=i?views[i-1]:whole,b=i<N?views[i]:views[N-1],fx=small?.5:.25,fy=small?.24:.5,fit=small?1.9:1
  const lift=1+.55*Math.sin(Math.PI*f)*(i?1:0),span=Math.exp(mix(Math.log(a[2]),Math.log(b[2]),f))*lift*fit,k=vh/span
  const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f),w=vw/k
  svg.setAttribute('viewBox',`${(x-w*fx).toFixed(1)} ${(y-span*fy).toFixed(1)} ${w.toFixed(1)} ${span.toFixed(1)}`)
  names.style.fontSize=(small?14:Math.max(15,vh*.019))/k+'px'
  const s=mix(i?stops[i-1]:0,i<N?stops[i]:stops[N-1],f)*240,j=Math.min(239,Math.floor(s)),A=samples[j],B=samples[j+1],px=mix(A[1],B[1],s-j),py=mix(A[2],B[2],s-j)
  dot.setAttribute('transform',`translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${(1.15/k).toFixed(3)})`)
  const on=g<.42?-1:Math.min(N-1,Math.round(g+.18)-1)
  if(on!==now){
   now=on;ports.forEach((e,n)=>e.classList.toggle('on',n===on))
   pieces.forEach(e=>e.classList.toggle('on',on>=0&&e.id==='isl-'+ports[on].dataset.land))
   towns.forEach(e=>e.classList.toggle('on',+e.dataset.port===on+1))
   title.style.opacity=on<0?1:0;title.style.pointerEvents=on<0?'':'none'
  }
 })
}

// --- 5. Day panels stack; the one underneath sinks back
{
 const slabs=all('.slab'),inner=slabs.map(s=>q('.slab-in',s)),nums=slabs.map(s=>q('.num',s));let tops=[]
 slabs.forEach((s,i)=>all('.fares a',s).forEach(a=>reach(a,()=>{const y=at('.days',0),into=scrollY-y,next=tops[i+1]??1e9;return next-into<vh*.7||tops[i]-into>vh*.4?y+tops[i]:null})))
 scene('.days',(p,t,dt,into)=>{
  slabs.forEach((s,i)=>{
   const top=tops[i]-into,cover=i<slabs.length-1?clamp(1-(tops[i+1]-into)/vh):0
   put(inner[i],'transform',cover?`scale(${(1-cover*.07).toFixed(4)})`:'')
   if(top<vh&&cover<1)put(nums[i],'backgroundPositionY',(100-clamp((vh-top)/(vh*1.7))*100).toFixed(1)+'%')
   if(!s.shown&&top<vh*.55){s.shown=true;s.pick(q('.fares a',s))}
  })
 },()=>{
  let top=q('.stack').offsetTop-q('.days').offsetTop
  tops=slabs.map((s,i)=>{const h=inner[i].offsetHeight,at=top;s.style.setProperty('--stick',Math.min(0,vh-h)+'px');top+=s.offsetHeight;return at})
 })
}

// --- 6. Through the porthole
{
 const el=q('.reef'),pin=q('.pin',el),words=all('h2 span',el),img=q('.hole img',el),note=q('.reef-note',el);let r0=0
 reach(q('a',note),()=>at('.reef',.95))
 scene('.reef',p=>{
  const f=part(p,.08,.74),full=Math.hypot(vw/2,vh*.62)*1.05
  pin.style.setProperty('--r',(r0*Math.pow(full*1.3/r0,ease(f)*1)).toFixed(1)+'px')
  img.style.transform=`scale(${(1.28-.28*ease(f)).toFixed(4)})`
  words.forEach((w,i)=>w.style.transform=small?`translateY(${(i?1:-1)*ease(f)*vh*.5}px)`:`translateX(${(i?1:-1)*ease(f)*vw*.6}px)`)
  const n=part(p,.66,.84);pin.style.setProperty('--shade',n);note.style.opacity=n;note.style.transform=`translateY(${(1-n)*50}px)`;put(note,'pointerEvents',n<.5?'none':'')
  el.dataset.tone=f>.62?'dark':'light'
 },()=>{pin.style.removeProperty('--r');r0=q('.ring',el).offsetWidth/2.42})
}

// --- 7 and 9. The dial opens; the last words float
scene('.year',()=>{})
dial.classList.add('wait')
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){rays.forEach((r,i)=>{for(const c of r.children)c.style.transitionDelay=i*45+'ms'});dial.classList.remove('wait');setTimeout(()=>rays.forEach(r=>{for(const c of r.children)c.style.transitionDelay=''}),1300);o.disconnect()}},{threshold:.35}).observe(dial)
{
 const word=floats('.night .letters',{amp:.0065}),el=q('.night'),moon=q('.moon')
 scene('.night',(p,t,dt,into)=>{word.step(t,dt);moon.style.transform=`translateY(${(1-clamp((into+vh)/(vh*1.3)))*vh*.42}px)`},()=>word.measure())
 el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')word.poke(e.clientX,Math.min(60,Math.abs(e.movementX)*1.6))})
 el.addEventListener('pointerdown',e=>{if(!e.target.closest('a'))word.poke(e.clientX,vh*.6)})
}

const probeSize=document.createElement('i');probeSize.style.cssText='position:absolute;visibility:hidden;width:1px'
poster.start()
})()
