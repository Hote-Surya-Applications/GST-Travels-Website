# The Tours page: a ferry terminal. The departure board compares the trips, then you ride one of them and watch the days go by outside the window.
# Edit the words here, then run: python build.py. The trips and prices are in templates/packages.py.
# Colours and motion: dist/departures.css, dist/departures.js.
from html import escape
from templates.chart import land,xy
from templates.home import _at,crest,route
from templates.packages import catalog
from templates.questions import SIX_DAYS,TOURS,TRIP_COST,ask,words
from templates.trips import COUNT,HIGH,LOW,ORDER,money,span
EMAIL,PHONE,CALL='gsttravels25@gmail.com','+91 96795 53545','+919679553545'
VIEWS={31:54} # another photo in the window than in packages.py: the last morning shows the souvenir shop
# How many days do you need? Number of days: what such a trip gives you
LENGTH={5:'One night on Havelock, one on Neil and two in Port Blair, with a boat trip to Ross Island. There is no time for Baratang.',
 6:'One day more. Three trips use it for the limestone caves of Baratang, the fourth for a second night on Havelock.',
 7:'All three reach Baratang and the sunset coast of Chidiya Tapu. One adds Elephant Beach, one the museums of Port Blair, one North Bay.'}
FERRY='<svg viewBox="0 0 120 62"><path fill="var(--cream)" d="M24 32V20H88L98 32ZM36 20V10H74L80 20Z"/><path fill="var(--coral)" d="M52 10V1h10v9Z"/><path fill="var(--ink)" d="M31 24h9v5h-9zM45 24h9v5h-9zM59 24h9v5h-9zM73 24h9v5h-9z"/><path fill="var(--button)" stroke="var(--cream)" stroke-width="3" d="M4 32H116L104 52Q102 56 97 56H22Q17 56 15 51Z"/></svg>'

def flaps(text): return '<span class="flaps" aria-hidden="true">'+''.join('<i class="gap"></i>' if c==' ' else f'<i>{escape(c)}</i>' for c in text.upper())+'</span>'
def nights(x): return f'{len(x["days"])} days, {len(x["days"])-1} nights'

def row(i):
    x=catalog[i]
    return f'''<tr data-days="{len(x["days"])}" data-key="{x["key"]}"><th scope="row"><a href="#route-{x["key"]}"><span class="sr">{escape(x["name"])}</span>{flaps(x["name"])}</a></th><td class="c-days">{len(x["days"])} days</td><td class="c-rate">{x["rate"]}</td><td class="c-hotel">{escape(x["hotel"])}</td><td class="c-meals">{x["meals"]}</td></tr>'''

def mapbox(x):
    a,b=xy(92.5,12.27);c,d=xy(93.27,11.42);names=' '.join(t[1] for t in x['days'])
    show=[('PB','Port Blair',-1),('HV','Havelock',1),('NL','Neil',1)]+[s for s,w in((('BT','Baratang',-1),'Baratang'),(('CT','Chidiya Tapu',1),'Chidiya')) if w in names]
    spots=''.join(spot(k,n,s) for k,n,s in show)
    line=route(x['days'])
    return f'<svg class="mapbox" viewBox="{a} {b} {c-a} {d-b}" role="img" aria-label="Map of the route between the islands"><g class="isles">'+''.join(f'<use href="#isl-{k}"/>' for k in('south','middle','havelock','neil','lawrence'))+f'</g><path class="sea-way" pathLength="1" d="{line}"/>{spots}</svg>'
def spot(k,name,side):
    x,y=xy(*_at[k]);end=' text-anchor="end"' if side<0 else ''
    return f'<path class="spot" d="M{x} {y}h.1"/><text x="{x}" y="{y}" dx="{.75*side}em" dy=".34em"{end}>{name}</text>'

