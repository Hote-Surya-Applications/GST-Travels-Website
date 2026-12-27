# The home page. Edit the words here, then run: python build.py
# Artwork: scenery.py and lettering.py. Map: chart.py. Colours and motion: dist/home.css, dist/home.js.
import math,random
from templates.scenery import ridge,frond,palm,swell
from templates.lettering import advance,letter,spread
from templates.chart import land,xy

EMAIL='gsttravels25@gmail.com'
MAP_TONE='light' # 'dark' when --map in dist/home.css is a dark colour, so the header turns pale over it

# --- Words ----------------------------------------------------------------

STORY=['Far out in the Bay of Bengal, rainforest',70,'runs down to white sand,',55,'mangroves open into quiet creeks,',52,'and coral gardens',56,'wait just beneath a turquoise sea.']
STORY_END='Come for the beaches. Stay for everything behind them.'

# photo, time of day, title, text, page, name for the link if it differs from the title
STOPS=[
    (27,'Early','Corbyn’s Cove','Coconut palms curve around a sheltered bay, six kilometres from the city centre.','corbyns-cove-beach',''),
    (59,'Morning','Under the mangroves','Paddle the tidal creeks of Govind Nagar with a local kayak guide.','govind-nagar-mangroves','Govind Nagar'),
    (56,'Late morning','Elephant Beach','Come by speedboat or walk in through the forest. The best part is just under the surface.','elephant-beach',''),
    (20,'Midday','Baratang’s caves','Ride a boat through mangrove channels to chambers of limestone.','baratang-limestone-caves',''),
    (63,'Low tide','Natural Bridge','Walk out to the sea-carved arch and the rock pools around it.','natural-bridge',''),
    (42,'Sunset','Chidiya Tapu','The forest meets the shore at the southern tip of the island. Stay until the sun goes in.','chidiya-tapu',''),
]

# region key, chart piece, name, local name, text, photos, centre of the view, height of the view in chart units
PORTS=[
    ('North','north','North Andaman','Diglipur','Follow a shifting sandbar between Ross and Smith, or hike the forests of Saddle Peak.',(0,2),(92.97,13.28),1150),
    ('Middle','middle','Middle Andaman','Rangat & Baratang','Travel through Baratang’s mangroves to a cave hung with limestone formations.',(18,10),(92.88,12.55),1180),
    ('Havelock','havelock','Havelock Island','Swaraj Dweep','Walk the white sand at Radhanagar, then paddle through Govind Nagar’s mangroves.',(55,57),(92.99,11.97),470),
    ('Neil','neil','Neil Island','Shaheed Dweep','Watch the sunrise at Sitapur and visit the natural rock bridge at low tide.',(63,62),(93.03,11.86),400),
    ('South','south','South Andaman','Sri Vijaya Puram (Port Blair)','Trace the roots of the old settlement on Ross Island and explore the capital’s waterfront.',(25,24),(92.72,11.72),1050),
    ('Little Andaman','little','Little Andaman','Hut Bay','From Hut Bay, follow the coast to Butler Bay and the forest trails to White Surf Waterfall.',(67,72),(92.52,10.71),800),
]
# name, longitude, latitude, region (1-6), label side
TOWNS=[('Diglipur',92.99,13.27,1,-1),('Ross & Smith',93.08,13.3,1,1),('Saddle Peak',93.01,13.16,1,1),('Mayabunder',92.92,12.92,2,1),('Rangat',92.95,12.5,2,1),('Long Island',92.935,12.37,2,1),('Baratang',92.8,12.15,2,1),('Radhanagar',92.952,11.985,3,-1),('Kalapathar',93.025,11.98,3,1),('Bharatpur',93.05,11.845,4,1),('Port Blair',92.745,11.67,5,-1),('Wandoor',92.61,11.6,5,-1),('Chidiya Tapu',92.71,11.5,5,1),('Hut Bay',92.56,10.59,6,-1),('Butler Bay',92.565,10.66,6,-1)]
VOYAGE=[(93.3,13.5),(93.27,13.2),(93.2,12.85),(93.14,12.5),(93.03,12.28),(92.95,12.12),(92.925,12.0),(92.955,11.91),(93.0,11.866),(92.93,11.78),(92.81,11.685),(92.86,11.56),(92.91,11.38),(92.8,11.0),(92.6,10.62)]

