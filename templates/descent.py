# The Experiences page: a climb down through the islands, from the highest summit to the reef.
# Edit the words here, then run: python build.py. Colours and motion: dist/descent.css, dist/descent.js.
import random
from html import escape
from templates.atlas import wide
from templates.place import size
from templates.scenery import ridge,swell,frond
from templates.views import coral,fill,fish,line,put,roots

# zone, name on the gauge, header colour, title, photo and page (place number), text, other places here
ZONES=[
 ('peak','Summit','dark','Walk to Saddle Peak',1,'Set aside a full day in the north for a forest climb from the Kalipur area. Check trail access and guide requirements before the drive.',(44,3)),
 ('wood','Forest','dark','Look for birds on Mount Manipur',41,'Take a slow walk through evergreen forest above the harbour, with openings towards nearby islands. Check park entry and trail permissions first.',(52,22,68)),
 ('cavern','Cave','dark','Explore limestone caves',20,'At Baratang, boat travel through the creeks gives way to a short walk. Allow for the road convoy when planning your return.',(6,21)),
 ('creek','Creek','light','Kayak the mangroves',59,'Paddle the tidal channels near Govind Nagar with a local guide. Ask for the tide window before deciding on a morning or evening outing.',(10,15)),
 ('shallow','Shallows','light','Snorkel at Elephant Beach',56,'Walk in through the forest or come by speedboat, then look for reef fish with a snorkelling guide. Ask at the jetty for the last return boat.',(47,61,26)),
 ('reef','Reef','dark','Dive at Nemo Reef',60,'See the reef from a shore entry on Swaraj Dweep. Discuss your experience, medical requirements and flight plans with a qualified dive centre before committing.',()),
]
ALSO={'peak':'More walks with a view','wood':'More in the forest','cavern':'More from under the ground','creek':'More mangroves on foot','shallow':'More reefs near the surface'}

# --- The frames of the photos, in parts of their box
FRAMES={
 'peak':'M0 1V.74C.1 .66 .16 .42 .26 .38C.34 .36 .36 .46 .42 .36C.48 .24 .5 .02 .59 .02C.68 .02 .7 .24 .78 .32C.88 .42 .94 .58 1 .66V1Z',
 'wood':'M.02 .98C-.08 .4 .3 0 .98 .02C1.04 .66 .66 1.06 .02 .98Z',
 'cavern':'M.05 .98C-.03 .8 .02 .6 .05 .46C.08 .26 .2 .1 .34 .05Q.37 .2 .4 .04Q.47 .01 .53 .02Q.57 .3 .61 .03C.7 .05 .74 .08 .77 .11Q.8 .28 .84 .18C.96 .34 .99 .56 .98 .7C.98 .84 1 .92 .95 .98Q.86 .97 .8 .99Q.77 .84 .73 .99Q.5 .97 .3 .99Q.26 .8 .21 .98Z',
 'creek':'M0 .3A.09 .1 0 0 1 .1 .15A.1 .1 0 0 1 .28 .06A.12 .1 0 0 1 .5 .03A.12 .1 0 0 1 .72 .06A.1 .1 0 0 1 .9 .15A.09 .1 0 0 1 1 .3V.93C.93 1.01 .9 1.01 .83 .95S.73 .89 .67 .95S.56 1.01 .5 .95S.39 .89 .33 .95S.23 1.01 .17 .95S.06 .89 0 .95Z',
 'shallow':'M.12 .04H.88Q1 .04 1 .22V.62Q1 .97 .77 .97C.6 .97 .61 .72 .5 .72S.4 .97 .23 .97Q0 .97 0 .62V.22Q0 .04 .12 .04Z',
 'reef':'M.5 0A.5 .5 0 0 1 .5 1A.5 .5 0 0 1 .5 0Z',
}

def deco(cls,w,h,body,fit='xMidYMid'): return f'<svg class="deco {cls}" viewBox="0 0 {w} {h}" preserveAspectRatio="{fit}" aria-hidden="true">{body}</svg>'
def edge(cls,h,body): return f'<svg class="edge {cls}" viewBox="0 0 1600 {h}" aria-hidden="true">{body}</svg>'

