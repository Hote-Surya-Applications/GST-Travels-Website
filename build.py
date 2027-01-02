from templates.home import home as home_page
from templates.footer import footer
import re,json,subprocess
from pathlib import Path
from html import escape
d=Path('dist')
html=Path('templates/index.html').read_text(encoding='utf-8')
js=Path('templates/main.js').read_text(encoding='utf-8').splitlines()
places=json.loads((d/'places.js').read_text(encoding='utf-8').split('=',1)[1])
areas,tours=json.loads(subprocess.check_output(['node','-e','\n'.join(js[24:48])+'\nconsole.log(JSON.stringify([areas,tours]))']))
prefix,rest=html.split('<main>')
main,end=rest.split('</main>')
hero,regions,routes,exp,hist,tips=re.findall('<section.*?</section>',main,re.S)
prefix=prefix.replace('href="#top"','href="index.html"').replace('<nav>','<nav><a href="index.html">Home</a>')
end=end.replace('#top','index.html').replace('src="main.js"','src="main.js"').replace('<footer></footer>',footer('+91 96795 53545','+919679553545','gsttravels25@gmail.com'))
for old,new in zip(['places','tours','experiences','history','tips'],['destinations','tours','experiences','history','travel-tips']):
 prefix=prefix.replace('href="#'+old+'"','href="'+new+'.html"')
from templates.trips import slug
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
  top=re.sub('<title>.*?</title>',f'<title>{escape(title)} | GST Tour &amp; Travels</title>',top)
  top=re.sub('name="description" content="[^"]+"','name="description" content="'+escape(desc or title+' — Andaman Islands travel guide and trip planner.')+'"',top)
  if pic is not None:
   top=top.replace('hero.webp',str(pic)+'.webp')
   content=f'<section class="banner"><div class="scene"><img src="{pic}.webp" alt=""></div><div><p class="label">{label}</p><h1>{title}</h1></div></section>'+content
 (d/file).write_text(top+'<main>'+content+'</main>'+end,encoding='utf-8')
def poster(file,*names):
 """The full-scroll pages share poster.css and poster.js. "names" are the other style sheets and scripts, the page's own one last."""
 f=d/file
 css=''.join(f'<link rel="stylesheet" href="{n}.css">' for n in('poster',*names,'footer'))
 js=''.join(f'<script src="{n}.js" onerror="document.documentElement.classList.remove(\'live\')"></script>' for n in('poster',*names,'footer'))
 f.write_text(f.read_text(encoding='utf-8').replace('<link rel="preload" href="hero.webp" as="image">','').replace('<body>',f'<body class="poster {names[-1]}">').replace('</head>',css+'<script>matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.add("live")</script></head>').replace('</body>','<script src="lenis.min.js"></script>'+js+'</body>'),encoding='utf-8')
page('index.html','',0,home_page(places,catalog,trips,areas,slug),'index')
poster('index.html','home')
from templates.atlas import atlas,REGIONS
page('destinations.html','Andaman destinations',None,atlas(places,urls,slug,areas),'destinations','','Search 73 places in the Andaman Islands: beaches, reefs, forest walks and heritage sites on six islands. Save the ones you like to your trip.')
poster('destinations.html','stamps','atlas')
from templates.island import island
for key,name,*_ in areas:
 file=slug(name)+'.html'
 page(file,name,None,island(key,places,urls,trips,slug),'destinations','',f'{name}, Andaman Islands. '+next(r[6] for r in REGIONS if r[0]==key))
 poster(file,'stamps','island')
from templates.place import postcard
for i,p in enumerate(places):
 area=next(a[1] for a in areas if a[0]==p[1])
 page(urls[i],p[0],None,postcard(i,places,urls,area,slug(area)+'.html'),'destinations','',p[4])
 poster(urls[i],'stamps','postcard')
from templates.departures import departures
from templates.trips import span,money
page('tours.html','Andaman tour packages',None,departures(places,urls,trips),'tours','','Compare eight Andaman tour packages: '+', '.join(f'{n} days from {money(span(n)[0])}' for n in(5,6,7))+' per person, with hotels, meals, ferries, permits and every day of the route.')
poster('tours.html','stamps','departures')
from templates.panorama import itinerary
for j,(n,p,p2,days) in enumerate(tours):
 page(trips[j],n,None,itinerary(j,trips,places,urls),'tours','',f"{n}: {len(days)-1} nights and {len(days)} days in the Andaman Islands, day by day. {p2}. Rates, hotels, meals and what is included.")
 poster(trips[j],'panorama')
for old in ['the-island-classic','the-northern-road','harbour-rainforest']:
 (d/(old+'.html')).write_text('<!doctype html><meta http-equiv="refresh" content="0;url=tours.html"><title>GST Tour & Travels</title><a href="tours.html">Explore packages</a>',encoding='utf-8')
