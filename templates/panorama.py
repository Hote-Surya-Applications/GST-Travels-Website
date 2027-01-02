# The page of one trip (full itinerary): one long drive through the whole trip. The page moves sideways: a plane lands, a van
# passes signs with the photos, ferries cross the sea and it gets dark at every overnight stop.
# Trips, prices and day texts are in templates/packages.py. SCENES says what stands beside the road on each day.
# Run python build.py after a change. Layout: dist/panorama.css. Movement: dist/panorama.js.
import math
from html import escape as esc
from templates.departures import EMAIL,PHONE,CALL,ORDER,mapbox,nights
from templates.chart import land
from templates.packages import catalog
from templates.place import rows,wide
from templates.questions import SIX_DAYS,TRIPS,TRIP_COST,ask

# By the title of the day: words = the sign with the text, ~ = by boat, a number = the photo and name of a place, the rest are drawings (PROPS)
SCENES={
'Port Blair after dark':'words jail 24 palms 27',
'An evening at Cellular Jail':'words jail 24',
'Dinner on the water':'words jail 24 ~',
'Museums by the sea':'words museum 30 palms 39 27',
'Ross Island & North Bay':'words ~ ruins 25 ~ lamp 26 ~',
'The beaches of Havelock':'~ words palms 55 hut 57',
'Elephant Beach':'words palms 56 hut',
'Candlelight on Havelock':'~ words palms 56 hut',
'Sunset tea':'words palms 57 hut 55',
'A day on Neil':'~ words palms 61 arch 63 ~',
'A night on Neil':'~ words palms 62 hut 61',
'Sunset on Neil':'~ words palms 61 hut 62',
'Across to Ross Island':'words arch 63 ~ town ~ ruins 25 ~',
'Chidiya Tapu':'words arch 63 ~ town tree 42',
'Flag Point & Corbyn’s Cove':'words arch 63 ~ town 39 palms 27',
'Baratang by creek':'words tree mangrove ~ cave 20 ~ mangrove',
'Ross Island & Cellular Jail':'words ~ ruins 25 ~ jail 24',
'A last morning in town':'words museum shop 54',
'Departure':'words jail 24',
}

# --- Drawings. All stand on the ground at y=400 ------------------------------
def f(c,d,more=''): return f'<path class="c-{c}" d="{d}"{more}/>'
def s(c,d,w): return f'<path d="{d}" style="fill:none;stroke:var(--{c});stroke-width:{w};stroke-linecap:round"/>'
def box(c,x,y,w,h,r=0): return f'<rect class="c-{c}" x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'
def arch(c,x,y,w,h): return f(c,f'M{x} {y+h}V{y+w/2}a{w/2} {w/2} 0 0 1 {w} 0V{y+h}Z')
def palm(x,top,lean,size=1):
    tx=x+lean;out=s('deep',f'M{x} 402Q{x+lean*.15} {(400+top)/2} {tx} {top}',11*size)
    for a,l in((-172,120),(-140,112),(-100,88),(-62,100),(-25,118),(8,112)):
        r=math.radians(a);ex,ey=tx+math.cos(r)*l*size,top+math.sin(r)*l*size*.62+34*size;mx,my=tx+math.cos(r)*l*.6*size,top+math.sin(r)*l*.8*size-20*size
        out+=f('coral' if a in(-140,-62,8) else 'button',f'M{tx} {top}Q{mx:.0f} {my-10*size:.0f} {ex:.0f} {ey:.0f}Q{mx:.0f} {my+20*size:.0f} {tx} {top}Z')
    return out+f'<circle class="c-ink" cx="{tx-7}" cy="{top+9}" r="{8*size}"/><circle class="c-ink" cx="{tx+9}" cy="{top+11}" r="{8*size}"/>'
def jail():
    out=box('button',0,206,240,194)+box('button',360,206,240,194)+box('deep',0,196,240,14)+box('deep',360,196,240,14)
    for y in(222,284,346):
        for x in(*range(14,230,38),*range(374,590,38)):out+=arch('ink',x,y,24,44 if y<346 else 54)
    out+=f('coral','M236 400V120H364V400Z')+box('deep',226,108,148,16)+f('coral','M252 108V52H348V108Z')+box('deep',244,42,112,13)+f('deep','M256 42 300 6 344 42Z')+arch('ink',284,62,32,46)
    return out+''.join(arch('ink',x,y,28,52) for y in(142,214) for x in(254,318))+arch('ink',278,310,44,90)