# month, rating 1-3, heading, advice
MONTHS=[
    ('January',3,'Peak season','Dry days and clear water. A favourite month for diving, so book ferries and hotels early.'),
    ('February',3,'Peak season','Settled seas and bright skies, good for island hopping and snorkelling.'),
    ('March',3,'Warm and calm','Good sea conditions with fewer holiday crowds than December and January.'),
    ('April',2,'Getting hotter','Still a good time for the water. Plan walks for early morning.'),
    ('May',2,'Hot, late season','Warm sea and summer heat. Carry water and sun protection.'),
    ('June',1,'Monsoon','Heavy rain and rough seas. Ferries and water sports are often disrupted.'),
    ('July',1,'Monsoon','Green forests and frequent rain. Keep spare days in your plan.'),
    ('August',1,'Monsoon','Ferry schedules can thin out. Confirm every crossing.'),
    ('September',1,'Late monsoon','Rain is still likely. Choose flexible bookings.'),
    ('October',2,'Season opens','The weather begins to settle and island trips pick up again.'),
    ('November',3,'Great time to go','Drier days and improving visibility in the water.'),
    ('December',3,'Peak season','Pleasant weather and festive crowds. Reserve well ahead.'),
]

QUESTIONS=[
    ('How do I get there?','Fly into Veer Savarkar International Airport in Sri Vijaya Puram (Port Blair), connected with mainland cities such as Chennai, Kolkata and Delhi. Ferries to Havelock usually take about 1.5 to 2.5 hours. Timings change with the operator and the weather.'),
    ('Do Indian travellers need a permit?','Indian citizens do not need an entry permit for the main tourist islands. Tribal reserves stay closed to visitors, and some forest sites need their own permit.'),
    ('What about foreign visitors?','You need a valid Indian visa and must follow the current registration rules. Most popular islands are open without a Restricted Area Permit, with exceptions for some nationalities and areas. Check the latest official rules before booking.'),
    ('Will my phone and cards work?','Mobile data can be slow or patchy away from the capital. Carry some cash and save your tickets offline.'),
    ('What should I never do?','Do not collect shells or coral. Inside the Jarawa Reserve, stopping, photography and contact are prohibited.'),
]

# --- Drawing helpers -------------------------------------------------------

def curve(points):
    """A smooth line through chart points."""
    p=[xy(*q) for q in points];p=[p[0]]+p+[p[-1]];d='M%d %d'%p[1]
    for a,b,c,e in zip(p,p[1:],p[2:],p[3:]):
        d+='C%d %d %d %d %d %d'%(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,*c)
    return d

def art(cls,box,body,extra=''):
    return f'<svg class="{cls}" viewBox="{box}" aria-hidden="true"{extra}>{body}</svg>'

def crest(period,amp):
    # four waves wide, so sliding by one wave loops without a seam
    return art('crest',f'0 0 {period*4} {amp*2}',f'<path d="{swell(period,amp,amp*2+2,4)}"/>',' preserveAspectRatio="none"')

def glints(seed,rows,w0,w1,height):
    """The sun's path on the water."""
    r=random.Random(seed);d=''
    for k in range(rows):
        t=k/max(1,rows-1);y=height*(.04+.92*t);w=(w0+(w1-w0)*t)*r.uniform(.55,1.1);x=500+r.uniform(-.2,.2)*w
        d+='M%.0f %.0fh%.0f'%(x-w/2,y,w)
        if r.random()<.6:d+='M%.0f %.0fh%.0f'%(x+w/2+20+30*t,y,w*.16)
    return d

