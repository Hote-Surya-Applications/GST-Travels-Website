// The guide to the trip cost. Prints the bill while you scroll and works out the price for your group.
// The prices come from "packages" in main.js. Nothing is sent: the numbers stay in the browser.
(()=>{
const{q,all,clamp,mix,part,ease,live,put,scene,go,sized,start}=poster
// --- The calculator
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN'),by=id=>document.getElementById('bl-'+id)
const pick=by('trip'),slip=q('.bl-slip'),use=by('use'),total=by('total')
let who=clamp(+trip.people||2,1,30),shown=0,run=0
if(trip.route>=0&&packages[trip.route])pick.value=trip.route
const money=el=>Math.max(0,Math.min(9999999,+el.value||0))
function count(to){ // the total runs to its new value
 cancelAnimationFrame(run);const from=shown,t0=performance.now();shown=to
 const step=now=>{const t=Math.min(1,(now-t0)/420);total.textContent=inr(mix(from,to,1-(1-t)**3));if(t<1)run=requestAnimationFrame(step)}
 live&&from&&from!==to?step(t0):total.textContent=inr(to)
}
function label(){use.textContent=trip.route===+pick.value?'View my trip':trip.route>=0?'Replace my route':'Use this route'}
function sum(moved){
 const x=packages[+pick.value],f=money(by('flight')),c=money(by('extra')),n=who,both=v=>inr(n*(x.price+v))+(x.high?' to '+inr(n*(x.high+v)):'')
 by('people').textContent=n;by('less').disabled=n<2;by('plus').disabled=n>29
 by('name').textContent=x.name;by('facts').textContent=x.days.length+' days, '+x.hotel.replace(' · ',' ')
 by('a').textContent=x.price?both(0):'on request';by('b').textContent=f?inr(n*f):'add your fare';by('c').textContent=c?inr(n*c):'none'
 by('for').textContent=n>1?'For '+n:'For you'
 cancelAnimationFrame(run)
 if(!x.price){shown=0;total.textContent=f+c?'our quote + '+inr(n*(f+c)):'on request'}
 else if(x.high){shown=0;total.textContent=both(f+c)}
 else count(n*(x.price+f+c))
 by('each').textContent=x.price?inr(x.price+f+c)+(x.high?' to '+inr(x.high+f+c):'')+' per person':'Send us your dates for the price.'
 by('see').href=itineraries[+pick.value];label()
 if(moved&&live){slip.classList.remove('up');void slip.offsetWidth;slip.classList.add('up')}
}
pick.onchange=()=>sum(true);for(const k of['flight','extra'])by(k).oninput=()=>sum()
by('less').onclick=()=>{who=Math.max(1,who-1);sum()};by('plus').onclick=()=>{who=Math.min(30,who+1);sum()}
use.onclick=()=>{trip.route=+pick.value;trip.people=who;save();plan()}
all('.bl-pick').forEach(b=>b.onclick=()=>{pick.value=b.dataset.trip;sum();const y=q('#calculator').getBoundingClientRect().top+scrollY;go(y,{duration:1.3});pick.focus({preventScroll:true})})
sum();addEventListener('pageshow',e=>{if(e.persisted)label()})
if(!live){start();return}

// --- The bill comes out of the till line by line
let vh,small;sized(v=>({vh,small}=v))
const slot=q('.bl-slot'),paper=q('.bl-paper'),say=q('.bl-say'),box=q('.bl-box'),lines=all('.bl-line',paper),ticks=all('.bl-tick path',paper),ring=q('.bl-sum path',paper)
let stops=[],free=0
for(const p of[...ticks,ring])p.style.strokeDasharray=1
scene('.bl-top',(p,t)=>{
 const s=part(p,.03,.84)*(stops.length-1),k=Math.min(stops.length-2,Math.floor(s)),f=s-k,out=mix(stops[k],stops[k+1],ease(part(f,.15,.85))),busy=f>.15&&f<.85&&p>.03&&p<.84
 put(paper,'transform',`translate3d(0,${(stops[stops.length-1]-out).toFixed(1)}px,0)`)
 put(box,'translate',busy?`0 ${(Math.sin(t*70)*.9).toFixed(2)}px`:'');if(box.was.on!==busy)box.classList.toggle('on',box.was.on=busy)
 ticks.forEach((e,n)=>put(e,'strokeDashoffset',(1-part(s,n+.75,n+1.15)).toFixed(3)))
 put(ring,'strokeDashoffset',(1-part(p,.87,.97)).toFixed(3));put(ring,'opacity',p>.87?'1':'0')
 // on phones the bill covers the words, so they make room
 const away=small?part(out,free-vh*.02,free+vh*.13):0
 put(say,'opacity',away?(1-away).toFixed(3):'');put(say,'transform',away?`translate3d(0,${(-away*vh*.07).toFixed(1)}px,0)`:'');put(say,'visibility',away===1?'hidden':'')
},()=>{
 const h=paper.offsetHeight,foot=parseFloat(getComputedStyle(paper).paddingBottom)
 stops=[lines[0].offsetTop+lines[0].offsetHeight+2,...lines.slice(1).map(l=>l.offsetTop+l.offsetHeight)];stops[stops.length-1]=h
 const a=q('.bl-acts',say);free=slot.offsetHeight-(say.offsetTop+a.offsetTop+a.offsetHeight)
})
start()
})()
