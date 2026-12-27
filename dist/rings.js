// The History page. The trunk is drawn on a canvas behind the text. The text itself is a normal page that scrolls over it.
// "k" is the size of the trunk on the screen. Each chapter has a ring, 1.4 times as big as the ring before it, and the view moves so that the ring
// of the chapter you read is always the same size: into the middle first, then slowly out to the bark.
// With "reduce motion" on there is no canvas: the page is a list of chapters with a still picture of the trunk.
(()=>{
const{q,all,clamp,mix,part,ease,live,scene,at,go,sized,start}=poster
const eras=all('.era'),N=eras.length,years=q('.years'),links=all('a',years),rail=q('div',years)
let vw,vh,small;sized(v=>({vw,vh,small}=v))
if(!live){start();return}
const Q=1.4,TRUNK=9.7,tree=q('.tree'),slab=q('.slab'),canvas=q('canvas',slab),pen=canvas.getContext('2d'),flow=q('.flow'),marks=q('.marks'),hello=q('.opening>div')

// --- The colours come from rings.css
const colour=name=>{const e=document.createElement('i');e.style.color=`var(--${name})`;slab.append(e);const c=getComputedStyle(e).color;e.remove();return c}
const C={wood:colour('wood'),line:colour('line'),late:colour('late'),bark:colour('bark'),cream:colour('cream')}
// --- One outline for all the rings, and a rough one for the bark
const wobble=a=>1+.022*Math.sin(2*a+.6)+.014*Math.sin(3*a+1.7)+.007*Math.sin(5*a+.4)
const outline=(turns,rough)=>{const p=new Path2D();for(let i=0;i<turns;i++){const a=i/turns*2*Math.PI,r=wobble(a)*(1+rough*(Math.sin(i*12.9898)*.5+Math.sin(i*4.1)*.5));p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();return p}
const RING=outline(220,0),EDGE=outline(150,.014),FINE=[[0,.02],[.21,.006],[.37,.009],[.55,.006],[.7,.012],[.86,.006]] // where in a step a line lies, and how thick it is
const ANGLES=eras.map((_,n)=>(-112+n*36)*Math.PI/180)

// --- The photos in the rings
const shots=eras.map(e=>{const i=new Image();i.src=e.dataset.pic+'.webp';i.alt='';i.loading='lazy';q('.shots').append(i);return i});shots.forEach((e,n)=>e.style.zIndex=N-n)
const dots=eras.map((e,n)=>{const a=links[n].cloneNode(true);a.tabIndex=-1;marks.append(a);return a})

let stops=[],legs=[],views=[],ratio=1,reach=4,now=-2,shown=false,open=false,faded=1,last=''
const put=(e,k,v)=>{const w=e.is??={};if(w[k]!==v)e.style[k]=w[k]=v}
// While you read, the trunk is wider than the screen. Before and after, the bark lies just outside the last ring
const barkAt=pos=>pos<N-1?Math.max(TRUNK,pos+reach):mix(Math.max(TRUNK,N-1+reach),TRUNK,pos-N+1)
function draw(k,cx,cy,pos,lead){
 const BARK=barkAt(pos),turnBy=pos*.13,whole=Math.max(1-part(pos,-.9,-.2),part(pos,N-.8,N-.1))
 pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,canvas.width,canvas.height)
 const far=Math.max(Math.hypot(cx,cy),Math.hypot(vw-cx,cy),Math.hypot(cx,canvas.clientHeight-cy),Math.hypot(vw-cx,canvas.clientHeight-cy))*1.06,edge=k*Q**BARK,cos=Math.cos(turnBy)*ratio,sin=Math.sin(turnBy)*ratio
 const size=r=>pen.setTransform(cos*r,sin*r,-sin*r,cos*r,cx*ratio,cy*ratio)
 if(edge*.95<far){size(edge*1.07);pen.fillStyle=C.bark;pen.fill(EDGE)}
 size(Math.min(edge,far*1.1));pen.fillStyle=C.wood;pen.fill(RING)
 const first=Math.floor(Math.log(4/k)/Math.log(Q)),end=Math.min(BARK,Math.log(far/k)/Math.log(Q))
 for(let j=first;j<=end;j++)for(const[f,w]of FINE){
  if(j+f>=BARK-.05)break
  size(k*Q**(j+f));pen.lineWidth=w;pen.strokeStyle=C.line;pen.stroke(RING)
  // the rings of the chapters are darker, but not the ones that run behind the text
  const strong=f||j<0?0:Math.max(whole,part(pos,j-.5,j));if(strong){pen.globalAlpha=strong;pen.strokeStyle=C.late;pen.stroke(RING);pen.globalAlpha=1}
 }
 // dry cracks from the middle
 pen.fillStyle=C.line
 for(const[a,l]of[[.5,.8],[2.3,.62],[4.4,.72]]){const r=Math.min(edge*l,far);size(1);pen.beginPath();pen.moveTo(0,0);pen.lineTo(Math.cos(a-.006)*r,Math.sin(a-.006)*r);pen.lineTo(Math.cos(a+.006)*r,Math.sin(a+.006)*r);pen.fill()}
 // at the end a thin line leads from every ring to its year
 if(lead>0){
  pen.setTransform(ratio,0,0,ratio,cx*ratio,cy*ratio);pen.globalAlpha=lead;pen.lineWidth=2
  ANGLES.forEach((a,n)=>{const r=k*Q**n*wobble(a-turnBy),x=Math.cos(a),y=Math.sin(a),to=edge*1.13;pen.strokeStyle=C.bark;pen.beginPath();pen.moveTo(x*r,y*r);pen.lineTo(x*edge*1.02,y*edge*1.02);pen.stroke();pen.strokeStyle=C.cream;pen.beginPath();pen.moveTo(x*edge*1.02,y*edge*1.02);pen.lineTo(x*to,y*to);pen.stroke();pen.fillStyle=C.bark;pen.beginPath();pen.arc(x*r,y*r,4.5,0,7);pen.fill()})
  pen.globalAlpha=1
 }
}
scene(tree,(p,t,dt,into)=>{
 // pos: -1 is the opening, 0 to 9 the chapters, 10 the whole trunk
 let i=0;while(i<N&&into>=legs[i+1][0])i++
 const e=ease(part(into,...legs[i])),pos=i-1+e,a=views[i],b=views[i+1]
 const k=Math.exp(mix(Math.log(a.k),Math.log(b.k),e)),cx=mix(a.x,b.x,e),cy=mix(a.y,b.y,e),lead=part(pos,N-.25,N)
 const key=k.toFixed(5)+cx.toFixed(1)+cy.toFixed(1)
 if(key!==last||lead>0&&lead<1){last=key;draw(k,cx,cy,pos,lead)}
 shots.forEach((s,n)=>{
  const o=small?pos<n?part(pos,n-.5,n-.2):1-part(pos,n+.12,n+.45):pos<n?part(pos,n-.9,n-.55):1-part(pos,n+.4,n+.9);put(s,'visibility',o>0?'visible':'hidden')
  if(o>0){const r=k*Q**n*.9;put(s,'opacity',o.toFixed(3));put(s,'transform',`translate3d(${(cx-s.half).toFixed(1)}px,${(cy-s.half).toFixed(1)}px,0) scale(${(r/s.half).toFixed(4)})`)}
 })
 const words=1-part(into,vh*.03,vh*.2);if(words!==faded)hello.style.opacity=faded=words
 const tone=pos<-.35||pos>N-.45?'dark':'light';if(tree.dataset.tone!==tone)tree.dataset.tone=tone
 const all10=small?into>stops[N+1]-vh*.15:pos>N-.12;if(all10!==open){marks.classList.toggle('on',open=all10);q('.whole-tree').classList.toggle('on',all10)}
 const bar=pos>-.45&&pos<N-.3;if(bar!==shown)years.classList.toggle('on',shown=bar)
 const n=clamp(Math.round(pos),0,N-1)
 if(n!==now){now=n;links.forEach((l,m)=>m===n?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));rail.scrollTo({left:links[n].offsetLeft-rail.clientWidth/2+links[n].offsetWidth/2,behavior:'smooth'})}
},()=>{
 const h=slab.offsetHeight,see=Math.min(h,vh),R=small?Math.min(vw*.46,see*.3):Math.min(vw*.215,see*.36),whole=q('.whole-tree')
 ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(vw*ratio);canvas.height=Math.round(h*ratio)
 const mx=small?.5:.265,my=small?.47:.5;reach=Math.log(Math.hypot(vw*(1-mx),h-see*my)*1.12/R)/Math.log(Q)
 const middle=e=>e.offsetTop+e.offsetHeight/2-vh/2,cx=small?vw*.5:vw*.265,cy=small?see*.47:see*.5
 stops=[0,...eras.map(e=>middle(e)),whole.offsetTop+whole.offsetHeight-h]
 // legs: from where to where the trunk moves on to the next chapter. On phones that is while the card with the text leaves the photo
 const low=n=>{const t=q('.told',eras[n]);return t.offsetTop+t.offsetHeight}
 legs=stops.slice(1).map((b,i)=>{const a=stops[i];if(small)return i?[low(i-1)-see*.8,low(i-1)-see*(i<N?.2:.1)]:[vh*.04,vh*.75];const[x,y]=i===0?[.06,.56]:i===N?[.3,.74]:[.16,.84];return[mix(a,b,x),mix(a,b,y)]})
 const top=Q**TRUNK,open=small?Math.min(vw*.4,see*.25):Math.min(vw*.225,see*.385),free=whole.lastElementChild.offsetTop-whole.offsetTop*(whole.lastElementChild.offsetParent!==whole)+whole.lastElementChild.offsetHeight+10,end=small?Math.min((vw/2-72)/1.13,(see-free)/2/1.13-38):Math.min(vw*.19,see*.335,(vw*.28-72)/1.13)
 views=[{k:open/top,x:small?vw*.5:vw*.735,y:small?Math.max(see*.735,hello.offsetTop+hello.offsetHeight+open*1.1+14):see*.52},...eras.map((_,n)=>({k:R/Q**n,x:cx,y:cy})),{k:end/top,x:small?vw*.5:vw*.28,y:small?free+(see-free)*.48:see*.5}]
 const side=Math.round(R*1.9);shots.forEach(s=>{s.style.width=s.style.height=side+'px';s.half=side/2})
 const o=views[N+1];dots.forEach((d,n)=>{const r=end*1.13+8,x=o.x+Math.cos(ANGLES[n])*r,y=o.y+Math.sin(ANGLES[n])*r;d.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${((Math.cos(ANGLES[n])-1)*50).toFixed(1)}%,${((Math.sin(ANGLES[n])-1)*50).toFixed(1)}%)`})
 last=''
})
// with the keyboard: keep the chosen year in the middle of the bar
rail.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))rail.scrollTo({left:e.target.offsetLeft-rail.clientWidth/2+e.target.offsetWidth/2,behavior:'instant'})})
// a year brings its chapter to the middle of the screen. On phones: its photo in the trunk, with the top of the card below it
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#era"]');if(!a)return
 e.preventDefault();e.stopPropagation();const n=+a.hash.slice(4);go(place(n),{duration:1.8});history.replaceState(null,'',a.hash)
},true)
const place=n=>{const b=q('.told',eras[n]).getBoundingClientRect();return scrollY+b.top+(small?-vh*.79:Math.min(b.height/2-vh/2,-90))}
if(/^#era\d$/.test(location.hash))addEventListener('load',()=>requestAnimationFrame(()=>poster.jump(place(+location.hash.slice(4)))))
start()
})()