def ruins():
    out=f('button','M0 400V150L26 138 40 160 78 120H190L214 96 250 128H330L352 176 380 190V400Z')
    for x in(38,150,262):out+=arch('ink',x,212,78,188)
    out+=''.join(box('deep',x,y,30,9,2) for x,y in((16,186),(110,150),(134,172),(226,152),(244,186),(350,232),(120,262),(232,300),(20,300)))
    out+=f('deep','M150 118Q120 40 196 22 288-6 300 60 330 104 268 118Z')
    return out+s('deep','M196 112Q170 190 138 230T128 402M216 112Q232 200 246 260T244 402M206 112Q214 180 196 214M252 112Q300 170 344 230T350 402',9)
def rock(): return f('deep','M0 400Q6 270 60 200T190 96Q290 60 372 128T462 286Q480 340 476 400H352Q372 270 300 220T170 262Q122 320 130 400Z')+f('button','M60 200Q110 122 190 96 290 60 372 128 300 104 226 132T96 262Q60 300 40 400H0Q6 270 60 200Z')+s('ink','M396 216Q412 262 410 316M424 262Q432 300 430 352M96 330Q104 290 126 262',7)
def cave():
    out=f('deep','M0 400Q-4 300 58 250T140 120Q220 50 318 96T430 236Q500 290 496 400Z')+f('ink','M112 400Q104 250 196 196T372 256Q400 320 392 400Z')
    for x,y,w,h in((150,226,12,40),(170,206,18,84),(196,196,9,30),(212,188,14,128),(236,184,8,44),(262,184,20,70),(290,190,9,34),(306,196,16,104),(334,212,10,50)):out+=f('button',f'M{x} {y}h{w}L{x+w*.62:.0f} {y+h}q{-w*.12:.1f} 5 {-w*.24:.1f} 0Z')
    return out+''.join(f('button',f'M{x} 400q{w*.42:.0f} -10 {w*.44:.0f} {-h}h{w*.12:.0f}q0 {h-10} {w*.44:.0f} {h}Z') for x,w,h in((140,54,44),(206,38,26),(296,70,66)))+s('gold','M210 398Q250 372 296 398',5)
def mangrove():
    out=''
    for x,h in((110,214),(270,190),(410,222)):
        for d in(-78,-50,-24,24,50,78):out+=s('ink',f'M{x} {h+58}Q{x+d*.9} {h+84} {x+d} 402',8)
        out+=s('ink',f'M{x} {h}V{h+66}',15)
    return out+f('button','M10 214Q-14 150 50 132 60 70 128 84 190 40 232 96 292 58 330 108 400 60 440 112 520 116 506 186 512 236 440 232 380 262 320 232 250 262 200 232 120 268 70 238 24 246 10 214Z')+f('coral','M50 132Q60 70 128 84 190 40 232 96 292 58 330 108 400 60 440 112 390 104 350 144 290 112 240 146 180 96 130 138 86 122 50 132Z')
def tree(): return s('ink','M170 402V210M170 300Q120 270 104 210M170 270Q226 246 240 190',20)+f('ink','M130 402Q160 372 160 320H182Q184 374 214 402Z')+f('button','M22 190Q-10 118 62 90 80 14 164 30 244-6 284 66 356 88 326 170 316 232 236 216 176 252 122 218 44 240 22 190Z')+f('coral','M62 90Q80 14 164 30 244-6 284 66 220 50 190 96 130 66 62 90Z')
def town():
    out=''
    for x,w,y,c,r in((0,120,236,'coral','deep'),(108,130,170,'deep','ink'),(228,116,250,'button','deep'),(334,136,204,'coral','deep')):
        out+=box(c,x,y,w,400-y)+f(r,f'M{x-8} {y+4}L{x+w/2} {y-52} {x+w+8} {y+4}Z')
        for wy in range(y+26,350,58):out+=box('gold',x+20,wy,24,32,3)+box('gold',x+w-44,wy,24,32,3)
    return out
