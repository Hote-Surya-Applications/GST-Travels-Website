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
function tellTime(){const t=sunTimes();q('[data-now]').textContent=clock(t.now);q('[data-sunset]').textContent=clock(t.set)}
tellTime();q('.now').hidden=false;setInterval(tellTime,20000)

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

if(!live){q('.reef').dataset.tone='dark';poster.start();return}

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
function floats(sel,{drop=false,amp=.011}={}){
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
     l.w+=((Math.sin(t*.95+l.i*1.35)*2.1-l.a)*34-l.w*4.6)*dt
     l.a+=l.w*dt
    }
    const s=`translate3d(0,${l.y.toFixed(1)}px,0) ${api.extra(l)} rotate(${l.a.toFixed(2)}deg)`
    if(s!==l.out)l.el.style.transform=l.out=s
   })
  }}
 return api
}

// --- 1. Sunrise: letters drop in, then the camera flies into the sun
{
 const el=q('.rise'),glow=q('.glow'),letters=q('.letters',el),word=floats('.rise .letters'),spray=q('.spray')
 // how far each layer drops (screens), grows and slides sideways as the camera flies in
 const fall=[['.far',.8,.25,0],['.left',1.05,.5,-6],['.grove',1.5,.9,26],['.right',1.05,.5,6],['.s1',1,.2,0],['.p1',1.05,.3,0],['.s2',1.2,.2,0],['.p2',1.25,.4,0],['.s3',1.4,.2,0]].map(([s,...r])=>[q(s,el),...r])
 const ferry=q('.ferry',el),near=q('.near',el),birds=q('.birds',el),offer=[q('.offer'),q('.now')]
 let climb=0,born=0
 word.splash=l=>{
  for(let n=0;n<9;n++){
   const d=document.createElement('i'),side=(Math.random()-.5)*2
   d.style.cssText=`left:${l.x}px;--s:${mix(6,17,Math.random())}px`;spray.append(d)
   d.animate([{transform:'translate(0,0)',easing:'cubic-bezier(.1,.7,.4,1)'},{transform:`translate(${side*l.h*.4}px,${-l.h*mix(.35,.95,Math.random())}px)`,offset:.45,easing:'cubic-bezier(.6,0,.9,.4)'},{transform:`translate(${side*l.h*.7}px,${l.h*.3}px)`}],{duration:mix(700,1100,Math.random())}).onfinish=()=>d.remove()
  }
 }
 word.extra=l=>climb?`translate3d(${((l.x-vw/2)*climb*1.9).toFixed(1)}px,${(climb*climb*(vh*1.15+vw*.3)).toFixed(1)}px,0) scale(${(1+climb*1.9).toFixed(3)})`:''
 let was=null
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&was!==null&&climb<.3)word.poke(e.clientX,Math.min(90,Math.abs(e.clientX-was)*1.7))
  was=e.clientX
 })
 el.addEventListener('pointerdown',e=>{if(!e.target.closest('a'))word.poke(e.clientX,vh*.95)})
 all('a',offer[0]).forEach(a=>reach(a,()=>0))
 let sizes
 scene('.rise',(p,t,dt)=>{
  if(!born){born=t;if(p<.05)word.drop()}
  const up=ease(clamp((t-born)/1.9)),fly=part(p,.04,.96);climb=ease(fly)
  const cover=Math.hypot(vw/2,vh*.62)*1.04
  const sy=mix(mix(sizes.sy+vh*.34,sizes.sy,1-Math.pow(1-up,2)),vh*.5,climb),grow=Math.pow(fly,2.3)
  glow.style.setProperty('--sy',sy.toFixed(1)+'px')
  sizes.r.forEach((r,i)=>glow.style.setProperty('--r'+(i+1),mix(r,cover*(1+i*.45),grow).toFixed(1)+'px'))
  fall.forEach(([e,d,g,x])=>e.style.transform=climb?`translate3d(${(climb*x).toFixed(2)}vw,${(climb*d*vh).toFixed(1)}px,0) scale(${(1+climb*g).toFixed(3)})`:'')
  const close=part(p,0,.6),sail=1-Math.pow(1-clamp((t-born)/16),3)
  near.style.transform=`translate3d(${close*close*62}vw,${close*close*60}vh,0) scale(${1+close*close*.7})`
  ferry.style.transform=`translate3d(${((sail-1)*34+climb*14).toFixed(2)}vw,${(climb*1.35*vh+Math.sin(t*1.1)*vh*.005).toFixed(1)}px,0) rotate(${(Math.sin(t*.8)*1.5).toFixed(2)}deg) scale(${(1+climb*.9).toFixed(3)})`
  birds.style.transform=`translate3d(${fly*18+Math.sin(t*.25)*2}vw,${-fly*46+Math.sin(t*.6)*.8}vh,0)`
  offer.forEach(o=>{o.style.opacity=1-part(p,.04,.2);o.style.transform=`translateY(${-part(p,0,.3)*60}px)`;put(o,'pointerEvents',p>.2?'none':'')})
  letters.style.visibility=climb>.985?'hidden':''
  if(climb<=.985)word.step(t,dt)
 },()=>{
  const c=getComputedStyle(el),px=v=>{probeSize.style.height=v;return probeSize.getBoundingClientRect().height}
  el.append(probeSize)
  sizes={sy:px(c.getPropertyValue('--sy')),r:['--r1','--r2','--r3'].map(k=>px(c.getPropertyValue(k)))}
  probeSize.remove();word.measure()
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
  hour.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%)`;hour.style.opacity=small?part(deck-sy,6,22):part(hz-sy,vh*.035,vh*.085)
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
  deck=hz+H*.245-ships[0].offsetHeight;const words=Math.max(...notes.map(n=>n.offsetTop+n.offsetHeight));noon=(words+deck)/2;room=deck-words;unit=sol.offsetWidth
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