def stones(seed,reach):
    """Stone hanging from a roof, in groups. The side that hangs is the lower one."""
    r=random.Random(seed);x=-20;d='M-20 -4V20'
    while x<1640:
        for _ in range(r.randint(2,4)):
            w=r.choice((30,44,64,92,120))*r.uniform(.85,1.2);l=20+reach*(.2+w/140)*r.uniform(.5,1.1)
            d+=f'L{x:.0f} 20C{x+w*.26:.0f} {20+l*.12:.0f} {x+w*.3:.0f} {20+l*.6:.0f} {x+w*.42:.0f} {20+l:.0f}Q{x+w*.5:.0f} {20+l+w*.16:.0f} {x+w*.58:.0f} {20+l:.0f}C{x+w*.66:.0f} {20+l*.66:.0f} {x+w*.72:.0f} {20+l*.16:.0f} {x+w:.0f} 20';x+=w
        x+=r.uniform(20,90)
    return d+f'L{x:.0f} 20V-4Z'

BAT='<path d="M0-6l5-9 4 7Q22-24 44-20Q36-12 38 0Q28-6 22 4Q14 0 9 12Q4 18 0 22Q-4 18-9 12Q-14 0-22 4Q-28-6-38 0Q-36-12-44-20Q-22-24-9-8l4-7Z"/>'
BIRD='<path d="M-40-8Q-20-26 0 0Q20-26 40-8Q18-14 3 12H-3Q-18-14-40-8Z"/>'

# --- The traveller. One figure, new gear in every zone
HEAD='<path fill="var(--ink)" d="M43 40a17 17 0 1 1 34 0c0 6-34 6-34 0Z"/><circle cx="62" cy="39" r="13.500" fill="var(--skin)"/><circle cx="67" cy="38" r="2" fill="var(--ink)"/>'
STAND='<rect x="24" y="55" width="24" height="38" rx="9" fill="var(--deep)"/><path d="M52 100L47 137h9M66 100L73 137h9" fill="none" stroke="var(--ink)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="41" y="54" width="36" height="44" rx="12" fill="var(--coral)"/><path fill="var(--gold)" d="M41 84h36v12q0 12-10 12H51q-10 0-10-12Z"/>'+HEAD
HAT='<path fill="var(--gold)" d="M45 29q2-19 16-19t16 19Z"/><rect x="35" y="26" width="53" height="7" rx="3.500" fill="var(--gold)"/><path fill="var(--deep)" d="M45 22h32v5H45Z"/>'
arm=lambda d:f'<path d="{d}" fill="none" stroke="var(--skin)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
SWIM='<path d="M34 74L6 66M34 82L4 88" fill="none" stroke="var(--skin)" stroke-width="9" stroke-linecap="round"/><path fill="var(--gold)" d="M10 58L-24 50Q-18 64-22 72L8 73ZM8 80L-26 82Q-18 92-20 104L10 94Z"/><rect x="28" y="62" width="56" height="28" rx="13" fill="var(--coral)"/>'+arm('M70 82L88 104 104 102')+'<circle cx="99" cy="70" r="15" fill="var(--skin)"/><path fill="var(--ink)" d="M84 70a15 15 0 0 1 24-12l-12 6-3 18Q84 80 84 70Z"/><path d="M94 63h24v13q-10 7-20 3Z" fill="var(--gold)"/><path d="M101 66h13v7q-7 3-13 1Z" fill="var(--ink)"/>'
GEAR={
 'peak':STAND+HAT+arm('M70 66L88 80')+'<path d="M89 46L95 140" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>',
 'wood':STAND+HAT+arm('M66 68L86 62 82 44')+'<path fill="var(--ink)" d="M72 32h20v13H72ZM92 30h6v17h-6Z"/>',
 'cavern':STAND+'<path fill="var(--gold)" d="M43 32q0-21 18-21t18 21Z"/><rect x="38" y="29" width="46" height="6" rx="3" fill="var(--gold)"/><circle cx="78" cy="24" r="6.500" fill="var(--cream)"/>'+arm('M70 66L86 84 98 78'),
 'creek':'<rect x="44" y="54" width="34" height="50" rx="11" fill="var(--gold)"/><path d="M61 56v42" stroke="var(--deep)" stroke-width="4"/>'+HEAD+HAT+'<path fill="var(--coral)" d="M-34 92Q-8 98 30 98H92Q132 98 158 90Q138 126 96 126H26Q-14 126-34 92Z"/><path fill="var(--deep)" d="M-22 108Q60 118 144 106L138 113Q60 124-14 115Z"/><path d="M8 58L116 94" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path fill="var(--ink)" d="M12 48Q-14 42-16 56Q-8 68 6 66ZM114 86Q138 88 140 102Q128 112 110 102Z"/>'+arm('M52 66L44 72')+arm('M72 66L86 82'),
 'shallow':'<g class="paddle">'+SWIM+'<path d="M112 80q12-2 10-16V40" fill="none" stroke="var(--deep)" stroke-width="5" stroke-linecap="round"/></g>',
 'reef':'<g class="paddle" transform="rotate(20 60 75)"><rect x="26" y="44" width="50" height="19" rx="9.500" fill="var(--gold)"/><path d="M76 53q24-2 38 24" fill="none" stroke="var(--ink)" stroke-width="4"/>'+SWIM+'<rect x="107" y="75" width="13" height="10" rx="4" fill="var(--ink)"/></g><g class="air" fill="none" stroke="var(--cream)" stroke-width="4"><circle cx="122" cy="62" r="6"/><circle cx="132" cy="40" r="9"/><circle cx="120" cy="14" r="12"/></g>',
}