from templates.descent import descent
page('experiences.html','Experiences',None,descent(places,urls,catalog),'experiences','','Things to do in the Andaman Islands, from the summit of Saddle Peak to Nemo Reef: forest walks, limestone caves, mangrove kayaking, snorkelling and diving.')
poster('experiences.html','stamps','descent')
from templates.chronicle import history
page('history.html','Island history',None,history(urls,places),'history','','Ten chapters of Andaman history: Indigenous homelands, the penal settlement, Cellular Jail, the Second World War, the 2004 tsunami and today.')
poster('history.html','stamps','rings')
from templates.lighthouse import lighthouse
page('travel-tips.html','Travel tips',None,lighthouse(),'travel-tips','','Travel tips for the Andaman Islands: the season, flights and ships, ferries, permits, protected areas, swimming and budget, with a checklist.')
poster('travel-tips.html','lighthouse')
from templates.sixdays import sixdays
page('andaman-itinerary-6-days.html','Andaman itinerary for 6 days',None,sixdays(),'tours','','A 6-day, 5-night Andaman itinerary, day by day: Port Blair, Havelock, Neil Island and Baratang, with ferry times, opening hours and four trips to choose from.')
poster('andaman-itinerary-6-days.html','sixdays')
from templates.bill import bill
from templates.trips import LOW,HIGH
page('andaman-trip-cost.html','Andaman trip cost',None,bill(),'tours','',f'What an Andaman trip costs: {money(LOW)} to {money(HIGH)} per person for 5 to 7 days. All package prices, what is included, what comes on top, and a calculator.')
poster('andaman-trip-cost.html','bill')
from templates.suitcase import suitcase
page('planner.html','My island trip',None,suitcase(catalog),'planner','','Pack your Andaman trip: the places you saved, eight trips from the GST Tour & Travels brochure day by day, and an enquiry to send.')
poster('planner.html','stamps','letter','suitcase')
out=['const guides='+json.dumps(urls)+', itineraries='+json.dumps(trips)]
for i,line in enumerate(js,1):
 if i==26:out.append('const packages='+json.dumps(catalog)+', tours='+json.dumps(tours))
 if 26<=i<=48:continue
 if i==95:line+="\nif(trip.version!=='gst1'){trip.route=-1;trip.version='gst1'}"
 if i==109:out.append(Path('templates/planner.js').read_text(encoding='utf-8'))
 if 109<=i<=113:continue
 if i==115:line+="\n if(t){const x=packages[trip.route];lines.push(estimate(x),x.hotel,x.meals,x.includes,x.extra,x.note,'Confirm price and availability with GST Tour & Travels · gsttravels25@gmail.com','')}"
 if 50<=i<=54 or 100<=i<=107:continue
 if i==22:out.append("if($('#top')){")
 if i==25:out.append("initCarousel(change)}")
 if i==64:line='if('+line.split('.')[0]+')'+line
 if i==18:line="""const old=scene.lastElementChild;scene.append(img);if(motion.matches)old.remove();else img.animate([{clipPath:'inset(0 100% 0 0 round 5%)'},{clipPath:'inset(0 0 0 0 round 0%)'}],{duration:1000,easing:'cubic-bezier(.65,0,.2,1)'}).finished.then(()=>old.remove())"""
 if i==19:continue
 if i==108:line="""function detail(i){location.href=guides[i]}
function tour(i){location.href=itineraries[i]}
function plan(){location.href='planner.html'}"""
 if i==109 or i==112:continue
 if 110<=i<=111:line=line.replace('<h2>My island trip</h2>','').replace('current()','renderPlan()')
 if i==99:line=line.replace('current()','refresh()')
 if i==7:line=line.replace("$('h1')","$('h1')")
 if i==97:line=line.replace('My trip (','My trip (')
 out.append(line)
(d/'main.js').write_text('\n'.join(out)+'\n'+Path('templates/motion.js').read_text(encoding='utf-8')+'\n'+Path('templates/download.js').read_text(encoding='utf-8'),encoding='utf-8')
from templates.brochure import data
(d/'brochure-data.js').write_text(data(re.search('<symbol id="mark".*?</symbol>',html,re.S)[0]),encoding='utf-8')
# The email buttons open an email with the questions we need answered. A button that names a trip or an island fills in that line
from urllib.parse import quote,unquote
def mail(m):
 about=re.sub(' enquiry$','',unquote(m[2]));trip='' if about=='Andaman tour' else about
 body=f'Hello GST Tour & Travels,\n\nPlease send us a quote for a trip to the Andaman Islands.\n\nTrip or island: {trip}\nArrival date: \nTravellers: \nPlaces we want to see: \n\nPlease confirm the current price, hotels, ferry times and how to pay.\n\nThank you,\nName: \nPhone: '
 return f'{m[1]}?subject={quote(about+" enquiry",safe="")}&amp;body={quote(body.replace(chr(10),chr(13)+chr(10)),safe="")}"'
for f in d.glob('*.html'):
 was=f.read_text(encoding='utf-8');now=re.sub(r'(href="mailto:[^"?]+)\?subject=([^"&]+)"',mail,was)
 if now!=was:f.write_text(now,encoding='utf-8')

# Every link to a script or style sheet carries a number made from its content, so a phone never mixes a new page with an old file
import hashlib
def version(m):
 f=d/m[2]
 if not f.exists():return m[0]
 return m[1]+m[2]+'?v='+hashlib.md5(f.read_bytes().replace(b'\r\n',b'\n')).hexdigest()[:8]+'"'
# Photos that were replaced under their old name get a number too, or browsers keep showing the old one
def fresh(s):
 return re.sub(r'(?<![\w/.-])((?:stamps/)?(?:27|57|59|61)\.webp|small/\d+-\d+\.webp|day/\d+(?:-tall)?\.webp)(?:\?v=\w+)?',lambda m:m[1]+'?v='+hashlib.md5((d/m[1]).read_bytes()).hexdigest()[:8],s)
# main.js loads the two parts of the PDF itself
f=d/'main.js';f.write_text(re.sub(r"(')(brochure(?:-data)?\.js)'",lambda m:version(m)[:-1]+"'",f.read_text(encoding='utf-8')),encoding='utf-8')
for f in d.glob('*.html'):
 was=f.read_text(encoding='utf-8');now=re.sub(r'((?:src|href)=")([\w.-]+\.(?:js|css)|icon\.svg|favicon\.ico|apple-touch-icon\.png)(?:\?v=\w+)?"',version,fresh(was))
 if now!=was:f.write_text(now,encoding='utf-8')

# Titles, addresses, sitemap and facts for Google and WhatsApp
from templates.seo import improve
improve(d,catalog,trips,places,urls)
