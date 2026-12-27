def island_gallery(areas,places,slug):
    stories=[
        'Walk the white sand at Radhanagar, then paddle through Govind Nagar’s mangroves.',
        'Watch the sunrise at Sitapur and visit the natural rock bridge at low tide.',
        'Trace the roots of the old settlement on Ross Island and explore the capital’s waterfront.',
        'Follow a shifting sandbar between Ross and Smith, or hike the forests of Saddle Peak.',
        'Travel through Baratang’s mangroves to a cave hung with limestone formations.',
        'From Hut Bay, follow the coast to Butler Bay and the forest trails to White Surf Waterfall.'
    ]
    icons=[
        '<path d="M4 28q4-3 8 0t8 0 8 0 8 0M6 34q4-3 8 0t8 0 8 0M10 24a10 10 0 0 1 20 0M20 3v5M5 10l4 4M35 10l-4 4M2 21h4m28 0h4"/>',
        '<path d="M4 30l4-13 6-7 12-3 7 6 3 17h-9l-2-9-5-3-5 4-2 8zM3 35q4-3 8 0t8 0 8 0 8 0M12 17l5-4 5-1"/>',
        '<path d="M3 34h34M6 34V15h28v19M4 15l16-9 16 9M12 34V23a3 3 0 0 1 6 0v11m4 0V23a3 3 0 0 1 6 0v11M20 6V2"/>',
        '<path d="M2 31L15 9l8 13 5-8 10 17zM10 18l5 2 3-4m5 6-4 6M4 35h32"/><circle cx="27" cy="7" r="3"/>',
        '<path d="M3 26q6-10 15-1l5 5 13-4-7 7H17L8 28l-5 2zM13 21l-1-15 17 13-8 5m-5-13 7 8M9 35l-1 2m9-3-1 3"/>',
        '<path d="M6 34h28M11 34l5-19h8l5 19M13 15h14M16 15V8h8v7M14 8l6-5 6 5M3 10l9 2M28 12l9-2M14 22h12M13 27h14"/>'
    ]
    links=[]
    for j,(k,n,i,s) in enumerate(areas):
        count=sum(p[1]==k for p in places)
        url=slug(n)+'.html'
        pic=[55,63,25,0,20,67][j]
        links.append(f'''<a href="{url}" class="isle{' selected' if j==0 else ''}" aria-label="{n}, {count} places"><img loading="lazy" src="{pic}.webp" alt=""><svg class="motif" viewBox="0 0 40 40" aria-hidden="true">{icons[j]}</svg><span class="spine" aria-hidden="true">{n}</span><span class="story"><small>{s}</small><strong>{n}</strong><span class="summary">{stories[j]}</span><span class="visit">Explore {count} places</span></span></a>''')
    return '<div class="isle-strip">'+''.join(links)+'</div><div class="isle-controls"><button aria-label="Previous region"><svg><use href="#chev"/></svg></button><div class="isle-meter"><i></i></div><button aria-label="Next region"><svg><use href="#chev"/></svg></button></div>'