def scenery(key):
    r=random.Random(4)
    if key=='peak':return ''
    if key=='wood':
        return edge('up',150,fill(ridge(1600,152,[(200,70,160),(620,40,130),(1050,82,170),(1480,56,150)],7,(16,36),6,2),'deep'))+deco('leaves l',500,900,fill(''.join(frond(-20,y,a,l,.22,13,.28,k) for k,(y,a,l) in enumerate(((120,-24,330),(300,8,400),(520,-10,350),(760,14,380)))),'dusk'))+deco('leaves r',500,900,fill(''.join(frond(520,y,a,l,.22,13,.28,k+9) for k,(y,a,l) in enumerate(((200,196,340),(420,172,410),(690,190,360)))),'dusk'))+deco('birds',700,240,''.join(f'<g transform="translate({x} {y}) scale({s})">{BIRD}</g>' for x,y,s in((90,150,1),(210,70,.7),(330,140,.85),(480,60,.55),(600,120,.75))))
    if key=='cavern':
        finds=''.join(f'<g transform="translate({x} {y}) scale({s}) rotate({a})">{BAT}</g>' for x,y,s,a in((260,170,1.3,-8),(560,90,.9,10),(700,260,1.1,4),(1230,150,1.4,-6),(1420,330,.9,12),(120,520,1,8),(860,700,1.2,-10),(1330,760,1.1,6),(330,840,.8,-4)))
        gems=''.join(f'<path d="M{x} {y}l{w} -{h} {w} {h} -{w} {h*.35:.0f}Z"/>' for x,y,w,h in((60,880,22,90),(100,886,16,54),(1480,880,26,110),(1440,888,16,60)))
        found=deco('',1600,1000,f'<g fill="var(--button)">{finds}</g><g fill="var(--gold)">{gems}</g>','xMidYMid slice')
        return edge('down',190,fill(stones(5,110),'deep'))+f'<div class="finds" aria-hidden="true">{found}</div>'
    if key=='creek':
        def tree(x,s,seed):
            q=random.Random(seed);return line(f'M{x} 560V300M{x} 380L{x-60*s:.0f} 270M{x} 350L{x+70*s:.0f} 250'+roots(x,560,-1,150*s,250,6,0,q)+roots(x,560,1,150*s,250,6,0,q),'dusk',13*s)
        leaves=fill(ridge(620,240,[(150,110,110),(400,140,130)],12,(26,54),0),'dusk')
        return edge('down',190,fill(stones(12,120),'ink'))+deco('grove l',620,600,tree(170,1,3)+tree(420,.8,5)+put(leaves,0,60),'xMinYMax')+deco('grove r',620,600,tree(460,1,8)+tree(210,.75,9)+put(leaves,620,60,'-1 1'),'xMaxYMax')
    if key=='shallow':
        rays=''.join(f'<path d="M{x} 0h{w}l-{w*1.4+120:.0f} 900h-{w*2}Z"/>' for x,w in((300,70),(620,120),(980,80),(1300,140)))
        shoal=''.join(put('<path fill="var(--cream)" d="M-22 0Q-8-12 10-8Q20-5 24 0Q20 5 10 8Q-8 12-22 0ZM-18 0L-34-10Q-30 0-34 10Z"/>',60+k*46+r.uniform(-14,14),60+((k*37)%5)*28+r.uniform(-8,8),round(r.uniform(.8,1.2),2)) for k in range(13))
        return edge('up wavy',44,fill(swell(400,12,46,4),'water'))+deco('rays',1600,900,f'<g fill="var(--cream)" opacity=".22">{rays}</g>','xMidYMin slice')+deco('shoal swim',720,260,shoal)
    if key=='reef':
        bed=line(coral(150,520,330,2)+coral(1420,520,360,5),'button',16)+line(coral(360,524,190,8)+coral(1210,524,210,12)+coral(820,524,120,20,1.1),'coral',12)+line(coral(560,524,150,21,1.1)+coral(1030,524,150,25,1.1)+coral(30,524,160,31,1.1)+coral(1560,524,170,33,1.1),'sea',10)
        return edge('up wavy',60,fill(swell(533.4,18,62,3),'deep'))+deco('one swim',240,140,fish(120,70,1.35,'coral','cream'))+deco('two swim',240,140,fish(120,70,.9,'coral','cream',-1))+f'<svg class="edge bed" viewBox="0 0 1600 520" aria-hidden="true">{bed}</svg>'