def floating(word,split,wide,tall):
    """A word whose letters move on their own. On phones it breaks into two lines at "split"."""
    return ''.join(letter(c,'--l:%.2f%%;--w:%.2f%%;--ml:%.2f%%;--mw:%.2f%%'%(*wide[i],*tall[i]),' low' if i>=split else '') for i,c in enumerate(word))

FERRY='<path class="c-white" d="M42 60V40H168L184 60Z"/><path class="c-white" d="M60 40V25H138L148 40Z"/><path class="c-coral" d="M98 25V10h16v15Z"/><path class="c-gold" d="M98 14h16v5H98Z"/><path class="c-ink" d="M52 46h16v8H52zM76 46h16v8H76zM100 46h16v8h-16zM124 46h16v8h-16zM148 46h12l7 8h-19zM68 29h12v6H68zM88 29h12v6H88zM108 29h12v6h-12z"/><path class="c-cream" d="M8 60H222L204 90Q201 95 194 95H36Q29 95 26 89Z"/><path class="c-coral" d="M13 69H217L212 77H17Z"/><path class="c-ink" d="M150 25V4h2v21z"/><path class="c-coral" d="M152 5l22 6-22 6z"/>'
# The bow goes on below its box, as the screen of a phone gets taller when the browser hides its bars
BOW='<path class="c-ink" d="M0 300Q112 108 300 6Q488 108 600 300Q682 441 708 720H-108Q-82 441 0 300Z"/><path class="c-coral" d="M20 300Q130 122 300 26Q470 122 580 300Q662 433 688 720H-88Q-62 433 20 300Z"/><path class="c-cream" d="M46 300Q150 142 300 54Q450 142 554 300Q636 425 662 720H-62Q-36 425 46 300Z"/><path class="c-ink" d="M76 300Q174 166 300 88Q426 166 524 300Q606 412 632 720H-32Q-6 412 76 300Z"/><path class="c-deep" d="M96 300Q188 184 300 112Q412 184 504 300Q586 403 612 720H-12Q14 403 96 300Z"/><path class="c-gold" d="M150 222H450L474 252H126Z"/><path class="c-peach" d="M126 252H474V262H126Z"/>'

# --- Sections ---------------------------------------------------------------

def rise(cheapest):
    letters=floating('ANDAMAN',4,spread('ANDAMAN'),spread('ANDA')+spread('MAN',at=16,of='ANDA'))
    left=ridge(760,300,[(-30,250,200),(210,165,130),(430,60,130)],8,(12,25),4)
    right=ridge(900,300,[(900,235,190),(640,150,150),(380,64,140)],12,(12,25),4)
    far=ridge(1200,120,[(260,52,150),(470,78,120),(820,40,170),(1010,60,100)],5,(5,11),6)
    grove=palm(480,1000,760,-110,21,11,16,.6)+palm(700,1000,560,100,8,10,14,.64)
    near=''.join(frond(480,450,a,470,.24-.05*i,20,.25,40+i) for i,a in enumerate((-178,-153,-126)))
    return f'''<section class="rise" id="start" data-tone="light"><div class="pin">
<div class="glow" aria-hidden="true"></div>
{art('birds','0 0 200 80','<path d="M10 40q14-16 26 0 12-16 26 0M92 18q11-13 21 0 10-13 21 0M130 60q9-10 17 0 8-10 17 0"/>')}
{art('hills far','0 0 1200 120',f'<path d="{far}"/>')}
{art('hills left','0 0 760 300',f'<path d="{left}"/>')}{art('grove','0 0 1000 1000',f'<path d="{grove}"/>')}{art('hills right','0 0 900 300',f'<path d="{right}"/>')}
<div class="sea s1">{crest(300,6)}</div>{art('path p1','0 0 1000 200',f'<path d="{glints(3,9,360,470,200)}"/>')}
<h1 class="letters"><span class="sr">Andaman Islands tours</span>{letters}</h1>
<div class="spray" aria-hidden="true"></div>
<div class="sea s2">{crest(400,13)}</div>{art('path p2','0 0 1000 200',f'<path d="{glints(9,7,420,620,200)}"/>')}
{art('ferry','0 0 230 104',FERRY)}
<div class="sea s3">{crest(560,20)}</div>
{art('near','0 0 480 450',f'<path d="{near}"/>')}
<div class="offer"><p>Five to seven days in the islands, from {cheapest} per person.</p><div class="acts"><a class="btn fill" href="#trips">See the trips</a><a class="btn line" href="planner.html">Build your own</a></div></div>
<p class="now" hidden>Port Blair <b data-now></b><br>Sunset today <b data-sunset></b></p>
</div></section>'''

