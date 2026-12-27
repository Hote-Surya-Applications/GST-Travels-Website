# What the PDF itinerary needs: the drawings, the maps and the fonts, written to dist/brochure-data.js.
# The drawings are the ones of the trip pages (templates/panorama.py), turned into the drawing commands of a PDF.
# The layout and the words of the PDF are in dist/brochure.js. Run python build.py after a change here.
import base64,json,math,re
import xml.etree.ElementTree as ET
from pathlib import Path
from templates.chart import land,xy
from templates.departures import VIEWS
from templates.home import _at,route
from templates.packages import catalog
from templates.panorama import FERRY,PLANE,PROPS,SCENES,VAN,hills

def arc(x0,y0,rx,ry,turn,large,sweep,x,y):
    """An SVG arc as Bezier curves."""
    if not rx or not ry or (x0,y0)==(x,y):return [(x0,y0,x,y,x,y)]
    rx,ry=abs(rx),abs(ry);c,s=math.cos(math.radians(turn)),math.sin(math.radians(turn));dx,dy=(x0-x)/2,(y0-y)/2;a,b=c*dx+s*dy,-s*dx+c*dy
    k=(a/rx)**2+(b/ry)**2
    if k>1:rx*=k**.5;ry*=k**.5
    q=max(0,(rx*rx*ry*ry-rx*rx*b*b-ry*ry*a*a)/(rx*rx*b*b+ry*ry*a*a))**.5*(-1 if large==sweep else 1);u,v=q*rx*b/ry,-q*ry*a/rx
    cx,cy=c*u-s*v+(x0+x)/2,s*u+c*v+(y0+y)/2;t0=math.atan2((b-v)/ry,(a-u)/rx);t1=math.atan2((-b-v)/ry,(-a-u)/rx);d=t1-t0
    if sweep and d<0:d+=2*math.pi
    if not sweep and d>0:d-=2*math.pi
    n=max(1,math.ceil(abs(d)/(math.pi/2)-1e-9));e=d/n;h=4/3*math.tan(e/4);out=[]
    at=lambda p,q:(cx+rx*p*c-ry*q*s,cy+rx*p*s+ry*q*c)
    for i in range(n):
        a,b=t0+i*e,t0+(i+1)*e
        out.append((*at(math.cos(a)-h*math.sin(a),math.sin(a)+h*math.cos(a)),*at(math.cos(b)+h*math.sin(b),math.sin(b)-h*math.cos(b)),*at(math.cos(b),math.sin(b))))
    return out

NEED=dict(M=2,L=2,H=1,V=1,C=6,S=4,Q=4,T=2,A=7,Z=0)
def ops(d):
    """An SVG path as PDF path commands: m, l, c and h."""
    out=[];x=y=sx=sy=0;last='';ctrl=(0,0);n=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
    put=lambda k,*v:out.append(' '.join(map(n,v))+' '+k)
    for cmd,body in re.findall(r'([a-zA-Z])([^a-zA-Z]*)',d):
        up=cmd.upper();rel=cmd!=up
        if up=='A': # the two flags may be written without a space
            nums=[float(v) for g in re.findall(r'(-?[\d.]+)[ ,]*(-?[\d.]+)[ ,]*(-?[\d.]+)[ ,]*([01])[ ,]*([01])[ ,]*(-?\d*\.?\d+)[ ,]*(-?\d*\.?\d+)',body) for v in g]
        else:nums=[float(v) for v in re.findall(r'-?\d*\.?\d+',body)]
        if up=='Z':out.append('h');x,y=sx,sy;last='Z';continue
        for i in range(0,len(nums),NEED[up]):
            v=nums[i:i+NEED[up]];ox,oy=(x,y) if rel else (0,0)
            if up=='H':x=v[0]+ox;put('l',x,y)
            elif up=='V':y=v[0]+oy;put('l',x,y)
            elif up=='A':
                ex,ey=v[5]+ox,v[6]+oy
                for b in arc(x,y,v[0],v[1],v[2],int(v[3]),int(v[4]),ex,ey):put('c',*b)
                x,y=ex,ey
            else:
                p=[c+(oy if j%2 else ox) for j,c in enumerate(v)]
                if up=='M':
                    x,y=p;put('l' if i else 'm',x,y)
                    if not i:sx,sy=x,y
                elif up=='L':x,y=p;put('l',x,y)
                elif up in'CS':
                    if up=='S':p=[*((2*x-ctrl[0],2*y-ctrl[1]) if last in('C','S') else (x,y)),*p]
                    put('c',*p);ctrl=(p[2],p[3]);x,y=p[4:]
                else:
                    if up=='T':p=[*((2*x-ctrl[0],2*y-ctrl[1]) if last in('Q','T') else (x,y)),*p]
                    a,b,ex,ey=p;put('c',x+2/3*(a-x),y+2/3*(b-y),ex+2/3*(a-ex),ey+2/3*(b-ey),ex,ey);ctrl=(a,b);x,y=ex,ey
            last=up
    return ' '.join(out)

