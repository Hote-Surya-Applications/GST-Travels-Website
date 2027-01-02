# The guide "Andaman itinerary for 6 days": a wall calendar. Scrolling tears off one sheet after another, every sheet is a day.
# The route is the trip ROUTE from templates/packages.py. Change the words here, then run: python build.py.
# Questions: SIX in templates/questions.py. Looks: dist/sixdays.css. Movement: dist/sixdays.js.
# TIMES says where the ferry times and opening hours come from and when they were checked. Look at them again once a season.
from html import escape
from templates.departures import CALL,EMAIL,PHONE
from templates.home import small
from templates.questions import KEY,SIX,TRIP_COST,ask,rate,words
from templates.trips import ORDER,catalog,trip_url
ROUTE='6-neil'
PICTURE='(max-aspect-ratio:1/1) 62vw, 42vw' # how wide a photo is on the screen
TIMES='Ferry times: [Nautika](https://www.gonautika.com/), a private operator. Opening hours and the road to Baratang: [Andaman & Nicobar Tourism](https://tourism.andamannicobar.gov.in/). Checked on 1 January 2027. Ask again before you travel.'

# photo, what it shows, title, text, facts, then for the table: route, what you see, crossing, night
DAYS=[
 (24,'Cellular Jail in Port Blair','Port Blair and the Cellular Jail','Land before the afternoon if you can. See the [Cellular Jail](@24) in daylight, stop at [Corbyn’s Cove](@27) and come back to the jail for the light and sound show.',
  [('Jail','8:30 am to 5 pm'),('Show','5:30 to 6:30 pm'),('Night','Port Blair')],'Port Blair','Cellular Jail, Corbyn’s Cove, light and sound show','','Port Blair'),
 (55,'Radhanagar Beach on Havelock Island','By ferry to Havelock','Take the morning ferry and leave your bags at the hotel. Walk along the dark rocks of [Kalapathar](@57), then watch the sun go down at [Radhanagar Beach](@55).',
  [('Ferry','about 1 h 30 min'),('Night','Havelock')],'Port Blair to Havelock','Kalapathar Beach, Radhanagar Beach','Ferry, about 1 h 30 min','Havelock'),
 (62,'Laxmanpur Beach on Neil Island','Over to Neil Island','Look at the reef from a glass-bottom boat at [Bharatpur](@61), close to the jetty. In the evening the sun sets over the shell sand of [Laxmanpur](@62).',
  [('Ferry','about 45 min'),('Night','Neil Island')],'Havelock to Neil Island','Bharatpur Beach, Laxmanpur Beach','Ferry, about 45 min','Neil Island'),
 (63,'The Natural Bridge on Neil Island','Natural Bridge and Ross Island','Ask for the hour of low tide, then walk out to the [Natural Bridge](@63) in shoes that grip. Sail back to Port Blair, check in and cross the harbour to the ruins of [Ross Island](@25).',
  [('Ferry','about 1 h 15 min'),('Ross Island','8 am to 4 pm'),('Night','Port Blair')],'Neil Island to Port Blair','Natural Bridge, Ross Island','Ferry, about 1 h 15 min, then a boat of 10 min','Port Blair'),
 (20,'The limestone caves of Baratang','The caves of Baratang','Leave before sunrise. The road crosses the Jarawa Reserve in a convoy: no stops, no photos. Then a boat through the mangroves brings you to the [limestone caves](@20).',
  [('Road','3 to 4 hours each way'),('First convoy','about 6 am'),('Night','Port Blair')],'Port Blair to Baratang and back','Mangrove creek, limestone caves','Road, 3 to 4 hours each way','Port Blair'),
 (54,'Inside the Sagarika Emporium in Port Blair','One last morning','Keep it free. If the flight leaves late enough, see a museum or look for woodwork and spices at the [Sagarika Emporium](@54). Then drive to the airport.',
  [('Museums','closed on Mondays'),('Airport','Veer Savarkar, IXZ')],'Port Blair','A museum or the shops, if the flight allows','Transfer to the airport',''),
]
# One calendar square for a day of any 6-day trip: words and colour (pb Port Blair, sea a boat trip from there, hv Havelock, nl Neil, bt Baratang, go home)
SQUARE={'Port Blair after dark':('Port Blair','pb'),'An evening at Cellular Jail':('Port Blair','pb'),'Dinner on the water':('Port Blair, dinner cruise','pb'),
 'Ross Island & North Bay':('Ross Island, North Bay','sea'),'Across to Ross Island':('Ross Island','sea'),'Flag Point & Corbyn’s Cove':('Flag Point, Corbyn’s Cove','sea'),
 'The beaches of Havelock':('Havelock','hv'),'Candlelight on Havelock':('Havelock, beach dinner','hv'),'Sunset tea':('Havelock, sunset tea','hv'),
 'A day on Neil':('Neil, day visit','nl'),'A night on Neil':('Neil Island','nl'),'Sunset on Neil':('Neil Island','nl'),'Baratang by creek':('Baratang caves','bt'),
 'A last morning in town':('Fly home','go'),'Departure':('Fly home','go')}
# Why this one? By the key of the trip
WHY={'6-neil':'The plan above: one night on each beach island, then the caves.','6':'The lowest price, with all meals. Ross Island and North Bay get a full day, Neil is a day visit.',
 '6-flag':'The same islands in Star category hotels with all meals, and Flag Point instead of Ross Island.','6-escape':'Two nights on Havelock and no Baratang: more beach, less road.'}
