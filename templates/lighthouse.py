# The Travel tips page: a lighthouse at night. The light turns as you scroll and every turn shows one tip. At the end it is morning.
# Change the words here, then run python build.py. Layout: dist/lighthouse.css. Movement: dist/lighthouse.js.
def out(url,name): return f'<a href="{url}" target="_blank" rel="noopener noreferrer">{name}</a>'
SHIPS=out('https://dss.andamannicobar.gov.in/','Directorate of Shipping Services')
TOURISM=out('https://tourism.andamannicobar.gov.in/','Andaman &amp; Nicobar Tourism')

def months():
    good={0,1,2,3,4,9,10,11};bad={5,6,7,8}
    names='January February March April May June July August September October November December'.split()
    cells=''.join(f'<i class="{"fair" if m in good else "wet"}">{n[0]}</i>' for m,n in enumerate(names))
    return f'<div class="months" aria-hidden="true"><div>{cells}</div><p><b class="fair"></b>Start here <b class="wet"></b>Southwest monsoon</p></div>'
def art(shapes): return f'<svg class="art" viewBox="0 0 240 110" aria-hidden="true">{shapes}</svg>'
PLANE=art('<path class="c-coral" d="M14 58 226 26q12-1 12 7t-12 13L62 80q-14 2-22-6Z"/><path class="c-deep" d="M118 58 62 108h24l78-56ZM14 58 2 22h18l26 30ZM112 42 84 8h20l50 28Z"/><path class="c-cream" d="m204 33 22-3q6 0 6 4l-24 5Z"/>')
FERRY=art('<path class="c-deep" d="M6 66h228l-22 34H28Z"/><path class="c-coral" d="M34 38h150l20 28H34Z"/><path class="c-deep" d="M62 16h78l14 22H62ZM84 0h20v16H84Z"/><path class="c-cream" d="M48 46h22v10H48Zm32 0h22v10H80Zm32 0h22v10h-22Zm32 0h22v10h-22ZM72 22h16v9H72Zm24 0h16v9H96Zm24 0h12l5 9h-17Z"/>')
CARD=art('<rect class="c-deep" x="6" y="6" width="164" height="98" rx="10"/><circle class="c-gold" cx="48" cy="42" r="15"/><path class="c-gold" d="M20 86q0-24 28-24t28 24Z"/><path class="c-cream" d="M92 28h60v9H92Zm0 20h60v9H92Zm0 20h38v9H92Z"/><g transform="rotate(9 190 66)"><rect class="c-coral" x="142" y="40" width="92" height="58" rx="8"/><path class="c-cream" d="m166 68 9-8 10 11 20-22 9 8-29 31Z"/></g>')
TREES=art('<path class="c-deep" d="M34 6 4 58h16L2 88h28v18h10V88h28L50 58h14ZM206 6l-30 52h14l-18 30h28v18h10V88h28l-18-30h16Z"/><path class="c-coral" d="M74 44h92v26H74Z"/><path class="c-cream" d="m84 44h16L84 70H74v-10Zm32 0h16l-16 26h-16Zm32 0h16l-16 26h-16Z"/><path class="c-ink" d="M80 70h9v36h-9Zm71 0h9v36h-9Z"/>')
FLAG=art('<path class="c-ink" d="M40 0h8v106h-8Z"/><path class="c-coral" d="M48 6q30-12 56 2t52 0v46q-26 14-52 0t-56 0Z"/><path class="c-deep" d="M0 106q16-26 46-26t48 26Z"/><path class="c-coral" fill-rule="evenodd" d="M196 48a29 29 0 1 0 .1 0Zm0 17a12 12 0 1 1-.1 0Z"/><path class="c-cream" fill-rule="evenodd" d="m189 48h14v17h-14Zm0 41h14v17h-14Zm-22-19h17v14h-17Zm41 0h17v14h-17Z"/>')
PURSE=art('<path class="c-deep" d="M10 30q0-14 14-14h110q12 0 12 12v68q0 10-10 10H22q-12 0-12-12Z"/><path class="c-coral" d="M10 32h142q10 0 10 10v52q0 12-12 12H24q-14 0-14-14Z"/><path class="c-deep" d="M120 56h42v26h-42a13 13 0 0 1 0-26Z"/><circle class="c-gold" cx="126" cy="69" r="5"/><path class="c-deep" d="M187 82h34a11 11 0 0 1 0 22h-34a11 11 0 0 1 0-22Zm7-25h34a11 11 0 0 1 0 22h-34a11 11 0 0 1 0-22Zm-5-25h34a11 11 0 0 1 0 22h-34a11 11 0 0 1 0-22Z"/><path class="c-gold" d="M190 91h28v4h-28Zm7-25h28v4h-28Zm-5-25h28v4h-28Z"/>')