def tell():
    words=lambda t:''.join(f'<span class="w">{w}</span> ' for w in t.split())
    story=''.join(f'<span class="peek"><img src="{b}.webp" loading="lazy" alt=""></span> ' if isinstance(b,int) else words(b) for b in STORY)
    return f'<section class="tell" data-tone="light"><p class="say">{story}</p><p class="say">{words(STORY_END)}</p></section>'

def sail():
    hull=lambda c:art('hull','0 0 700 110',f'<path class="{c}" d="M6 8H694L650 84Q640 102 616 102H92Q66 102 55 84Z"/><path class="c-cream" d="M14 24H686L678 38H22Z"/>')
    items=''.join(f'''<li><a class="ship" href="{url}.html" tabindex="-1" aria-hidden="true"><i class="mast"></i><img src="{pic}.webp" loading="lazy" alt="">{hull('c-ink' if i%2 else 'c-deep')}</a>
<div class="note"><p class="when">{when}</p><h3>{title}</h3><p>{text}</p><a class="more" href="{url}.html">Read about {place or title}</a></div></li>''' for i,(pic,when,title,text,url,place) in enumerate(STOPS))
    coast=ridge(1600,90,[(180,34,150),(420,56,130),(1180,40,170),(1440,54,130)],31,(5,11),7)
    return f'''<section class="sail" id="day" data-tone="light"><div class="pin">
<div class="sky" aria-hidden="true"></div>{stars(9,40,58)}<div class="sol" aria-hidden="true"></div><p class="hour" aria-hidden="true"></p>
{art('coast','0 0 1600 90',f'<path d="{coast}"/>')}
<canvas class="water" aria-hidden="true"></canvas>
<h2 class="sail-title">Sail through a day</h2>
<ol class="log">{items}</ol>
{art('bow','0 0 600 300',BOW)}
</div></section>'''