def zone(n,z,places,urls,trips,total):
    key,_,tone,title,i,text,more=z;w,h=size(i)
    stops=sum(any(d[0]==i for d in x['days']) for x in trips)
    also=f'<div class="also"><h3>{ALSO[key]}</h3><ul role="list">'+''.join(f'<li><a href="{urls[k]}"><img src="stamps/{k}.webp" alt="" loading="lazy">{escape(places[k][0])}</a></li>' for k in more)+'</ul></div>' if more else ''
    return f'''<section class="zone {key}" id="{key}" data-tone="{tone}">{scenery(key)}<div class="act">
<a class="shape" href="{urls[i]}" tabindex="-1" aria-hidden="true"><span><img src="{i}.webp" width="{w}" height="{h}" alt="" loading="lazy"></span></a>
<div class="words"><h2>{title}</h2><p>{text}</p>{f'<p class="stops">{stops} of our {total} trips go here.</p>' if stops else ''}<div class="acts"><a class="btn fill" href="{urls[i]}">Read the guide</a><button type="button" class="btn line keep" data-place="{i}" hidden>Add to my trip</button></div>{'<p class="view-note">'+(places[i][8]+', not taken in the Andamans' if isinstance(places[i][8],str) else 'Photo: regional view')+'</p>' if places[i][8] else ''}{also}</div></div></section>'''

def descent(places,urls,catalog):
    w=wide('EXPERIENCES')
    hill=fill(ridge(1600,900,[(800,480,4000),(800,335,240),(330,120,210),(1270,150,200),(0,40,200),(1600,50,200)],21,(12,26),0),'button')
    back=fill(ridge(1600,900,[(800,480,4000),(520,215,190),(1100,270,180),(80,170,200),(1540,210,200)],8,(10,22),0),'far')
    clips=''.join(f'<clipPath id="f-{k}" clipPathUnits="objectBoundingBox"><path d="{d}"/></clipPath>' for k,d in FRAMES.items())
    marks=''.join(f'<a href="#{z[0]}" data-zone="{z[0]}"><span>{z[1]}</span></a>' for z in ZONES)
    return f'''<svg class="defs" aria-hidden="true"><defs>{clips}</defs></svg>
<div class="gauge" role="navigation" aria-label="Zones on this page">{marks}</div>
<div class="world"><section class="summit" data-tone="light"><svg class="hill back" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{back}</svg><h1 style="--w:{w}">Experiences</h1><svg class="hill" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{hill}</svg>
<div class="start"><p>You are 732 metres up, on the highest point of the Andamans. The reef is all the way down.</p><a class="btn fill" href="#peak">Climb down</a></div></section>
{''.join(zone(n,z,places,urls,catalog,len(catalog)) for n,z in enumerate(ZONES))}
<div class="guide" aria-hidden="true"><div class="figure">{''.join(f'<svg class="g-{k}" viewBox="0 0 120 150">{g}</svg>' for k,g in GEAR.items())}</div></div></div>
<section class="ashore" data-tone="light"><h2>You made it down. What will you do first?</h2><div><p>Keep what you like and send us your list. Tell us your dates and ask about boats, guides and permits. Water sports cost extra, and every dive, boat and trail depends on the weather and on local clearance.</p><div class="acts"><a class="btn fill" href="planner.html">View my trip</a><a class="btn line" href="tours.html">See the tours</a></div></div></section>'''
