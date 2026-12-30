# The Destinations page. Edit the words here, then run: python build.py
# Every place is a stamp, and the stamps of one island share a sheet. Colours and motion: dist/atlas.css, dist/atlas.js.
import re
from html import escape
from templates.chart import land
from templates.lettering import advance

# key, first and last word of the name, chart piece, header text over it ('dark' = the colour is dark), local names, text,
# and the sheet: place numbers in reading order. b = big stamp, w = wide stamp, t = wide on tablets only.
# Cells must add up to 10, 20 or 40 (big = 4, wide = 2), and to 12, 20 or 40 on tablets, so that no sheet has a hole.
REGIONS=[
    ('North','North','Andaman','north','light','Diglipur','Walk the sandbar between Ross and Smith at low tide, or head inland for a forest climb on Saddle Peak.',
     '0b 1t 2 3t 4 5 6'),
    ('Middle','Middle','Andaman','middle','dark','Rangat, Baratang & Mayabunder','Take a boat through mangrove channels, walk a forest boardwalk and step into the limestone caves of Baratang.',
     '10 11 18 14 12 17 22 20b 16 15 19 7 8 9 13 21 23'),
    ('Havelock','Havelock','Island','havelock','light','Swaraj Dweep','Spend a morning underwater at Nemo Reef. Save the last light of the day for the long sweep of Radhanagar Beach.',
     '60w 56 55b 57t 58t 59'),
    ('Neil','Neil','Island','neil','dark','Shaheed Dweep','Follow the tide from the rock arch at Natural Bridge to the shallows of Bharatpur. Stay overnight for sunrise at Sitapur.',
     '63b 62w 64t 65t 61w'),
    ('South','South','Andaman','south','dark','Sri Vijaya Puram (Port Blair) & Wandoor','Start at the harbour, trace the islands’ history at Cellular Jail and head west to the marine park off Wandoor.',
     '24b 36 27 26 34 37 28 35 39 29 31 30 49 47 45 25b 48 46 50 32 33 40 38 54 41 42b 43 44 51 52 53'),
    ('Little Andaman','Little','Andaman','little','light','Hut Bay','Allow time for the sea crossing to Hut Bay. Beyond the harbour, quiet beaches give way to forest paths and waterfalls.',
     '70 67b 72t 68 66 71t 69'),
]
KINDS=['Coast','Nature','Heritage','Adventure']
EXAMPLES=[55,24,0,20,63,60] # places the envelope suggests, one after another

# --- Drawing ----------------------------------------------------------------

ICONS={
    'Coast':'<path d="M2 9.5q3.3-4.4 6.7 0t6.6 0 6.7 0M2 16.5q3.3-4.4 6.7 0t6.6 0 6.7 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    'Nature':'<path d="M21 3C9.5 2.5 3 8 3.6 16.2L2.2 20.6l2.2 1 1.7-3.2C15.5 20 21 13.5 21 3Z"/>',
    'Heritage':'<path d="M3 21.5V11a9 9 0 0 1 18 0v10.5h-5.2V11.4a3.8 3.8 0 0 0-7.6 0v10.1Z"/>',
    'Adventure':'<path d="M1.5 20.5 9 5l4.3 7.6L15.6 9l6.9 11.5Z"/>',
}
def icon(kind): return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[kind]}</svg>'

def outline(d):
    """The corner points of every piece of land in a chart path."""
    out=[];x=y=0
    for cmd,nums in re.findall(r'([MlL])([^MlLZz]*)',d):
        n=[float(v) for v in re.findall(r'-?\d+\.?\d*',nums)]
        for a,b in zip(n[::2],n[1::2]):
            x,y=(x+a,y+b) if cmd=='l' else (a,b)
            if cmd=='M':out.append([])
            out[-1].append((x,y))
    return out

def soft(d):
    """The same coastline with rounded corners. The small islands have few points and look cut with scissors when large."""
    path=''
    for p in outline(d):
        if p[0]==p[-1]:p=p[:-1]
        n=len(p);path+='M%.1f %.1f'%p[0]
        for i in range(n):
            a,b,c,e=(p[(i+k)%n] for k in(-1,0,1,2))
            path+='C%.1f %.1f %.1f %.1f %.1f %.1f'%(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,*c)
        path+='Z'
    return path