def chart(counts,pages):
    lines=''.join('<path d="M-3000 %dH5000"/>'%xy(92,la)[1] for la in(11,12,13))
    marks=''.join(f'<text x="{xy(92.27,la)[0]}" y="{xy(92,la)[1]}" dy="-.5em">{la}° N</text>' for la in(11,12,13))
    pieces=''.join(f'<path id="isl-{k}" class="isl" d="{d}"/>' for k,d in land.items())
    shoal=f'<path d="{"".join(land.values())}"/>';towns=''
    for name,lon,lat,port,side in TOWNS:
        x,y=xy(lon,lat);spot=f'<path d="M{x} {y}h.1"/>' # not h0: iPhones draw a line without any length in the wrong size
        towns+=f'<g class="town{" west" if side<0 else ""}" data-port="{port}">{spot*2}<text x="{x}" y="{y}" dx="{.8*side}em" dy=".34em">{name.replace("&","&amp;")}</text></g>'
    ports=''
    for key,piece,name,alias,text,pics,at,span in PORTS:
        x,y=xy(*at);n=counts[key]
        ports+=f'''<li class="port" data-land="{piece}" data-view="{x},{y},{span}"><p class="alias">{alias}</p><h3>{name}</h3><p>{text}</p><a class="btn fill" href="{pages[key]}">See {'all' if n>9 else 'the'} {n} places</a><div class="snaps">{''.join(f'<img src="{i}.webp" loading="lazy" alt="">' for i in pics)}</div></li>'''
    return f'''<section class="chart" id="islands" data-tone="{MAP_TONE}"><div class="edge" aria-hidden="true">{crest(400,20)}</div><div class="pin">
<svg class="sheet" viewBox="-900 0 2700 3500" aria-hidden="true"><g class="grid">{lines}</g><g class="shoal a">{shoal}</g><g class="shoal b">{shoal}</g><g class="land">{pieces}</g><path class="wake" d="{curve(VOYAGE)}"/><g class="names">{marks}{towns}</g><g class="dot"><circle r="9"/><circle r="4"/></g></svg>
<div class="chart-title"><h2>836 islands. Start with these six.</h2><p>Andaman and Nicobar together count 836 islands, islets and rocky outcrops.</p><a class="btn fill" href="destinations.html">Browse all {sum(counts.values())} places</a></div>
<ol class="ports">{ports}</ol>
</div></section>'''

_at=dict(PB=(92.75,11.672),RO=(92.775,11.678),NB=(92.765,11.712),HV=(93.02,12.032),EL=(92.945,12.015),NL=(93.035,11.86),CT=(92.715,11.505),BT=(92.79,12.13))
def route(days):
    """The path a package takes, worked out from its day titles."""
    p=[_at['PB']];here='PB'
    def home():
        nonlocal here
        if here=='NL':p.extend([(92.93,11.76),(92.82,11.69),_at['PB']])
        here='PB'
    for _,title,_,base in days:
        t=title.lower()
        if 'baratang' in t:home();p.extend([(92.7,11.8),(92.68,11.98),(92.735,12.1),_at['BT'],(92.715,12.03),(92.72,11.84),_at['PB']])
        elif 'chidiya' in t:home();p.extend([(92.725,11.59),_at['CT'],(92.74,11.58),_at['PB']])
        elif 'north bay' in t:home();p.extend([_at['RO'],_at['NB'],_at['PB']])
        elif base=='Havelock':
            if here=='PB':p.extend([(92.84,11.78),(92.9,11.95),(92.95,12.06),_at['HV']])
            if 'elephant' in t:p.extend([(92.97,12.065),_at['EL'],(92.97,12.065),_at['HV']])
            here='HV'
        elif 'neil' in t:
            p.extend([(93.09,11.98),(93.085,11.9),_at['NL']]);here='NL'
            if base=='Port Blair':home()
        elif 'ross' in t:home();p.extend([_at['RO'],_at['PB']])
        elif base=='Port Blair':home()
    home()
    return curve(p)

