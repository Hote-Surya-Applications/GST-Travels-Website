"""Which trip goes where, worked out from templates/packages.py. Used by the place pages, the Tours page, the trip pages
and the two guides (six days, trip cost)."""
import json,re
from collections import Counter
from pathlib import Path
from templates.packages import catalog
PLACES=json.loads(Path('dist/places.js').read_text(encoding='utf-8').split('=',1)[1])
def slug(t):return re.sub('[^a-z0-9]+','-',t.lower().replace('’','')).strip('-')
# the page of a trip and of a place
trip_url=lambda j:slug(catalog[j]['name'])+'.html'
place_url=lambda i:slug(PLACES[i][0])+'.html'

# The places that are really on the plan of a day, by the title of the day. Numbers: dist/places.js.
# A new day title in packages.py needs a line here. "If time allows" does not count.
STOPS={
'Port Blair after dark':(24,27),'An evening at Cellular Jail':(24,),'Dinner on the water':(24,),'Museums by the sea':(31,30,27),
'Ross Island & North Bay':(25,26),'The beaches of Havelock':(55,57),'Elephant Beach':(56,),'Candlelight on Havelock':(56,),'Sunset tea':(57,55),
'A day on Neil':(61,63),'A night on Neil':(62,61),'Sunset on Neil':(61,62),
'Across to Ross Island':(63,25),'Chidiya Tapu':(63,42),'Flag Point & Corbyn’s Cove':(63,27),
'Baratang by creek':(20,),'Ross Island & Cellular Jail':(25,24),'A last morning in town':(),'Departure':()}
# from the shortest and cheapest trip on
ORDER=sorted(range(len(catalog)),key=lambda i:(len(catalog[i]['days']),catalog[i]['price'] or 10**9))

def visitors(i):
    """The trips that stop at a place, each with its first day there."""
    out=[]
    for j in ORDER:
        day=next((k for k,d in enumerate(catalog[j]['days'],1) if i in STOPS[d[1]]),0)
        if day:out.append((j,day))
    return out
def nights(j):
    """How many nights in which town."""
    return Counter(d[3] for d in catalog[j]['days'] if d[3])
def one_each(fits=lambda j:True):
    """For every length the cheapest trip that fits."""
    best={}
    for j in ORDER:
        if fits(j):best.setdefault(len(catalog[j]['days']),j)
    return list(best.values())
COUNT=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten']
money=lambda v:f'₹{v:,}'
paid=[x for x in catalog if x['price']]
LOW=min(x['price'] for x in paid);HIGH=max(x['high'] or x['price'] for x in paid)
def span(n):
    """The prices of all trips with n days: lowest and highest."""
    of=[x for x in paid if len(x['days'])==n];return min(x['price'] for x in of),max(x['high'] or x['price'] for x in of)
