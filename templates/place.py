# The page of one place: a postcard you turn over. Edit the words here, then run: python build.py
# The place texts are in dist/places.js. Colours and motion: dist/postcard.css, dist/postcard.js.
import re
from functools import cache
from html import escape
from itertools import combinations
from pathlib import Path
from urllib.parse import quote
from templates.atlas import COAST,POSTMARK,REGIONS,box,icon,isle,wide
from templates.chart import xy
from templates.home import TOWNS
from templates.trips import COUNT,catalog,nights,one_each,trip_url,visitors

# Prisons, graves and war memorials: the card lies straight, nothing swings and the tip is not handwritten
QUIET=(24,34,35,37,38,39)
# "in" or "on" the island
WHERE=dict(North='in',Middle='in',Havelock='on',Neil='on',South='in')
# the town names of the places that the map knows under another name. None = no dot on the map
PINS={'Sri Vijaya Puram':'Port Blair','Swaraj Dweep':None,'Shaheed Dweep':None,'Homfraygunj':None}
SPOTS={t[0]:xy(t[1],t[2]) for t in TOWNS}
# Long names break where they make sense, all others where they get largest
BREAKS={0:'Ross & Smith|Islands',3:'Lamiya Bay|Beach',9:'Interview Island|Wildlife|Sanctuary',11:'Cuthbert Bay|Wildlife|Sanctuary',24:'Cellular Jail|National|Memorial',28:'Chatham|Saw Mill',30:'Samudrika|Naval Marine|Museum',
        34:'Marina Park|& 1857|Memorial',44:'Munda Pahar|Beach &|Cliff Trail',46:'Mahatma Gandhi|Marine|National Park',48:'Red Skin|Island',67:'Butler Bay|Beach'}

@cache
def size(i):
    """Width and height of the photo dist/<i>.webp, read from the start of the file, so that no card has to crop much."""
    b=Path(f'dist/{i}.webp').read_bytes()[:30];n=lambda a,z:int.from_bytes(b[a:z],'little')
    if b[12:16]==b'VP8X':return n(24,27)+1,n(27,30)+1
    if b[12:16]==b'VP8L':return (n(21,25)&16383)+1,(n(21,25)>>14&16383)+1
    return n(26,28)&16383,n(28,30)&16383

def title(name):
    """The name and its second name: 'Mount Manipur (Mount Harriet)', 'Balidan Vedi, Homfraygunj'."""
    m=re.match(r'(.+?)(?: \((.+)\)|, (.+))$',name)
    return (m[1],m[2] or m[3]) if m else (name,'')

def rows(name,w,h,most):
    """The line breaks that make a name as large as possible in a space of w by h."""
    words=name.split();best=None
    for n in range(1,min(most,len(words))+1):
        for cut in combinations(range(1,len(words)),n-1):
            c=(0,*cut,len(words));lines=[' '.join(words[a:b]) for a,b in zip(c,c[1:])]
            if any(l.endswith('&') for l in lines[:-1]):continue
            size=min(w/max(map(wide,lines)),h/n/.8)
            score=size*(1-.02*n) # fewer lines when the size is about the same
            if best is None or score>best[0]:best=(score,lines)
    return best[1]

def lettering(i,name,second,cls,w,h,most):
    lines=BREAKS[i].split('|') if i in BREAKS and (cls=='wide' or len(BREAKS[i].split('|'))>2) else rows(name,w,h,most)
    out=''.join(f'<span>{escape(l)}</span>' for l in lines)+(f'<small>{escape(second)}</small>' if second else '')
    return f'<div class="name {cls}" style="--w:{max(map(wide,lines)):.3f};--n:{len(lines)+(.34 if second else 0)}" aria-hidden="true">{out}</div>'

# Photos with a free licence: the photographer and the licence have to stay on the page
CREDITS={27:'Photo enlarged and sharpened with AI.',57:'Photo by Mukherjeesaikat (straightened and cropped). <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ',59:'Example photo: taken in Florida, USA, not at Govind Nagar. By mypubliclands (Bureau of Land Management), cropped. <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> '}

def credit(i,generic,photo,original):
    """The line about the photo. A photo that the owner of the site sent has no source page and may have no line."""
    links=f'<a href="{escape(photo)}">Photo source</a> <a href="{escape(original)}">Original image</a>' if photo else ''
    line=('Regional image. Exact location unverified. ' if generic is True else '')+CREDITS.get(i,'')+links
    return f'<p class="credit">{line}</p>' if line else ''

