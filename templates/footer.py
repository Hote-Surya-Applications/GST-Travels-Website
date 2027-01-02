"""The end of every page: the logo, how to reach us, all pages, and a ferry that sails to the six islands.
Looks: dist/footer.css. The ferry's trips: dist/footer.js."""
PAGES=[('index','Home'),('destinations','Destinations'),('tours','Tours'),('andaman-itinerary-6-days','Itinerary'),('andaman-trip-cost','Trip cost'),('experiences','Experiences'),('history','History'),('travel-tips','Travel tips')]
# from north to south, as on the map
ISLANDS=[('north-andaman','North','Andaman'),('middle-andaman','Middle','Andaman'),('havelock-island','Havelock','Island'),('neil-island','Neil','Island'),('south-andaman','South','Andaman'),('little-andaman','Little','Andaman')]
FERRY='<svg viewBox="0 0 230 95"><path class="f-white" d="M42 60V40H168L184 60ZM60 40V25H138L148 40Z"/><path class="f-coral" d="M98 25V10h16v15Z"/><path class="f-gold" d="M98 14h16v5H98Z"/><path class="f-ink" d="M52 46h16v8H52zM76 46h16v8H76zM100 46h16v8h-16zM124 46h16v8h-16zM148 46h12l7 8h-19zM68 29h12v6H68zM88 29h12v6H88zM108 29h12v6h-12z"/><path class="f-cream" d="M8 60H222L204 90Q201 95 194 95H36Q29 95 26 89Z"/><path class="f-coral" d="M13 69H217L212 77H17Z"/></svg>'
SHORE='''<svg class="foot-shore" viewBox="0 0 1600 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path class="foot-far" d="M0 240V176C120 150 190 96 300 104S470 170 590 166 780 84 900 92s170 70 290 66 210-92 300-88 80 20 110 30V240Z"/>
<path class="f-gold" d="M1392 92h28v20h-28z"/><path class="f-cream" d="M1386 112h40l12 96h-64z"/><path class="f-coral" d="M1383 134h46l3 24h-52zM1377 182h58l3 24h-64zM1386 92l20-20 20 20z"/><path class="foot-near" d="M0 240V214C160 190 260 214 400 206S700 178 860 200s240 14 330 4 160-24 250-16 110 6 160 0V240Z"/></svg>'''
def footer(phone,call,mail):
    pages=''.join(f'<li><a href="{f}.html">{n}</a></li>' for f,n in PAGES)
    isles=''.join(f'<li><a href="{f}.html"><b>{a}</b> <span>{b}</span></a></li>' for f,a,b in ISLANDS)
    return f'''<footer data-tone="dark"><div class="foot-top"><div class="foot-hello"><a href="index.html" class="brand" aria-label="GST Tour &amp; Travels"><svg viewBox="0 0 261 100" aria-hidden="true"><use href="#mark"/></svg></a><p>Trips of five to seven days in the Andaman Islands. Ask us about dates, prices and ferries.</p><div class="foot-reach"><a class="btn fill" href="tel:{call}">{phone}</a><a class="btn line" href="mailto:{mail}?subject=Andaman%20tour%20enquiry">Email us</a></div></div>
<nav class="foot-pages" aria-label="All pages"><ul>{pages}</ul></nav>
<ul class="foot-extra"><li><button onclick="plan()">My trip</button></li><li><button onclick="directory()">Search places</button></li><li><button onclick="sources()">Sources &amp; photography</button></li></ul></div>
<div class="foot-harbour">{SHORE}<div class="foot-ferry" aria-hidden="true">{FERRY}</div><nav class="foot-sea" aria-label="The six islands"><ul>{isles}</ul><p>© GST Tour &amp; Travels</p></nav></div></footer>'''