# address on the page, name on the tower, question, answer, drawing, link below, line on the list
TIPS=[
('season','Season','When should I visit?','October through May is a useful starting point for beach and boat trips. The southwest monsoon can disrupt crossings and water activities, especially from June to September. Confirm the forecast and sailing notices even in the drier months.',months(),('planner.html','Choose my dates'),'Forecast and sailing notices checked'),
('arrival','Arrival','How do I reach the islands?',f'Fly to Veer Savarkar International Airport (IXZ) in Sri Vijaya Puram, also listed as Port Blair. Mainland passenger ships take several days and run on published schedules. Check {SHIPS} for current routes and fares.',PLANE,None,'Last night before the flight home is in the capital'),
('ferries','Ferries','Where do I book ferries?',f'Use the {SHIPS} for government ferries or book directly with a licensed private operator on the Havelock and Neil routes. Match ticket names to original ID and check the departure jetty. Return to the capital at least a night before flying. Build in more time after Little Andaman.',FERRY,None,'Names on the ferry tickets match the IDs'),
('permits','Permits','Which documents and permits do I need?',f'Carry original photo ID. International visitors should check passport, visa and area restrictions with Indian authorities before finalising a route. Marine parks, forest trails and some islands require separate permission. Check {TOURISM} and confirm locally.',CARD,None,'Original photo ID packed, permits confirmed'),
('protected','Protected','What should I know about protected areas?','Stay outside tribal reserves and never seek contact, photograph residents or offer food. North Sentinel Island is off limits. Follow official convoy rules on the Andaman Trunk Road, including restrictions on stopping and photography.',TREES,None,'Reserve and convoy rules read by everyone'),
('swimming','Swimming','Where can I swim or snorkel?','Only enter water in designated areas when local staff allow it. Observe warning flags, crocodile notices and closure signs. Avoid creek mouths and mangrove edges. Use authorised operators and flotation equipment. Leave shells, coral and wildlife undisturbed.',FLAG,('experiences.html','See the experiences'),'Authorised operators chosen for the water'),
('budget','Budget','How should I budget?','Price flights and rooms for your dates first. Add each ferry leg per traveller, transfers at both ends, meals, permits, guides and water activities. Ask for cancellation terms and a written list of inclusions. Keep a reserve for a weather delay.',PURSE,('andaman-trip-cost.html','See what a trip costs'),'Money kept back for a weather delay'),
]

HEAD='''<svg class="lamp" viewBox="0 0 200 116" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="c-coral" d="M100 0a5 5 0 0 1 5 5v9q42 6 47 34H48q5-28 47-34V5a5 5 0 0 1 5-5Z"/><path class="glass" d="M56 48h88v46H56Z"/><path class="c-deep" d="M50 46h100v7H50Zm4 7h6v41h-6Zm86 0h6v41h-6Zm-33 0h4v41h-4Zm-18 0h4v41h-4Z"/><path class="c-coral" d="M14 94h172v22H14Z"/><path class="c-deep" d="M14 74h172v5H14Zm0 5h5v15h-5Zm34 0h5v15h-5Zm99 0h5v15h-5Zm34 0h5v15h-5Z"/></svg>'''
BOAT='<svg class="boat" viewBox="0 0 120 50" aria-hidden="true"><path class="c-ink" d="M2 30h116l-14 20H16Z"/><path class="c-cream" d="M20 14h70l10 16H20Z"/><path class="c-coral" d="M36 2h16v12H36Z"/><path class="c-ink" d="M28 19h10v6H28Zm17 0h10v6H45Zm17 0h10v6H62Z"/></svg>'

def lighthouse():
    bands=''.join(f'<a href="#{t[0]}">{t[1]}</a>' for t in TIPS)
    panels=''.join(f'<li class="panel" id="{k}">{pic}<h2>{ask}</h2><p>{say}</p>'+(f'<a class="more" href="{more[0]}">{more[1]}</a>' if more else '')+'</li>' for k,_,ask,say,pic,more,_ in TIPS)
    ready=''.join(f'<li><label><input type="checkbox" value="{t[0]}"><i aria-hidden="true"></i><span>{t[6]}</span></label></li>' for t in TIPS)
    return f'''<section class="night" data-tone="dark"><div class="pin"><div class="stars" aria-hidden="true"></div><div class="glow" aria-hidden="true"></div>
<div class="beam"><div class="panel hello"><h1>Travel tips</h1><p>Seven things to know before you go. The light shows them one by one.</p><a class="btn fill" href="#season">Turn the light</a></div><ol>{panels}</ol></div>
<div class="house">{HEAD}<div class="tower" role="navigation" aria-label="Travel tips">{bands}</div></div>{BOAT}<div class="water" aria-hidden="true"></div></div></section>
<section class="morning" id="ready"><div><h2>Good morning. Ready to go?</h2><p>Tick what is done. Your list stays on this device.</p><p class="count" aria-live="polite"></p><div class="acts"><a class="btn fill" href="planner.html">Plan my trip</a></div></div><ul>{ready}</ul></section>'''
