"""What Google and WhatsApp read: page titles, the one real address of every page, share picture, facts about the
business and the trips, sitemap.xml and robots.txt. Nothing of it is visible on the pages. Called at the end of build.py.
templates/dates.json remembers when the words of a page last changed. The sitemap tells Google this day."""
import hashlib,json,re
from datetime import date
from html import escape,unescape
from pathlib import Path
SITE='https://gsttourandaman.com/'
BRAND='GST Tour & Travels'
AREA=dict(North='North Andaman',Middle='Middle Andaman',South='South Andaman',Havelock='Havelock Island',Neil='Neil Island',Little='Little Andaman')
# The two guides: heading and photo (a number from dist). Google reads them as articles
GUIDES={'andaman-itinerary-6-days.html':('Andaman itinerary for 6 days',55),'andaman-trip-cost.html':('Andaman trip cost',26)}
DATES=Path('templates/dates.json')
def finger(t):
    """A short number made from the title, the description and the words of a page. Design and code do not count."""
    title=re.search('<title>(.*?)</title>',t,re.S)[1];desc=re.search('name="description" content="([^"]*)"',t)[1];body=re.search('<main>(.*?)</main>',t,re.S)[1]
    body=re.sub(r'<(script|style|noscript|svg)\b.*?</\1>',' ',body,flags=re.S);body=re.sub('<[^>]+>',' ',body)
    return hashlib.md5(' '.join(unescape(title+' '+desc+' '+body).split()).encode()).hexdigest()[:10]
def titled(text):
    """The brand goes behind the title when there is room: Google shows about 60 letters."""
    return text+' | '+BRAND if len(text)<=46 else text
def titles(catalog,trips,places,urls):
    low=min(x['price'] for x in catalog if x['price']);days=[len(x['days']) for x in catalog];span=f'{min(days)} to {max(days)} Days'
    t={'index.html':f'{BRAND}: Andaman Islands Tours from ₹{low:,}','tours.html':f'Andaman Tour Packages: {span} from ₹{low:,}',
     'destinations.html':f'Places to Visit in Andaman: {len(places)} Beaches, Islands & Sights','experiences.html':'Things to Do in Andaman: Snorkelling, Diving, Caves',
     'travel-tips.html':'Andaman Travel Tips: Best Time, Ferries, Permits','history.html':'Andaman History: Cellular Jail to Today','planner.html':'Plan Your Andaman Trip','andaman-itinerary-6-days.html':'Andaman Itinerary for 6 Days and 5 Nights, Day by Day','andaman-trip-cost.html':f'Andaman Trip Cost per Person: from ₹{low:,}',
     'havelock-island.html':'Havelock Island: Beaches & Places to Visit','neil-island.html':'Neil Island: Beaches & Places to Visit','north-andaman.html':'North Andaman: Diglipur, Ross & Smith, Saddle Peak',
     'middle-andaman.html':'Middle Andaman: Rangat, Mayabunder, Baratang','south-andaman.html':'South Andaman: Port Blair & Places to Visit','little-andaman.html':'Little Andaman: Hut Bay & Places to Visit'}
    for x,u in zip(catalog,trips):t[u]=f'{x["name"]}: Andaman Tour, {len(x["days"])-1} Nights {len(x["days"])} Days'+(f', {"from " if x["high"] else ""}₹{x["price"]:,}' if x['price'] else '')
    for p,u in zip(places,urls):
        a=AREA.get(p[1],'Andaman');t[u]=p[0]+('' if a in p[0] else ', '+a)+('' if 'Andaman' in a+p[0] else ', Andaman')
    return {u:(x if BRAND in x else titled(x)) for u,x in t.items()}
