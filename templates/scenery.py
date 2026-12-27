# Drawn scenery for the home page. Every shape is generated here as an SVG path,
# so it stays sharp at any size and takes its colours from home.css.
import math,random

# All shapes run the same way round, so overlapping leaves never cut holes in each other.
def _turn(p):
    return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))<0
def _poly(p):
    p=p[::-1] if _turn(p) else p
    return 'M'+'L'.join('%.1f %.1f'%q for q in p)+'Z'
def _leaf(a,over,tip,under):
    if _turn([a,over,tip,under]):over,under=under,over
    return 'M%.1f %.1fQ%.1f %.1f %.1f %.1fQ%.1f %.1f %.1f %.1fZ'%(*a,*over,*tip,*under,*a)
def _ball(x,y,r):
    return 'M%.1f %.1fa%.1f %.1f 0 1 1 %.1f 0a%.1f %.1f 0 1 1 -%.1f 0Z'%(x-r,y,r,r,2*r,r,r,2*r)

def _trunk(x,y,tx,ty,foot,top):
    mx,my=x+(tx-x)*.18,y+(ty-y)*.58
    left,right=(x-foot,y),(x+foot*1.35,y)
    return 'M%.1f %.1fQ%.1f %.1f %.1f %.1fL%.1f %.1fQ%.1f %.1f %.1f %.1fZ'%(*left,mx-foot*.7,my,tx-top,ty,tx+top,ty,mx+foot*.8,my,*right)

def sprig(x,y,h,r):
    """A small palm for a far-off skyline."""
    tx,ty=x+r.uniform(-.3,.3)*h,y-h;out=_trunk(x,y+h*.1,tx,ty,h*.035,h*.02)
    for a in(-206,-168,-122,-66,-18,22):
        a=math.radians(a+r.uniform(-9,9));l=h*r.uniform(.46,.62)
        tip=(tx+math.cos(a)*l,ty+math.sin(a)*l*.62+l*.34);mx,my=tx+math.cos(a)*l*.6,ty+math.sin(a)*l*.95
        out+=_leaf((tx,ty),(mx,my-l*.14),tip,(mx,my+l*.16))
    return out

def ridge(width,base,peaks,seed,crown=(9,20),palms=5,tall=2.4):
    """A forest skyline. peaks = [(centre, height, spread)]."""
    r=random.Random(seed)
    top=lambda x:base-sum(p*math.exp(-((x-c)/w)**2) for c,p,w in peaks)
    x,y=0,top(0);d='M0 %.0fL0 %.0f'%(base,y)
    while x<width:
        w=r.uniform(*crown);nx=min(width,x+w);ny=top(nx)+r.uniform(-w,w)*.2
        rad=max(.5,math.hypot(nx-x,ny-y))*r.uniform(.51,.68)
        d+='A%.1f %.1f 0 0 1 %.1f %.1f'%(rad,rad,nx,ny);x,y=nx,ny
    d+='L%d %dZ'%(width,base)
    for k in range(palms):
        x=width*(k+r.uniform(.2,.8))/palms;h=crown[1]*tall*r.uniform(.75,1.25)
        d+=sprig(x,top(x),h,r)
        if r.random()<.55:d+=sprig(x+h*r.uniform(.5,.8),top(x+h*.65),h*r.uniform(.6,.8),r)
    return d

def frond(cx,cy,angle,length,droop,n=12,leaf=.3,seed=1):
    """One palm frond: a curved rib with leaflets on both sides."""
    r=random.Random(seed);a=math.radians(angle)
    ex=cx+math.cos(a)*length;ey=cy+math.sin(a)*length*.86+length*droop
    mx=cx+math.cos(a)*length*.56;my=cy+math.sin(a)*length*.95-length*.1
    P=lambda t:((1-t)**2*cx+2*(1-t)*t*mx+t*t*ex,(1-t)**2*cy+2*(1-t)*t*my+t*t*ey)
    w=length*.013;pts=[P(i/9) for i in range(10)]
    out=_poly([(x,y-w*(1-i/10)) for i,(x,y) in enumerate(pts)]+[(x,y+w*(1-i/10)) for i,(x,y) in reversed(list(enumerate(pts)))])
    for i in range(1,n+1):
        t=.02+.96*i/n;p=P(max(0,t-.045));q=P(min(1,t+.035))
        tx,ty=q[0]-p[0],q[1]-p[1];m=math.hypot(tx,ty) or 1;tx,ty=tx/m,ty/m
        size=length*leaf*(math.sin(math.pi*min(1,.18+.8*t))**.7)*r.uniform(.86,1.1)
        for side in(-1,1):
            nx,ny=-ty*side,tx*side
            dx=tx*.75+nx*.72;dy=ty*.75+ny*.72+(.34 if ny>0 else .16)
            m=math.hypot(dx,dy) or 1
            out+=_poly([p,q,(q[0]+dx/m*size,q[1]+dy/m*size)])
    return out

def palm(x,y,h,lean,seed=1,fronds=9,n=9,spread=.62):
    """A coconut palm standing at (x, y)."""
    r=random.Random(seed);tx,ty=x+lean,y-h;b=h*.014
    out=_trunk(x,y,tx,ty,h*.032,b)
    for k in range(fronds):
        ang=-212+k*(244/(fronds-1))+r.uniform(-7,7)
        out+=frond(tx,ty,ang,h*spread*r.uniform(.86,1.08),.16+.2*abs(math.cos(math.radians(ang))),n,.3,seed*31+k)
    out+=_ball(tx,ty-b*2.5,h*spread*.1)+_ball(tx,ty+b*2,h*spread*.055)
    return out+''.join(_ball(tx+dx*b,ty+dy*b,b*2.1) for dx,dy in((-2.6,2.4),(1.9,3),(-.3,4.6)))

def swell(period,amp,depth,repeats=2):
    """A repeating wave edge with solid water beneath it."""
    d='M0 %d'%amp;q=period/4
    for k in range(repeats):
        x=k*period
        d+='C%.1f 0 %.1f 0 %.1f %.1f'%(x+q*.72,x+q*1.28,x+2*q,amp)
        d+='C%.1f %.1f %.1f %.1f %.1f %.1f'%(x+q*2.72,2*amp,x+q*3.28,2*amp,x+4*q,amp)
    return d+'V%dH0Z'%depth