def museum(): return f('deep','M0 190 210 84 420 190Z')+box('button',14,190,392,26)+box('coral',26,216,368,184)+''.join(box('cream',x,216,26,184) for x in(44,116,278,350))+arch('ink',170,252,80,148)+box('deep',0,384,420,16)+f('cream','M150 158q30-34 66-10l26-14-6 28 6 22-28-10q-36 18-64-16Z')
def shop():
    out=box('button',20,196,280,204)+box('ink',44,226,232,96)+box('deep',8,322,304,78)
    for k in range(8):out+=f('cream' if k%2 else 'coral',f'M{40*k} 132H{40*k+40}V206a20 20 0 0 1-40 0Z')
    return out+f('deep','M14 132 40 104H280L306 132Z')+''.join(f'<circle class="c-{c}" cx="{x}" cy="{y}" r="{r}"/>' for c,x,y,r in(('gold',74,300,22),('coral',122,304,18),('cream',168,298,24),('gold',214,306,16),('coral',248,304,18)))
def hut(): return s('ink','M62 402V220M238 402V220',12)+box('button',74,266,152,134)+box('ink',122,300,56,100,4)+f('deep','M0 248Q96 210 150 104 204 210 300 248 150 214 0 248Z')+f('coral','M0 248Q150 206 300 248 L286 266Q150 228 14 266Z')+s('ink','M404 402V214',9)+f('coral','M302 244Q316 164 404 158 492 164 506 244 484 226 462 244 434 224 404 244 374 224 346 244 324 226 302 244Z')+f('cream','M346 244Q352 172 404 158 456 172 462 244 434 224 404 244 374 224 346 244Z')
def lamp(): return ''.join(f('coral' if k%2 else 'cream',f'M{34+k*-3.4:.1f} {110+k*48}H{106+k*3.4:.1f}L{109.4+k*3.4:.1f} {158+k*48 if k<5 else 400}H{30.6-k*3.4:.1f}Z') for k in range(6))+box('deep',22,96,96,16)+box('gold',44,56,52,40)+f('deep','M36 58Q42 22 70 14 98 22 104 58Z')+s('deep','M70 58V96',5)
def hotel():
    out=box('coral',10,150,360,250)+box('deep',0,138,380,16)+box('deep',0,388,380,12)
    for y in(176,250):
        for x in(34,100,166,232,298):out+=box('gold',x,y,46,48,4)+box('deep',x-5,y+48,56,7)
    return out+arch('ink',158,314,64,86)+box('gold',40,326,80,44,4)+box('gold',260,326,80,44,4)
def tower(): return box('button',150,250,430,150)+box('deep',138,238,454,16)+''.join(box('gold',x,280,52,66,4) for x in range(174,540,72))+f('coral','M46 400 58 150H112L124 400Z')+f('deep','M20 92H150L134 154H36Z')+box('gold',34,104,102,28,3)+box('ink',26,80,118,13)+s('ink','M85 80V34',6)
PROPS=dict(jail=(600,jail()),ruins=(380,ruins()),arch=(478,rock()),cave=(496,cave()),mangrove=(516,mangrove()),tree=(336,tree()),town=(480,town()),museum=(420,museum()),shop=(320,shop()),hut=(510,hut()),lamp=(140,lamp()),hotel=(380,hotel()),tower=(592,tower()),
    palms=(420,palm(120,120,44)+palm(260,196,-30,.8)+palm(310,60,40,1.05)))
TALL=dict(jail=43,ruins=36,arch=36,cave=36,mangrove=34,tree=42,town=33,museum=34,shop=27,hut=32,lamp=46,hotel=42,tower=36,palms=46)
def prop(k): w,d=PROPS[k];return f'<svg class="prop {k}" viewBox="0 0 {w} 400" style="--h:{TALL[k]};--r:{w/400:.3f}" aria-hidden="true">{d}</svg>'

