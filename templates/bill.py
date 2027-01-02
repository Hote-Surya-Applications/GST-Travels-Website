# The guide "Andaman trip cost": a bill that comes out of the till while you scroll, all prices in one table, a calculator for your group.
# All package prices come from templates/packages.py. Questions: COST in templates/questions.py. Looks: dist/bill.css. Movement and sums: dist/bill.js.
# FARES and MUSEUMS are official prices. CHECKED says when they were read: look at them again every season (new ferry fares start on 1 April).
from html import escape
from templates.departures import CALL,EMAIL,PHONE
from templates.packages import full
from templates.questions import COST,KEY,SIX_DAYS,ask,rate,words
from templates.trips import COUNT,HIGH,LOW,catalog,money,trip_url
EXAMPLE='6' # the trip on the bill at the top
FARES=[('Deck','₹460','₹460'),('Seat','₹700 to ₹945','₹700 to ₹825'),('Chair','₹970','₹970')]
MUSEUMS=[('Anthropological Museum','₹20','₹50'),('Samudrika museum','₹50, children ₹25','₹100')]
CHECKED='Ferries: [fare list 2026–27](https://dss.andamannicobar.gov.in/docs/press/DSS_Passenger_Fares_2026-27.pdf) of the Directorate of Shipping Services, in force since 1 April 2026, before tax and port charges. Bunks and cabins from Port Blair cost ₹905 to ₹3,460. Museums: [Andaman & Nicobar Tourism](https://tourism.andamannicobar.gov.in/). Checked on 1 January 2027.'

