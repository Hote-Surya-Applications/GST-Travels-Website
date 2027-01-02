# The page of one island: a travel poster, a fold-out booklet with its places, the trips that stop there and the next island.
# Edit the words here, then run: python build.py. The island texts are in templates/atlas.py, the posters in templates/views.py.
# Colours and motion: dist/island.css, dist/island.js.
import re
from html import escape
from templates.atlas import COAST,REGIONS,box,icon,isle,wide
from templates.chart import xy
from templates.home import TOWNS
from templates.packages import catalog
from templates.place import PINS,WHERE,size
from templates.views import view

# The towns from north to south. Islands with one town need no tabs
ORDER=['Mayabunder','Rangat','Long Island','Baratang','Sri Vijaya Puram','Homfraygunj','Wandoor','Chidiya Tapu']
# On the two islands with many places these get a whole leaf. The others share one
BIG=(9,12,19,20,21, 24,27,25,51, 38,45,42)
EMAIL='gsttravels25@gmail.com'
name_of=lambda n:REGIONS[n][1]+' '+REGIONS[n][2]

def poster(n,total=0):
    """The travel poster of an island. The same drawing closes the page of the island before it."""
    key,a,b,piece,tone,local,text,_=REGIONS[n];back,front=view(key);tag='h1' if total else 'h2'
    act=f'<a class="btn fill" href="#booklet">See the {total} places</a>' if total else '<span class="btn fill">Go here next</span>'
    return f'''<div class="art">{back}</div><{tag} class="title" style="--w1:{wide(a)};--w2:{wide(b)}">{'' if total else '<span class="sr">Next island: </span>'}<span class="word">{a}</span> <span class="word two">{b}</span></{tag}><div class="art">{front}</div>
<div class="foot"><p class="local">{re.sub("(?<=Port) (?=Blair)|(?<=&amp;) ","&nbsp;",escape(local))}</p><p>{escape(text)}</p>{act}</div>'''

def leaves(ids,places,urls,many):
    """The places on the leaves of the booklet: a whole leaf for one place, or two places on one leaf."""
    def spot(i,cls):
        name,_,base,kind,text,*rest=places[i];first=re.match(r'.+?[.!?](?= [A-Z]|$)',text)[0];big=cls!='half'
        photo=f'<img src="stamps/{i}.webp" srcset="stamps/{i}.webp 480w, {i}.webp {size(i)[0]}w" sizes="(max-aspect-ratio:1/1) 78vw, 36vw" alt="" loading="lazy">' if big else f'<img src="stamps/{i}.webp" alt="" loading="lazy">'
        return f'''<div class="{cls} {kind.lower()}" data-place="{i}"><a href="{urls[i]}"><span class="photo">{photo}{'<span class="regional">'+(rest[3] if isinstance(rest[3],str) else 'Regional view')+'</span>' if rest[3] else ''}</span><span class="kind">{icon(kind)}{kind}</span><b>{escape(name)}</b><span class="town">{escape(base)}</span>{f'<span class="about">{escape(first)}</span>' if big else ''}</a><button type="button" class="tear" aria-label="Add {escape(name)} to my trip"><i aria-hidden="true"></i><span>In your trip</span></button></div>'''
    out=[]
    if not many:return [spot(i,'whole') for i in ids]
    big=[i for i in ids if i in BIG];rest=[i for i in ids if i not in BIG];pairs=[rest[k:k+2] for k in range(0,len(rest),2)]
    step=max(1,round(len(pairs)/max(1,len(big))))
    while big or pairs:
        if big:out.append(spot(big.pop(0),'whole'))
        for _ in range(step if big else len(pairs)):
            if pairs:p=pairs.pop(0);out.append(''.join(spot(i,'half' if len(p)>1 else 'whole') for i in p))
    return out

def ticket(j,urls):
    x=catalog[j];days=len(x['days']);esc=lambda t:t.replace('&','&amp;')
    price=f'<b>{x["rate"]}</b><small>per person</small>' if x['price'] else '<b class="ask">Price on request</b>'
    return f'''<li><a class="ticket d{days}" href="{urls[j]}"><span class="days"><b>{days}</b>days</span><span class="route"><b>{esc(x["name"])}</b><span>{esc(x["route"])}</span></span><span class="fare-box">{price}<small>{esc(x["hotel"])}</small></span></a></li>'''