PLANE='<svg class="ride plane" viewBox="0 0 320 130" aria-hidden="true"><path class="c-deep" d="M40 56 14 6h30l46 44ZM150 70 96 128h34l92-54Z"/><path class="c-coral" d="M22 52H242q58 4 72 26-14 20-60 20H92Q40 92 22 52Z"/><path class="c-deep" d="M168 54 124 18h28l70 38Z"/><path class="c-cream" d="M262 60q24 4 34 14h-38Zm-160 4h12v12h-12Zm26 0h12v12h-12Zm26 0h12v12h-12Zm26 0h12v12h-12Zm26 0h12v12h-12Zm26 0h12v12h-12Z"/></svg>'
VAN='<svg class="ride van" viewBox="0 0 200 104" aria-hidden="true"><path class="c-coral" d="M8 84V26Q8 10 24 10H128q12 0 20 12l18 26 20 6q8 3 8 12v18Z"/><path class="c-ink" d="M20 22h32v24H20Zm40 0h32v24H60Zm40 0h26q8 0 12 7l11 17h-49Z"/><path class="c-cream" d="M8 56h154v7H8Z"/><path class="c-gold" d="M184 62h10v12h-10Z"/><path class="c-deep" d="M4 78h192v10H4Z"/><g class="wheel"><circle class="c-ink" cx="50" cy="86" r="17"/><path class="c-cream" d="M47 74h6v24h-6ZM38 83h24v6H38Z"/></g><g class="wheel"><circle class="c-ink" cx="150" cy="86" r="17"/><path class="c-cream" d="M147 74h6v24h-6Zm-9 9h24v6h-24Z"/></g></svg>'
FERRY='<svg class="ride ferry" viewBox="0 0 260 120" aria-hidden="true"><path class="c-cream" d="M44 70V44H196l22 26Z"/><path class="c-cream" d="M66 46V24H150l14 22Z"/><path class="c-coral" d="M96 24V4h20v20Z"/><path class="c-ink" d="M56 52h20v10H56Zm30 0h20v10H86Zm30 0h20v10h-20Zm30 0h20v10h-20Zm30 0h16l9 10h-25ZM78 30h14v9H78Zm24 0h14v9h-14Zm24 0h14v9h-14Z"/><path class="c-deep" d="M6 70H254l-28 42q-4 6-12 6H44q-10 0-14-10Z"/><path class="c-gold" d="M12 80H247l-5 8H17Z"/></svg>'

def hills():
    one='q90-120 210-60 110-130 250-20 90-70 180 10 120-90 260 20 90-40 160 40 60-40 140 10Z'
    top='q90-120 210-60t250-20 180 10 260 20 160 40 140 10'
    line='M0 300V170'+''.join('c80-90 150-90 240-20 90-130 200-120 290 0 80-60 150-50 220 10 100-110 210-90 290 10 60-30 110-30 160 0' for _ in range(3))+'V300Z'
    return f'<svg class="hills" viewBox="0 0 3600 300" preserveAspectRatio="none" aria-hidden="true"><path d="{line}"/></svg>'
def clouds():
    one='<path d="M10 60Q0 40 24 38 26 10 58 16 78-8 106 14 142 4 146 36 172 36 164 60Z"/>'
    return '<div class="clouds" aria-hidden="true">'+''.join(f'<svg viewBox="0 0 172 60" style="left:{x}vw;top:{y}svh;--c:{c}">{one}</svg>' for x,y,c in((8,34,11),(47,15,8),(82,27,13),(118,11,9),(158,31,10)))+'</div>'
def waves():
    return '<svg class="waves" viewBox="0 0 2400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30V12'+'q30-24 60 0t60 0'*20+'V30Z"/></svg>'