COAST={k:soft(d) if k in('havelock','neil','little') else d for k,d in land.items() if k!='rest'}

def box(piece):
    pts=[p for r in outline(land[piece]) for p in r];xs,ys=zip(*pts)
    return min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)

def isle(piece,fit=1):
    """One island on its shallow water, with its quiet neighbours. The rings grow with the island."""
    x,y,w,h=box(piece);size=max(h,w*1.5)
    rings=''.join(f'<use href="#c-{piece}" class="ring g{n}" stroke-width="{size*k:.0f}"/>' for n,k in((1,.78),(2,.46),(3,.19)))
    others=''.join(f'<use href="#c-{k}"/>' for k in COAST if k!=piece)
    return f'<svg class="isle-art" style="--c:{fit}" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}" aria-hidden="true">{rings}<g class="others">{others}</g><use href="#c-{piece}" class="it"/></svg>'

def wide(word):
    """Width of a word in capitals (1 = the font size), so both lines of a name can fill the same width."""
    return round(sum(advance[c] for c in word.upper())+.014*len(word),3)

POSTMARK='''<svg class="postmark" viewBox="-190 -74 270 148" aria-hidden="true"><defs><path id="mark-ring" d="M0 51a51 51 0 1 1 .1 0"/></defs>
<g fill="none" stroke="currentColor" stroke-width="3.4"><circle r="70"/><circle r="40"/><path d="M-186-36q14-13 28 0t28 0 28 0 28 0M-186-12q14-13 28 0t28 0 28 0 20-6M-186 12q14-13 28 0t28 0 28 0 20-6M-186 36q14-13 28 0t28 0 28 0 28 0"/></g>
<text font-size="15.5" font-weight="800" textLength="312"><textPath href="#mark-ring" textLength="312">ANDAMAN ISLANDS • ANDAMAN ISLANDS •</textPath></text>
<text class="post-date" text-anchor="middle" font-size="19" font-weight="800"><tspan x="0" y="-2">GST</tspan><tspan x="0" y="18">TOURS</tspan></text></svg>'''

# a red pillar box. The envelope drops into the slot, which sits 31% from the top
LETTERBOX='''<svg class="pillar" viewBox="0 0 700 1000" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
<path class="p1" d="M48 176Q58 34 350 30Q642 34 652 176Z"/><path class="p2" d="M352 30Q642 34 652 176H512Q508 60 352 30Z"/>
<rect class="p3" x="20" y="170" width="660" height="52" rx="14"/>
<path class="p1" d="M62 222H638V1000H62Z"/><path class="p2" d="M512 222H638V1000H512Z"/><path class="p4" d="M62 222H638V240H62Z"/>
<rect class="p3" x="112" y="270" width="476" height="96" rx="16"/><rect class="p5" x="134" y="290" width="432" height="52" rx="10"/>
</svg>'''

# --- The page ----------------------------------------------------------------

