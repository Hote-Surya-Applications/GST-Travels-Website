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
// palette as numbers, so scenes can blend between inks
const probe=document.createElement('i');main.append(probe)
const ink=Object.fromEntries(['cream','gold','ink','sea','coral','dusk','late','flood','abyss'].map(k=>{probe.style.color=`var(--${k})`;const c=getComputedStyle(probe).color,n=c.match(/[\d.]+/g).map(Number);return[k,c.startsWith('rgb')?n.slice(0,3):fromMix(probe,k)]}))
probe.remove()
function fromMix(el,k){const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.fillStyle=getComputedStyle(el).color;c.fillRect(0,0,1,1);return[...c.getImageData(0,0,1,1).data].slice(0,3)}
const rgb=(c,a=1)=>`rgb(${c[0]|0} ${c[1]|0} ${c[2]|0}/${a})`
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const along=(stops,p)=>{let i=1;while(i<stops.length-1&&p>stops[i][0])i++;const[a,A]=stops[i-1],[b,B]=stops[i];return blend(A,B,part(p,a,b))}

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

// --- 3. Sailing: photos stand on boats that pass by while the sun crosses the sky
{
 const el=q('.sail'),stage=q('.pin',el),sky=q('.sky',el),sol=q('.sol',el),hour=q('.hour',el),coast=q('.coast',el),title=q('.sail-title',el),bow=q('.bow',el),stars=q('.stars',el)
 const ships=all('.ship',el),notes=all('.note',el),canvas=q('.water',el),pen=canvas.getContext('2d'),N=ships.length
 const FAR=-.85,END=N-1+.62,skyInk=[[0,ink.gold],[.09,ink.cream],[.6,ink.cream],[.78,ink.dusk],[.87,ink.coral],[.94,ink.late],[1,ink.ink]],seaInk=[[0,ink.sea],[.68,ink.sea],[.86,ink.flood],[.97,ink.abyss],[1,ink.abyss]]
 const waves=Array.from({length:120},(_,i)=>({x:(Math.random()-.5)*3.4,z:Math.random(),w:mix(.5,1.5,Math.random()),k:i}))
 let W,H,hz,D,shown,deck,noon,room,unit // on phones the sun climbs to the gap between the words and the boat
 const place=g=>{const i=Math.floor(g),f=g-i;return i+f-.84*Math.sin(2*Math.PI*f)/(2*Math.PI)}
 scene('.sail',(p,t,dt,into)=>{
  const g=mix(FAR,END,p),cam=place(g),day=part(g,FAR+.12,N-1+.3)
  const skyC=along(skyInk,day),seaC=along(seaInk,day),alt=Math.sin(Math.PI*clamp(day*1.02-.005))
  sky.style.background=rgb(skyC);put(stars,'opacity',part(g,N-.86,N-.5))
  const dark=day>.84;el.dataset.tone=dark?'dark':'light';stage.style.color=dark?rgb(ink.cream):''
  // the sun tells the time. It shifts a little each time the boat turns towards the next stop
  const turn=Math.cos(Math.PI*g)*.038,size=mix(vh*.3,small?Math.max(84,Math.min(vh*.18,room-20)):vh*.18,Math.pow(alt,.6)),sx=vw*(small?.72:.5+turn),sy=mix(hz+size*.62,small?noon:hz*.14+size*.42,small?1-Math.pow(1-part(alt,0,.62),2):alt)
  sol.style.transform=`translate3d(${sx-unit/2}px,${sy-unit/2}px,0) scale(${size/unit})`
  const time=clock(mix(sun.rise,sun.set,clamp(day)));if(time!==shown)hour.textContent=shown=time
  const roof=Math.min(...ships.map((s,i)=>{const z=(i-cam)*2.9,k=1/(1+z);return z<-.72?H:hz+H*.245*k-(ships[0].high+10)*k})) // the ropes of the nearest boat
  hour.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%)`;hour.style.opacity=small?part(roof-sy,4,18):part(hz-sy,vh*.035,vh*.085)
  coast.style.color=rgb(blend(skyC,seaC,.62));coast.style.transform=`translateX(${((turn-day*.04)*100).toFixed(2)}vw)`
  // boats
  ships.forEach((s,i)=>{
   const z=(i-cam)*2.9,k=1/(1+z)
   if(z<-.8||z>9)return put(s,'visibility','hidden')
   const side=(i%2?1:-1)*(small?.06:.245),rock=Math.sin(t*1.1+i*2)*.9
   put(s,'visibility','');put(s,'zIndex',20-i)
   s.style.transform=`translate3d(${vw/2+side*vw*k}px,${hz+H*.245*k}px,0) translate(-50%,-100%) scale(${k.toFixed(4)}) rotate(${rock.toFixed(2)}deg)`
   put(s,'opacity',clamp((z+.78)/.16)*clamp((9-z)/2.5))
  })
  notes.forEach((n,i)=>{const o=1-part(Math.abs(g-i),.2,.38);put(n,'opacity',o);put(n,'pointerEvents',o>.5?'':'none');if(o>.01)put(n,'transform',`translateY(${((i-g)*90).toFixed(1)}px)`)})
  const tt=part(g,FAR+.02,-.42);put(title,'opacity',1-tt);put(title,'transform',`translateY(${-tt*vh*.16}px) scale(${1+tt*.12})`)
  const speed=clamp(poster.speed/40,-1,1)
  bow.style.transform=`translateY(${Math.sin(t*1.3)*.5+Math.abs(speed)*1.4}vh) rotate(${(Math.sin(t*.8)*1.1+speed*1.2).toFixed(2)}deg)`
  // water
  const h=H-hz;pen.setTransform(D,0,0,D,0,0);pen.fillStyle=rgb(seaC);pen.fillRect(0,0,W,h)
  pen.fillStyle=rgb(blend(seaC,skyC,.34))
  for(const o of waves){
   const z=((o.z*7-cam*2.9)%7+7)%7,k=1/(.35+z),y=h*.36*k,w=vh*.075*o.w*k,x=W/2+o.x*W*.5*k
   if(y<h+8&&x>-w&&x<W+w){const th=Math.max(1,3.4*k);pen.globalAlpha=clamp(k*1.5)*.85;pen.beginPath();pen.roundRect(x-w/2,y,w,th,th/2);pen.fill()}
  }
  // its reflection, only while part of the sun is above the horizon
  const low=(1-part(alt,.1,.62))*part((hz-sy)/size+.5,0,.35)
  if(low>0){
   pen.fillStyle=rgb(ink.gold)
   for(let j=0;j<20;j++){const f=j/19,y=Math.pow(f,1.5)*h*.94+3,w=size*mix(.92,.34,f)*(.62+.38*Math.sin(t*1.7+j*2.1)),th=mix(2,8,f);pen.globalAlpha=low*mix(.95,.5,f);pen.beginPath();pen.roundRect(sx-w/2+Math.sin(t+j)*5,y,w,th,th/2);pen.fill()}
  }
  pen.globalAlpha=1
 },()=>{
  H=stage.offsetHeight;hz=coast.getBoundingClientRect().bottom-stage.getBoundingClientRect().top;hz=canvas.offsetTop;W=vw;D=Math.min(2,devicePixelRatio||1)
  canvas.width=W*D;canvas.height=(H-hz)*D
  ships[0].high=ships[0].offsetHeight;deck=hz+H*.245-ships[0].high;const words=Math.max(...notes.map(n=>n.offsetTop+n.offsetHeight));noon=(words+deck)/2;room=deck-words;unit=sol.offsetWidth
 })
 all('.more',el).forEach((a,i)=>reach(a,()=>at('.sail',(i-FAR)/(END-FAR))))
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