NOTES=[
 ('Land early on day 1','The museum in the jail closes at 5 pm. If your flight lands late, keep the jail for the last morning.'),
 ('Book the ferries first','They fill up from December to February. Be at the jetty 45 minutes before a private ferry leaves. Nautika allows 15 kg of luggage.'),
 ('Carry the original ID','Copies are generally not accepted at the checkpoint before Baratang, and the names on the ferry tickets must match.'),
 ('Check the weekday','The Anthropological and Samudrika museums close on Mondays. Several travel guides say the same of the Baratang caves. Ask us before you fix the dates.'),
 ('Know the other names','Tickets may say Sri Vijaya Puram for Port Blair, Swaraj Dweep for Havelock and Shaheed Dweep for Neil.'),
 ('Sleep in Port Blair on day 5','Spend the last night near the airport. Then a cancelled ferry does not cost you the flight home.'),
]

def sixdays():
    e=escape;j=KEY[ROUTE];x=catalog[j]
    assert [d[3] for d in x['days']]==[d[8] for d in DAYS],'The nights here and in packages.py differ'
    facts=lambda f:'<dl class="sd-facts">'+''.join(f'<div{" class=sd-n" if a=="Night" else ""}><dt>{a}</dt><dd>{b}</dd></div>' for a,b in f)+'</dl>'
    days=''.join(f'''<li id="day-{k}"><figure class="sd-sheet"><p class="sd-day"><span aria-hidden="true">Day</span><b aria-hidden="true">{k}</b><i>{"Night: "+d[8] if d[8] else "Fly home"}</i></p><span class="sd-pic"><img {small(d[0],900,PICTURE)} alt="{e(d[1])}" loading="lazy" decoding="async"></span></figure>
<div class="sd-text"><p class="sr">Day {k}</p><h2>{e(d[2])}</h2><p>{words(d[3])}</p>{facts(d[4])}</div></li>''' for k,d in enumerate(DAYS,1))
    plan=''.join(f'<tr><th scope="row"><span class="sr">Day </span>{k}</th><td class="sd-way">{e(d[5])}</td><td>{e(d[6])}</td><td class="sd-go">{e(d[7]) or "<span class=sr>No crossing</span>"}</td><td class="sd-bed">{("<span>Night: </span>"+e(d[8])) if d[8] else "<span class=sr>No night</span>"}</td></tr>' for k,d in enumerate(DAYS,1))
    def week(i):
        t=catalog[i];cost=f'<b>{t["rate"]}</b> per person' if t['price'] else '<b>Price on request</b>'
        cells=''.join(f'<td class="sd-{SQUARE[d[1]][1]}"><span class="sr">Day {k}: </span>{e(SQUARE[d[1]][0])}</td>' for k,d in enumerate(t['days'],1))
        return f'<tr><th scope="row"><a href="{trip_url(i)}">{e(t["name"])}</a><p>{cost}, {e(t["hotel"])}</p><p class="sd-why">{e(WHY[t["key"]])}</p></th>{cells}</tr>'
    six=[j]+[i for i in ORDER if len(catalog[i]['days'])==6 and i!=j]
    notes=''.join(f'<li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a,b in NOTES)
    act=f'<a class="btn line" href="tel:{CALL}">{PHONE}</a><a class="btn line" href="mailto:{EMAIL}?subject=Andaman%20tour%20enquiry">Email us</a>'
    return f'''<section class="sd" id="days" data-tone="light"><div class="pin">
<div class="sd-hello"><h1>Andaman itinerary for 6&nbsp;days</h1><p>In 5 nights and 6 days you see Port Blair, Havelock, Neil Island and the caves of Baratang. You sleep three nights in Port Blair, one on Havelock and one on Neil.</p><div class="sd-acts"><a class="btn fill" href="#day-1">Start day 1</a><a class="btn line" href="#at-a-glance">See it as a table</a></div></div>
<ol class="sd-days" role="list">{days}</ol></div></section>
<section class="sd-plan" id="at-a-glance" data-tone="light"><h2>The plan at a glance</h2><table><thead><tr><th scope="col">Day</th><th scope="col">Route</th><th scope="col">What you see</th><th scope="col">On the way</th><th scope="col">Night</th></tr></thead><tbody>{plan}</tbody></table>
<div class="sd-under"><p>{words(TIMES)}</p><div class="sd-acts"><button type="button" class="btn fill use-route" data-trip="{j}" hidden>Use this route</button><a class="btn line" href="{trip_url(j)}">See this trip, {x["rate"]}</a></div></div></section>
<section class="sd-pick" id="trips" data-tone="light"><div class="sd-head"><h2>Four ways to spend six days</h2><p>Our four six-day packages share Port Blair, Havelock and Neil. What happens around them is the difference.</p></div>
<table><thead><tr><th scope="col"><span class="sr">Trip</span></th>{''.join(f'<th scope="col">Day {k}</th>' for k in range(1,7))}</tr></thead><tbody>{''.join(week(i) for i in six)}</tbody></table></section>
<section class="sd-know" id="notes" data-tone="light"><h2>Before you fix the dates</h2><ul role="list">{notes}</ul></section>
<section class="sd-ask" id="questions" data-tone="dark"><div class="sd-say"><h2>Questions about six days</h2><p>Tell us your dates and we check ferries, hotels and the current price.</p><div class="sd-acts">{act}</div><p><a class="more" href="tours.html">All Andaman tour packages</a></p><p class="sd-by">Written by GST Tour &amp; Travels. Updated on <time class="updated"></time>.</p></div>{ask(SIX,'six')}</section>
<a class="sd-next" href="{TRIP_COST}" data-tone="light"><span>Read next</span><b>What does it cost?</b><span>All prices, and a calculator for your group</span></a>'''