def atlas(places,urls,slug,areas):
    count=lambda k:sum(p[1]==k for p in places)
    def stamp(code):
        i=int(re.match(r'\d+',code)[0]);size={'b':' big','w':' wide','t':' tab'}.get(code[-1],'')
        name,_,base,kind,text,*rest=places[i];generic=rest[3]
        full=size in(' big',' wide')
        photo=f'<img src="stamps/{i}.webp" srcset="stamps/{i}.webp 480w, {i}.webp 1200w" sizes="{"(max-width:760px) 92vw, 38vw" if size==" big" else "(max-width:760px) 46vw, 19vw"}" alt="" loading="lazy">' if full else f'<img src="stamps/{i}.webp" alt="" loading="lazy">'
        return f'''<li class="stamp {kind.lower()}{size}" data-place="{i}"><a href="{urls[i]}"><span class="photo">{photo}{'<span class="regional">'+(generic if isinstance(generic,str) else 'Regional view')+'</span>' if generic else ''}</span><span class="kind">{icon(kind)}{kind}</span><b{' class="longer"' if len(name)>40 else ' class="long"' if len(name)>27 else ''}>{escape(name)}</b><span class="town">{escape(base)}</span>{f'<span class="about">{escape(text)}</span>' if full else ''}</a><button type="button" class="tear" aria-label="Add {escape(name)} to my trip"><i aria-hidden="true"></i><span>Put back</span></button></li>'''

    kinds=''.join(f'<button type="button" class="chip {k.lower()}" data-kind="{k}" aria-pressed="false">{icon(k)}{k} <b>{sum(p[3]==k for p in places)}</b></button>' for k in KINDS)
    first=places[EXAMPLES[0]]
    tokens='';regions='';dock=''
    for n,(key,a,b,piece,tone,local,text,sheet) in enumerate(REGIONS,1):
        name=a+' '+b;anchor=slug(name);total=count(key);codes=sheet.split();_,_,w,h=box(piece);tall=h/w
        assert sorted(int(re.match(r'\d+',c)[0]) for c in codes)==[i for i,p in enumerate(places) if p[1]==key],key
        tokens+=f'<a class="token r{n}" href="#{anchor}" style="--k:{min(1,.6*tall):.2f}"><span class="print">{isle(piece)}<b>{a}<br>{b}</b><small>{total} places</small></span></a>'
        dock+=f'<a class="r{n}" href="#{anchor}">{a}</a>'
        note='Tear off the places you like. They go into your trip.' if n==1 else name
        regions+=f'''<section class="region r{n}" id="{anchor}" data-tone="{tone}">
<div class="run"><div class="cover">{isle(piece,round(min(1,.62*tall+.22),2))}<div class="words"><h2 style="--w1:{wide(a)};--w2:{wide(b)}"><span>{a}</span> <span>{b}</span></h2><p class="local">{escape(local)}</p><p>{text}</p><a class="btn fill" href="{anchor}.html">{name} guide</a></div></div></div>
<div class="paper"><div class="sheet" data-tone="paper"><p class="selvage"><span>{note}</span><span>{total} places</span></p><ul class="stamps" role="list">{''.join(stamp(c) for c in codes)}</ul></div></div>
</section>'''

    coast=''.join(f'<path id="c-{k}" d="{d}"/>' for k,d in COAST.items())
    return f'''<svg class="defs" aria-hidden="true"><defs>{coast}</defs></svg>
<section class="ask" id="search" data-tone="light"><div class="pin">
<div class="mail"><div class="front"><h1><span class="sr">Andaman destinations. </span>Where <br class="brk">to?</h1>
<div class="corner" aria-hidden="true" data-show="{','.join(map(str,EXAMPLES))}"><ul class="stuck"></ul>{POSTMARK}</div></div>
<form class="finder" role="search"><label class="sr" for="lookup">Search {len(places)} places</label>
<div class="ruled"><input id="lookup" name="q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="{escape(first[0])}"></div>
<div class="ruled second"><p class="reply"><span class="hint" aria-hidden="true"></span><span class="answer" role="status"></span></p><button class="btn fill" type="submit">Show places</button></div>
<div class="chips" role="group" aria-label="Show one kind of place">{kinds}</div></form></div>
<div class="pick"><h2>Pick an island</h2><div class="strip" role="navigation" aria-label="Pick an island">{tokens}</div></div>
</div></section>
<section class="found" id="found" data-tone="dark" hidden><div class="found-head"><h2 tabindex="-1"></h2><button type="button" class="btn line">Clear search</button></div><ul class="stamps" role="list"></ul></section>
<div id="regions">{regions}</div>
<div class="dock" role="navigation" aria-label="Islands">{dock}</div>
<section class="post" id="shortlist" data-tone="light"><div class="pin">
<div class="box"><div class="slot"><div class="mail letter"><p class="to"><small>To</small>GST Tour &amp; Travels</p><ul class="picks" role="list"></ul></div></div>{LETTERBOX}<div class="plate"><b>No places yet</b><ol role="list"></ol></div></div>
<div class="send"><h2>Post your picks</h2><p class="tally">Tear off the stamps you like. They land here, ready to send to us.</p><div class="acts"><a class="btn fill" href="planner.html">View my trip</a><a class="btn line" href="mailto:gsttravels25@gmail.com?subject=Andaman%20tour%20enquiry">Email us</a></div></div>
</div></section>'''