def days(catalog,links):
    tone={5:'dark',6:'light',7:'light'};out=''
    x0,y0=xy(92.5,12.27);x1,y1=xy(93.17,11.42)
    def far(trip): return [k for k,w in(('BT','Baratang'),('CT','Chidiya')) if any(w in d[1] for d in trip['days'])]
    def spot(key,name,dx,dy,hide=False):
        x,y=xy(*_at[key]);return f'<g class="spot" data-stop="{key}"{" hidden" if hide else ""}><path d="M{x} {y}h.1"/><text x="{x}" y="{y}" dx="{dx}em" dy="{dy}em">{name}</text></g>'
    def spots(trip): return spot('PB','Port Blair',.9,.35)+spot('HV','Havelock',.7,-.55)+spot('NL','Neil',1.5,.9)+spot('BT','Baratang',1,-.35,'BT' not in far(trip))+spot('CT','Chidiya Tapu',1,.6,'CT' not in far(trip))
    isles=''.join(f'<use href="#isl-{k}"/>' for k in('south','middle','havelock','neil','lawrence'))
    for n in tone:
        trips=sorted((i for i,x in enumerate(catalog) if len(x['days'])==n),key=lambda i:(catalog[i]['price'] or 10**9))
        rows=''
        for i in trips:
            x=catalog[i];titles=[d[1] for d in x['days']];stops=' '.join(far(x))
            rows+=f'<li><a href="{links[i]}" data-route="{route(x["days"])}" data-stops="{stops}" data-days="{"|".join(titles).replace("&","&amp;")}"><b>{x["name"].replace("&","&amp;")}</b><strong>{x["rate"]}</strong><span>{x["route"]}</span><small>{x["hotel"]}</small></a></li>'
        first=catalog[trips[0]];line=route(first['days'])
        plan=''.join('<li>'+d[1].replace('&','&amp;')+'</li>' for d in first['days'])
        out+=f'''<section class="slab d{n}" id="days-{n}" data-tone="{tone[n]}" aria-label="{n} day trips"><div class="slab-in">
<div class="count"><p class="num" style="--pic:url({first['pic']}.webp)" aria-hidden="true">{n}</p><h3><span class="sr">{n} days, </span><span aria-hidden="true">days, </span>{n-1} nights</h3></div>
<svg class="way" viewBox="{x0} {y0} {x1-x0} {y1-y0}" role="img" aria-label="Route between Port Blair, Havelock and Neil Island"><g class="isles">{isles}</g><mask id="m{n}" maskUnits="userSpaceOnUse" x="0" y="0" width="2000" height="3600"><path class="reveal-line" pathLength="1" d="{line}"/></mask><path class="line" mask="url(#m{n})" d="{line}"/>{spots(first)}</svg>
<div class="trips"><ul class="fares">{rows}</ul><h4>{first['name'].replace('&','&amp;')}, day by day</h4><ol class="plan">{plan}</ol></div></div></section>'''
    return f'''<section class="days" id="trips" data-tone="{MAP_TONE}"><div class="days-head"><h2>How many days have you got?</h2><p>Every trip starts and ends in Port Blair and sails to Havelock and Neil. Rates are per person, from our brochure. Confirm them for your dates.</p></div>
<div class="stack">{out}</div></section>'''

def reef():
    bolts=''.join(f'<i style="--a:{k*30}deg"></i>' for k in range(12))
    return f'''<section class="reef" id="reef" data-tone="light"><div class="pin">
<h2><span>The other half</span> <span>is under water</span></h2>
<div class="hole"><img src="60.webp" loading="lazy" alt="A scuba diver beside a coral reef"></div>
<div class="ring" aria-hidden="true">{bolts}</div>
<div class="reef-note"><p>Dive from the shore, snorkel over coral, or simply float and look down. Ask a registered dive centre which site suits your experience.</p><a class="btn fill" href="experiences.html">See experiences</a></div>
</div></section>'''

def year():
    rays=''.join(f'<button type="button" class="ray r{r}" style="--a:{-82.5+15*i}deg" data-name="{m}" data-title="{h}" data-text="{t}" aria-pressed="{"true" if i==11 else "false"}" aria-label="{m}: {h}"><i></i><span>{m[:3]}</span></button>' for i,(m,r,h,t) in enumerate(MONTHS))
    name,_,verdict,advice=MONTHS[11]
    return f'''<section class="year" id="when" data-tone="light"><div class="edge" aria-hidden="true">{crest(400,20)}</div>
<div class="year-head"><h2>Pick your month</h2><p>The longer the ray, the better the sea for beaches and boats. A guide, not a forecast.</p></div>
<div class="dial" role="group" aria-label="Choose a month">{rays}<div class="disc" aria-live="polite"><h3>{name}</h3><p class="verdict">{verdict}</p><p class="advice">{advice}</p></div></div>
</section>'''

