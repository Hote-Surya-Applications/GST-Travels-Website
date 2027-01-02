// The page of one trip. Scrolling moves the landscape sideways. The vehicle stays in its place on the screen and changes with the ground:
// a plane at both ends, a van on land, a ferry on the sea. It gets dark where a hotel stands. Words and scenes: templates/panorama.py.
// With "reduce motion" on it is a normal list of days.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,go,jump,sized,start}=poster

function sync(){all('.use-route').forEach(b=>{
 const i=+b.dataset.trip;b.hidden=false
 b.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
 b.onclick=()=>{trip.route=i;save();plan()}
})}
{const b=q('#keep');b.hidden=false;b.onclick=()=>savePDF(b,+b.dataset.trip,trip.route===+b.dataset.trip)} // with the visitor's dates when this is the chosen trip
sync();addEventListener('pageshow',e=>{if(e.persisted)sync()})

let vw,vh,small;sized(v=>({vw,vh,small}=v))
if(!live){start();return}
const RATE=1.3 // pixels of landscape for every pixel of scrolling
const drive=q('.drive'),hour=q('.hour'),pin=q('.pin',drive),strip=q('.strip'),segs=all('.seg',strip),lands=all('.ground',strip),stays=all('.stay',strip),links=all('.miles a'),hills=q('.hills'),waves=q('.waves'),stars=q('.stars'),clouds=q('.clouds')
const plane=q('.plane'),van=q('.van'),ferry=q('.ferry'),wheels=all('.wheel',van)
all('.shot img').forEach(i=>i.loading='eager')
const chance=n=>(Math.abs(Math.sin(n*127.1+3.3)*43758.5)%1*100).toFixed(1)
for(let i=0;i<40;i++){const s=document.createElement('i');s.style.cssText=`left:${chance(i)}%;top:${chance(i+50)}%;scale:${.5+(i*7%10)/10}`;stars.append(s)}

const rgb=name=>{const e=document.createElement('i');e.style.color=`var(--${name})`;pin.append(e);const c=getComputedStyle(e).color.match(/[\d.]+/g).slice(0,3).map(Number);e.remove();return c}
const blend=(a,b,t)=>a.map((v,i)=>Math.round(mix(v,b[i],t))),css=c=>`rgb(${c})`
const P={};for(const n of['ink','deep','coral','sea','gold'])P[n]=rgb(n)
const HILL=blend(P.gold,P.sea,.85),DUSK=blend(P.coral,P.sea,.4),SEA=blend(P.sea,P.coral,.42),NIGHT=blend(P.ink,P.deep,.35),EVENING=blend(P.coral,P.deep,.4)