def island(key,places,urls,trips,slug):
    n=next(n for n,r in enumerate(REGIONS) if r[0]==key);_,a,b,piece,tone,local,text,sheet=REGIONS[n];name=name_of(n);after=(n+1)%len(REGIONS)
    ids=[int(re.match(r'\d+',c)[0]) for c in sheet.split()];total=len(ids);many=total>10;where=WHERE.get(key,'on')
    towns=[t for t in ORDER if any(places[i][2]==t for i in ids)] or [places[ids[0]][2]]
    strip='';tabs='';k=1
    for t in towns:
        own=[i for i in ids if places[i][2]==t]
        for m,leaf in enumerate(leaves(own,places,urls,many)):
            tab=f'<span class="tab" id="{slug(t)}">{escape(t)}</span>' if many and not m else ''
            strip+=f'<li class="leaf">{tab}{leaf}<i class="dusk" aria-hidden="true"></i></li>'
            if tab:tabs+=f'<a href="#{slug(t)}" data-leaf="{k}">{escape(t)} <small>{len(own)}</small></a>'
            # a small island has one leaf for each place, so its bar jumps to the places: names on a wide screen, numbers on a phone
            if not many:tabs+=f'<a href="{urls[own[m]]}" data-leaf="{k}" aria-label="{escape(places[own[m]][0])}"><b>{k}</b><span>{escape(places[own[m]][0])}</span></a>'
            k+=1
    x,y,w,h=box(piece);pins=''
    for t in towns:
        p=next((xy(q[1],q[2]) for q in TOWNS if q[0]==PINS.get(t,t)),None)
        if p:pins+=f'<span class="spot" style="left:{(p[0]-x)/w*100:.1f}%;top:{(p[1]-y)/h*100:.1f}%">{escape(t)}</span>'
    stops=[j for j,c in enumerate(catalog) if any(places[d[0]][1]==key for d in c['days'])];stops.sort(key=lambda j:(len(catalog[j]['days']),catalog[j]['price'] or 10**9))
    if stops:
        head='Every trip stops here' if len(stops)==len(catalog) else f'{len(stops)} trips stop here'
        sail=f'''<div class="talk"><h2>{head}</h2><p>Every trip starts and ends in Port Blair and sails to Havelock and Neil. Rates are per person, from our brochure. Confirm them for your dates.</p><div class="acts"><a class="btn line" href="tours.html">Compare the trips</a><a class="btn line" href="andaman-itinerary-6-days.html">A 6-day plan</a></div></div>
<ul class="tickets" role="list">{''.join(ticket(j,trips) for j in stops)}</ul>'''
    else:
        sail=f'''<div class="talk"><h2>Make it your own trip</h2><p>None of our set trips goes to {name}. Keep the places you like, send us your dates, and we plan the rooms, ferries and permits around them.</p><div class="acts"><a class="btn fill" href="planner.html">View my trip</a><a class="btn line" href="mailto:{EMAIL}?subject={name.replace(' ','%20')}%20enquiry">Email us</a></div></div>
<div class="blank" aria-hidden="true">{''.join(f'<div class="ticket {c}"><span class="days"><b>?</b>days</span><span class="route"><b>{name}</b><span>Your places, your dates</span></span><span class="fare-box"><b class="ask">Ask us</b></span></div>' for c in('d7','d6','d0'))}</div>'''
    coast=''.join(f'<path id="c-{q}" d="{d}"/>' for q,d in COAST.items())
    return f'''<svg class="defs" aria-hidden="true"><defs>{coast}</defs></svg>
<section class="view r{n+1}" data-tone="{tone}"><div class="pin">{poster(n,total)}</div></section>
<section class="fold r{n+1}" id="booklet" data-tone="{tone}" style="--leaves:{k+1}"><div class="pin"><div class="map" style="--wide:{w/h:.3f};--high:{min(1,.62*h/w+.22):.2f}" aria-hidden="true">{isle(piece)}{pins}</div>
<ol class="strip" role="list"><li class="leaf jacket"><h2><span class="num">{total}</span> places {where} {name}</h2><p>Unfold the booklet. Press <span class="plus" aria-hidden="true"></span><span class="sr">the plus button</span> to keep a place for your trip.</p><i class="dusk" aria-hidden="true"></i></li>{strip}<li class="leaf jacket last"><h3>Kept what you like?</h3><p>Your places wait in your trip.</p><a class="btn fill" href="planner.html">View my trip</a><a class="btn line" href="destinations.html">All {len(places)} places</a></li></ol>
<div class="dock towns{'' if many else ' each'}" role="navigation" aria-label="{'Towns' if many else 'Places'} {where} {name}">{tabs}</div></div></section>
<section class="sail r{n+1}" data-tone="light">{sail}</section>
<section class="next" data-tone="{REGIONS[after][4]}"><a class="view r{after+1}" href="{slug(name_of(after))}.html"><div class="pin">{poster(after)}</div></a></section>'''