def know():
    return '<section class="know" data-tone="light"><h2>Before you pack</h2><div>'+''.join(f'<details name="know"{" open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i,(q,a) in enumerate(QUESTIONS))+'<a class="more" href="travel-tips.html">Read all travel tips</a></div></section>'

def names_sea(places):
    """A sea made of place names. Each line holds its names twice, so it can slide for ever."""
    r=random.Random(4);pool=[p[0].split(' (')[0].upper() for p in places if len(p[0])<22];r.shuffle(pool)
    lift,step=48,400
    bez=lambda a,b,c,d,t:(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
    arc=[(bez(0,.36*step/2,.64*step/2,step/2,t/40),bez(lift/2,0,0,lift/2,t/40)) for t in range(41)]
    lap=2*sum(math.dist(p,q) for p,q in zip(arc,arc[1:]))
    wave=f'M0 {lift//2}'+''.join('C%d 0 %d 0 %d %dC%d %d %d %d %d %d'%(x+72,x+128,x+200,lift/2,x+272,lift,x+328,lift,x+400,lift/2) for x in range(0,6400,step))
    out=''
    for k in range(4):
        text='';wide=lambda:sum(advance.get(c,.47) for c in text)
        while wide()*58<lap*8:text+=pool.pop()+' • '
        fit=f'textLength="{lap*16:.0f}" lengthAdjust="spacing"'
        out+=f'<div class="names-line n{k}" aria-hidden="true"><svg viewBox="0 -44 6400 86"><path id="tide{k}" d="{wave}" fill="none"/><text font-size="{lap*8/wide():.1f}" {fit}><textPath href="#tide{k}" {fit}>{text.replace("&","&amp;")*2}</textPath></text></svg></div>'
    return out

def stars(seed,count,low):
    """Three layers of stars, small to large, that twinkle one after another."""
    r=random.Random(seed);dots=lambda n,s:''.join('<circle cx="%.1f%%" cy="%.1f%%" r="%s"/>'%(r.uniform(2,98),r.uniform(3,low),s) for _ in range(n))
    return '<div class="stars" aria-hidden="true">'+''.join(f'<svg>{dots(n,s)}</svg>' for n,s in((count//2,1.4),(count//3,2.1),(count//6,3)))+'</div>'

def night(places):
    skyline=ridge(1600,170,[(120,86,170),(420,52,150),(760,24,160),(1130,68,150),(1480,112,170)],77,(9,20),7)
    one=[(l*.955+(4.5 if i>3 else 0),w*.955) for i,(l,w) in enumerate(spread('PACKLIGHT'))]
    word=floating('PACKLIGHT',4,one,spread('PACK',of='LIGHT')+spread('LIGHT'))
    return f'''<section class="night" id="contact" data-tone="dark">{art('skyline','0 0 1600 170',f'<path d="{skyline}"/>',' preserveAspectRatio="xMidYMax slice"')}
{stars(4,46,74)}<div class="moon" aria-hidden="true"></div>
<h2 class="letters"><span class="sr">Pack light</span>{word}</h2>
<div class="tide">{crest(480,16)}{names_sea(places)}<div class="close"><p>Rooms, ferries and entry permits come with every package. Tell us your dates and we’ll take it from there.</p><div class="acts"><a class="btn fill" href="mailto:{EMAIL}?subject=Andaman%20tour%20enquiry">Email GST Tour &amp; Travels</a><a class="btn line" href="planner.html">Plan your trip</a></div></div></div>
</section>'''

def home(places,catalog,links,areas,slug):
    counts={k:sum(p[1]==k for p in places) for k,*_ in areas};pages={k:slug(n)+'.html' for k,n,*_ in areas}
    cheapest='₹{:,}'.format(min(x['price'] for x in catalog if x['price']))
    return rise(cheapest)+tell()+sail()+chart(counts,pages)+days(catalog,links)+reef()+year()+know()+night(places)