def improve(d,catalog,trips,places,urls):
    names=titles(catalog,trips,places,urls);group={'@type':'TravelAgency','@id':SITE+'#business','name':BRAND,'url':SITE,'logo':SITE+'apple-touch-icon.png','image':SITE+'share.jpg','telephone':'+91 96795 53545','email':'gsttravels25@gmail.com','areaServed':{'@type':'Place','name':'Andaman Islands, India'}}
    trip=dict(zip(trips,catalog));place={u:(i,p) for i,(p,u) in enumerate(zip(places,urls))};listed=[];known=json.loads(DATES.read_text(encoding='utf-8')) if DATES.exists() else {};today=date.today().isoformat();days={}
    for f in sorted(d.glob('*.html')):
        t=f.read_text(encoding='utf-8')
        if 'http-equiv="refresh"' in t:continue
        u=f.name;title=names[u];url=SITE+('' if u=='index.html' else u);listed.append((url,u))
        desc=unescape(re.search('name="description" content="([^"]*)"',t)[1])
        if u=='index.html':
            x=min((x for x in catalog if x['price']),key=lambda x:x['price']);n=[len(x['days']) for x in catalog]
            desc=f'{BRAND} plans trips through the Andaman Islands: {min(n)} to {max(n)} days from {x["rate"]} per person with Havelock and Neil. Plus a guide to {len(places)} places.'
        facts=[];crumb=None;pic=SITE+'share.jpg'
        if u=='index.html':facts=[{'@type':'WebSite','@id':SITE+'#website','name':BRAND,'alternateName':'GST Tour Andaman','url':SITE,'publisher':{'@id':SITE+'#business'}},group]
        elif u in trip:
            x=trip[u];crumb=('Tours','tours.html',x['name']);a={'@type':'TouristTrip','name':x['name'],'description':desc,'url':url,'provider':group}
            # Google may show a price in its results only for a Product with an offer. So a trip with a price is both, and the trip on request stays a trip
            if x['price']:
                a.update({'@type':['Product','TouristTrip'],'image':SITE+f'{x["pic"]}.webp'})
                a['offers']={'@type':'Offer','price':x['price'],'priceCurrency':'INR','url':url,'description':'Price per person'}
                if x['high']:a['offers']={'@type':'AggregateOffer','lowPrice':x['price'],'highPrice':x['high'],'offerCount':2,'priceCurrency':'INR','url':url,'description':'Price per person'}
            facts=[a]
        elif u in place:i,p=place[u];crumb=('Destinations','destinations.html',p[0]);pic=SITE+f'{i}.webp'
        elif u in GUIDES:crumb=('Tours','tours.html',GUIDES[u][0]);pic=SITE+f'{GUIDES[u][1]}.webp'
        e=lambda s:escape(s,quote=True);meta=f'name="description" content="{e(desc)}">'
        t=re.sub('<title>.*?</title>',lambda m:f'<title>{escape(title,quote=False)}</title>',t,count=1);t=re.sub('name="description" content="[^"]*"[^>]*>',lambda m:meta,t,count=1)
        # new words, new day. Until then the page keeps the day it had
        now=finger(t);old=known.get(u) or [None,today,today];days[u]=old if old[0]==now else [now,old[1],today]
        # the guides show this day too. It is filled in here, so that it does not count as a new word
        t=t.replace('<time class="updated"></time>',f'<time class="updated" datetime="{days[u][2]}">{date.fromisoformat(days[u][2]):%d %B %Y}</time>'.replace('>0','>'))
        if u in GUIDES:facts.append({'@type':'Article','headline':GUIDES[u][0],'description':desc,'image':pic,'mainEntityOfPage':url,'datePublished':days[u][1],'dateModified':days[u][2],'author':group,'publisher':{'@id':SITE+'#business'}})
        if crumb:facts.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':n,'name':a,'item':b} for n,(a,b) in enumerate((('Home',SITE),(crumb[0],SITE+crumb[1]),(crumb[2],url)),1)]})
        head=f'<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:site_name" content="{e(BRAND)}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{pic}"><meta name="twitter:card" content="summary_large_image">'
        if facts:head+='<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':facts},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>'
        f.write_text(t.replace(meta,meta+head,1),encoding='utf-8')
    DATES.write_text('{\n'+',\n'.join(f'{json.dumps(u)}:{json.dumps(v)}' for u,v in sorted(days.items()))+'\n}\n',encoding='utf-8')
    listed.sort(key=lambda u:(u[0]!=SITE,u))
    (d/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{days[f][2]}</lastmod></url>\n' for u,f in listed)+'</urlset>\n',encoding='utf-8')
    (d/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n',encoding='utf-8')