def trip(i,links,places,urls):
    x=catalog[i];n=len(x['days']);esc=escape
    fee=f'<b>{x["rate"]}</b> per person' if x['price'] else '<b>Price on request</b>'
    days=''
    for k,(pic,title,text,base) in enumerate(x['days'],1):
        pic=VIEWS.get(pic,pic)
        regional='<span class="regional">'+(places[pic][8] if isinstance(places[pic][8],str) else 'Regional view')+'</span>' if places[pic][8] else ''
        night=f'<p class="sleep">Overnight in {base}</p>' if base else ''
        days+=f'<li><figure><img src="{pic}.webp" alt="" loading="lazy">{regional}</figure><div class="entry"><p class="nth">Day {k}</p><h3>{esc(title)}</h3><p>{esc(text)}</p>{night}<a class="more" href="{urls[pic]}">{esc(places[pic][0])}</a></div></li>'
    other=''.join(f'<a href="#route-{catalog[j]["key"]}">{esc(catalog[j]["name"])}</a>' for j in ORDER if j!=i and len(catalog[j]['days'])==n)
    others=f'<p class="others-line">More {n}-day trips: {other}</p>' if other else ''
    act=lambda:f'<div class="acts"><button type="button" class="btn fill use-route" data-trip="{i}" hidden>Use this route</button><a class="btn line" href="{links[i]}">Full itinerary</a></div>'
    tone='dark' if n==5 else 'light'
    return f'''<section class="trip w{n}" id="route-{x["key"]}" data-key="{x["key"]}" style="--n:{n}">
<div class="trip-head" data-tone="{tone}"><div><p class="long">{nights(x)}</p><h2>{esc(x["name"])}</h2><p class="via">{esc(x["route"])}</p><p class="fee">{fee}</p><p>{esc(x["hotel"])}<br>{x["meals"]}</p>{act()}<details><summary>Inclusions &amp; booking notes</summary><p>{esc(x["includes"])} {esc(x["extra"])}</p>{f"<p>{esc(x['note'])}</p>" if x["note"] else ""}<p>GST Tour &amp; Travels brochure terms. Confirm the current rate, hotel, flights, taxes and ferry schedule before booking.</p></details></div>{mapbox(x)}</div>
<div class="ride" data-tone="{tone}"><div class="pin"><ol class="daylog" role="list">{days}</ol></div></div>
<div class="arrive" data-tone="{tone}"><h2>Is this your trip?</h2><div>{act()}<p><a class="more" href="#compare">Back to the board</a></p>{others}</div></div></section>'''

def gate(n,links):
    """A sign over the gate for all trips with n days."""
    ids=[i for i in ORDER if len(catalog[i]['days'])==n];low,high=span(n)
    trips=''.join(f'<li><a href="{links[i]}"><b>{escape(catalog[i]["name"])}</b><span>{catalog[i]["rate"]}</span></a></li>' for i in ids)
    return f'''<li class="dq-gate w{n}"><h3><span class="sr">{n} days, {n-1} nights</span>{flaps(f"{n} days")}</h3><div class="dq-body"><p class="dq-from"><b>{money(low)}</b>{f" to <b>{money(high)}</b>" if high>low else ""} per person</p><p>{LENGTH[n]}</p><ul>{trips}</ul></div></li>'''

def departures(places,urls,links):
    defs=''.join(f'<path id="isl-{k}" d="{d}"/>' for k,d in land.items() if k in('south','middle','havelock','neil','lawrence'))
    sift='<button type="button" data-days="" aria-pressed="true">All</button>'+''.join(f'<button type="button" data-days="{n}" aria-pressed="false">{n} days</button>' for n in sorted({len(x['days']) for x in catalog}))
    return f'''<svg class="defs" aria-hidden="true"><defs>{defs}</defs></svg>
<section class="hall" data-tone="light"><h1><span class="sr">Andaman tour packages</span>{flaps('Andaman')}{flaps('Tour')}{flaps('Packages')}</h1>
<p class="dq-lead">{COUNT[len(catalog)]} trips of 5 to 7 days for {money(LOW)} to {money(HIGH)} per person, with hotels, meals, ferries and permits. Flights are extra.</p>
<div class="board" id="compare"><div class="board-top"><h2>Which boat is yours?</h2><p class="clock" hidden>Port Blair now <span class="flaps" aria-hidden="true"><i>0</i><i>0</i><i class="gap">:</i><i>0</i><i>0</i></span></p><div class="sift" role="group" aria-label="Show trips by length" hidden>{sift}</div></div>
<table><thead><tr><th scope="col">Trip</th><th scope="col">Length</th><th scope="col">Per person</th><th scope="col">Hotel</th><th scope="col">Meals</th></tr></thead><tbody>{''.join(row(i) for i in ORDER)}</tbody></table></div>
<p class="under">Every trip starts and ends in Port Blair and sails to Havelock and Neil. Press a trip to ride along, or see <a href="#length">how many days you need</a>.</p>
<div class="harbour" aria-hidden="true">{crest(400,13)}<span class="boat">{FERRY}</span>{crest(560,18)}</div></section>
{''.join(trip(i,links,places,urls) for i in ORDER)}
<section class="dq" id="length" data-tone="light"><div class="dq-head"><h2>How many days do you need?</h2><p>{words(f"Five days cover the two beach islands, six add the caves, seven add the south coast. For a plan with ferry times and opening hours, read our [6-day Andaman itinerary]({SIX_DAYS}).")}</p></div>
<ul class="dq-gates" role="list">{''.join(gate(n,links) for n in LENGTH)}</ul></section>
<section class="notes" id="questions" data-tone="dark"><div class="dq-talk"><h2>Questions before you board?</h2><p>Brochure prices are per person. Contact us for current rates, availability and payment terms.</p><div class="acts"><a class="btn fill" href="tel:{CALL}">{PHONE}</a><a class="btn line" href="mailto:{EMAIL}?subject=Andaman%20tour%20enquiry">Email us</a></div><p><a class="more" href="{TRIP_COST}">What a trip costs</a> <a class="more" href="travel-tips.html">Read travel tips</a></p></div>
{ask(TOURS,'tours')}</section>
<template id="ferry">{FERRY}</template><template id="swell">{crest(420,14)}</template>'''
