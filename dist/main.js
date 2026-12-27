const guides=["ross-smith-islands.html", "saddle-peak.html", "kalipur-beach.html", "lamiya-bay-beach.html", "shyamnagar-mud-volcanoes.html", "ramnagar-beach.html", "alfred-caves.html", "karmatang-beach.html", "german-jetty.html", "interview-island-wildlife-sanctuary.html", "dhani-nallah.html", "cuthbert-bay-wildlife-sanctuary.html", "moricedera.html", "amkunj-beach.html", "raman-bagicha-beach.html", "yerrata-mangrove-walk.html", "long-island.html", "lalaji-bay.html", "guitar-island.html", "merk-bay.html", "baratang-limestone-caves.html", "baratang-mud-volcano.html", "parrot-island.html", "baludera-beach.html", "cellular-jail-national-memorial.html", "netaji-subhas-chandra-bose-island-ross-island.html", "north-bay.html", "corbyns-cove-beach.html", "chatham-saw-mill.html", "forest-museum.html", "samudrika-naval-marine-museum.html", "anthropological-museum.html", "fisheries-museum.html", "science-centre.html", "marina-park-1857-memorial.html", "aberdeen-war-memorial.html", "rajiv-gandhi-water-sports-complex.html", "viper-island.html", "balidan-vedi-homfraygunj.html", "30th-december-memorial.html", "gandhi-park.html", "mount-manipur-mount-harriet.html", "chidiya-tapu.html", "chidiya-tapu-biological-park.html", "munda-pahar-beach-cliff-trail.html", "wandoor-beach.html", "mahatma-gandhi-marine-national-park.html", "jolly-buoy-island.html", "red-skin-island.html", "cinque-islands.html", "rutland-island.html", "sippighat-wetlands.html", "shoal-bay.html", "ograbranj-wetlands.html", "sagarika-emporium.html", "radhanagar-beach.html", "elephant-beach.html", "kalapathar-beach.html", "vijaynagar-beach.html", "govind-nagar-mangroves.html", "nemo-reef.html", "bharatpur-beach.html", "laxmanpur-beach.html", "natural-bridge.html", "sitapur-beach.html", "neil-kendra.html", "hut-bay.html", "butler-bay-beach.html", "white-surf-waterfall.html", "whisper-wave-waterfall.html", "prabhas-mundi-beach.html", "netaji-nagar-beach.html", "little-andaman-lighthouse.html"], itineraries=["reefs-caves.html", "three-island-escape.html", "elephant-beach-week.html", "neil-baratang.html", "flag-point-circuit.html", "andaman-island-escape.html", "heritage-mangroves.html", "north-bay-explorer.html"]
const $=q=>document.querySelector(q),head=$('header'),modal=$('dialog'),panel=$('#body'),motion=matchMedia('(prefers-reduced-motion: reduce)'),scene=$('.scene')
function menu(force){head.classList.toggle('open',force??!head.classList.contains('open'));$('.menu').setAttribute('aria-expanded',head.classList.contains('open'))}
head.onclick=e=>{if(e.target.closest('a'))menu(false)}
function scrollEffects(){
 head.classList.toggle('solid',scrollY>45)
 if(!motion.matches&&scrollY<innerHeight*1.5){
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
const old=scene.lastElementChild;scene.append(img);if(motion.matches)old.remove();else img.animate([{clipPath:'inset(0 100% 0 0 round 5%)'},{clipPath:'inset(0 0 0 0 round 0%)'}],{duration:1000,easing:'cubic-bezier(.65,0,.2,1)'}).finished.then(()=>old.remove())
 $('#caption').textContent=s.title;$('#number').textContent='0'+(slide+1);$('.track i').style.width=25*(slide+1)+'%'
}
if($('#top')){
let x
$('#top').ontouchstart=e=>x=e.touches[0].clientX
$('#top').ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>80)change(Math.sign(dx))}
initCarousel(change)}
const areas=[['Havelock','Havelock Island',55,'Swaraj Dweep'],['Neil','Neil Island',63,'Shaheed Dweep'],['South','South Andaman',25,'Sri Vijaya Puram & beyond'],['North','North Andaman',0,'Diglipur'],['Middle','Middle Andaman',10,'Rangat, Baratang & beyond'],['Little Andaman','Little Andaman',67,'Hut Bay']]
const packages=[{"name": "Reefs & Caves", "key": "6", "pic": 26, "route": "Ross Island, North Bay, Havelock, Neil and Baratang", "price": 17500, "high": 0, "rate": "\u20b917,500", "hotel": "Standard \u00b7 A/C", "meals": "Breakfast, lunch and dinner", "days": [[24, "Port Blair after dark", "Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show.", "Port Blair"], [26, "Ross Island & North Bay", "Take a speedboat to the ruins of Ross Island and the coral waters of North Bay. Return to Port Blair by evening.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [63, "A day on Neil", "Cross to Neil for Bharatpur Beach and Natural Bridge, then catch the evening ferry to Port Blair.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "Three Island Escape", "key": "5", "pic": 63, "route": "Port Blair, Havelock, Neil and Ross Island", "price": 28500, "high": 0, "rate": "\u20b928,500", "hotel": "3-star", "meals": "Breakfast and dinner", "days": [[24, "Port Blair after dark", "Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [25, "Across to Ross Island", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "Confirm the North Bay stop separately. It appears on the ticket list only.", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "Elephant Beach Week", "key": "7", "pic": 56, "route": "Two nights on Havelock, Neil, Chidiya Tapu and Baratang", "price": 19500, "high": 0, "rate": "\u20b919,500", "hotel": "Standard", "meals": "Breakfast and dinner", "days": [[24, "Port Blair after dark", "Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [56, "Elephant Beach", "After breakfast, spend a second day on Havelock exploring Elephant Beach.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [42, "Chidiya Tapu", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "Confirm the Elephant Beach transfer. Ross Island and North Bay tickets are listed without a scheduled visit.", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "Neil & Baratang", "key": "6-neil", "pic": 61, "route": "Havelock, a night on Neil, Ross Island and Baratang", "price": 18500, "high": 0, "rate": "\u20b918,500", "hotel": "Standard", "meals": "Breakfast and dinner", "days": [[24, "Port Blair after dark", "Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [25, "Across to Ross Island", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "Confirm the North Bay stop separately. It appears on the ticket list only. The brochure lists two meals despite its AP label. Confirm lunch separately.", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "Flag Point Circuit", "key": "6-flag", "pic": 39, "route": "Havelock, Neil, Flag Point, Corbyn\u2019s Cove and Baratang", "price": 27000, "high": 0, "rate": "\u20b927,000", "hotel": "Star category \u00b7 A/C", "meals": "Breakfast, lunch and dinner", "days": [[24, "An evening at Cellular Jail", "Check in and visit Cellular Jail for the light and sound show.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [39, "Flag Point & Corbyn\u2019s Cove", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Flag Point and Corbyn\u2019s Cove.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "One version adds Ross Island on arrival. Confirm this stop and any North Bay visit before booking.", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "Andaman Island Escape", "key": "6-escape", "pic": 57, "route": "Two nights on Havelock, Neil, Ross Island and a beach dinner", "price": 0, "high": 0, "rate": "Price on request", "hotel": "4-star", "meals": "Breakfast, lunch and dinner", "days": [[24, "Dinner on the water", "Visit Cellular Jail and its light and sound show, then board a dinner cruise.", "Port Blair"], [56, "Candlelight on Havelock", "Cruise to Havelock, explore Elephant Beach and enjoy a candlelight beach dinner.", "Havelock"], [57, "Sunset tea", "Visit Kalapathar and Radhanagar beaches and finish at the sunset tea spot.", "Havelock"], [62, "Sunset on Neil", "Cross to Neil for Bharatpur Beach and sunset at Laxmanpur.", "Neil Island"], [25, "Across to Ross Island", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island.", "Port Blair"], [24, "Departure", "After breakfast, check out and transfer to the airport. Revisit Cellular Jail if time allows.", ""]], "includes": "A/C transfers, sightseeing, entry tickets, permits and inter-island cruises. Airport transfers, professional photoshoot and scuba diving.", "note": "Confirm ferry order because the ticket list reverses Havelock and Neil.", "extra": "Diving depends on operator clearance and sea conditions."}, {"name": "Heritage & Mangroves", "key": "7-heritage", "pic": 25, "route": "Port Blair museums, Havelock, Neil, Baratang and Ross Island", "price": 28500, "high": 0, "rate": "\u20b928,500", "hotel": "Star category \u00b7 A/C", "meals": "Breakfast, lunch and dinner", "days": [[30, "Museums by the sea", "After check-in and lunch, visit the Anthropological and Samudrika museums, Flag Point and Corbyn\u2019s Cove.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [42, "Chidiya Tapu", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [25, "Ross Island & Cellular Jail", "Visit Ross Island before lunch. Tour Cellular Jail in the afternoon and stay for the light and sound show.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island boat tickets.", "note": "", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}, {"name": "North Bay Explorer", "key": "7-bay", "pic": 42, "route": "Ross Island, North Bay, Havelock, Neil, Chidiya Tapu and Baratang", "price": 28500, "high": 31000, "rate": "\u20b928,500 \u2013 \u20b931,000", "hotel": "Star category \u00b7 A/C", "meals": "Breakfast, lunch and dinner", "days": [[24, "Port Blair after dark", "Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show.", "Port Blair"], [26, "Ross Island & North Bay", "Take a speedboat to the ruins of Ross Island and the coral waters of North Bay. Return to Port Blair by evening.", "Port Blair"], [55, "The beaches of Havelock", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.", "Havelock"], [61, "A night on Neil", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.", "Neil Island"], [42, "Chidiya Tapu", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach.", "Port Blair"], [20, "Baratang by creek", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.", "Port Blair"], [31, "A last morning in town", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer.", ""]], "includes": "Private A/C vehicle, entry permits and private inter-island cruise tickets. Ross Island and North Bay boat tickets.", "note": "Two brochures quote different rates for this route. Confirm which applies to your dates.", "extra": "Water sports such as scuba diving, sea walking and coral rides cost extra."}], tours=[["Reefs & Caves", 26, "Ross Island, North Bay, Havelock, Neil and Baratang", ["Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show. Overnight in Port Blair.", "Take a speedboat to the ruins of Ross Island and the coral waters of North Bay. Return to Port Blair by evening. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Cross to Neil for Bharatpur Beach and Natural Bridge, then catch the evening ferry to Port Blair. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["Three Island Escape", 63, "Port Blair, Havelock, Neil and Ross Island", ["Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["Elephant Beach Week", 56, "Two nights on Havelock, Neil, Chidiya Tapu and Baratang", ["Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "After breakfast, spend a second day on Havelock exploring Elephant Beach. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["Neil & Baratang", 61, "Havelock, a night on Neil, Ross Island and Baratang", ["Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["Flag Point Circuit", 39, "Havelock, Neil, Flag Point, Corbyn\u2019s Cove and Baratang", ["Check in and visit Cellular Jail for the light and sound show. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Flag Point and Corbyn\u2019s Cove. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["Andaman Island Escape", 57, "Two nights on Havelock, Neil, Ross Island and a beach dinner", ["Visit Cellular Jail and its light and sound show, then board a dinner cruise. Overnight in Port Blair.", "Cruise to Havelock, explore Elephant Beach and enjoy a candlelight beach dinner. Overnight in Havelock.", "Visit Kalapathar and Radhanagar beaches and finish at the sunset tea spot. Overnight in Havelock.", "Cross to Neil for Bharatpur Beach and sunset at Laxmanpur. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Ross Island. Overnight in Port Blair.", "After breakfast, check out and transfer to the airport. Revisit Cellular Jail if time allows."]], ["Heritage & Mangroves", 25, "Port Blair museums, Havelock, Neil, Baratang and Ross Island", ["After check-in and lunch, visit the Anthropological and Samudrika museums, Flag Point and Corbyn\u2019s Cove. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "Visit Ross Island before lunch. Tour Cellular Jail in the afternoon and stay for the light and sound show. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]], ["North Bay Explorer", 42, "Ross Island, North Bay, Havelock, Neil, Chidiya Tapu and Baratang", ["Check in, visit Cellular Jail and Corbyn\u2019s Cove, then return to the jail for the light and sound show. Overnight in Port Blair.", "Take a speedboat to the ruins of Ross Island and the coral waters of North Bay. Return to Port Blair by evening. Overnight in Port Blair.", "Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches. Overnight in Havelock.", "Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches. Overnight in Neil Island.", "Visit Natural Bridge before the crossing to Port Blair. After check-in, head to Chidiya Tapu Beach. Overnight in Port Blair.", "Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening. Overnight in Port Blair.", "If flight times allow, visit a museum and stop for souvenirs before the airport transfer."]]]
const card=(pic,title,sub,action)=>`<button class="card" onclick="${action}"><img loading="lazy" src="${pic}.webp" alt=""><small>${sub}</small><strong>${title}</strong></button>`
const activities=[['Kayak the mangroves',59,'Paddle the tidal channels near Govind Nagar with a local guide. Ask for the tide window before deciding on a morning or evening outing.'],['Dive at Nemo Reef',60,'See the reef from a shore entry on Swaraj Dweep. Discuss your experience, medical requirements and flight plans with a qualified dive centre before committing.'],['Walk to Saddle Peak',1,'Set aside a full day in the north for a forest climb from the Kalipur area. Check trail access and guide requirements before the drive.'],['Explore limestone caves',20,'At Baratang, boat travel through the creeks gives way to a short walk. Allow for the road convoy when planning your return.']]
if($('#activities'))$('#activities').innerHTML=activities.map(([n,i,t],j)=>`<details name="activity" ${j?'':'open'}><summary>${n}</summary><p>${t}</p><button onclick="detail(${i})">Read the guide</button></details>`).join('')
if($('#activities'))$('#activities').querySelectorAll('details').forEach((el,j)=>el.ontoggle=()=>{if(el.open){let img=$('.expimg img');img.src=activities[j][1]+'.webp';img.alt=activities[j][0];if(!motion.matches)img.animate([{opacity:.35},{opacity:1}],600)}})
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`,dss=link('https://dss.andamannicobar.gov.in/','Directorate of Shipping Services'),gov=link('https://tourism.andamannicobar.gov.in/','Andaman & Nicobar Tourism')
const faqs=[
['When should I visit?','October through May is a useful starting point for beach and boat trips. The southwest monsoon can disrupt crossings and water activities, especially from June to September. Confirm the forecast and sailing notices even in the drier months.'],
['How do I reach the islands?','Fly to Veer Savarkar International Airport (IXZ) in Sri Vijaya Puram, also listed as Port Blair. Mainland passenger ships take several days and run on published schedules. Check '+dss+' for current routes and fares.'],
['Where do I book ferries?','Use the '+dss+' for government ferries or book directly with a licensed private operator on the Havelock and Neil routes. Match ticket names to original ID and check the departure jetty. Return to the capital at least a night before flying. Build in more time after Little Andaman.'],
['Which documents and permits do I need?','Carry original photo ID. International visitors should check passport, visa and area restrictions with Indian authorities before finalising a route. Marine parks, forest trails and some islands require separate permission. Check '+gov+' and confirm locally.'],
['What should I know about protected areas?','Stay outside tribal reserves and never seek contact, photograph residents or offer food. North Sentinel Island is off limits. Follow official convoy rules on the Andaman Trunk Road, including restrictions on stopping and photography.'],
['Where can I swim or snorkel?','Only enter water in designated areas when local staff allow it. Observe warning flags, crocodile notices and closure signs. Avoid creek mouths and mangrove edges. Use authorised operators and flotation equipment. Leave shells, coral and wildlife undisturbed.'],
['How should I budget?','Price flights and rooms for your dates first. Add each ferry leg per traveller, transfers at both ends, meals, permits, guides and water activities. Ask for cancellation terms and a written list of inclusions. Keep a reserve for a weather delay.']]
if($('#faqs'))$('#faqs').innerHTML=faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')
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
if(trip.version!=='gst1'){trip.route=-1;trip.version='gst1'}
function save(){try{localStorage.andaman=JSON.stringify(trip)}catch{}
 $('#plan').textContent=trip.saved.length?'My trip ('+trip.saved.length+')':trip.route>=0?'My trip':'Plan your trip'}
save()
function toggle(i){trip.saved=trip.saved.includes(i)?trip.saved.filter(v=>v!==i):[...trip.saved,i];save();refresh()}
function detail(i){location.href=guides[i]}
function tour(i){location.href=itineraries[i]}
function plan(){location.href='planner.html'}
function renderPlan(){
 const panel=$('#planner')
 const x=packages[trip.route], saved=trip.saved.map(i=>places[i][0])
 const enquiry=['Hello GST Travels, please confirm the current rate, availability, hotel, ferry order, taxes and payment terms for '+(x?x.name:'a custom Andaman trip')+'.','Arrival '+(trip.date||'flexible'),'Travellers '+trip.people,saved.length?'Additional stops to check: '+saved.join(', '):''].join('\n')
 panel.innerHTML=`
 <div class="row"><b>GST Travels</b><a href="tours.html#compare">Compare all packages</a></div>
 <label>Tour package<select id="route"><option value="-1">Custom shortlist</option>${packages.map((v,i)=>'<option value="'+i+'">'+v.days.length+'D · '+v.name+' · '+v.rate+'</option>').join('')}</select></label>
 <div class="row"><label>Arrival date<input type="date" id="date"></label><label>Travellers<select id="people">${Array.from({length:30},(_,j)=>'<option>'+(j+1)+'</option>').join('')}</select></label></div>
 ${x?`<div class="estimate" aria-live="polite"><p class="label">${x.days.length-1} nights · ${x.days.length} days</p><strong>${estimate(x)}</strong>
 <p>${x.price?x.rate+' per person × '+trip.people+' · ':''}${x.hotel} · ${x.meals}</p>
 <details class="terms"><summary>Package details</summary><p>${x.includes} ${x.extra}</p><p>${x.note}</p></details></div>`:'<p>Choose a package above or save places to build your own trip.</p>'}
 <div class="row"><a class="outline" href="mailto:gsttravels25@gmail.com?subject=Andaman%20tour%20enquiry&body=${encodeURIComponent(enquiry)}">Draft email enquiry</a>
 ${x||saved.length?'<button class="pill" onclick="downloadTrip()">Download itinerary</button>':''}</div>
 <small>Saved in this browser. Confirm brochure rates, flights and availability with GST Travels before booking. No reservation is made here.</small>
 <p><a href="tel:+919679553545">+91 96795 53545</a> · <a href="mailto:gsttravels25@gmail.com">gsttravels25@gmail.com</a></p>
 ${x?`<p class="lead"><a href="${itineraries[trip.route]}">${x.name}</a></p>${x.days.map(([pic,title],i)=>{
 const d=new Date(trip.date+'T12:00:00'); d.setDate(d.getDate()+i)
 return '<article><b>Day '+(i+1)+(trip.date?' · '+d.toLocaleDateString('en-IN',{dateStyle:'medium'}):'')+' · '+title+'</b><p>'+tours[trip.route][3][i]+'</p></article>'
 }).join('')}`:''}
 <p><b>Saved places (${saved.length})</b> · Confirm any extra costs</p>
 ${trip.saved.map(i=>'<div class="saved">'+result(i)+'<button onclick="toggle('+i+')">Remove</button></div>').join('')}
 <a class="outline" href="destinations.html">Explore places</a>`
 for(const key of ['date','people','route']){
 const el=$('#'+key);el.value=trip[key]
 el.onchange=()=>{trip[key]=key==='date'?el.value:+el.value;save();renderPlan();$('#'+key).focus({preventScroll:true})}
 }
}
function estimate(x){
 const money=v=>'₹'+(v*trip.people).toLocaleString('en-IN')
 return x.price?'Group estimate · '+money(x.price)+(x.high?' – '+money(x.high):''):'Price on request'
}

function downloadTrip(){
 let t=tours[trip.route],lines=['ANDAMAN TOURS & TRAVELS',t?t[0]:'Custom shortlist','Arrival: '+(trip.date||'Flexible'),'Travellers: '+trip.people,'']
 if(t){const x=packages[trip.route];lines.push(estimate(x),x.hotel,x.meals,x.includes,x.extra,x.note,'Confirm price and availability with GST Travels · gsttravels25@gmail.com','')}
 if(t)t[3].forEach((d,i)=>{let label='Day '+(i+1);if(trip.date){let date=new Date(trip.date+'T12:00:00');date.setDate(date.getDate()+i);label+=' · '+date.toLocaleDateString('en-IN',{dateStyle:'medium'})}lines.push(label,d,'')})
 if(trip.saved.length)lines.push('SAVED PLACES — check connections separately','')
 trip.saved.forEach(i=>{let p=places[i];lines.push(p[0]+' · '+p[2],p[4],p[5],p[6],'')})
 lines.push('No reservations included. Confirm local access and ferry services.','https://dss.andamannicobar.gov.in/','https://tourism.andamannicobar.gov.in/')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='Andaman-itinerary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function sources(){show(()=>panel.innerHTML=`<h2>Sources & photography</h2><p>The opening landscape is an AI illustration inspired by Havelock. Each destination guide links to its visitor information and original image source. Regional views are marked in the guide. Photographs belong to their respective owners.</p><p>Tourism and travel information</p>${gov}<br>${dss}<br>${link('https://northmiddle.andaman.nic.in/tourist-places/','North & Middle Andaman district')}<br>${link('https://southandaman.nic.in/tourist-places/','South Andaman district')}<p>History and background</p>${link('https://censusindia.gov.in/nada/index.php/catalog/1435/download/4512/DH_2011_3500_PART_B_DCHB_ANDAMAN_NICOBAR_ISLANDS.pdf','Census of India · District handbook')}<br>${link('https://artculture.andamannicobar.gov.in/heritagestructure','Directorate of Art & Culture')}<br>${link('https://ddm.andamannicobar.gov.in/earthquake','Directorate of Disaster Management')}<br>${link('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2054647','Naming of Sri Vijaya Puram')}`)}
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');io.unobserve(e.target)}}),{threshold:.07})
document.querySelectorAll('.card,article,.block h2,.expcopy').forEach(el=>io.observe(el))
function refresh(){
 if($('#planner'))renderPlan()
 const add=$('#add'),use=$('#use')
 if(add){
  let i=Number(add.dataset.id)
  add.textContent=trip.saved.includes(i)?'Remove from trip':'Add to trip'
  add.onclick=()=>toggle(i)
 }
 if(use){
  let i=Number(use.dataset.route)
  use.textContent=trip.route===i?'View my trip':trip.route>=0?'Replace my route':'Use this route'
  use.onclick=()=>{trip.route=i;save();plan()}
 }
}
refresh()
addEventListener('pageshow',e=>{
 if(e.persisted){
 try{Object.assign(trip,JSON.parse(localStorage.andaman||'{}'))}catch{}
 save();refresh()
 }
})
function initCarousel(next){
 const btn=$('#play')
 let playing=!motion.matches,timer
 function reset(){
 clearInterval(timer)
 btn.textContent=playing?'Ⅱ':'▶'
 btn.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
 if(playing)timer=setInterval(()=>{if(!document.hidden&&!modal.open&&scrollY<100&&!head.classList.contains('open'))next(1)},9500)
 }
 btn.onclick=()=>{playing=!playing;reset()}
 document.querySelectorAll('.slider .circle').forEach(el=>el.addEventListener('click',reset))
 motion.addEventListener('change',()=>{playing=!motion.matches;reset()})
 reset()
}
const frames=Array.from(document.querySelectorAll('.frame')),journey=$('#journey')
const clamp=x=>Math.max(0,Math.min(x))
function updateScene(){
 if(!journey)return
 const bounds=journey.getBoundingClientRect()
 const travel=-bounds.top/Math.max(1,bounds.height-innerHeight)*2.6
 frames.forEach((f,i)=>{
  let reveal=motion.matches||!i?1:clamp((travel-i+.62)/.62)
  let active=motion.matches||i===Math.floor(clamp((travel+.32)/2)*2)
  f.inert=!active
  f.style.setProperty('--cut',(100-100*reveal)+'%')
  f.style.setProperty('--zoom',motion.matches?1:1.13-clamp((travel-i+.5)/1.4)*.13)
  f.style.setProperty('--shift',(1-reveal)*65+'px')
 })
}
if(journey){
 let pending=false
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;updateScene()})}},{passive:true})
 addEventListener('resize',updateScene)
 motion.addEventListener('change',updateScene)
 updateScene()
}
document.querySelectorAll('.card').forEach(el=>{
 el.style.animationDelay=(Array.from(el.parentElement.children).indexOf(el)%3)*.075+'s'
 el.onpointermove=e=>{
 if(motion.matches||e.pointerType!=='mouse')return
 let r=el.getBoundingClientRect()
 el.style.transform='perspective(850px) rotateY('+((e.clientX-r.left)/r.width-.5)*8+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*8+'deg)'
 }
 el.onpointerleave=()=>el.style.transform=''
})
function setupIslands(){
 const strip=$('.isle-strip')
 if(!strip)return
 const items=Array.from(strip.children),compact=matchMedia('(max-width: 930px)'),buttons=document.querySelectorAll('.isle-controls button')
 let active=0,hover,raf
 function select(i){
  active=i
  items.forEach((item,index)=>item.classList.toggle('selected',index===i))
  $('.isle-meter i').style.transform='translateX('+100*i+'%)'
 }
 function move(i){
  i=(i+items.length)%items.length
  if(compact.matches)strip.scrollTo({left:items[i].offsetLeft-items[0].offsetLeft,behavior:motion.matches?'instant':'smooth'})
  else select(i)
 }
 items.forEach((item,i)=>{
  item.addEventListener('pointerenter',e=>{
   if(compact.matches||e.pointerType!=='mouse')return
   clearTimeout(hover)
   hover=setTimeout(()=>select(i),105)
  })
  item.addEventListener('pointerleave',()=>clearTimeout(hover))
  item.addEventListener('focus',()=>{clearTimeout(hover);move(i)})
  item.addEventListener('click',e=>{
   if(!compact.matches&&!item.classList.contains('selected')&&matchMedia('(hover:none)').matches){e.preventDefault();select(i)}
  })
  item.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();items[(i+(e.key==='ArrowRight'?1:-1)+items.length)%items.length].focus({preventScroll:true})
  })
 })
 buttons[0].onclick=()=>move(active-1)
 buttons[1].onclick=()=>move(active+1)
 strip.addEventListener('scroll',()=>{
  if(!compact.matches||raf)return
  raf=requestAnimationFrame(()=>{
   const step=items[1].offsetLeft-items[0].offsetLeft
   select(Math.max(0,Math.min(items.length-1,Math.round(strip.scrollLeft/step))))
   raf=0
  })
 },{passive:true})
 compact.addEventListener('change',()=>move(active))
 const reveal=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){
   strip.classList.add('arrived');reveal.disconnect()
  }
 },{threshold:.12})
 reveal.observe(strip)
}
setupIslands()
