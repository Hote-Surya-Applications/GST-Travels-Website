from .packages import catalog,facts
def overview(tours,trips,places,urls):
    icons=['<path d="M4 23h32l-6 7H10zM20 5v18M17 8 7 20h10zm6 1 9 11h-9zM3 35q4-3 8 0t8 0 8 0 8 0"/>','<path d="M2 25 13 7l7 10 5-7 13 15H2zM9 15l4 2 3-3M20 25q-16 5 1 6t-2 6M20 17l-3 5"/>','<path d="M5 34h30M8 30h24M10 26V15m7 11V15m6 11V15m7 11V15M4 12 20 4l16 8z"/>']
    links=[]; panels=[]; comparison=[]
    for i in sorted(range(len(catalog)),key=lambda i:len(tours[i][3])):
        name,p,route,days=tours[i]
        n=len(days)
        x=catalog[i]
        key=x['key']
        stops=[(d[1],d[0]) for d in x['days']]
        options=''.join(f'<option value="{y["key"]}" {"selected" if x==y else ""}>{y["name"]} · {y["rate"]}</option>' for y in catalog if len(y['days'])==n)
        picker=f'<label class="picker">Choose a {n}-day package<select>{options}</select></label>' if options.count('<option')>1 else ''
        style=str(n-1)+' nights'
        if len(key)==1:
            links.append(f'<button class="choose" aria-controls="route-{n}" aria-pressed="{str(i==0).lower()}" data-length="{n}"><svg viewBox="0 0 40 40">{icons[n-5]}</svg><span><b>{n} days</b><small>{style}</small></span></button>')
        timeline=[]
        for j,(day,(title,photo)) in enumerate(zip(days,stops),1):
            caption=places[photo][0]
            timeline.append(f'''<li data-photo="{photo}" data-caption="{caption}" data-url="{urls[photo]}">
            <div class="day">Day {j}</div><h3>{title}</h3><p>{day}</p><a href="{urls[photo]}">{places[photo][0]}</a></li>''')
        parts=name.rsplit(' ',1)
        panels.append(f'''<section class="itinerary" id="route-{key}" {'' if i==0 else 'hidden'}>
          {picker}<div class="route-heading"><div><p class="label">{n} days &nbsp; / &nbsp; {n-1} nights</p><h2>{parts[0]} <em>{parts[1]}</em></h2><p class="stops-line">{route}</p>{facts(x)}</div>
          <div class="actions"><button class="pill use-route" data-trip="{i}">Use this route</button><a class="permalink" href="{trips[i]}">Full itinerary</a></div></div>
          <div class="journey"><div class="photo-side"><a class="photograph" href="{urls[p]}"><img src="{p}.webp" alt=""><span class="caption"><svg><use href="#pin"/></svg><span>{places[p][0]}</span></span></a>
          <div class="day-meter"><b>Day 1</b><div><i></i></div><span>{n} days</span></div></div>
          <ol>{''.join(timeline)}</ol></div>
        </section>''')
        comparison.append(f'<tr><th scope="row"><button data-length="{key}">{name}</button><small>{n} days · {n-1} nights</small></th><td data-label="Per person">{x['rate']}</td><td data-label="Hotel">{x['hotel']}</td><td data-label="Meals">{x['meals']}</td></tr>')
    return f'''<div class="route-nav" id="routes"><div>{''.join(links)}<a href="#compare">Compare tours</a></div><div class="track-line"></div></div>
    <div class="tour-content">{''.join(panels)}</div>
    <section id="compare"><p class="label">Tour comparison</p><h2>Which route <em>fits?</em></h2>
    <table><thead><tr><th>Itinerary</th><th>Per person</th><th>Hotel</th><th>Meals</th></tr></thead><tbody>{''.join(comparison)}</tbody></table>
    <p>GST Travels brochure prices are per person. Contact the operator for current rates, availability and payment terms.</p><a href="travel-tips.html">Read travel tips</a></section>'''