def draw(svg):
    """The shapes of a drawing: [colour, width of the line or 0 for a filled shape, commands]."""
    out=[]
    def walk(e):
        tag=e.tag.split('}')[-1];g=lambda k:float(e.get(k,0));look=e.get('class','')+' '+e.get('style','')+' '+e.get('fill','')
        if tag=='rect':
            x,y,w,h,r=g('x'),g('y'),g('width'),g('height'),min(g('rx'),g('width')/2,g('height')/2)
            d=f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z' if r else f'M{x} {y}H{x+w}V{y+h}H{x}Z'
        elif tag=='circle':x,y,r=g('cx'),g('cy'),g('r');d=f'M{x-r} {y}A{r} {r} 0 1 1 {x+r} {y}A{r} {r} 0 1 1 {x-r} {y}Z'
        else:d=e.get('d')
        if d:
            colour=(re.search(r'\bc-(\w+)',look) or re.search(r'stroke:var\(--(\w+)',look) or re.search(r'var\(--(\w+)',look) or [0,'ink'])[1];wide=re.search(r'stroke-width:([\d.]+)',look)
            out.append([colour,float(wide[1]) if wide else 0,ops(d)])
        for c in e:walk(c)
    walk(ET.fromstring(svg if svg.startswith('<svg') else f'<svg>{svg}</svg>'));return out

CLOUD='M10 60Q0 40 24 38 26 10 58 16 78-8 106 14 142 4 146 36 172 36 164 60Z'
def data(mark):
    """mark: the logo, the symbol in templates/index.html."""
    art={k:[w,400,draw(s)] for k,(w,s) in PROPS.items()}
    for k,s,w,h in(('plane',PLANE,320,130),('van',VAN,200,104),('ferry',FERRY,260,120)):art[k]=[w,h,draw(s)]
    art['cloud']=[172,60,[['cream',0,ops(CLOUD)]]];art['hills']=[3600,300,[['far',0,ops(re.search(r' d="([^"]+)"',hills())[1])]]]
    # the logo: the window with the island and the name, and the two bands of sea
    letters,north,south=re.findall(r'<path[^>]* d="([^"]+)"',mark);art['mark']=[261,100,[['pen',0,ops(letters)],['leaf',0,ops(north)],['tail',0,ops(south)]]]
    a,b=xy(92.5,12.27);c,d=xy(93.27,11.42)
    maps=[]
    for x in catalog:
        names=' '.join(t[1] for t in x['days'])
        spots=[('PB','Port Blair',-1),('HV','Havelock',1),('NL','Neil',1)]+[s for s,w in((('BT','Baratang',-1),'Baratang'),(('CT','Chidiya Tapu',1),'Chidiya')) if w in names]
        maps.append([ops(route(x['days'])),[[*xy(*_at[k]),n,side] for k,n,side in spots]])
    days={}
    for x in catalog:
        for pic,title,*_ in x['days']:
            sights=[int(w) for w in SCENES[title].split() if w.isdigit()];main=VIEWS.get(pic,pic)
            days[title]=[main if main in sights or not sights else sights[0],sights,SCENES[title].startswith('~')]
    font=lambda f:base64.b64encode(Path('dist',f).read_bytes()).decode()
    return '// Made by build.py from templates/brochure.py: the drawings, maps and fonts of the PDF itinerary\nconst brochureData='+json.dumps(dict(art=art,isles=ops(''.join(land[k] for k in('south','middle','havelock','neil','lawrence'))),box=[a,b,c-a,d-b],maps=maps,days=days,fonts=dict(display=font('londrina.ttf'),text=font('1.ttf'),bold=font('3.ttf'))),ensure_ascii=False,separators=(',',':'))