def itinerary(j,links,places,urls):
    x=catalog[j];days=x['days'];n=len(days);amp=x['name'];lines=rows(amp,9,3.9,3);tall=rows(amp,3.5,3.4,4)
    price=f'<b>{x["rate"]}</b> per person' if x['price'] else '<b>Price on request</b>'
    use=f'<button type="button" class="btn fill use-route" data-trip="{j}" hidden>Use this route</button>'
    def photo(i):
        name,_,base,_,_,_,_,_,regional,*_=places[i]
        return f'<a class="sign shot" href="{urls[i]}"><span class="pic"><img src="{i}.webp" alt="" loading="lazy">{"<span class=regional>"+(regional if isinstance(regional,str) else "Regional view")+"</span>" if regional else ""}</span><b>{esc(name)}</b></a>'
    out=[];afloat=False
    for k,(_,title,text,base) in enumerate(days,1):
        parts=[[]]
        for w in SCENES[title].split():
            if w=='~':parts.append([])
            elif w=='words':parts[-1].append(f'<div class="sign words"><p class="nth">Day {k}</p><h2>{esc(title)}</h2><p>{esc(text)}</p></div>')
            else:parts[-1].append(photo(int(w)) if w.isdigit() else prop(w))
        if base:parts[-1].append(f'<div class="stay"><p>Overnight in {base}</p>{prop("hotel")}</div>')
        html='';count=len(parts)
        for m,p in enumerate(parts):
            if not p:continue # the day starts on the water
            left=m>0;right=m<count-1 or (k<n and SCENES[days[k][1]].startswith('~'))
            html+=('<span class="gap"></span>' if left else '')+f'<div class="ground{" cl" if left else ""}{" cr" if right else ""}">{"".join(p)}</div>'
        out.append(f'<li class="seg" id="day-{k}">{html}</li>')
    title=lambda cls,ls:f'<b class="{cls}" style="--w:{max(map(wide,ls)):.3f};--n:{len(ls)}">'+' '.join(f'<i>{esc(l)}</i>' for l in ls)+'</b>'
    after=ORDER[(ORDER.index(j)+1)%len(ORDER)];y=catalog[after]
    bar='<a href="#start" aria-label="Start of the trip">Start</a>'+''.join(f'<a href="#day-{k}" aria-label="Day {k}">{k}</a>' for k in range(1,n+1))+'<a href="#finish" aria-label="End of the trip">End</a>'
    defs=''.join(f'<path id="isl-{k}" d="{d}"/>' for k,d in land.items() if k in('south','middle','havelock','neil','lawrence'))
    row=lambda a,b:f'<div><dt>{a}</dt><dd>{b}</dd></div>'
    return f'''<svg class="defs" aria-hidden="true"><defs>{defs}</defs></svg>
<section class="drive"><i class="hour" data-tone="light"></i><div class="pin"><div class="stars" aria-hidden="true"></div>{clouds()}{hills()}<div class="sea" aria-hidden="true">{waves()}</div>
<div class="strip"><div class="seg start" id="start"><div class="ground cl0"><div class="hello"><h1 aria-label="{esc(amp)}">{title("wide",lines)}{title("tall",tall)}</h1><p class="sum">{nights(x)}. {esc(x["route"])}.</p><div class="acts"><a class="btn fill" href="#day-1">Start day 1</a><a class="btn line" href="#cost">{x["rate"]}</a></div></div>{prop("tower")}</div></div>
<ol>{''.join(out)}</ol>
<div class="seg finish" id="finish"><div class="ground">{prop("tower")}<div class="sign last"><h2>Is this your trip?</h2><p>{nights(x)}<br>{price}</p><div class="acts">{use}<a class="btn line" href="tours.html#compare">Compare all trips</a></div></div></div></div></div>
<div class="rides" aria-hidden="true">{PLANE}{VAN}{FERRY}</div><div class="miles" role="navigation" aria-label="Days of this trip"><div>{bar}</div></div></div></section>
<section class="cost" id="cost" data-tone="dark"><div><h2>What it costs</h2><p class="fee">{price}</p><dl>{row("Hotels",esc(x["hotel"]))}{row("Meals",x["meals"])}{row("Included",esc(x["includes"]))}{row("Extra",esc(x["extra"]))}{row("Please note",esc(x["note"])) if x["note"] else ""}</dl><p class="terms">GST Tour &amp; Travels brochure terms. Confirm the current rate, hotel, flights, taxes and ferry schedule before booking.</p><div class="acts">{use}<a class="btn line" href="tel:{CALL}">{PHONE}</a><button type="button" class="btn line" id="keep" data-trip="{j}" hidden>Download PDF</button><a class="btn line" href="mailto:{EMAIL}?subject={esc(amp).replace(" ","%20").replace("&amp;","and")}">Email us</a></div></div>{mapbox(x)}</section>
<section class="pq" id="questions" data-tone="light"><div class="pq-say"><h2>Questions about {esc(amp)}</h2><p>More to plan with: <a href="{TRIP_COST}">what an Andaman trip costs</a>, a <a href="{SIX_DAYS}">6-day itinerary</a> with ferry times, and <a href="tours.html">all eight tour packages</a>.</p></div>{ask(TRIPS[x['key']],'trip')}<div class="pq-road" aria-hidden="true">{VAN}</div></section>
<a class="onward" href="{links[after]}" data-tone="light"><span>Next trip</span><b>{esc(y["name"])}</b><span>{nights(y)}</span></a>'''