def face(i,places,area,next_url=''):
    """The picture side. The same drawing opens a page and closes the page before it, so "next" feels like scrolling on."""
    name,region,base,kind,*_=places[i];main,second=title(name);second='' if second==base else second;w,h=size(i);ratio=max(1.2,min(2,round(w/h,2)))
    where=base if base==area or base in('Swaraj Dweep','Shaheed Dweep') and not area else f'{base}, {area}'
    first=not next_url
    at=[t for t in where.split(', ') if t not in name];seen='' if places[i][8] else ', '.join([name,*at]+([] if 'Andaman' in name+where else ['Andaman Islands']))
    return f'''<div class="face"><div class="pattern" aria-hidden="true"></div>
<div class="picture" style="--ratio:{ratio};--own:{w}px"><img src="{i}.webp" alt="{escape(seen) if first else ""}"{' fetchpriority="high"' if first else ' loading="lazy"'}></div>
{lettering(i,main,second,'wide',9.1,5.3,3)}{lettering(i,main,second,'tall',3.5,3.6,4)}
<div class="sign"><p class="place"><span class="kind">{icon(kind)}{kind}</span><span>{escape(where)}</span></p>'''

# Short names for the heading "Trips to ..."
SHORT={20:'the Baratang caves',24:'the Cellular Jail',25:'Ross Island',27:'Corbyn’s Cove',30:'the Samudrika museum',31:'the Anthropological Museum'}
def tickets(i,places,area):
    """The trips that stop at this place, with the day. Otherwise trips that come close, or the way to an own trip."""
    name,region,base,*_=places[i];here=visitors(i);calls=SHORT.get(i,title(name)[0]);total=len(catalog)
    near=[] # trips that do not stop here, but come close
    if here:
        head=f'Trips to {calls}';n=len(here)
        text=(f'All {COUNT[n].lower()} of our Andaman tour packages come here.' if n==total else f'{COUNT[n]} of our {COUNT[total].lower()} Andaman tour packages come{"s" if n==1 else ""} here.')+' Prices are per person, from our brochure.'
    else:
        if region=='Havelock':
            near=[j for j in one_each(lambda j:nights(j)['Havelock']>1)];text=f'No set trip stops at {calls}, but these stay two nights on Havelock Island. Ask us to fit it in.'
        elif region=='Neil':
            near=one_each(lambda j:nights(j)['Neil Island']);text=f'No set trip stops at {calls}, but these sleep on Neil Island. Ask us to fit it in.'
        elif base in('Baratang','Chidiya Tapu'):
            going={j for j,_ in visitors(20 if base=='Baratang' else 42)};near=one_each(lambda j:j in going)
            text=f'No set trip stops at {calls}, but these '+('go to the limestone caves of Baratang' if base=='Baratang' else 'go to Chidiya Tapu')+'. Ask us if there is time for both.'
        elif region=='South':
            near=one_each();text=f'No set trip stops at {calls}, but all of them start and end in Port Blair. Ask us to add it to your first or last days.'
        else:text=f'None of our set trips goes to {area}. Keep the places you like, send us your dates, and we plan the rooms, ferries and permits around them.'
        head='Trips close by' if near else 'Make it your own trip'
    def one(j,day):
        x=catalog[j];n=len(x['days']);first=f'<span class="pt-day"><small>Day</small><b>{day}</b></span>' if day else f'<span class="pt-day"><b>{n}</b><small>days</small></span>'
        cost=f'<b>{x["rate"]}</b><small>per person</small>' if x['price'] else '<b class="pt-ask">Price on request</b>'
        return f'<li><a class="pt-ticket d{n}" href="{trip_url(j)}">{first}<span class="pt-what"><b>{escape(x["name"])}</b><span>{f"{n} days, {n-1} nights" if day else escape(x["route"])}</span></span><span class="pt-cost">{cost}</span></a></li>'
    rows=''.join(one(j,day) for j,day in here or [(j,0) for j in near])
    acts='<a class="btn line" href="tours.html">Compare all packages</a>' if rows else '<a class="btn fill" href="planner.html">Plan my own trip</a><a class="btn line" href="tours.html">See our tour packages</a>'
    return f'''<section class="pt{'' if rows else ' pt-own'}" data-tone="light"><div class="pt-say"><h2>{escape(head)}</h2><p>{escape(text)}</p><div class="pt-acts">{acts}</div></div>{f'<ul class="pt-list" role="list">{rows}</ul>' if rows else ''}</section>'''

