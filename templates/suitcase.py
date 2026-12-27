# The planner page: a suitcase. Its lid opens on the packed places, then come the trips as luggage tags, the days and the card to send.
# Edit the words here, then run: python build.py. The trips are in templates/packages.py.
# What changes with the visitor's own trip is filled in by dist/suitcase.js. Colours and motion: dist/suitcase.css.
from html import escape
EMAIL,PHONE,CALL='gsttravels25@gmail.com','+91 96795 53545','+919679553545'

# --- Things packed around the edge of the case: name, left and top in % of the lining, width in % of the case, tilt
THINGS=[('hat',1,3,25,-9),('mask',74,2,24,8),('shirt',2,55,21,7),('sandals',79,54,17,-14),('camera',41,73,16,4),('ferry',42,3,15,-3)]
ART={
 'hat':'<svg viewBox="0 0 200 150"><ellipse class="c-gold" cx="100" cy="92" rx="98" ry="46"/><ellipse class="c-peach" cx="100" cy="86" rx="82" ry="34"/><path class="c-gold" d="M50 84C48 38 68 14 100 14s52 24 50 70c-14 15-86 15-100 0Z"/><path class="c-coral" d="M49 68c18 14 84 14 102 0l0 17c-15 15-87 15-102 0Z"/></svg>',
 'mask':'<svg viewBox="0 0 220 160"><path d="M196 8v92c0 34-44 40-58 14" fill="none" stroke="var(--gold)" stroke-width="15" stroke-linecap="round"/><path class="c-coral" d="M189 8h14v30h-14z"/><path class="c-coral" d="M22 30h136c14 0 20 8 20 22v26c0 26-16 42-38 42-20 0-26-22-50-22s-30 22-50 22C18 120 2 104 2 78V52c0-14 6-22 20-22Z"/><path class="c-peach" d="M28 44h124c8 0 11 4 11 11v22c0 17-10 28-24 28-17 0-24-22-49-22s-32 22-49 22c-14 0-24-11-24-28V55c0-7 3-11 11-11Z"/><path d="M36 74l22-20M50 82l30-28" stroke="var(--cream)" stroke-width="7" stroke-linecap="round"/></svg>',
 'shirt':'<svg viewBox="0 0 170 170"><path class="c-coral" d="M48 6 4 40l22 38 16-10v96h86V68l16 10 22-38-44-34-37 26Z"/><path class="c-gold" d="M48 6 85 60 122 6l-14-4-23 28L62 2Z"/><g class="c-gold"><circle cx="64" cy="92" r="9"/><circle cx="106" cy="86" r="9"/><circle cx="66" cy="138" r="9"/><circle cx="108" cy="134" r="9"/><circle cx="32" cy="48" r="7"/><circle cx="138" cy="48" r="7"/></g><path d="M85 62v100" stroke="var(--deep)" stroke-width="4"/></svg>',
 'sandals':'<svg viewBox="0 0 160 170"><g id="sandal"><path class="c-gold" d="M38 4c24 0 32 22 30 48-2 22-6 32-5 58 2 30-6 52-26 52S10 142 12 112c1-24-8-36-8-62C4 24 16 4 38 4Z"/><path d="M36 32C30 52 16 58 12 76M36 32c8 20 22 26 26 44" fill="none" stroke="var(--button)" stroke-width="10" stroke-linecap="round"/></g><use href="#sandal" transform="matrix(-1 0 0 1 156 4)"/></svg>',
 'camera':'<svg viewBox="0 0 180 130"><path class="c-gold" d="M58 20 68 4h44l10 16h40a14 14 0 0 1 14 14v78a14 14 0 0 1-14 14H18a14 14 0 0 1-14-14V34a14 14 0 0 1 14-14Z"/><path class="c-coral" d="M4 44h172v52H4z"/><circle class="c-ink" cx="90" cy="70" r="40"/><circle class="c-peach" cx="90" cy="70" r="27"/><circle class="c-deep" cx="90" cy="70" r="15"/><circle class="c-cream" cx="82" cy="62" r="6"/></svg>',
 'ferry':'<svg viewBox="0 0 180 110"><path class="c-cream" d="M50 18h66l12 24H44zM30 42h116l10 24H26z"/><path class="c-coral" d="M4 64h172l-22 34H24z"/><path class="c-coral" d="M70 2h20v18H70z"/><path d="M42 54h94M58 30h54" stroke="var(--deep)" stroke-width="7" stroke-dasharray="11 9"/></svg>',
}
WHEEL=''.join(f'<i class="wheel w{n}"></i>' for n in(1,2))
PALM='<svg viewBox="0 0 120 120"><circle class="c-gold" cx="60" cy="60" r="59"/><circle class="c-coral" cx="60" cy="60" r="51"/><circle class="c-gold" cx="60" cy="50" r="27"/><path class="c-deep" d="M60 45c2 14 0 30-6 44h10c4-16 4-30 1-45Zm1 0C50 34 38 36 32 46c10-4 20-4 29-1Zm0 0c10-12 23-11 30-1-11-4-20-3-30 1Zm0 0C54 33 44 26 36 28c9 3 17 9 25 17Zm0 0c4-13 14-20 23-19-9 4-16 10-23 19Zm0 0c-8 2-16 9-17 19 5-9 11-14 17-19Zm0 0c9 3 16 10 16 19-4-9-9-14-16-19Z"/><path class="c-cream" d="M12 84q8-8 16 0t16 0 16 0 16 0 16 0 16 0A51 51 0 0 1 12 84Z"/></svg>'