let spans=[],rest=[],run=1,vx=0,stops=[],shore=[],beds=[],size=[],now=-1,tone='light'
const middle=e=>{const a=e.getBoundingClientRect();return a.left-strip.getBoundingClientRect().left+a.width/2}
scene(drive,(p,t,dt,into)=>{
 const X=clamp(into*RATE,0,run),x=X+vx
 put(strip,'transform',`translate3d(${-X.toFixed(1)}px,0,0)`)
 // night falls when a hotel comes to the middle of the screen
 let d=0;for(const b of beds)d=Math.max(d,1-Math.abs(b-X-vw/2)/Math.max(vw*.47,vh*.44));d=ease(clamp(d*1.6))
 put(pin,'background',css(d<.5?blend(P.gold,DUSK,d*2):blend(DUSK,P.ink,d*2-1)));put(hills,'fill',css(d<.5?blend(HILL,EVENING,d*2):blend(EVENING,NIGHT,d*2-1)));put(stars,'opacity',part(d,.6,1).toFixed(2))
 const sea=css(blend(SEA,blend(P.deep,P.coral,.25),d));put(waves.parentNode,'background',sea);put(waves,'fill',sea)
 put(hills,'transform',`translate3d(${-(X*.22%(size.hill)).toFixed(1)}px,0,0)`);put(waves,'transform',`translate3d(${-((X+t*22)%size.wave).toFixed(1)}px,0,0)`)
 put(clouds,'transform',`translate3d(${(-X*.05%(vw*1.0)+Math.sin(t*.05)*8).toFixed(1)}px,0,0)`);put(clouds,'opacity',(.9-.85*d).toFixed(2))
 // which vehicle
 const land=shore.some(([a,b])=>x>a&&x<b),fly=X<size.down?-1:X>size.up?1:0
 for(const[e,on]of[[plane,fly!==0],[van,!fly&&land],[ferry,!fly&&!land]])put(e,'visibility',on?'visible':'hidden')
 // drawings and photos far outside the screen rest
 spans.forEach(([a,b],i)=>{const far=b<X-vw*.6||a>X+vw*1.7;if(far!==rest[i])lands[i].classList.toggle('far',rest[i]=far)})
 if(fly){
  const f=fly<0?1-X/size.down:(X-size.up)/(run-size.up),g=fly<0?ease(f):f*f,far=fly<0?size.far:vw*1.15-vx,up=fly<0?size.high:vh*.95
  put(plane,'transform',`translate3d(${(vx-size.plane/2+far*(fly<0?g:ease(f))).toFixed(1)}px,${(-up*g+(fly<0?Math.sin(t*1.1)*5*f:0)).toFixed(1)}px,0) rotate(${(fly<0?6*part(f,0,.4)*(1-f*.3):-16*part(f,0,.35)).toFixed(2)}deg)`)
 }
 if(!fly&&land){put(van,'transform',`translate3d(${(vx-size.van/2).toFixed(1)}px,${(-Math.abs(Math.sin(X/46))*2.5).toFixed(1)}px,0)`)
 wheels.forEach(w=>put(w,'rotate',(X/(size.van*.085)*57.3%360).toFixed(0)+'deg'))}
 if(!fly&&!land)put(ferry,'transform',`translate3d(${(vx-size.ferry/2).toFixed(1)}px,${(Math.sin(t*1.4)*3).toFixed(1)}px,0) rotate(${(Math.sin(t*1.1)*1.6).toFixed(2)}deg)`)
 let n=0;for(let i=1;i<stops.length;i++)if(X>=(i===stops.length-1?mix(stops[i-1],stops[i],.7):stops[i]-vw*.35))n=i
 if(n!==now){now=n;links.forEach((a,m)=>m===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
 const want=d>.62?'dark':'light';if(want!==tone)hour.dataset.tone=tone=want
},()=>{
 const w=strip.scrollWidth;run=w-vw;drive.style.height=Math.round(run/RATE+pin.offsetHeight)+'px'
 vx=small?vw*.4:vw*.27
 const s0=strip.getBoundingClientRect().left,edge=vh*(small?.09:.13)
 shore=lands.map(e=>{const b=e.getBoundingClientRect();return[b.left-s0+(e.classList.contains('cl')?edge:-2),b.right-s0-(e.classList.contains('cr')?edge:-2)]})
 spans=lands.map(e=>{const b=e.getBoundingClientRect();return[b.left-s0,b.right-s0]})
 beds=stays.map(middle)
 stops=segs.map((e,i)=>i?i===segs.length-1?run:clamp(middle(q('.words',e))-vw/2,0,run):0)
 size={hill:hills.getBoundingClientRect().width/3,wave:waves.getBoundingClientRect().width/20,plane:plane.getBoundingClientRect().width,van:van.getBBox?van.clientWidth||vh*.2:0,ferry:ferry.clientWidth,down:Math.min(vw*.62,stops[1]*.7),up:run-Math.min(vw*.75,vh)}
 // the plane waits in the free sky: at the right on wide screens, under the words on phones, or outside when there is no room
 const base=van.parentNode.getBoundingClientRect().top,free=base-q('.hello').getBoundingClientRect().bottom,tall=plane.getBoundingClientRect().height,room=free>tall*1.5
 size.far=small?(room?vw*.42:vw):vw*.6;size.high=small?(room?(free-tall)*.55:vh*.3):Math.min(vh*.56,base-tall-(vh<540?56:96)-pin.getBoundingClientRect().top)
})
// the van below the questions drives on as you read
{const box=q('.pq'),car=q('.pq .van'),turn=all('.wheel',car);let w=0,x0=0;scene(box,(p,t,dt,into)=>{const x=mix(-w-x0,vw-x0+10,clamp((into+vh*.55)/(box.offsetHeight+vh*.35)));put(car,'transform',`translate3d(${x.toFixed(1)}px,${(-Math.abs(Math.sin(x/46))*2).toFixed(1)}px,0)`);turn.forEach(e=>put(e,'rotate',(x/(w*.085)*57.3%360).toFixed(0)+'deg'))},()=>{w=car.getBoundingClientRect().width;x0=car.offsetLeft||parseFloat(getComputedStyle(car).left)||0})}
const top=()=>drive.getBoundingClientRect().top+scrollY,find=h=>segs.findIndex(e=>'#'+e.id===h)
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]'),n=a?find(a.getAttribute('href')):-1;if(n<0)return
 e.preventDefault();e.stopPropagation();const y=top()+stops[n]/RATE+(n?1:0);go(y,{duration:clamp(Math.abs(y-scrollY)/2600,1.2,3.6)});history.replaceState(null,'',a.hash)
},true)
all('a,button',strip).forEach(a=>poster.reach(a,()=>{const m=middle(a),b=a.getBoundingClientRect();return b.left>8&&b.right<vw-8&&Math.abs(q('.pin').getBoundingClientRect().top)<2?null:top()+clamp(m-vw/2,0,run)/RATE}))
all('.miles a').forEach(a=>poster.reach(a,()=>{const y=top();return scrollY<y?y:scrollY>y+run/RATE?y+run/RATE:null}))
const come=()=>{const n=find(location.hash);if(n>0)scrollTo({top:top()+stops[n]/RATE+1,behavior:'instant'})}
addEventListener('load',()=>requestAnimationFrame(come));addEventListener('hashchange',come)
start()
})()