def postcard(i,places,urls,area,area_url):
    name,region,base,kind,text,tip,info,photo,generic,original=places[i];main,_=title(name);tone='dark' if kind in('Heritage','Adventure') else 'light'
    n,(_,_,_,piece,land_tone,*_)=next((n,r) for n,r in enumerate(REGIONS,1) if r[0]==region)
    others=[j for j,p in enumerate(places) if p[1]==region and j!=i];others.sort(key=lambda j:(j-i)%len(places))
    after=others[0];near=others[1:4];total=len(others)+1;quiet=i in QUIET
    first,rest=re.match(r'(.+?[.!?])(?: (?=[A-Z])(.*))?$',text).groups()
    pin=SPOTS.get(PINS.get(base,base));x,y,w,h=box(piece)
    spot=f'<p class="spot" style="left:{(pin[0]-x)/w*100:.1f}%;top:{(pin[1]-y)/h*100:.1f}%">{escape(base)}</p>' if pin else ''
    chart=f'<div class="map" style="--wide:{w/h:.3f};--high:{min(1,.62*h/w+.22):.2f}">{isle(piece)}{spot}</div>'
    def mini(j):
        p=places[j];long=' class="long"' if len(p[0])>27 else '';return f'<li><a class="mini {p[3].lower()}" href="{urls[j]}"><span class="shot"><img src="stamps/{j}.webp" srcset="stamps/{j}.webp 480w, {j}.webp {size(j)[0]}w" sizes="(max-aspect-ratio:1/1) 60vw, 30vw" alt="" loading="lazy"><span class="kind">{icon(p[3])}{p[3]}</span></span><b{long}>{escape(p[0])}</b><span class="from">{escape(p[2])}</span></a></li>'
    coast=''.join(f'<path id="c-{k}" d="{d}"/>' for k,d in COAST.items())
    where=quote(name+', '+base+', Andaman Islands, India')
    return f'''<svg class="defs" aria-hidden="true"><defs>{coast}</defs></svg>
<section class="turn {kind.lower()}{' quiet' if quiet else ''}" data-tone="{tone}"><div class="pin"><h1 class="sr">{escape(name)}</h1>
{face(i,places,area)}<a class="btn fill" href="#message">Turn it over</a></div></div>
<div class="message" id="message" style="--big:{max(3.4,min(4.7,5.3-.0125*len(first))):.2f}"><div class="write"><p class="kind">{icon(kind)}{kind}</p><p class="opening">{escape(first)}</p>{f'<p class="body">{escape(rest)}</p>' if rest else ''}
<div class="ps"><h2>Visitor tip</h2><p>{escape(tip)}</p></div></div>
<div class="send"><div class="post"><div class="hole"><span>In your trip</span></div><div class="stamp {kind.lower()}" data-place="{i}"><a role="none"><span class="photo"><img src="stamps/{i}.webp" alt=""></span><b{' class="longer"' if len(name)>40 else ' class="long"' if len(name)>27 else ''}>{escape(name)}</b><span class="town">{escape(base)}</span></a></div>{POSTMARK}</div>
<address><span>{escape(main)}</span><span>{escape(base)}</span><a href="{area_url}">{escape(area)}</a></address>
<div class="acts"><button type="button" class="btn fill keep">Add to my trip</button><a class="btn line" href="planner.html">View my trip</a></div>
<p class="links"><a class="more" href="https://www.google.com/maps/search/?api=1&amp;query={where}">Find on map</a><a class="more" href="{escape(info)}">Visitor information</a></p></div>
{credit(i,generic,photo,original)}</div>
</div></section>
{tickets(i,places,area)}
<section class="near r{n}" data-tone="{land_tone}"><div class="pin">{chart}<div class="say"><h2>More&nbsp;{WHERE.get(region,'on')} {escape(area)}</h2><a class="btn line" href="{area_url}">See all {total} places</a></div>
<ul class="hand" role="list">{''.join(map(mini,near))}</ul></div></section>
<section class="next {places[after][3].lower()}{' quiet' if after in QUIET else ''}" data-tone="{'dark' if places[after][3] in('Heritage','Adventure') else 'light'}"><a class="pin" href="{urls[after]}"><h2 class="sr">Next: {escape(places[after][0])}</h2>
{face(after,places,area,urls[after])}<span class="btn fill">Go here next</span></div></div></a></section>'''
