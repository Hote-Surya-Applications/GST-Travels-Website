# The six travel posters that open the island pages. Every poster is a stack of layers, drawn 1600 wide and 760 high.
# Colours --a to --h are set for each island in dist/island.css. A layer moves while you scroll: from (x0,y0,s0) to (x1,y1,s1),
# in hundredths of the drawing, so the numbers can be changed here without touching the script.
import math,random
from templates.home import FERRY,glints
from templates.scenery import _ball as ball,frond,palm,ridge,sprig,swell

def smooth(p,closed=True):
    """A soft line through the points."""
    n=len(p);at=(lambda i:p[i%n]) if closed else (lambda i:p[max(0,min(n-1,i))]);d='M%.0f %.0f'%p[0]
    for i in range(n if closed else n-1):
        a,b,c,e=(at(i+j) for j in(-1,0,1,2))
        d+='C%.0f %.0f %.0f %.0f %.0f %.0f'%(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,*c)
    return d+('Z' if closed else '')
def fill(d,c,more=''): return f'<path fill="var(--{c})" d="{d}"{more}/>'
def line(d,c,w,more=''): return f'<path fill="none" stroke="var(--{c})" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" d="{d}"{more}/>'
def disc(x,y,r,c,more=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="var(--{c})"{more}/>'
def put(body,x,y,s=1): return f'<g transform="translate({x} {y}) scale({s})">{body}</g>'
def lay(body,cls='',at='',**move):
    """One layer. move: x1, y1, s1 (where it ends), x0, y0, s0 (where it starts), px and py (shift on tall screens), side (-1 or 1: stays at the
    left or right edge of a wide screen). at: the point it grows from. Wide screens show the drawing from -230 to 1830."""
    style=';'.join(f'--{k}:{v}' for k,v in move.items())+(f';transform-origin:{at}' if at else '')
    return f'<svg class="lay {cls}" style="{style}" viewBox="0 0 1600 760" aria-hidden="true">{body}</svg>'
def wood(x,width,base,peaks,seed,crown=(12,26),palms=4,tall=2.2):
    """A piece of forest skyline that starts at x."""
    return ridge(width,base,peaks,seed,crown,palms,tall),x
def forest(c,x,*a,**k): return put(fill(ridge(*a,**k),c),x,0)
SEA='M-400 {0}H2000V900H-400Z'

DINGHY='<path fill="var(--h)" d="M-86-6H92L74 22Q70 30 60 30H-58Q-68 30-72 22Z"/><path fill="var(--f)" d="M-82 2H88l-4 8H-78Z"/><path fill="none" stroke="var(--h)" stroke-width="5" d="M-44-6V-46M44-6V-46"/><path fill="var(--g)" d="M-62-46Q0-70 62-46V-40H-62Z"/>'

def north():
    # Ross and Smith: two wooded islands. The sandbar between them comes out of the water as the tide falls. Saddle Peak behind
    sun=disc(800,255,215,'a')
    hills=forest('b',-300,2200,352,[(820,205,120),(1080,235,105),(560,120,170),(1380,130,190),(1750,90,200)],4,(7,14),0)
    low=forest('c',-300,2200,352,[(300,70,160),(760,58,150),(1250,84,170),(1760,96,190),(2100,70,120)],9,(8,17),5,2.2)
    sea=fill(SEA.format(350),'d')+put(f'<path fill="var(--a)" d="{glints(3,8,240,560,170)}" stroke="var(--a)" stroke-width="5" stroke-linecap="round"/>',300,366)
    bar=smooth([(560,628),(660,668),(780,696),(890,692),(960,662),(996,622),(1016,588),(1052,560),(1100,548),(1104,556),(1064,576),(1044,606),(1034,644),(1000,694),(916,734),(780,740),(650,708),(556,652)])
    wide=smooth([(520,590),(640,628),(770,656),(872,652),(930,626),(964,590),(990,560),(1040,534),(1110,526),(1140,556),(1100,584),(1080,616),(1070,660),(1032,722),(930,772),(770,778),(620,740),(500,676)])
    shoal=fill(wide,'e')+f'<path class="tide" d="{bar}"/>'+line('M690 700Q790 728 900 716M1002 650Q1012 626 1030 604','e',7)
    def island(c,x,y,w,h,seed,palms):
        beach=smooth([(x-w*.56,y+2),(x-w*.3,y+w*.045),(x,y+w*.062),(x+w*.33,y+w*.04),(x+w*.56,y),(x+w*.3,y-14),(x-w*.3,y-14)])
        return line(beach,'e',44)+fill(beach,'f')+put(fill(ridge(w,h+30,[(w*.36,h*.7,w*.17),(w*.62,h*.82,w*.17),(w*.15,h*.32,w*.1),(w*.86,h*.36,w*.1)],seed,(10,24),palms,2.7),c),x-w/2,y-h-26)
    far=island('g',1175,540,390,120,3,4);near=island('g',400,612,600,190,6,6)
    boat=put(DINGHY,1250,664,1)+line('M1130 706h64M1230 712h90M1350 702h40','f',5)
    edge=f'<g transform="translate(-300 712)">{fill(swell(420,12,200,6),"f")}</g>'
    on='50% 97%'
    return [lay(sun,y1=-9),lay(hills,at='50% 46%',s1=1.24,y1=-4),lay(low,at='50% 46%',s1=1.4,y1=-4),lay(sea,'far',y1=-4)],[lay(far,at=on,s1=1.72),lay(shoal,at=on,s1=1.8),lay(near,at=on,s1=1.95),lay(boat,'bob',at=on,s1=1.8,x1=4,px=-190),lay(edge,y1=9)]

def roots(x,y,side,spread,height,n,w,r):
    """The prop roots of a mangrove, arching out of a trunk into the water."""
    out=''
    for k in range(n):
        t=(k+1)/n;dx=side*spread*t*r.uniform(.85,1.1);top=y-height*(.35+.65*t)*r.uniform(.8,1)
        out+=f'M{x:.0f} {top:.0f}Q{x+dx*.85:.0f} {top-height*.1:.0f} {x+dx:.0f} {y+r.uniform(0,14):.0f}'
    return out

def middle():
    # A boat in a tunnel of mangroves, and stone hanging from the roof of the cave that waits at the end
    out=[]
    def ring(c,rx,top,water,seed,trunks):
        """Leaves above and at both sides of the opening, roots down into the water."""
        r=random.Random(seed);pts=[];n=26
        for k in range(n+1):
            a=math.pi*(1-k/n);pts.append((800+math.cos(a)*rx,water-math.sin(a)*(water-top)))
        d=f'M-700 -500H2300V{water+30}H{pts[-1][0]:.0f}L{pts[-1][0]:.0f} {pts[-1][1]:.0f}'
        for p,q in zip(pts[::-1],pts[::-1][1:]):
            rad=math.dist(p,q)*r.uniform(.52,.66);d+='A%.0f %.0f 0 0 0 %.0f %.0f'%(rad,rad,*q)
        d+=f'V{water+30}H-700Z';arcs=''
        for x,side in trunks:
            for m in(-1,1):
                arcs+=roots(800+m*(rx+x),water+16,-m*side,rx*.34,(water-top)*.42,5,0,r)+roots(800+m*(rx+x),water+16,m*side,rx*.34,(water-top)*.4,4,0,r)
        return fill(d,c)+line(arcs,c,max(5,rx*.022))
    glow=fill('M-400-300H2000V900H-400Z','a')
    water=lambda c,y,rx:fill(f'M-700 {y}H{800-rx}'+''.join(f'q{rx*.05:.0f} {14} 0 28t0 28' for _ in range(8))+f'H-700ZM2300 {y}H{800+rx}'+''.join(f'q{-rx*.05:.0f} {14} 0 28t0 28' for _ in range(8))+'H2300Z',c)
    boat='<path fill="var(--h)" d="M-58 0H58L44 34Q40 40 30 40H-30Q-40 40-44 34Z"/><path fill="var(--f)" d="M-56 6H56l-3 8H-53Z"/><path fill="none" stroke="var(--h)" stroke-width="5" d="M-42 0V-62M42 0V-62"/><path fill="var(--e)" d="M-58-60Q0-92 58-60V-52H-58Z"/><path fill="var(--h)" d="M-16-2c0-20 6-24 16-24s16 4 16 24ZM0-28a10 10 0 1 1 .1 0Z"/>'
    r=random.Random(5)
    def stones(y,sign,reach,seed):
        """Hanging (sign 1) or standing (sign -1) stone: long at the sides, short in the middle, in groups like in a real cave."""
        r=random.Random(seed);d=f'M-300 {y-sign*460}V{y}';x=-300
        while x<1900:
            for k in range(r.randint(2,4)):
                w=r.choice((26,38,54,78,104))*r.uniform(.85,1.2);mid=min(1,abs(x+w/2-800)/820);l=sign*(22+reach*mid**1.5)*(.16+w/96)*r.uniform(.75,1.15)
                d+=f'L{x:.0f} {y}C{x+w*.26:.0f} {y+l*.12:.0f} {x+w*.3:.0f} {y+l*.6:.0f} {x+w*.42:.0f} {y+l:.0f}Q{x+w*.5:.0f} {y+l+sign*w*.16:.0f} {x+w*.58:.0f} {y+l:.0f}C{x+w*.66:.0f} {y+l*.66:.0f} {x+w*.72:.0f} {y+l*.16:.0f} {x+w:.0f} {y}';x+=w
            x+=r.uniform(8,50)
        return d+f'L1900 {y}V{y-sign*460}Z'
    drips=stones(-34,1,440,5);floor=stones(744,-1,300,9)
    back=[lay(glow),lay(ring('b',128,486,606,2,[(18,1)])+water('b',606,84),'zoom',at='50% 80%',s1=2.1),lay(ring('c',228,392,622,3,[(24,1),(110,1)])+water('c',622,150),'zoom',at='50% 80%',s1=2.6),lay(ring('d',360,262,640,8,[(30,1),(150,1)])+water('d',640,260),'zoom',at='50% 80%',s1=3.2),lay(ring('g',590,96,676,11,[(40,1),(170,1)])+water('g',676,450),'zoom',at='50% 80%',s1=4)]
    front=[lay(put(boat,800,634,.92)+line('M708 690h64M790 698h92M842 684h46','a',5,' opacity=".7"'),'bob zoom',at='50% 80%',s1=1.9),lay(fill(floor,'h'),y0=36,y1=1),lay(fill(drips,'h'),y0=-50,y1=3)]
    return back,front

def fish(x,y,s,body,mark,flip=1):
    """A fish with two pale stripes."""
    return put(f'<path fill="var(--{body})" d="M-50 0Q-30-32 6-30Q40-26 54 0Q40 26 6 30Q-30 32-50 0Z"/><path fill="var(--{body})" d="M-44 0L-78-26Q-70 0-78 26ZM-12-28Q4-50 26-40L20-24ZM-8 28Q4 46 20 38L14 24Z"/><path fill="var(--{mark})" d="M14-29.500Q26-28 30-25Q22 0 30 25Q26 28 14 29.500Q6 0 14-29.500ZM-22-24Q-14-28-10-29Q-16 0-10 29Q-16 28-22 24Q-28 0-22-24Z"/><circle cx="40" cy="-7" r="5" fill="var(--h)"/>',x,y,f'{s*flip} {s}')
def coral(x,y,h,seed,w=1):
    """Branching coral, one stroke for every branch."""
    r=random.Random(seed);d=''
    def grow(x,y,a,l,k):
        nonlocal d
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l;d+=f'M{x:.0f} {y:.0f}L{x2:.0f} {y2:.0f}'
        if k:
            for t in((-.5,.42) if r.random()<.75 else (-.62,0,.6)):grow(x2,y2,a+t*w*r.uniform(.7,1.25),l*r.uniform(.66,.84),k-1)
    grow(x,y,-math.pi/2+r.uniform(-.08,.08),h*.3,4);return d

def reef():
    """Nemo Reef, below the beach."""
    r=random.Random(9)
    water=f'<g transform="translate(-400 -34)">{fill(swell(560,17,1500,5),"w1")}</g>'+f'<g transform="translate(-700 170)">{fill(swell(760,22,1500,5),"w2")}</g>'+f'<g transform="translate(-560 400)">{fill(swell(690,26,1500,5),"w3")}</g>'
    rays=''.join(f'<path fill="var(--f)" opacity=".1" d="M{x} -10h{w}l{-w*1.5-150} 780h{-w*2.2}Z"/>' for x,w in((420,60),(640,110),(930,70),(1180,130),(1520,80)))
    back=line(coral(260,770,330,2)+coral(1310,770,300,5)+coral(1010,770,190,8),'w4',17)
    mid=line(coral(120,780,300,12,.8)+coral(1500,780,330,15,.8),'c',15)+line(coral(560,775,170,21,1.1)+coral(1180,775,180,25,1.1),'a',11)
    domes=''.join(f'<path fill="var(--{c})" d="M{x-w} 790Q{x-w} {790-h} {x} {790-h}Q{x+w} {790-h} {x+w} 790Z"/>'+line(''.join(f'M{x-w*.7+k*w*.35:.0f} {786-h*.2:.0f}q{w*.08:.0f}-{h*.3*math.sin((k+1)/5*math.pi)+10:.0f} {w*.22:.0f}-{h*.45*math.sin((k+.9)/5*math.pi)+6:.0f}' for k in range(4)),'w4',6) for x,w,h,c in((380,120,92,'e'),(770,150,70,'b'),(1330,130,84,'e'),(20,120,120,'b'),(1610,120,110,'b'),(-190,130,90,'e'),(1810,130,100,'e')))
    shoal=''.join(put('<path fill="var(--f)" d="M-22 0Q-8-12 10-8Q20-5 24 0Q20 5 10 8Q-8 12-22 0ZM-18 0L-34-10Q-30 0-34 10Z"/>',x,y,s) for x,y,s in((900+k*46+r.uniform(-16,16),214+((k*37)%5)*26+r.uniform(-8,8),r.uniform(.8,1.15)) for k in range(12)))
    bubbles=''.join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="none" stroke="var(--f)" stroke-width="4"/>' for x,y,q in((700,330,9),(716,290,13),(696,244,7),(724,212,10),(1090,560,8),(1104,520,12),(1086,486,6)))
    return lay(water+rays+back,'dive',y0=106,y1=-2)+lay(mid+domes,'dive',y0=124,y1=-1)+lay(f'<g class="swim">{shoal}</g>','dive',y0=112,y1=-2,x0=-14,x1=6,px=-190)+lay(f'<g class="swim">{fish(620,420,1.5,"c","f")}{fish(790,520,.95,"c","f")}</g>'+bubbles,'dive',y0=150,y1=-3,x0=-10,x1=5)

def havelock():
    # The long beach of Radhanagar while the sun goes into the sea
    r=random.Random(3)
    sun=disc(1040,330,236,'a',' opacity=".55"')+disc(1040,330,160,'b')
    head=forest('c',1030,900,412,[(560,84,170),(820,120,120),(250,36,130)],5,(7,15),4,2)
    sea=fill(SEA.format(410),'d')+put(f'<path fill="none" d="{glints(7,12,250,640,300)}" stroke="var(--b)" stroke-width="7" stroke-linecap="round"/>',540,428)
    wood=forest('g',-400,1190,532,[(60,330,170),(330,270,160),(560,200,150),(800,130,150),(1010,62,120)],14,(22,46),0)
    trunks=line(''.join(f'M{x:.0f} {548-.05*(x+300):.0f}v{-l:.0f}' for x,l in((-180+k*34+r.uniform(-9,9),r.uniform(30,74)*(1-k/34)) for k in range(-3,26))),'h',7)
    shore=[(772,486),(742,512),(736,556),(772,612),(866,668),(1010,716),(1230,760),(1500,800)]
    beach='M-400 548C-100 548 300 532 560 508C660 498 720 490 772 486'+smooth(shore,False).replace('M772 486','')+'V900H-400Z'
    wash=smooth(shore,False)
    waves=line(smooth([(800,496),(786,530),(812,584),(890,634),(1040,682),(1260,716),(1600,738),(2000,752)],False),'f',10)+line(smooth([(846,492),(846,530),(890,576),(1000,616),(1180,648),(1420,664),(1700,670),(2000,674)],False),'f',7,' opacity=".75"')+line(smooth([(920,488),(950,520),(1040,550),(1200,574),(1420,586),(1700,590),(2000,592)],False),'f',5,' opacity=".55"')
    sand=line(wash,'e',54)+fill(beach,'f')
    shade=fill(''.join(smooth([(x,y),(x+l*.4,y-7),(x+l,y-3),(x+l*.5,y+11)]) for x,y,l in((-40,590,260),(150,572,210),(330,556,170),(480,540,130),(60,640,300),(300,610,210),(600,526,90))),'e')
    log=line('M388 668l118-20M430 661l-14-22M470 654l10-18','g',13)
    palms=fill(palm(1560,900,560,-60,4,10,12,.5)+palm(1700,900,440,-30,9,10,12,.55),'h')
    return [lay(sun,'sinks',y1=34),lay(head,s1=1.05),lay(sea,'far')],[lay(waves,'wash',x1=-1.5),lay(wood+trunks,x1=-3,s1=1.08,at='0% 70%'),lay(sand+shade+log,s1=1.06,at='0% 90%'),lay(palms,x1=8,s1=1.25,at='100% 100%',side=1,px=-330,py=215),reef()]

def neil():
    # The rock arch of Laxmanpur at low tide: the water runs off, the pools stay behind, and you walk through
    sun=disc(812,590,150,'b')+disc(812,590,96,'a')
    sea=fill(SEA.format(610),'d')+put(f'<path fill="none" d="{glints(5,6,150,340,110)}" stroke="var(--a)" stroke-width="6" stroke-linecap="round"/>',312,622)
    outer=[(120,900),(196,742),(252,640),(300,560),(384,486),(470,430),(590,396),(720,376),(860,368),(1000,384),(1112,420),(1196,486),(1262,566),(1322,660),(1390,750),(1450,900)]
    inner=[(1130,900),(1100,760),(1070,672),(1040,604),(985,540),(906,498),(820,482),(742,500),(676,548),(628,618),(600,690),(560,770),(530,900)]
    arch=smooth(outer,False)+smooth(inner,False).replace('M','L',1)+'Z'
    strata=line('M330 600Q420 520 560 470M300 660Q400 566 600 500M1030 452Q1140 500 1210 600M1080 520Q1170 580 1230 680M430 640Q500 566 590 540M700 424Q850 400 1000 430','e',7)
    bush=put(fill(ridge(760,190,[(372,122,250),(120,16,60),(640,18,60)],21,(16,40),0),'g'),438,276)+fill(sprig(392,474,128,random.Random(4))+sprig(462,424,92,random.Random(8))+sprig(1186,470,134,random.Random(2)),'g')
    flat=fill('M-400 742Q-100 700 180 716Q420 728 620 706Q820 688 1040 712Q1260 734 1480 708Q1720 690 2000 724V900H-400Z','h')
    pools=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="var(--b)"/><ellipse cx="{x+a*.1:.0f}" cy="{y+b*.12:.0f}" rx="{a*.72:.0f}" ry="{b*.62:.0f}" fill="var(--a)"/>' for x,y,a,b in((300,742,92,9),(560,734,60,7),(820,728,120,11),(1100,742,70,8),(1330,736,96,9)))
    tide=f'<g transform="translate(-300 640)">{fill(swell(520,14,320,5),"c")}</g>'+line('M420 690h90M640 706h150M960 694h110M1180 710h70','b',6,' opacity=".6"')
    rock=f'<g transform="translate(812 742) scale(.74 .7) translate(-812 -742)">{fill(arch,"g")+strata+bush}</g>'
    return [lay(sun,s1=1.5,at='50.7% 78%'),lay(sea,'far',s1=1.1)],[lay(rock,'zoom',at='51% 88%',s1=3.1),lay(flat+pools,s1=1.12,y1=2),lay(tide,y1=30)]

def south():
    # Port Blair at night: the lighthouse at North Bay turns its light over the harbour
    r=random.Random(12);stars=''.join(ball(r.uniform(-300,1900),r.uniform(-120,430),r.choice((1.6,2.2,3.2))) for _ in range(140))
    sky=fill(stars,'f');moon=disc(322,262,92,'c')+disc(322,262,66,'f')+disc(348,248,56,'bg')
    beam='<g class="beam"><path fill="url(#beam)" d="M0-7L-1500-190V150L0 7Z"/><path fill="url(#beam2)" d="M0-7L700-90V70L0 7Z"/></g>'
    defs='<defs><linearGradient id="beam" x1="1" x2="0"><stop stop-color="var(--a)" stop-opacity=".85"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient><linearGradient id="beam2"><stop stop-color="var(--a)" stop-opacity=".6"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient></defs>'
    town=forest('d',-300,1500,566,[(260,120,190),(620,86,170),(960,60,150),(1250,34,120)],3,(9,20),6,2.4)
    lights=''.join(ball(x,y,2.6) for x,y in((r.uniform(-120,900),r.uniform(506,560)) for _ in range(90)))
    walls=''.join(f'M{x} {566-h}h{w}V568h-{w}Z' for x,w,h in((60,34,34),(110,52,24),(178,30,46),(236,60,28),(330,40,40),(392,66,22),(486,36,34),(560,54,26),(650,40,20),(726,60,18)))
    sea=fill(SEA.format(564),'b')+f'<path fill="none" d="{"".join(f"M{r.uniform(-100,1000):.0f} {r.uniform(580,640):.0f}v{r.uniform(8,34):.0f}" for _ in range(40))}" stroke="var(--a)" stroke-width="4" stroke-linecap="round" opacity=".55"/>'
    hill=forest('g',1090,900,640,[(330,190,190),(620,140,170),(120,60,110)],17,(16,34),4,1.9)
    tower='<path fill="var(--f)" d="M-25 0L-16-150H16L25 0Z"/><path fill="var(--e)" d="M-23-32L-20.500-70H20.500L23-32ZM-18.500-104L-16.500-138H16.500L18.500-104Z"/><path fill="var(--h)" d="M-26-160H26V-150H-26ZM-15-190H15V-160H-15Z"/><path fill="var(--a)" d="M-11-187H11V-162H-11Z"/><path fill="var(--e)" d="M-19-190Q0-216 19-190Z"/>'
    light=put(tower,1424,470,1.12)
    ferry=put(FERRY,430,556,1.3)+line('M440 690h120M590 698h70M690 688h40','f',5,' opacity=".6"')
    pier=fill('M-400 742H2000V900H-400Z','h')
    return [lay(sky),lay(moon,px=-420),lay(defs+put(beam,1424,276),'light',px=-342,py=96),lay(town+fill(walls,'d')+fill(lights,'a'),x1=-3)],[lay(sea,'far'),lay(light+hill,s1=1.2,x1=4,px=-342,py=96,at='90% 80%'),lay(ferry,'bob zoom',at='36% 84%',x0=-9,x1=13,s1=2.7,y1=5,px=130),lay(pier)]

def little():
    # White Surf Waterfall in its forest. The leaves in front move aside
    r=random.Random(7)
    back=forest('a',-300,2200,470,[(300,150,230),(800,190,250),(1300,170,240),(1850,140,230)],6,(14,30),8,2.4)
    trees=forest('b',-300,2200,600,[(180,290,230),(620,176,190),(1100,120,130),(1560,196,190),(2020,300,230)],13,(18,40),7,2.2)
    wall=fill('M-400 900V560Q-160 520 60 548Q240 570 380 520Q520 470 690 468Q800 452 910 468Q1080 474 1210 524Q1350 572 1540 546Q1760 518 2000 560V900Z','c')
    stone=lambda x,y,w,h,k,seed:fill(smooth([(x+math.cos(a)*w*q,y+math.sin(a)*h*q) for a,q in((t*math.pi/5,random.Random(seed*50+t).uniform(.86,1.1)) for t in range(10))]),k)
    shine=lambda x,y,w,h:line(f'M{x-w*.55:.0f} {y-h*.42:.0f}Q{x-w*.2:.0f} {y-h*.82:.0f} {x+w*.22:.0f} {y-h*.72:.0f}','b',8)
    # every stream: its left and right edge from top to bottom
    streams=[[(744,470),(738,500),(733,532),(728,566)],[(862,470),(868,498),(872,532),(880,566)],[(694,560),(690,604),(684,650)],[(790,560),(787,604),(789,650)],[(822,560),(826,606),(824,648)],[(914,560),(920,602),(926,648)],
             [(638,640),(632,690),(622,760)],[(746,640),(743,692),(746,760)],[(778,640),(780,696),(776,760)],[(858,640),(856,690),(860,760)],[(890,640),(892,694),(888,760)],[(974,640),(980,690),(992,760)]]
    water=''.join(smooth(l,False)+smooth(q[::-1],False).replace('M','L',1)+'Z' for l,q in zip(streams[::2],streams[1::2]))
    shelf=''.join(f'M{x-w} {y}Q{x} {y-h*1.5:.0f} {x+w} {y}Q{x} {y+h*1.5:.0f} {x-w} {y}Z' for x,y,w,h in((803,562,128,14),(804,646,192,17)))
    drops=''
    for k in range(64):
        x=r.uniform(634,972);y=r.uniform(0,150);l=r.uniform(26,64);w=r.uniform(1.6,3.4)
        for n in range(-1,3):drops+=f'M{x:.0f} {430+y+n*150:.0f}q{w:.1f} {l*.7:.0f} 0 {l:.0f}q{-w:.1f} {-l*.3:.0f} 0 {-l:.0f}Z'
    lip='M728 486Q738 462 764 460Q804 456 842 460Q868 462 878 486Z'
    fall=fill(water,'f')+fill(shelf,'f')+fill(lip,'f')+f'<clipPath id="falls"><path d="{water}"/></clipPath><g clip-path="url(#falls)"><path class="flow" fill="var(--i)" d="{drops}"/></g>'+line('M690 566Q803 588 916 566M630 650Q804 676 978 650','i',5)
    behind=stone(590,530,130,74,'d',1)+stone(1010,528,134,72,'d',2)+shine(590,530,130,74)+shine(1010,528,134,72)
    front=stone(806,612,20,34,'e',3)+stone(762,712,17,34,'e',4)+stone(874,710,18,36,'e',5)+stone(480,672,186,96,'e',6)+stone(1126,668,190,98,'e',7)+shine(480,672,186,96)+shine(1126,668,190,98)+stone(668,604,32,40,'d',8)+stone(944,600,34,42,'d',9)+stone(706,480,42,30,'d',12)+stone(900,478,46,32,'d',13)
    pool=fill('M-400 742Q100 706 620 726Q800 712 990 726Q1500 706 2000 742V900H-400Z','f')
    foam=fill(''.join(ball(x,y,q) for x,y,q in((606+22*k,736-9*math.sin(k*.9)**2,r.uniform(15,28)) for k in range(18))),'f')
    leaf=lambda s:''.join(frond(0,0,a,l,.16,18,.3,s+n) for n,(a,l) in enumerate(((-112,430),(-78,520),(-46,560),(-14,500),(14,400))))
    left=fill(leaf(3),'h');right=f'<g transform="scale(-1 1)">{fill(leaf(23),"h")}</g>'
    return [lay(back,s1=1.2,y1=-6),lay(trees,s1=1.5,y1=-4)],[lay(wall+behind+fall+front,'zoom',s1=3.7,at='50% 71%',y1=4),lay(pool+foam,s1=1.7,at='50% 100%',y1=5),lay(put(left,-40,800,1),x1=-26,side=-1,px=318,py=40),lay(put(right,1640,800,1),x1=26,side=1,px=-318,py=40)]

VIEWS=dict(North=north,Middle=middle,Havelock=havelock,Neil=neil,South=south)
VIEWS['Little Andaman']=little
def view(key): return tuple(''.join(p) for p in VIEWS[key]())
