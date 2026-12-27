from html import escape
def atlas(places,urls,slug,areas):
    regions=[
      ('North','North','Andaman','Diglipur','Walk the sandbar between Ross and Smith at low tide, or head inland for a forest climb on Saddle Peak.',[0,1,2,6]),
      ('Middle','Middle','Andaman','Rangat · Baratang · Mayabunder','Take a boat through mangrove channels, walk a forest boardwalk and step into the limestone caves of Baratang.',[20,10,17,22]),
      ('South','South','Andaman','Sri Vijaya Puram · Wandoor','Start at the harbour, trace the islands’ history at Cellular Jail and head west to the marine park off Wandoor.',[24,25,47,42]),
      ('Havelock','Havelock','Island','Swaraj Dweep','Spend a morning underwater at Nemo Reef. Save the last light of the day for the long sweep of Radhanagar Beach.',[55,60,59,57]),
      ('Neil','Neil','Island','Shaheed Dweep','Follow the tide from the rock arch at Natural Bridge to the shallows of Bharatpur. Stay overnight for sunrise at Sitapur.',[63,61,64,62]),
      ('Little Andaman','Little','Andaman','Hut Bay','Allow time for the sea crossing to Hut Bay. Beyond the harbour, quiet beaches give way to forest paths and waterfalls.',[67,68,72,70])]
    tabs=[]; chapters=[]
    for key,first,last,base,desc,featured in regions:
        name=first+' '+last
        ids=featured+[j for j,p in enumerate(places) if p[1]==key and j not in featured]
        anchor=slug(name)
        tabs.append(f'<a href="#{anchor}">{name}</a>')
        rows=[]
        for i in ids:
            title,r,b,c=places[i][:4]
            rows.append(f'''<div class="stop" data-place="{i}"><a href="{urls[i]}"><span>{escape(title)}</span><small>{escape(b)} · {c}</small></a><button type="button" aria-label="Save {escape(title)}" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 21 3.8 13A5.6 5.6 0 0 1 12 5.4 5.6 5.6 0 0 1 20.2 13Z"/></svg></button></div>''')
        i=ids[0]
        chapters.append(f'''<section id="{anchor}" class="chapter">
        <a class="vista" href="{urls[i]}"><img src="{i}.webp" alt="" loading="lazy"><span class="photo-credit"><svg><use href="#pin"/></svg><span>{places[i][0]}</span></span></a>
        <div class="listing"><div class="kicker">{base}</div><h2>{first} <em>{last}</em></h2><p>{desc}</p>
        <div class="stops">{''.join(rows)}</div><div class="chapter-end"><button class="more-places" aria-expanded="false">Show all {len(ids)} places</button><a href="{anchor}.html">Region guide</a></div></div></section>''')
    return '''<form class="finder" role="search"><label><svg><use href="#search"/></svg><input type="search" aria-label="Search destinations" placeholder="Search beaches, islands, museums…" id="lookup"></label>
    <select aria-label="Filter by interest" id="interest"><option value="">All interests</option><option>Coast</option><option>Nature</option><option>Adventure</option><option>Heritage</option></select><button class="pill" type="submit">Explore</button></form>
    <div id="places" class="navigator"><div class="region-links">'''+''.join(tabs)+'''</div><button class="edit-filter" aria-label="Change search filters"><svg><use href="#search"/></svg></button><div class="meter"></div></div>
    <div id="guide"><div class="matches" hidden><span role="status"></span><button>Clear filters</button></div>'''+''.join(chapters)+'''</div>
    <aside class="save-note"><div><h2>Make a <em>shortlist</em></h2><p>Tap the heart beside a place to save it to your trip.</p></div><a class="pill" href="planner.html">View my trip</a></aside>'''
