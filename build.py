from templates.regions import island_gallery
import re,json,subprocess
from pathlib import Path
from html import escape
from urllib.parse import quote
d=Path('dist')
html=Path('templates/index.html').read_text()
js=Path('templates/main.js').read_text().splitlines()
places=json.loads((d/'places.js').read_text().split('=',1)[1])
areas,tours=json.loads(subprocess.check_output(['node','-e','\n'.join(js[24:48])+'\nconsole.log(JSON.stringify([areas,tours]))']))
prefix,rest=html.split('<main>')
main,end=rest.split('</main>')
hero,regions,routes,exp,hist,tips=re.findall('<section.*?</section>',main,re.S)
prefix=prefix.replace('href="#top"','href="index.html"').replace('<nav>','<nav><a href="index.html">Home</a>')
end=end.replace('#top','index.html').replace('src="main.js"','src="main.js"').replace('</footer>','<a href="destinations.html">All destinations</a></footer>')
for old,new in zip(['places','tours','experiences','history','tips'],['destinations','tours','experiences','history','travel-tips']):
 prefix=prefix.replace('href="#'+old+'"','href="'+new+'.html"')
def slug(t):return re.sub('[^a-z0-9]+','-',t.lower().replace('’','')).strip('-')
urls=[slug(p[0])+'.html' for p in places]
from templates.packages import tours,catalog,facts
trips=[slug(t[0])+'.html' for t in tours]
def card(url,pic,sub,title):
 return f'<a class="card" href="{url}"><img loading="lazy" src="{pic}.webp" alt=""><small>{sub}</small><strong>{title}</strong></a>'
def gallery(ids):
 return '<div class="gallery">'+''.join(card(urls[i],i,places[i][2],places[i][0]) for i in ids)+'</div>'
def page(file,title,pic,content,nav='',label='',desc=''):
 top=prefix.replace('href="'+nav+'.html"','aria-current="page" href="'+nav+'.html"')
 if file!='index.html':
  top=re.sub('<title>.*?</title>',f'<title>{escape(title)} | Andaman Tours &amp; Travels</title>',top).replace('hero.webp',str(pic)+'.webp')
  top=re.sub('name="description" content="[^"]+"','name="description" content="'+escape(desc or title+' — Andaman Islands travel guide and trip planner.')+'"',top)
  content=f'<section class="banner"><div class="scene"><img src="{pic}.webp" alt=""></div><div><p class="label">{label}</p><h1>{title}</h1></div></section>'+content
 (d/file).write_text(top+'<main>'+content+'</main>'+end)
regions=regions.replace('<div class="gallery" id="regions"></div>',island_gallery(areas,places,slug)).replace('<button class="outline" onclick="directory()">Explore all 73 places</button>','<a class="outline" href="destinations.html">Explore all 73 places</a>')
routes=routes.replace('<div class="gallery" id="routes"></div>','<div class="gallery">'+''.join(card(trips[i],p,f'{len(days)} days · {len(days)-1} nights',n) for i,(n,p,s,days) in enumerate(tours[:3]))+'</div>')
hero=Path('templates/landing.html').read_text()
extra=Path('templates/extra.html').read_text()
filters='<div class="lengths"><button aria-pressed="true">All tours</button>'+''.join(f'<button aria-pressed="false">{len(t[3])} days</button>' for t in sorted(tours[:3],key=lambda t:len(t[3])))+'</div>'
home_routes=routes.replace("Suggested tours","GST Travels · Featured packages").replace("All tours","Featured").replace("</section>",'<p style="margin-top:30px"><a class="outline" href="tours.html#compare">Compare all 8 packages</a></p></section>').replace('</h2>','</h2>'+filters)
for item,(name,pic,locations,days) in zip(catalog,tours):
 locations=item['rate']+(' per person · Brochure rate' if item['price'] else '')
 home_routes=home_routes.replace(f'<strong>{name}</strong>',f'<strong>{name}</strong><span class="route-info">{locations}</span>')
page('index.html','',0,hero+regions+extra+home_routes+'<aside class="closing"><div><p class="label">Trip planner</p><h2>Make it <em>yours</em></h2><p>Save favourite stops and download your own day-by-day plan.</p></div><a class="pill" href="planner.html">Build my itinerary</a></aside>','index')
home=d/'index.html'
home.write_text(home.read_text().replace('href="hero.webp"','href="coast.webp"').replace('</head>','<link rel="stylesheet" href="home.css"></head>').replace('</body>','<script src="home.js"></script></body>'))
from templates.atlas import atlas
page('destinations.html','Destinations','hero',atlas(places,urls,slug,areas),'destinations','Andaman Islands · 6 regions · 73 places')
dest=d/'destinations.html'
dest.write_text(dest.read_text().replace('</head>','<link rel="stylesheet" href="atlas.css"></head>').replace('</body>','<script src="atlas.js"></script></body>'))
for k,n,i,s in areas:
 ids=[j for j,p in enumerate(places) if p[1]==k]
 page(slug(n)+'.html',n,i,f'<section class="block"><div class="row"><h2>{len(ids)} places to explore</h2><a href="destinations.html" class="outline">All regions</a></div>'+gallery(ids)+'</section>','destinations',s)
