const $=q=>document.querySelector(q),head=$('header'),modal=$('dialog'),panel=$('#body'),motion=matchMedia('(prefers-reduced-motion: reduce)'),scene=$('.scene')
function menu(force){head.classList.toggle('open',force??!head.classList.contains('open'));$('.menu').setAttribute('aria-expanded',head.classList.contains('open'))}
head.onclick=e=>{if(e.target.closest('a'))menu(false)}
function scrollEffects(){
 head.classList.toggle('solid',scrollY>45)
 if(scene&&!motion.matches&&scrollY<innerHeight*1.5){
 scene.style.transform='translateY('+scrollY*.27+'px)'
 $('h1').style.transform='translateY('+scrollY*.13+'px)'
 $('h1').style.opacity=Math.max(0,1-scrollY/innerHeight*1.75)
 }}
addEventListener('scroll',scrollEffects,{passive:true});scrollEffects()
const slides=[{id:55,pic:'hero',title:'Havelock Island'},{id:27,pic:27,title:'Corbyn’s Cove'},{id:20,pic:20,title:'Baratang Island'},{id:67,pic:67,title:'Little Andaman'}]
let slide=0
function change(d){
 slide=(slide+d+4)%4
 let s=slides[slide],img=new Image()
 img.src=s.pic+'.webp';img.alt=s.pic==='hero'?'Illustrated Andaman coast':places[s.id][0]
 scene.replaceChildren(img)
 if(!motion.matches)scene.animate([{opacity:.55},{opacity:1}],650)
 $('#caption').textContent=s.title;$('#number').textContent='0'+(slide+1);$('.track i').style.width=25*(slide+1)+'%'
}
let x
$('#top').ontouchstart=e=>x=e.touches[0].clientX
$('#top').ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>80)change(Math.sign(dx))}
const areas=[['Havelock','Havelock Island',55,'Swaraj Dweep'],['Neil','Neil Island',63,'Shaheed Dweep'],['South','South Andaman',25,'Sri Vijaya Puram & beyond'],['North','North Andaman',0,'Diglipur'],['Middle','Middle Andaman',10,'Rangat, Baratang & beyond'],['Little Andaman','Little Andaman',67,'Hut Bay']]
const tours=[
['The island classic',56,'Sri Vijaya Puram · Havelock · Neil',[
'Arrive in Sri Vijaya Puram. Start at Cellular Jail if your flight leaves enough daylight, or walk the waterfront at Marina Park.',
'Take a morning ferry to Swaraj Dweep. Check in and spend the late afternoon on Radhanagar Beach.',
'Choose a guided outing to Elephant Beach if conditions allow. Keep the afternoon free for Vijaynagar.',
'Cross to Shaheed Dweep. Visit Bharatpur near the jetty and watch the sunset at Laxmanpur.',
'Fit the Natural Bridge around low tide only if the return ferry allows. Sleep in the capital.',
'Pick up crafts at Sagarika if time permits, then head to the airport.']],
['The northern road',0,'Baratang · Rangat · Diglipur',[
'Arrive in Sri Vijaya Puram and confirm a vehicle for the northern road, convoy times and local permits.',
'Follow the authorised convoy to Baratang. Take a boat to the limestone caves if open, then continue to Rangat.',
'Walk Dhani Nallah and stop at Moricedera. Continue to Mayabunder for the night.',
'Visit Karmatang before driving to Diglipur. Confirm the next day’s forest permission and boat.',
'Leave from Ariel Bay for Ross & Smith if seas allow. Spend a second night in Diglipur.',
'Start early at Kalipur or Lamiya Bay before returning to Rangat by road.',
'Allow the full day for the southbound road and ferry crossings back to Sri Vijaya Puram.',
'Keep the morning flexible for departure.']],
['Harbour & rainforest',45,'Sri Vijaya Puram · Wandoor · Chidiya Tapu',[
'Arrive in the capital and visit the Anthropological Museum or walk the historic waterfront.',
'Take a scheduled boat to the ruins on Ross Island. Return for a daylight visit to Cellular Jail.',
'Head to Wandoor for a permitted marine park excursion. If sailings pause, substitute the forest and marine museums.',
'Walk the designated trails at Chidiya Tapu with time to return before closing. Stay in the capital.',
'Explore Aberdeen and leave for the airport.']]]
const card=(pic,title,sub,action)=>`<button class="card" onclick="${action}"><img loading="lazy" src="${pic}.webp" alt=""><small>${sub}</small><strong>${title}</strong></button>`
$('#regions').innerHTML=areas.map(([k,n,i,s])=>card(i,n,s,"directory('"+k+"')")).join('')
$('#routes').innerHTML=tours.map(([n,i,s,d],j)=>card(i,n,d.length+' days · '+(d.length-1)+' nights','tour('+j+')')).join('')
const activities=[['Kayak the mangroves',59,'Paddle the tidal channels near Govind Nagar with a local guide. Ask for the tide window before deciding on a morning or evening outing.'],['Dive at Nemo Reef',60,'See the reef from a shore entry on Swaraj Dweep. Discuss your experience, medical requirements and flight plans with a qualified dive centre before committing.'],['Walk to Saddle Peak',1,'Set aside a full day in the north for a forest climb from the Kalipur area. Check trail access and guide requirements before the drive.'],['Explore limestone caves',20,'At Baratang, boat travel through the creeks gives way to a short walk. Allow for the road convoy when planning your return.']]
$('#activities').innerHTML=activities.map(([n,i,t],j)=>`<details name="activity" ${j?'':'open'}><summary>${n}</summary><p>${t}</p><button onclick="detail(${i})">Read the guide</button></details>`).join('')
$('#activities').querySelectorAll('details').forEach((el,j)=>el.ontoggle=()=>{if(el.open){let img=$('.expimg img');img.src=activities[j][1]+'.webp';img.alt=activities[j][0];if(!motion.matches)img.animate([{opacity:.35},{opacity:1}],600)}})
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`,dss=link('https://dss.andamannicobar.gov.in/','Directorate of Shipping Services'),gov=link('https://tourism.andamannicobar.gov.in/','Andaman & Nicobar Tourism')
const faqs=[
['When should I visit?','October through May is a useful starting point for beach and boat trips. The southwest monsoon can disrupt crossings and water activities, especially from June to September. Confirm the forecast and sailing notices even in the drier months.'],
['How do I reach the islands?','Fly to Veer Savarkar International Airport (IXZ) in Sri Vijaya Puram, also listed as Port Blair. Mainland passenger ships take several days and run on published schedules. Check '+dss+' for current routes and fares.'],
['Where do I book ferries?','Use the '+dss+' for government ferries or book directly with a licensed private operator on the Havelock and Neil routes. Match ticket names to original ID and check the departure jetty. Return to the capital at least a night before flying. Build in more time after Little Andaman.'],
['Which documents and permits do I need?','Carry original photo ID. International visitors should check passport, visa and area restrictions with Indian authorities before finalising a route. Marine parks, forest trails and some islands require separate permission. Check '+gov+' and confirm locally.'],
['What should I know about protected areas?','Stay outside tribal reserves and never seek contact, photograph residents or offer food. North Sentinel Island is off limits. Follow official convoy rules on the Andaman Trunk Road, including restrictions on stopping and photography.'],
['Where can I swim or snorkel?','Only enter water in designated areas when local staff allow it. Observe warning flags, crocodile notices and closure signs. Avoid creek mouths and mangrove edges. Use authorised operators and flotation equipment. Leave shells, coral and wildlife undisturbed.'],
['How should I budget?','Price flights and rooms for your dates first. Add each ferry leg per traveller, transfers at both ends, meals, permits, guides and water activities. Ask for cancellation terms and a written list of inclusions. Keep a reserve for a weather delay.']]
$('#faqs').innerHTML=faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')
let historyStack=[],current
function show(render,reset=false){
 menu(false)
 if(!modal.open||reset)historyStack=[]
 else if(current)historyStack.push([current,modal.scrollTop])
 current=render;render();$('#back').style.visibility=historyStack.length?'visible':'hidden'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#back').onclick=()=>{let [fn,y]=historyStack.pop();current=null;show(fn);modal.scrollTop=y}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
const result=i=>`<button class="result" onclick="detail(${i})"><img loading="lazy" src="${i}.webp" alt=""><span>${places[i][0]}<small>${places[i][2]} · ${places[i][3]}</small></span><svg><use href="#chev"/></svg></button>`
function directory(region='',type=''){
 let q=''
 show(()=>{
 panel.innerHTML=`<h2>Explore destinations</h2><input id="query" type="search" aria-label="Search places" placeholder="Search beaches, islands, museums…"><div class="row"><select aria-label="Region" id="area"><option value="">All regions</option>${areas.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><select id="type" aria-label="Experience"><option value="">All interests</option><option>Coast</option><option>Nature</option><option>Adventure</option><option>Heritage</option></select></div><p id="count" aria-live="polite"></p><div id="results"></div>`
 $('#area').value=region;$('#type').value=type;$('#query').value=q
 function filter(){
 region=$('#area').value;type=$('#type').value;q=$('#query').value
 let ids=places.map((p,i)=>i).filter(i=>{let p=places[i],s=(p.slice(0,4).join(' ')+' '+(p[2]==='Sri Vijaya Puram'?'Port Blair':'')+' '+p[4]).toLowerCase();return (!region||p[1]===region)&&(!type||p[3]===type)&&q.toLowerCase().trim().split(/\s+/).every(w=>s.includes(w))})
 $('#count').textContent=ids.length?ids.length+(ids.length===1?' place':' places'):'No places found. Try another name or clear the filters.'
 $('#results').innerHTML=ids.map(result).join('')||'<button class="outline" id="clear">Clear filters</button>'
 if($('#clear'))$('#clear').onclick=()=>{$('#query').value=$('#area').value=$('#type').value='';filter()}
 }
 $('#query').oninput=$('#area').onchange=$('#type').onchange=filter;filter()
 })
 if(!region&&!type)$('#query').focus()
}
let trip={saved:[],route:-1,date:'',people:2}
try{Object.assign(trip,JSON.parse(localStorage.andaman||'{}'))}catch{}
function save(){try{localStorage.andaman=JSON.stringify(trip)}catch{}
 $('#plan').textContent=trip.saved.length?'My trip ('+trip.saved.length+')':trip.route>=0?'My trip':'Plan your trip'}
save()
function toggle(i){trip.saved=trip.saved.includes(i)?trip.saved.filter(v=>v!==i):[...trip.saved,i];save();current()}
function detail(i){
 let [n,r,b,c,t,tip,u,photo,generic,src]=places[i]
 show(()=>{panel.innerHTML=`<img class="cover" src="${i}.webp" alt="${generic?'Regional illustration':n}"><small>${generic===true?'Regional photo · Exact location unverified · ':generic?generic+' · Not taken at this place · ':''}${link(src,'Image')} · ${link(photo,'Photo source')}</small><p class="label">${b} · ${c}</p><h2>${n}</h2><p>${t}</p><p class="tip"><b>Visitor tip</b><br>${tip}</p><div class="row"><button class="pill" onclick="toggle(${i})">${trip.saved.includes(i)?'Remove from trip':'Add to trip'}</button><button class="outline" onclick="plan()">View my trip</button></div>${link(u,'Visitor information')} · ${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(n+', '+b+', Andaman Islands, India'),'Find on map')}`})
}
function tour(i){
 let [n,p,s,days]=tours[i]
 show(()=>{panel.innerHTML=`<img class="cover" src="${p}.webp" alt="${places[p][0]}"><p class="label">${days.length} days · ${days.length-1} nights</p><h2>${n}</h2><p>${s}</p>${days.map((d,j)=>'<article><b>Day '+(j+1)+'</b><p>'+d+'</p></article>').join('')}<p>Suggested itinerary. Confirm access, transfers and opening days before booking.</p><button class="pill" onclick="trip.route=${i};save();plan()">${trip.route>=0&&trip.route!==i?'Replace my route':'Use this route'}</button>`})
}
function plan(){
 show(()=>{
 panel.innerHTML=`<h2>My island trip</h2><p>Choose a suggested route or build a shortlist of your own.</p><label>Itinerary<select id="route"><option value="-1">Custom shortlist</option>${tours.map(([n,,,d],i)=>'<option value="'+i+'">'+n+' · '+d.length+' days</option>').join('')}</select></label><div class="row"><label>Arrival date<input type="date" id="date"></label><label>Travellers<select id="people">${Array.from({length:30},(_,j)=>'<option>'+(j+1)+'</option>').join('')}</select></label></div>${trip.route>=0?'<button class="outline" onclick="tour('+trip.route+')">View day-by-day route</button>':''}<p><b>Saved places (${trip.saved.length})</b></p>${trip.saved.map(i=>'<div class="saved">'+result(i)+'<button onclick="toggle('+i+')">Remove</button></div>').join('')}<div class="row"><button class="outline" onclick="directory()">Explore places</button>${trip.saved.length||trip.route>=0?'<button class="pill" onclick="downloadTrip()">Download itinerary</button>':''}</div><small>Saved in this browser. Downloading a plan does not reserve rooms, transfers or activities.</small>`
 for(let key of ['date','people','route']){let el=$('#'+key);el.value=trip[key];el.onchange=()=>{trip[key]=key==='date'?el.value:+el.value;save();if(key==='route')current()}}
 })
}
function downloadTrip(){
 let t=tours[trip.route],lines=['GST TOUR & TRAVELS',t?t[0]:'Custom shortlist','Arrival: '+(trip.date||'Flexible'),'Travellers: '+trip.people,'']
 if(t)t[3].forEach((d,i)=>{let label='Day '+(i+1);if(trip.date){let date=new Date(trip.date+'T12:00:00');date.setDate(date.getDate()+i);label+=' · '+date.toLocaleDateString('en-IN',{dateStyle:'medium'})}lines.push(label,d,'')})
 if(trip.saved.length)lines.push('SAVED PLACES — check connections separately','')
 trip.saved.forEach(i=>{let p=places[i];lines.push(p[0]+' · '+p[2],p[4],p[5],p[6],'')})
 lines.push('No reservations included. Confirm local access and ferry services.','https://dss.andamannicobar.gov.in/','https://tourism.andamannicobar.gov.in/')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='Andaman-itinerary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function sources(){show(()=>panel.innerHTML=`<h2>Sources & photography</h2><p>The island maps on the home page and the Destinations page are simplified from Natural Earth coastline data and are not for navigation. Each destination guide links to its visitor information and original image source. Regional views are marked in the guide. Photographs belong to their respective owners.</p><p>The first picture on the home page is an illustration. It does not show one real beach.</p><p>Corbyn’s Cove: the photo was enlarged and sharpened with AI. So were the photos of Elephant Beach and the Baratang cave in “Swing through a day” on the home page.</p><p>Natural Bridge in “Swing through a day” on the home page: photo by Amalpratip, ${link('https://commons.wikimedia.org/wiki/File:Natural_Coral_Bridge_in_Andaman.jpg','Wikimedia Commons')}, ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}, cropped on phones. The edited photo has the same licence.</p><p>Chidiya Tapu in “Swing through a day” on the home page: photo by Arkadeep Meta, ${link('https://commons.wikimedia.org/wiki/File:Chidiya_Tapu.jpg','Wikimedia Commons')}, ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}, brightened, and cropped on phones. The edited photo has the same licence.</p><p>Kalapathar Beach: photo by Mukherjeesaikat, ${link('https://commons.wikimedia.org/wiki/File:Andaman_Havelok_Kalapathar_Beach.jpg','Wikimedia Commons')}, ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}, straightened and cropped. The edited photo has the same licence.</p><p>Govind Nagar mangroves: example photo of a mangrove kayak trip, taken in Florida, USA, by mypubliclands (Bureau of Land Management), cropped, ${link('https://commons.wikimedia.org/wiki/File:-TravelTuesday_with_My_Public_Lands_-_25270195100.jpg','Wikimedia Commons')}, ${link('https://creativecommons.org/licenses/by/2.0/','CC BY 2.0')}.</p><p>Tourism and travel information</p>${gov}<br>${dss}<br>${link('https://northmiddle.andaman.nic.in/tourist-places/','North & Middle Andaman district')}<br>${link('https://southandaman.nic.in/tourist-places/','South Andaman district')}<p>History and background</p>${link('https://censusindia.gov.in/nada/index.php/catalog/1435/download/4512/DH_2011_3500_PART_B_DCHB_ANDAMAN_NICOBAR_ISLANDS.pdf','Census of India · District handbook')}<br>${link('https://artculture.andamannicobar.gov.in/heritagestructure','Directorate of Art & Culture')}<br>${link('https://ddm.andamannicobar.gov.in/earthquake','Directorate of Disaster Management')}<br>${link('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2054647','Naming of Sri Vijaya Puram')}`)}
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');io.unobserve(e.target)}}),{threshold:.07})
document.querySelectorAll('.card,article,.block h2,.expcopy').forEach(el=>io.observe(el))