TICK='<svg class="bl-tick" viewBox="0 0 24 20" aria-hidden="true"><path pathLength="1" d="M2 11l7 7L22 2"/></svg><span class="sr">in the price</span>'
days=lambda x:len(x['days'])
price=lambda k:catalog[KEY[k]]['price']
def bill():
    e=escape;j=KEY[EXAMPLE];x=catalog[j];n=days(x)
    lunch=COUNT[sum(x['meals']==full for x in catalog)].lower();ross,bay=(COUNT[sum(w in x['includes'] for x in catalog)].lower() for w in('Ross Island','North Bay'))
    rows=''.join(f'<li class="bl-line"><span>{a}</span><b>{TICK}</b></li>' for a in(f'{n-1} hotel nights, {e(x["hotel"]).replace(" · "," ")}','Breakfast, lunch, dinner','Private A/C vehicle','Ferries between the islands','Boats to Ross and North Bay','Entry permits'))
    more=''.join(f'<li class="bl-line"><span>{a}</span><b>{b}</b></li>' for a,b in(('Flights to Port Blair','extra'),('Water sports','extra'),('Taxes','ask us')))
    order=sorted(range(len(catalog)),key=lambda i:(catalog[i]['price'] or 10**9,catalog[i]['high'],days(catalog[i])))
    def row(i):
        t=catalog[i];a=t['price'];d=' to '.join(money(round(v/days(t))) for v in(a,t['high']) if v)
        cost=f'{t["rate"].replace(" – "," to ")}' if a else 'On request'
        return f'<tr><th scope="row"><a href="{trip_url(i)}">{e(t["name"])}</a></th><td>{days(t)} days</td><td>{e(t["hotel"]).replace(" · "," ")}</td><td>{"All meals" if t["meals"]==full else "Breakfast, dinner"}</td><td class="bl-day">{d and d+"<span> a day</span>"}</td><td class="bl-cost">{cost}</td><td class="bl-do"><button type="button" class="bl-pick more" data-trip="{i}" aria-label="Work it out: {e(t["name"])}">Work it out</button></td></tr>'
    option=lambda i:f'<option value="{i}">{e(catalog[i]["name"])}, {days(catalog[i])} days, {("from " if catalog[i]["high"] else "")+money(catalog[i]["price"]) if catalog[i]["price"] else "on request"}</option>'
    lists=lambda items:''.join(f'<li><h3>{e(a)}</h3><p>{words(b)}</p></li>' for a,b in items)
    inside=[('Hotels',f'Standard, 3-star, 4-star or Star category. Every trip page names its class.'),('Meals',f'Breakfast and dinner on all trips, lunch on {lunch} of the eight.'),('Car','A private A/C vehicle for transfers and sightseeing.'),
     ('Ferries','Private cruises between Port Blair, Havelock and Neil.'),('Boats',f'Ross Island is on {ross} of the ticket lists, North Bay on {bay}.'),('Permits','Entry permits are on every list.')]
    top=[('Flights','To Port Blair and back. Every trip starts and ends at the airport there.'),('Water sports','Scuba diving, sea walking and coral rides. Only the [Andaman Island Escape](6-escape) includes a dive.'),
     ('Lunch','On [Three Island Escape](5), [Neil & Baratang](6-neil) and [Elephant Beach Week](7).'),('Taxes','The brochure does not name them. Ask whether your quote includes them.'),('Museums and jail','Entry tickets are named for one trip only. Ask us about the others.')]
    assert days(catalog[KEY['6-flag']])==n and catalog[KEY['6-flag']]['meals']==x['meals'] and days(catalog[KEY['7']])==days(catalog[KEY['6-neil']])+1,'Read the four reasons again'
    why=[(money(price('6-flag')-price('6')),'for a better hotel',f'Six days with all meals cost {rate("6")} in Standard A/C hotels and {rate("6-flag")} in Star category hotels.'),
     (money(price('7')-price('6-neil')),'for a seventh day',f'[Neil & Baratang](6-neil) takes six days for {rate("6-neil")}. [Elephant Beach Week](7) has a second night on Havelock for {rate("7")}. Both use Standard hotels.'),
     ('Winter','is the busy season','Ferries and hotels fill up from December to February. Book early: we confirm the rate for your dates.'),
     ('Your flight','comes on top','The fare changes with the day you book and the day you fly. Look it up before you choose the trip.')]
    fares=lambda head,body:f'<table><thead><tr>{"".join(f"<th scope=col>{h}</th>" for h in head)}</tr></thead><tbody>{"".join("<tr><th scope=row>"+a+"</th>"+"".join(f"<td><span>{h}: </span>{c}</td>" for h,c in zip(head[1:],b))+"</tr>" for a,*b in body)}</tbody></table>'
    act=f'<a class="btn line" href="tel:{CALL}">{PHONE}</a><a class="btn line" href="mailto:{EMAIL}?subject=Andaman%20tour%20enquiry">Email us</a>'
    span=f'{min(map(days,catalog))} to {max(map(days,catalog))} days'
    return f'''<section class="bl-top" id="bill" data-tone="dark"><div class="pin">
<div class="bl-say"><h1>Andaman trip&nbsp;cost</h1><p>{money(LOW)} to {money(HIGH)} per person for {span}. Hotels, meals, car, ferries and permits are in the price. Flights come on top.</p><div class="bl-acts"><a class="btn fill" href="#calculator">Work out your trip</a><a class="btn line" href="#prices">All eight prices</a></div></div>
<div class="bl-till"><div class="bl-slot"><div class="bl-paper"><div class="bl-head bl-line"><h2>{e(x["name"])}</h2><p>{n} days, {n-1} nights, one person</p></div><ul role="list">{rows}</ul>
<p class="bl-sum bl-line"><span>In total</span><b>{x["rate"]}<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M168 10C96-2 12 8 6 38s70 38 118 35 76-22 68-44S108-2 44 14"/></svg></b></p><ul role="list">{more}</ul></div></div><i class="bl-box" aria-hidden="true"><i></i></i></div></div></section>
<section class="bl-all" id="prices" data-tone="light"><h2>All eight prices</h2><p class="bl-lead">Per person, in rupees, without flights. The lowest price comes first.</p>
<table><thead><tr><th scope="col">Trip</th><th scope="col">Days</th><th scope="col">Hotel</th><th scope="col">Meals</th><th scope="col">Per day</th><th scope="col">Per person</th><th scope="col"><span class="sr">Calculator</span></th></tr></thead><tbody>{"".join(map(row,order))}</tbody></table></section>
<noscript><style>.bl-calc,.bl-do,.bl-acts [href="#calculator"]{{display:none!important}}</style></noscript>
<section class="bl-calc" id="calculator" data-tone="light"><div class="bl-form"><h2>Work out your trip</h2>
<label class="bl-field bl-wide"><span>Trip</span><select id="bl-trip">{"".join(map(option,order))}</select></label>
<div class="bl-field"><span id="bl-who">Travellers</span><div class="bl-step" role="group" aria-labelledby="bl-who"><button type="button" id="bl-less" aria-label="One traveller less">−</button><output id="bl-people">2</output><button type="button" id="bl-plus" aria-label="One traveller more">+</button></div></div>
<label class="bl-field"><span>Flight there and back, per person</span><span class="bl-money"><i>₹</i><input type="number" id="bl-flight" inputmode="numeric" min="0" step="100" placeholder="Your fare"></span></label>
<label class="bl-field"><span>Water sports and shopping, per person</span><span class="bl-money"><i>₹</i><input type="number" id="bl-extra" inputmode="numeric" min="0" step="100" placeholder="Your budget"></span></label></div>
<div class="bl-slip"><h3 id="bl-name">{e(x["name"])}</h3><p id="bl-facts">{n} days</p><ul role="list"><li><span>Package</span><b id="bl-a"></b></li><li><span>Flights</span><b id="bl-b"></b></li><li><span>Extras</span><b id="bl-c"></b></li></ul>
<p class="bl-sum"><span id="bl-for">For 2</span><output id="bl-total" for="bl-trip bl-people bl-flight bl-extra">{money(2*x["price"])}</output></p><p id="bl-each"></p><div class="bl-acts"><button type="button" class="btn fill" id="bl-use">Use this route</button><a class="btn line" id="bl-see" href="{trip_url(j)}">See the days</a></div></div></section>
<section class="bl-in" id="included" data-tone="light"><div><h2>In the price</h2><ul role="list">{lists(inside)}</ul></div><div class="bl-plus"><h2>On top</h2><ul role="list">{lists(top)}</ul></div></section>
<section class="bl-why" id="reasons" data-tone="dark"><h2>What changes the price</h2><ul role="list">{"".join(f'<li><h3><b>{a}</b> {b}</h3><p>{words(c)}</p></li>' for a,b,c in why)}</ul></section>
<section class="bl-own" id="official-prices" data-tone="light"><div class="bl-two"><h2>Official ticket prices</h2><p>For visitors who travel without a package, and for anybody who likes to compare. Our trips use private cruises instead of the government ferry.</p></div>
<div class="bl-two"><div><h3>Government ferry, one way</h3>{fares(("Ticket","Port Blair to Havelock or Neil","Havelock to Neil"),FARES)}</div><div><h3>Museums in Port Blair</h3>{fares(("Museum","Visitors from India","Visitors from abroad"),MUSEUMS)}</div></div><p class="bl-small">{words(CHECKED)}</p></section>
<section class="bl-ask" id="questions" data-tone="dark"><div class="bl-talk"><h2>Questions about the cost</h2><p>Send us your dates and the number of travellers. We reply with the price for your days.</p><div class="bl-acts">{act}</div><p><a class="more" href="tours.html">All Andaman tour packages</a></p><p class="bl-by">Written by GST Tour &amp; Travels. Updated on <time class="updated"></time>.</p></div>{ask(COST,"cost")}</section>
<a class="bl-next" href="{SIX_DAYS}" data-tone="light"><span>Read next</span><b>Six days, day by day</b><span>An itinerary with ferry times and opening hours</span></a>'''