for i,(n,r,b,c,t,tip,u,photo,generic,src) in enumerate(places):
 area=next(a[1] for a in areas if a[0]==r)
 ids=[j for j,p in enumerate(places) if p[1]==r and j!=i]
 ids=sorted(ids,key=lambda j:(j-i)%73)[:3]
 page(urls[i],n,i,f'''<section class="reading"><a href="{slug(area)}.html">{area}</a><p class="lead">{t}</p><article><b>Visitor tip</b><p>{tip}</p></article><div class="row"><button id="add" data-id="{i}" class="pill">Add to trip</button><a class="outline" href="planner.html">View my trip</a></div><p><a href="https://www.google.com/maps/search/?api=1&query={quote(n+', '+b+', Andaman Islands, India')}">Find on map</a> · <a href="{u}">Visitor information</a></p><small>{'Regional image · Exact location unverified · ' if generic else ''}<a href="{photo}">Photo source</a> · <a href="{src}">Original image</a></small></section><section class="block tint"><h2>More in {area}</h2>'''+gallery(ids)+'</section>','destinations',b+' · '+c,t)
from templates.tour_overview import overview
page('tours.html','Island tours','passage',overview(tours,trips,places,urls),'tours','Andaman Islands · GST Travels packages')
tourfile=d/'tours.html'
tourfile.write_text(tourfile.read_text().replace('</head>','<link rel="stylesheet" href="tours.css"></head>').replace('</body>','<script src="tours.js"></script></body>').replace('<h1>Island tours</h1>','<h1>Island <em>tours</em></h1>').replace('src="passage.webp" alt=""','src="passage.webp" alt="Illustration of a passenger ferry in the Andaman Islands"'))
for j,(n,p,s,days) in enumerate(tours):
 x=catalog[j]
 stops=[v[0] for v in x['days']]
 page(trips[j],n,p,f"""<section class="reading"><a href="tours.html#route-{x['key']}">Explore this route</a><p class="lead">{s}</p>{facts(x).replace('<details','<details open')}<div class="row"><button class="pill" data-route="{j}" id="use">Plan this trip</button><a href="tours.html#compare">Compare packages</a></div>"""+''.join(f'<article><b>Day {k+1} · {x["days"][k][1]}</b><p>{day}</p></article>' for k,day in enumerate(days))+'<a href="#use">Back to trip planning</a></section><section class="block tint"><h2>Along the route</h2>'+gallery(stops[1:4])+'</section>','tours',f'GST Travels · {len(days)} days · {len(days)-1} nights')
for old in ['the-island-classic','the-northern-road','harbour-rainforest']:
 (d/(old+'.html')).write_text('<!doctype html><meta http-equiv="refresh" content="0;url=tours.html"><title>GST Travels</title><a href="tours.html">Explore packages</a>')
page('experiences.html','Experiences',60,exp+'<section class="block"><h2>On land and <em>water</em></h2>'+gallery([59,60,1,20,56,44])+'</section>','experiences','Forest trails & coral reefs')
from templates.chronicle import history
page('history.html','Island history',25,history(urls,places),'history','The Andamans · Ten chapters')
h=d/'history.html'
h.write_text(h.read_text().replace('</head>','<link rel="stylesheet" href="history.css"></head>').replace('</body>','<script src="history.js"></script></body>').replace('<h1>Island history</h1>','<h1>Island <em>history</em></h1>'))
page('travel-tips.html','Travel tips',45,tips,'travel-tips','Getting here & getting around')
page('planner.html','My island trip',58,'<section class="reading" id="planner"></section>','planner','Your personal itinerary')
out=['const guides='+json.dumps(urls)+', itineraries='+json.dumps(trips)]
for i,line in enumerate(js,1):
 if i==26:out.append('const packages='+json.dumps(catalog)+', tours='+json.dumps(tours))
 if 26<=i<=48:continue
 if i==95:line+="\nif(trip.version!=='gst1'){trip.route=-1;trip.version='gst1'}"
 if i==109:out.append(Path('templates/planner.js').read_text())
 if 109<=i<=113:continue
 if i==115:line+="\n if(t){const x=packages[trip.route];lines.push(estimate(x),x.hotel,x.meals,x.includes,x.extra,x.note,'Confirm price and availability with GST Travels · gsttravels25@gmail.com','')}"
 if i in [50,51] or 100<=i<=107:continue
 if i==22:out.append("if($('#top')){")
 if i==25:out.append("initCarousel(change)}")
 if i in [53,54,64]:line='if('+line.split('.')[0]+')'+line
 if i==18:line="""const old=scene.lastElementChild;scene.append(img);if(motion.matches)old.remove();else img.animate([{clipPath:'inset(0 100% 0 0 round 5%)'},{clipPath:'inset(0 0 0 0 round 0%)'}],{duration:1000,easing:'cubic-bezier(.65,0,.2,1)'}).finished.then(()=>old.remove())"""
 if i==19:continue
 if i==108:line="""function detail(i){location.href=guides[i]}
function tour(i){location.href=itineraries[i]}
function plan(){location.href='planner.html'}
function renderPlan(){
 const panel=$('#planner')"""
 if i==109 or i==112:continue
 if 110<=i<=111:line=line.replace('<h2>My island trip</h2>','').replace('current()','renderPlan()')
 if i==99:line=line.replace('current()','refresh()')
 if i==7:line=line.replace("$('h1')","$('h1')")
 if i==97:line=line.replace('My trip (','My trip (')
 out.append(line)
(d/'main.js').write_text('\n'.join(out)+'\n'+Path('templates/motion.js').read_text())
