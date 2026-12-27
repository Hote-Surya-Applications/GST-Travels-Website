// Shared by the pages with stamps: destinations, the six islands and all the places.
// A place goes into the trip as a stamp that flies to the trip button. The trip (trip, toggle) is in main.js, the places in places.js.
const postal=(()=>{
const{q,all,live,showHeader}=poster,NAME=0,AREA=1,BASE=2,KIND=3
const node=(tag,props)=>Object.assign(document.createElement(tag),props)
const some=n=>n+(n===1?' place':' places')
const areaName=i=>areas.find(a=>a[0]===places[i][AREA])[1]
const saved=i=>trip.saved.includes(i)

// what a screen reader hears after a stamp is torn off or put back
const voice=node('p',{className:'sr'});voice.setAttribute('role','status');document.body.append(voice)
const tell=(i,was)=>voice.textContent=places[i][NAME]+(was?' is out of your trip.':' is in your trip. '+some(trip.saved.length)+' saved.')

/** A stamp of any place, to look at only. The pages of the places and islands have no sheets to take one from. */
function stamp(i){
 const p=places[i],long=p[NAME].length,li=node('li',{className:'stamp '+p[KIND].toLowerCase()}),face=node('a',{}),photo=node('span',{className:'photo'})
 photo.append(node('img',{src:`stamps/${i}.webp`,alt:''}))
 face.append(photo,node('b',{className:long>40?'longer':long>27?'long':'',textContent:p[NAME]}),node('span',{className:'town',textContent:p[BASE]}));li.append(face);return li
}
/** Sends a copy of a stamp from its box on the screen to the trip button. */
function fly(copy,box){
 const plan=$('#plan'),tools=plan.parentNode,s=box.height/(copy.classList.contains('big')?38:19)
 showHeader(2600)
 copy.classList.add('fly');copy.setAttribute('aria-hidden','true');copy.inert=true
 copy.style.cssText=`--s:${s}px;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`
 document.body.append(copy)
 const to=plan.getBoundingClientRect(),dx=to.left+to.width/2-box.left-box.width/2,dy=tools.offsetTop+plan.offsetTop+plan.offsetHeight/2-box.top-box.height/2,end=Math.min(.3,60/box.width)
 // the holes give way one after another, then it is loose
 copy.animate([
  {transform:'none'},{transform:'rotate(1.6deg)',offset:.05},{transform:'rotate(1.2deg)',offset:.08},{transform:'translate(3px,-4px) rotate(3.8deg)',offset:.13},{transform:'translate(3px,-4px) rotate(3.2deg)',offset:.17},
  {transform:`translate(${s*1.6}px,${-s*2.2}px) rotate(8deg) scale(1.07)`,offset:.34,easing:'cubic-bezier(.55,0,.35,1)'},
  {transform:`translate(${dx}px,${dy}px) rotate(-26deg) scale(${end})`}
 ],{duration:1150,easing:'ease-out'}).finished.then(()=>{copy.remove();plan.animate([{scale:1},{scale:1.17},{scale:1}],{duration:360,easing:'ease-out'})})
}

// every postmark carries today's date in the islands
const day=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).toUpperCase().split(' ')
all('.post-date').forEach(e=>{const[a,b]=all('tspan',e);a.textContent=day[0]+' '+day[1].slice(0,3);b.textContent=day[2]})
return{node,some,areaName,saved,tell,stamp,fly}
})()
