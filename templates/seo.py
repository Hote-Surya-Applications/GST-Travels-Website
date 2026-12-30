"""What Google and WhatsApp read: page titles, the one real address of every page, share picture, facts about the
business and the trips, sitemap.xml and robots.txt. Nothing of it is visible on the pages. Called at the end of build.py."""
import json,re
from html import escape,unescape
SITE='https://gsttourandaman.com/'
BRAND='GST Tour & Travels'
AREA=dict(North='North Andaman',Middle='Middle Andaman',South='South Andaman',Havelock='Havelock Island',Neil='Neil Island',Little='Little Andaman')
def titled(text):
    """The brand goes behind the title when there is room: Google shows about 60 letters."""
    return text+' | '+BRAND if len(text)<=46 else text
def titles(catalog,trips,places,urls):
    low=min(x['price'] for x in catalog if x['price']);days=[len(x['days']) for x in catalog];span=f'{min(days)} to {max(days)} Days'
    t={'index.html':f'Andaman Tour Packages from ₹{low:,} | {BRAND}','tours.html':f'Andaman Tour Packages, {span} | {BRAND}',
     'destinations.html':f'Places to Visit in Andaman: {len(places)} Beaches, Islands & Sights','experiences.html':'Things to Do in Andaman: Snorkelling, Diving, Caves',
     'travel-tips.html':'Andaman Travel Tips: Best Time, Ferries, Permits','history.html':'Andaman History: Cellular Jail to Today','planner.html':'Plan Your Andaman Trip',
     'havelock-island.html':'Havelock Island: Beaches & Places to Visit','neil-island.html':'Neil Island: Beaches & Places to Visit','north-andaman.html':'North Andaman: Diglipur, Ross & Smith, Saddle Peak',
     'middle-andaman.html':'Middle Andaman: Rangat, Mayabunder, Baratang','south-andaman.html':'South Andaman: Port Blair & Places to Visit','little-andaman.html':'Little Andaman: Hut Bay & Places to Visit'}
    for x,u in zip(catalog,trips):t[u]=f'{x["name"]}: {len(x["days"])}-Day Andaman Tour'+(f' from ₹{x["price"]:,}' if x['price'] else '')
    for p,u in zip(places,urls):
        a=AREA.get(p[1],'Andaman');t[u]=p[0]+('' if a in p[0] else ', '+a)+('' if 'Andaman' in a+p[0] else ', Andaman')
    return {u:(x if BRAND in x else titled(x)) for u,x in t.items()}
def improve(d,catalog,trips,places,urls):
    names=titles(catalog,trips,places,urls);group={'@type':'TravelAgency','@id':SITE+'#business','name':BRAND,'url':SITE,'logo':SITE+'apple-touch-icon.png','image':SITE+'share.jpg','telephone':'+91 96795 53545','email':'gsttravels25@gmail.com','areaServed':{'@type':'Place','name':'Andaman Islands, India'}}
    trip=dict(zip(trips,catalog));place={u:(i,p) for i,(p,u) in enumerate(zip(places,urls))};listed=[]
    for f in sorted(d.glob('*.html')):
        t=f.read_text(encoding='utf-8')
        if 'http-equiv="refresh"' in t:continue
        u=f.name;title=names[u];url=SITE+('' if u=='index.html' else u);listed.append(url)
        desc=unescape(re.search('name="description" content="([^"]*)"',t)[1])
        if u=='index.html':
            x=min((x for x in catalog if x['price']),key=lambda x:x['price']);n=[len(x['days']) for x in catalog]
            desc=f'Andaman tour packages of {min(n)} to {max(n)} days from {x["rate"]} per person: Havelock, Neil, Ross Island and Baratang. With a guide to {len(places)} places, ferries and seasons.'
        facts=[];crumb=None;pic=SITE+'share.jpg'
        if u=='index.html':facts=[{'@type':'WebSite','@id':SITE+'#website','name':BRAND,'alternateName':'GST Tour Andaman','url':SITE,'publisher':{'@id':SITE+'#business'}},group]
        elif u in trip:
            x=trip[u];crumb=('Tours','tours.html',x['name']);a={'@type':'TouristTrip','name':x['name'],'description':desc,'url':url,'provider':group}
            if x['price']:a['offers']={'@type':'Offer','price':x['price'],'priceCurrency':'INR','url':url,'description':'Price per person'}
            facts=[a]
        elif u in place:i,p=place[u];crumb=('Destinations','destinations.html',p[0]);pic=SITE+f'{i}.webp'
        if crumb:facts.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':n,'name':a,'item':b} for n,(a,b) in enumerate((('Home',SITE),(crumb[0],SITE+crumb[1]),(crumb[2],url)),1)]})
        e=lambda s:escape(s,quote=True)
        head=f'<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:site_name" content="{e(BRAND)}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{pic}"><meta name="twitter:card" content="summary_large_image">'
        if facts:head+='<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':facts},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>'
        t=re.sub('<title>.*?</title>',lambda m:f'<title>{escape(title,quote=False)}</title>',t,count=1)
        t=re.sub('(name="description" content=")[^"]*"[^>]*>',lambda m:m[1]+e(desc)+'">'+head,t,count=1)
        f.write_text(t,encoding='utf-8')
    listed.sort(key=lambda u:(u!=SITE,u))
    (d/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc></url>\n' for u in listed)+'</urlset>\n',encoding='utf-8')
    (d/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n',encoding='utf-8')