def fields(where):
    """The two questions. They stand on the first screen and on the card, and always show the same answer."""
    count=''.join(f'<option{" selected" if n==2 else ""}>{n}</option>' for n in range(1,31))
    return (f'<label class="fact" for="date-{where}"><span>Arrival date</span><input type="date" id="date-{where}" data-key="date"></label>'
            f'<label class="fact" for="people-{where}"><span>Travellers</span><select id="people-{where}" data-key="people">{count}</select></label>')

def tag(j,x):
    days=len(x['days']);cost=f'<b>{x["rate"]}</b> per person' if x['price'] else '<b>Price on request</b>'
    return f'''<div class="cell"><div class="hang"><label class="tag d{days}"><input type="radio" name="trip" value="{j}"><span class="many"><b>{days}</b> days</span><b class="name">{escape(x["name"])}</b><span class="via">{escape(x["route"])}</span><span class="cost">{cost}<br>{escape(x["hotel"])}</span><span class="chosen" aria-hidden="true">My trip</span></label></div></div>'''

def suitcase(catalog):
    things=''.join(f'<span class="thing" style="left:{x}%;top:{y}%;width:calc(var(--u)*{w});rotate:{r}deg">{ART[n]}</span>' for n,x,y,w,r in THINGS)
    return f'''<section class="case" data-tone="light"><div class="pin">
<h1>My island trip</h1><div class="floor"></div>
<div class="bag" aria-hidden="true"><div class="trunk"><i class="handle"></i>{WHEEL}<div class="lining">{things}<p class="inside"></p></div></div>
<div class="lid"><div class="outer"><i class="strap s1"></i><i class="strap s2"></i><i class="corner k1"></i><i class="corner k2"></i><i class="corner k3"></i><i class="corner k4"></i><div class="stuck"></div><span class="palm">{PALM}</span></div><div class="inner"><i></i></div><i class="latch l1"></i><i class="latch l2"></i></div></div>
<a class="label-tag" href="#choose"><b>My own trip</b><span>Your places, your dates</span></a>
<div class="ask">{fields('top')}<div class="acts"><a class="btn fill" href="#send">Send my trip</a><a class="btn line" href="#choose">Choose a trip</a></div></div>
</div></section>
<section class="packed" id="packed" data-tone="dark"><h2 class="count" id="count">Your saved places</h2><p class="hint">Save places while you look around. They wait here, in this browser.</p><div class="cubes"></div><a class="btn fill" href="destinations.html">Explore places</a></section>
<section class="choose" id="choose" data-tone="light"><div class="intro"><h2 id="choose-title">Choose a trip</h2><p>Eight trips from our brochure, or your own. Rates are per person. <a class="more" href="tours.html#compare">Compare all packages</a></p></div>
<div class="tags" role="radiogroup" aria-labelledby="choose-title">{''.join(tag(j,x) for j,x in enumerate(catalog))}<div class="cell"><div class="hang"><label class="tag mine"><input type="radio" name="trip" value="-1" checked><span class="many"><b>?</b> days</span><b class="name">My own trip</b><span class="via">Your places and your dates</span><span class="cost"><b>Ask us</b><br>We plan it with you</span><span class="chosen" aria-hidden="true">My trip</span></label></div></div></div></section>
<section class="trek" id="days" data-tone="light"><div class="plan-head"><h2>Your own trip</h2><p>Tell us your places and dates, and we plan the days around them.</p></div></section>
<section class="send" id="send" data-tone="dark"><i class="strap s1" aria-hidden="true"></i><i class="strap s2" aria-hidden="true"></i><h2>Send us your trip</h2>
<div class="form-card"><div class="facts">{fields('card')}<div class="answers"></div></div>
<div class="ways"><a class="btn fill" id="mail" href="mailto:{EMAIL}?subject=Andaman%20tour%20enquiry">Draft email enquiry</a><a class="btn line" href="tel:{CALL}">{PHONE}</a><button type="button" class="btn line" id="keep" hidden>Download PDF</button>
<p><a class="more" href="mailto:{EMAIL}">{EMAIL}</a></p><p class="small">Saved in this browser. Confirm brochure rates, flights and availability with GST Tour &amp; Travels before booking. No reservation is made here.</p></div></div></section>
<div class="tally"><p role="status"></p><a class="btn fill" href="#send">Send my trip</a></div>'''
