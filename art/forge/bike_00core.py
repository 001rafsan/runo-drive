# Motorcycle parts for the Rafsan Rider forge. Own shapes, no maker's names or badges.
# y points forward, x to the bike's right in Blender space, z up, ground at 0. Metres.
from mathutils.geometry import delaunay_2d_cdt
BIKEMODE=[False]
def outward(ob):
    """Closed solids of a motorcycle always face outwards, whichever way they were drawn."""
    m=ob.data;v=0.
    for p in m.polygons:
        q=[m.vertices[i].co for i in p.vertices]
        for i in range(1,len(q)-1):v+=q[0].dot(q[i].cross(q[i+1]))
    if v<0:m.flip_normals()
    return ob
_loft0,_ext0=loft,extrude
def loft(name,sections,mat,closed=True,smooth_=True,cap=False,rev=False):
    ob=_loft0(name,sections,mat,closed,smooth_,cap,rev);return outward(ob) if BIKEMODE[0] and closed and cap else ob
def extrude(name,poly,at,d0,d1,mat,rev=False,cap=(True,True),bevel=0):
    ob=_ext0(name,poly,at,d0,d1,mat,rev,cap,bevel);return outward(ob) if BIKEMODE[0] and all(cap) else ob
def tps(points,reg=1e-6):
    """Smooth surface value(a,b) through scattered (a,b,value) samples (thin plate spline)."""
    P=np.array([p[:2] for p in points],float);v=np.array([p[2] for p in points],float);n=len(P)
    d=np.linalg.norm(P[:,None]-P[None],axis=2);K=np.where(d>0,d*d*np.log(np.maximum(d,1e-9)),0)+np.eye(n)*reg
    A=np.zeros((n+3,n+3));A[:n,:n]=K;A[:n,n]=1;A[:n,n+1:]=P;A[n,:n]=1;A[n+1:,:n]=P.T
    w=np.linalg.solve(A,np.r_[v,0,0,0])
    def f(a,b):
        r=np.hypot(P[:,0]-a,P[:,1]-b);k=np.where(r>0,r*r*np.log(np.maximum(r,1e-9)),0);return float(k@w[:n]+w[n]+w[n+1]*a+w[n+2]*b)
    return f
def smoothpoly(pts,n=6):
    """Closed outline through points with (y,z) or (y,z,'c') for a hard corner."""
    if lod:n=2
    L=len(pts);out=[]
    for i in range(L):
        p0,p1,p2,p3=(pts[(i+k)%L] for k in (-1,0,1,2));a,b=Vector(p1[:2]),Vector(p2[:2]);l=(b-a).length
        ta=Vector((0,0)) if len(p1)>2 else (b-Vector(p0[:2]));tb=Vector((0,0)) if len(p2)>2 else (Vector(p3[:2])-a)
        ta=ta.normalized()*l if ta.length>1e-6 else (b-a);tb=tb.normalized()*l if tb.length>1e-6 else (b-a)
        if len(p1)>2 and len(p2)>2:out.append(tuple(a));continue
        for t in seq(0,1,n+1)[:-1]:
            h1=2*t**3-3*t*t+1;h2=t**3-2*t*t+t;h3=-2*t**3+3*t*t;h4=t**3-t*t;q=a*h1+ta*h2*.9+b*h3+tb*h4*.9;out.append((q.x,q.y))
    return out
def polydist(p,poly):return min(seg(p,a,b) for a,b in zip(poly,poly[1:]+poly[:1]))
def panel(name,outline,f,mat,sides=(1,-1),step=.02,roll=.006,thick=.012,back=DARK,at=None,wall=None,holes=()):
    """Moulded cover: a 2D outline (y,z) bulged to x=f(y,z), edges rolled in, mirrored left and right."""
    if lod:step*=2.6;roll=max(roll,.008)
    at=at or (lambda y,z,x:(x,y,z))
    outline=densify(outline,step if not lod else step*.4,True);area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(outline,outline[1:]+outline[:1]))
    if area<0:outline=outline[::-1]
    holes=[(h if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(h,h[1:]+h[:1]))<0 else h[::-1]) for h in [densify(h,step,True) for h in holes]]
    rings=[outline]+holes;pts=[];edges=[]
    for r in rings:
        s=len(pts);pts+=r;edges+=[(s+i,s+(i+1)%len(r)) for i in range(len(r))]
    rimn=len(pts)
    extra=[] if lod else [inset(outline,roll*.35),inset(outline,roll)]
    dist=lambda p:min(polydist(p,r) for r in rings)
    for e in extra:pts+=[p for p in e if inside(p,outline) and dist(p)>roll*.2 and all(not inside(p,h) for h in holes)]
    ys=[p[0] for p in outline];zs=[p[1] for p in outline];row=0;z=min(zs)
    while z<max(zs):
        y=min(ys)+(step*.5 if row%2 else 0)
        while y<max(ys):
            if inside((y,z),outline) and dist((y,z))>max(roll*1.7,step*.45) and all(not inside((y,z),h) for h in holes):pts.append((y,z))
            y+=step
        z+=step*.866;row+=1
    v2,_,tri,ov,_,_=delaunay_2d_cdt([Vector(p) for p in pts],edges,[],1,1e-6)
    v2=[tuple(v) for v in v2]
    tri=[t for t in tri if inside(tuple(sum(v2[i][k] for i in t)/3 for k in (0,1)),outline) and all(not inside(tuple(sum(v2[i][k] for i in t)/3 for k in (0,1)),h) for h in holes)]
    ds=[dist(p) for p in v2];X=[]
    for p,d in zip(v2,ds):
        t=clamp(1-d/roll);X.append(f(*p)-roll*(1-sqrt(max(0,1-t*t)))*.9)
    obs=[]
    for s in sides:
        vs=[at(p[0],p[1],s*x) for p,x in zip(v2,X)]
        fc=[tuple(t) if s>0 else tuple(t)[::-1] for t in tri]
        # outward normal check on the first big face
        ob=mesh(name,vs,fc,mat);obs.append(ob)
        if back is not None and not lod:
            vb=[at(p[0],p[1],s*(x-thick)) for p,x in zip(v2,X)];mesh(name+' back',vb,[f_[::-1] for f_ in fc],back)
        for r in rings:
            idx=[min(range(len(v2)),key=lambda i:(v2[i][0]-p[0])**2+(v2[i][1]-p[1])**2) for p in r]
            w=[];g=[];n=len(idx)
            for i in idx:w+=[at(v2[i][0],v2[i][1],s*X[i]),at(v2[i][0],v2[i][1],s*(X[i]-thick))]
            for k in range(n):
                q=(k+1)%n;q_=(2*k,2*q,2*q+1,2*k+1);g.append(q_ if s<0 else q_[::-1])
            mesh(name+' edge',w,g,mat if wall is None else wall)
    return obs
def hull(name,keys,mat,n=30,ny=26,mod=None,caps=True,y0=None,y1=None,arc=(0,1)):
    """Body of revolution-like shell along y. keys: (y,half width,z top,z belt,z bottom,e top,e bottom)."""
    keys=sorted(keys);ch=lambda i:[(k[0],k[i]) for k in keys];C=[ch(i) for i in range(1,7)]
    Y=seq(keys[0][0] if y0 is None else y0,keys[-1][0] if y1 is None else y1,N(ny,7));A=seq(tau*arc[0],tau*arc[1],N(n,10)+1)
    closed=arc==(0,1)
    if closed:A=A[:-1]
    secs=[]
    for y in Y:
        w,zt,zc,zb,eu,el=(curve(y,c) for c in C);ring=[]
        for a in A:
            c,s=cos(a),sin(a);e=eu if s>=0 else el
            x=w*sign(c)*abs(c)**e;z=zc+(zt-zc)*abs(s)**e if s>=0 else zc-(zc-zb)*abs(s)**e
            p=(x,y,z);ring.append(mod(*p) if mod else p)
        secs.append(ring)
    return loft(name,secs,mat,closed,True,caps and closed,True)
def sweep(name,path,section,mat,up=(0,0,1),scale=None,cap=True,smooth_=True):
    """Sweep a 2D section (a sideways, b up) along 3D points."""
    P=[Vector(p) for p in path];L=len(P);up=Vector(up);secs=[]
    for i,p in enumerate(P):
        t=(P[min(L-1,i+1)]-P[max(0,i-1)]).normalized();x=t.cross(up).normalized();y=x.cross(t).normalized();k=scale(i/(L-1)) if scale else (1,1)
        secs.append([tuple(p+x*a*k[0]+y*b*k[1]) for a,b in section])
    return loft(name,secs,mat,True,smooth_,cap,True)
def rrect(w,h,r=.3,n=5):
    """Rounded rectangle section, half sizes w,h, corner share r."""
    n=2 if lod else n;k=min(w,h)*r*2 if r<=.5 else min(w,h);k=min(k,w,h);out=[]
    for cx,cy,a0 in ((w-k,h-k,0),(-(w-k),h-k,pi/2),(-(w-k),-(h-k),pi),(w-k,-(h-k),1.5*pi)):
        for a in seq(a0,a0+pi/2,n):out.append((cx+k*cos(a),cy+k*sin(a)))
    return out
def bend(pts,n=5,loop=False):return [tuple(p) for p in curvepoints([tuple(p) for p in pts],1 if lod else n,loop)]
def bolt(c,r=.006,axis='x',s=1,mat=STEEL):
    if lod:return
    x,y,z=c
    if axis=='x':lathe('B Bolt',c,'x',[(-.004*s,r),(.003*s,r),(.004*s,r*.8),(.004*s,.0002)],mat,6,rev=s<0)
    else:lathe('B Bolt',c,axis,[(-.004,r),(.003,r),(.004,r*.8),(.004,.0002)],mat,6)
def disc(name,c,x0,x1,r,mat,edge=.004,n=28,dome=0,r0=0):
    """Round cover facing outwards along x (x1 further out than x0)."""
    s=sign(x1-x0);e=edge
    if r0:lathe(name,(0,c[0],c[1]),'x',[(x0,r),(x1-s*e,r),(x1,r-e),(x1,r0),(x0,r0)],mat,n,rev=s<0)
    else:lathe(name,(0,c[0],c[1]),'x',[(x0,r),(x1-s*e,r),(x1-s*e*.3,r-e*.35),(x1,r-e*1.2),(x1+s*dome*.7,r*.6),(x1+s*dome,.0005)],mat,n,rev=s<0)

# ---------------------------------------------------------------- wheels
def mototyre(R,w,rim,front,knobs=False,slim=1.):
    """Round motorcycle tyre: R outer radius, w half width, rim bead radius."""
    o=(0,0,0);h=R-rim;p=[]
    K=N(22,8)
    for i in range(K+1):
        a=mix(-1.24,1.24,i/K);e=.86
        x=w*sign(a)*abs(sin(abs(a))/sin(1.24))**.96;z=R-(1-cos(abs(a)*.92))*w*1.10*(1.05 if front else .92)
        p.append((x,z))
    zb=rim+h*.10
    side=[(-w*.80,rim-.002),(-w*.93,rim+h*.12),(-w*1.0,rim+h*.33)]
    p=[(x,max(z,rim+h*.36)) for x,z in p]
    prof=side+p+[(-x,z) for x,z in side[::-1]]
    lathe('30 B Tyre',o,'x',prof,TIRE,N(72,22))
    if lod:return
    def on_(x,da,lift=.0004):
        t=abs(x)/w;a=math.asin(clamp(t**(1/.96)*sin(1.24)));z=max(R-(1-cos(a*.92))*w*1.10*(1.05 if front else .92),rim+h*.36);nx=sin(a*.92);return x+sign(x)*nx*lift,z+lift*cos(a*.92),da
    vs=[];fs=[]
    def quadstrip(pts,half):
        k=len(vs)
        for i,(x,a) in enumerate(pts):
            q0=pts[max(0,i-1)];q1=pts[min(len(pts)-1,i+1)];dx=q1[0]-q0[0];da=(q1[1]-q0[1])*R;l=math.hypot(dx,da) or 1;nx,na=-da/l*half,dx/l*half/R
            for s in (-1,1):
                X,z,_=on_(x+s*nx,0);b=a+s*na;vs.append((X,z*cos(b),z*sin(b)))
        for i in range(len(pts)-1):fs.append((k+2*i,k+2*i+1,k+2*i+3,k+2*i+2))
    if knobs:
        for row,(x0,x1,off) in enumerate(((-.30,.30,0),(.36,.72,.5),(.77,1.0,0),(-.72,-.36,.5),(-1.0,-.77,0))):
            cnt=34 if abs(x0)>.3 else 34
            for i in range(cnt):
                a=(i+off)*tau/cnt;ha=tau/cnt*.36;k=len(vs);H=.0085 if abs(x0)<.75 else .007
                rowx=((x0,0),(x1,0)) if abs(x0)>.31 or True else 0
                for lift,sh in ((-.004,1.),(H,.84)):
                    for xx in (x0,x1):
                        cx=(x0+x1)/2;X,z,_=on_((cx+(xx-cx)*sh)*w,0,lift)
                        for sa in (-1,1):vs.append((X,z*cos(a+sa*ha*sh),z*sin(a+sa*ha*sh)))
                fs.extend([(k+4,k+5,k+7,k+6),(k,k+1,k+5,k+4),(k+3,k+2,k+6,k+7),(k+1,k+3,k+7,k+5),(k+2,k,k+4,k+6)])
        mesh('30 B Knobs',vs,fs,TIRE,False)
    else:
        n=11
        for i in range(n):
            a=i*tau/n
            for s in (-1,1):
                b=a+(0 if s>0 else tau/n*.5)
                quadstrip([(s*w*(.10+.80*t),b+s*0+(.05+.34*t**.75)*(1 if front else -1)) for t in seq(0,1,9)],.0021)
                quadstrip([(s*w*(.42+.5*t),b+tau/n*.42+(.02+.17*t)*(1 if front else -1)) for t in seq(0,1,6)],.0018)
        mesh('30 B Grooves',vs,fs,DARK,False)
    for s in (-1,1):lathe('30 B Bead',o,'x',[(s*w*.955,rim+h*.20),(s*w*.972,rim+h*.215),(s*w*.985,rim+h*.235),(s*w*.985,rim+h*.225)],TIRE,56,rev=s>0)
def motorim(rim,w,mat,stripe=None):
    o=(0,0,0)
    lathe('33 B Rim',o,'x',[(-w,rim+.004),(-w-.002,rim-.002),(-w*.96,rim-.013),(-w*.62,rim-.024),(-w*.30,rim-.036),(w*.30,rim-.036),(w*.62,rim-.024),(w*.96,rim-.013),(w+.002,rim-.002),(w,rim+.004)],mat,N(72,22),rev=True)
    if stripe is not None and not lod:
        for s in (-1,1):lathe('33 B Stripe',o,'x',[(s*(w+.0030),rim+.0015),(s*(w+.0030),rim-.0035),(s*(w*.965),rim-.0135)],stripe,72,rev=s<0)
def caststar(rim,w,mat,n=5,kind='y',hubr=.034,hubw=.05):
    """Cast spokes, symmetrical left and right."""
    L=[];R=rim-.032
    def arm(rows):
        secs=[]
        for r,a,h,d in rows:
            ring=[]
            for q in rrect(d,h,.35,3):ring.append((q[0],r*cos(a)-q[1]*sin(a),r*sin(a)+q[1]*cos(a)))
            secs.append(ring)
        L.append(loft('33 B Spoke',secs,mat,True,True,True))
    for i in range(n):
        a=i*tau/n
        if kind=='y':
            arm([(hubr*.8,a,.017,.024),(R*.40,a,.012,.017),(R*.50,a,.014,.016)])
            for s in (-1,1):arm([(R*.44,a+s*.035,.0075,.014),(R*.72,a+s*.13,.0062,.012),(R+.004,a+s*.205,.0085,.014)])
        elif kind=='twin':
            for s in (-1,1):arm([(hubr*.8,a+s*.26,.0085,.022),(R*.5,a+s*.115,.0065,.014),(R+.004,a+s*.10,.009,.014)])
        elif kind=='blade':
            arm([(hubr*.8,a,.013,.024),(R*.45,a+.06,.0085,.016),(R*.8,a+.09,.007,.013),(R+.004,a+.09,.011,.014)])
    merge('33 B Spokes',L)
    lathe('34 B Hub',(0,0,0),'x',[(-hubw,.013),(-hubw,hubr*.86),(-hubw*.8,hubr),(hubw*.8,hubr),(hubw,hubr*.86),(hubw,.013)],mat,N(28,10))
def wirewheel(rim,w,hubr,hubw,rimmat=PIANO,hubmat=DARK,n=36):
    o=(0,0,0)
    lathe('33 B Rim',o,'x',[(-w,rim+.004),(-w-.002,rim-.002),(-w*.9,rim-.010),(-w*.5,rim-.012),(-w*.25,rim-.020),(w*.25,rim-.020),(w*.5,rim-.012),(w*.9,rim-.010),(w+.002,rim-.002),(w,rim+.004)],rimmat,N(72,22),rev=True)
    lathe('34 B Hub',o,'x',[(-hubw,.014),(-hubw,hubr*1.15),(-hubw*.82,hubr*1.18),(-hubw*.72,hubr*.62),(hubw*.72,hubr*.62),(hubw*.82,hubr*1.18),(hubw,hubr*1.15),(hubw,.014)],hubmat,N(32,10))
    k=n if not lod else 12;vs=[];fs=[]
    for i in range(k):
        s=1 if i%2 else -1;cr=1 if (i//2)%2 else -1;a=i*tau/k;b=a+cr*.62
        p=Vector((s*hubw*.80,hubr*1.02*cos(b),hubr*1.02*sin(b)));q=Vector((s*w*.18,(rim-.017)*cos(a),(rim-.017)*sin(a)))
        t=(q-p).normalized();x=t.cross(Vector((1,0,0))).normalized();y=t.cross(x);j=len(vs);r=.0021 if not lod else .0032;m=4 if not lod else 3
        for e in (p,q):
            for u in range(m):vs.append(tuple(e+(x*cos(u*tau/m)+y*sin(u*tau/m))*r))
        for u in range(m):fs.append((j+u,j+(u+1)%m,j+m+(u+1)%m,j+m+u))
        if not lod:
            j=len(vs);q2=q-t*.014
            for e in (q2,q+t*.004):
                for u in range(5):vs.append(tuple(e+(x*cos(u*tau/5)+y*sin(u*tau/5))*.0036))
            for u in range(5):fs.append((j+u,j+(u+1)%5,j+5+(u+1)%5,j+5+u))
    mesh('33 B Wires',vs,fs,SILVER)
def petal(x,R,r0,s=1,mat=STEEL,carrier=PIANO,waves=8,wave=.0045,n=96,t=.0048):
    """Wave brake disc at offset x with drilled holes and a spoked carrier."""
    if lod:
        lathe('31 B Disc',(0,0,0),'x',[(x-s*t*.5,r0),(x-s*t*.5,R),(x+s*t*.5,R),(x+s*t*.5,r0)],mat,18,rev=s<0);return
    A=seq(0,tau,n)[:-1];fr=lambda a:R-wave*(.5-.5*cos(waves*a))**1.6
    grid('31 B Disc',A,[0,1,2,3,4,5],lambda a,k:[(x-s*t*.5,r0*cos(a),r0*sin(a)),(x-s*t*.5,fr(a)*cos(a),fr(a)*sin(a)),(x-s*t*.35,(fr(a)+.0004)*cos(a),(fr(a)+.0004)*sin(a)),(x+s*t*.35,(fr(a)+.0004)*cos(a),(fr(a)+.0004)*sin(a)),(x+s*t*.5,fr(a)*cos(a),fr(a)*sin(a)),(x+s*t*.5,r0*cos(a),r0*sin(a))][k],mat,closedU=True,smooth=False,rev=s<0)
    lathe('31 B Disc in',(0,0,0),'x',[(x+s*t*.5,r0),(x-s*t*.5,r0)],DARK,40,rev=s<0)
    vs=[];fs=[]
    for i in range(waves*3):
        for j,u in enumerate((.2,.5,.8)):
            a=i*tau/(waves*3)+j*.07;q=mix(r0,R-wave,u);k=len(vs)
            for sx in (-1,1):
                k=len(vs)
                for m in range(8):vs.append((x+sx*(t*.5+.00025),q*cos(a)+.0042*cos(m*tau/8),q*sin(a)+.0042*sin(m*tau/8)))
                fs.append(tuple(range(k,k+8)) if sx*1>0 else tuple(range(k,k+8))[::-1])
    mesh('31 B Holes',vs,fs,DARK,False)
    L=[]
    for i in range(waves):
        a=i*tau/waves+.2
        ring=lambda r,h:[(x+q[0],r*cos(a)-q[1]*sin(a),r*sin(a)+q[1]*cos(a)) for q in rrect(.0035,h,.3,2)]
        L.append(loft('31 B Carrier arm',[ring(.03,.0075),ring(r0*.72,.0050),ring(r0+.004,.0085)],carrier,True,False,True))
    merge('31 B Carrier',L)
    for i in range(waves):a=i*tau/waves+.2;bolt((x+s*.004,(r0+.001)*cos(a),(r0+.001)*sin(a)),.0062,'x',s,SILVER)
def caliper(c,x,ang,mat=PIANO,size=(.032,.052,.036),pads=True):
    """Radial caliper: c=(y,z) of its middle, x = disc plane, ang tilts it round x."""
    a,b,h=size
    def pt(p):
        X,Y,Z=p;return (x+X,c[0]+Y*cos(ang)-Z*sin(ang),c[1]+Y*sin(ang)+Z*cos(ang))
    prof=[(-b,-h*.55),(-b*.8,-h),(b*.8,-h),(b,-h*.5),(b,h*.55),(b*.7,h),(-b*.7,h),(-b,h*.6)]
    extrude('32 B Caliper',rounded(prof,.008,3),lambda y,z,d:pt((d,y,z)),-a,a,mat,True)
    if lod:return
    for s in (-1,1):
        for y in (-b*.45,b*.45):
            q=pt((s*(a+.001),y,0));lathe('32 B Piston cap',q,'x',[(-s*.004,h*.42),(s*.002,h*.42),(s*.003,h*.36),(s*.003,.0005)],SILVER if mat!=SILVER else PIANO,18,rev=s<0)

# ---------------------------------------------------------------- running gear
def chain(front,rear,rf,rr,x,mat=GOLD,links=108):
    """Drive chain round two sprockets given as (y,z)."""
    a,b=Vector(rear),Vector(front);d=(b-a);L=d.length;t=d/L;n=Vector((-t.y,t.x));q=math.asin((rr-rf)/L)
    path=[];up=n*cos(q)-t*sin(q)*-1;up=(n*cos(q)+t*sin(q));dn=(-n*cos(q)+t*sin(q))
    a0=math.atan2(up.y,up.x);a1=math.atan2(dn.y,dn.x)
    # rear arc from dn round the back to up, front arc from up round the front to dn
    def arc(c,r,s,e,k,ccw):
        if ccw:
            while e<s:e+=tau
        else:
            while e>s:e-=tau
        return [c+Vector((cos(u),sin(u)))*r for u in seq(s,e,k)]
    path=arc(a,rr,a1,a0,26,False)+arc(b,rf,a0,a1,14,False);path.append(path[0])
    cum=[0]
    for p,r in zip(path,path[1:]):cum.append(cum[-1]+(r-p).length)
    tot=cum[-1]
    def at(s):
        s%=tot
        for i in range(len(cum)-1):
            if s<=cum[i+1]:return path[i].lerp(path[i+1],(s-cum[i])/max(1e-9,cum[i+1]-cum[i]))
        return path[-1]
    if lod:
        tube('B Chain',[(x,p.x,p.y) for p in path],.006,mat,4,True) if False else None
        return at,tot
    vs=[];fs=[]
    for i in range(links):
        p,r=at(i*tot/links),at((i+1)*tot/links);u=(r-p).normalized();v=Vector((-u.y,u.x));w=.0052 if i%2 else .0036;m=(p+r)/2;h=(r-p).length*.66
        for s in (-1,1):
            k=len(vs);x0=x+s*w;x1=x+s*(w+.0017)
            for X in (x0,x1):
                for e,g in ((-h,-.0045),(-h*.4,-.0052),(h*.4,-.0052),(h,-.0045),(h,.0045),(h*.4,.0052),(-h*.4,.0052),(-h,.0045)):q_=m+u*e+v*g;vs.append((X,q_.x,q_.y))
            fs.append(tuple(k+8+j for j in range(8)) if s>0 else tuple(k+7-j for j in range(8)))
            for j in range(8):fs.append((k+j,k+(j+1)%8,k+8+(j+1)%8,k+8+j))
    mesh('B Chain',vs,fs,mat,False);return at,tot
def sprocket(x,R,teeth,mat=STEEL,r0=.045):
    if lod:disc('B Sprocket',(0,0),x-.003,x+.003,R,mat,.001,14,0,.03);return
    out=[]
    for i in range(teeth):
        a=i*tau/teeth
        for da,r in ((-.32,R-.004),(-.12,R+.004),(.12,R+.004),(.32,R-.004)):out.append((r*cos(a+da*tau/teeth),r*sin(a+da*tau/teeth)))
    hol=[]
    grid('B Sprocket',list(range(len(out))),[0,1,2,3],lambda i,k:(x+(-.0035 if k in(0,1) else .0035),*((out[i] if k in(1,2) else tuple(Vector(out[i]).normalized()*r0)))),mat,smooth=False,closedU=True)
    for i in range(6):
        a=i*tau/6;ring=lambda r,h:[(x+q[0],r*cos(a)-q[1]*sin(a),r*sin(a)+q[1]*cos(a)) for q in rrect(.003,h,.2,2)]
        loft('B Sprocket arm',[ring(.022,.009),ring(r0+.003,.008)],mat,True,False,True)
        bolt((x+.004,(r0-.008)*cos(a),(r0-.008)*sin(a)),.006,'x',1,SILVER)
def coilover(a,b,R=.026,spring=RED,body=SILVER,turns=8,res=None):
    a,b=Vector(a),Vector(b);t=(b-a).normalized();x=t.orthogonal().normalized();y=t.cross(x);L=(b-a).length
    tube('B Shock rod',[a,b],R*.36,CHROME,10);tube('B Shock body',[a+t*L*.52,b],R*.62,body,14)
    tube('B Shock eye',[a-t*.004,a+t*.03],R*.55,DARK,10);tube('B Shock eye',[b-t*.03,b+t*.004],R*.7,DARK,10)
    k=N(16,6);pts=[]
    for i in range(turns*k+1):
        s=i/(turns*k);u=s*turns*tau;pts.append(a+t*mix(.035,L*.80,s)+(x*cos(u)+y*sin(u))*R)
    tube('B Spring',pts,R*.20,spring,7 if not lod else 3)
def usdfork(x,top,axle,R=.0265,r=.0205,split=.47,upper=GOLD,foot=SILVER,parts='ul'):
    """Upside-down fork leg. top/axle are (y,z); 'u' upper tube, 'l' chrome stanchion and foot."""
    a,b=Vector((x,*top)),Vector((x,*axle));t=(b-a).normalized();L=(b-a).length;m=a+t*L*split
    if 'u' in parts:
        tube('B Fork upper',[a,a+t*.004,a+t*L*(split-.12),a+t*L*(split-.10),m-t*.004,m],[R*.92,R,R,R*1.06,R*1.06,R*.98],upper,N(24,9))
        lathe('B Fork seal',tuple(m),'z',[(-.004,R*.99),(-.006,r*1.1)],DARK,20)
        tube('B Fork cap',[a-t*.004,a+t*.001],[R*.6,R*.9],BLUE if upper==GOLD else SILVER,18)
    if 'l' in parts:
        tube('B Fork chrome',[a+t*L*(split-.14),b-t*.07],r,CHROME,N(20,8))
        tube('B Fork foot',[b-t*.105,b-t*.098,b-t*.06,b-t*.02,b+t*.022,b+t*.03],[r*1.25,r*1.32,r*1.30,r*1.35,r*1.2,r*.7],foot,N(18,8))
def grip(s,c,d,mat=DARK,lever=True,L=.125,mirrorfn=None,bar_=.011):
    """Handlebar end: c inner end of the grip (x>0 side), d unit direction outwards."""
    c=Vector((s*c[0],c[1],c[2]));d=Vector((s*d[0],d[1],d[2])).normalized()
    tube('B Grip',[c,c+d*.006,c+d*(L-.008),c+d*L],[.0185,.0165,.0165,.0185],mat,N(18,7))
    if not lod:
        for i in range(16):
            p=c+d*(.012+i*.0068);tube('B Grip rib',[p-d*.0014,p+d*.0014],.0175,mat,14)
    tube('B Bar end',[c+d*L,c+d*(L+.004),c+d*(L+.026),c+d*(L+.03)],[.012,.0165,.0165,.013],SILVER,N(16,7))
    f=Vector((0,1,0));u=d.cross(f).normalized()*s
    tube('B Switch',[c-d*.055,c-d*.05,c-d*.006,c],[.014,.021,.021,.017],PIANO,N(14,6))
    if not lod:
        block('B Switch box',tuple(c-d*.03+f*-.010+Vector((0,0,.008))),(.036,.034,.026),PIANO,.004)
        block('B Switch button',tuple(c-d*.03+f*-.028+Vector((0,0,.012))),(.012,.005,.008),RED if s>0 else GOLD,.001)
    if lever:
        p=c-d*.035+f*.03;q=[p,p+f*.018+d*.03,p+f*.030+d*.075,p+f*.024+d*.135,p+f*.020+d*.168]
        tube('B Lever',bend(q,4),[.0068]*0 or .0058,SILVER,8)
        ellipsoid('B Lever end',tuple(q[-1]),(.0085,.0085,.0085),SILVER,10,6)
        block('B Lever perch',tuple(c-d*.045+f*.018),(.030,.030,.022),PIANO,.004)
def reservoir(c,R=.017,h=.034,mat=DARK,tag=None):
    lathe('B Reservoir',c,'z',[(0,R*.92),(h*.7,R),(h*.72,R*1.08),(h,R*1.08),(h+.002,R*.9),(h+.002,.0005)],mat,N(20,8))
def numberplate(c,tilt,text,w=.19,h=.15,mat=IVORY):
    """Small rear plate; c centre, tilt backwards at the foot."""
    ca,sa=cos(tilt),sin(tilt)
    def pt(x,z,d=0):return (c[0]-x*1.,c[1]-z*sa-d*ca,c[2]+z*ca-d*sa)
    P=lambda x,z,d=0:(c[0]+x,c[1]+z*sa-d*ca,c[2]+z*ca+d*sa)
    if lod:extrude('20 B Plate',[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],P,0,.004,mat);return
    extrude('20 B Plate frame',rounded([(-w/2-.006,-h/2-.006),(w/2+.006,-h/2-.006),(w/2+.006,h/2+.006),(-w/2-.006,h/2+.006)],.012,4),P,-.003,.001,PIANO)
    extrude('20 B Plate enamel',rounded([(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],.009,4),P,0,.0035,mat)
    a,b=text.split(' ');legend('20 B Reg',a,lambda x,z,d:P(x,z,.0040+d),0,h*.22,.040,.026,.036,.006,DARK,stamped=False);legend('20 B Reg',b,lambda x,z,d:P(x,z,.0040+d),0,-h*.20,.052,.028,.040,.007,DARK,stamped=False)
def mirrorpod(s,c,yaw=.25,size=(.075,.028,.045),mat=PIANO,stalk=None,sr=.008):
    """Mirror head with a silver glass facing the rider; stalk points lead to it."""
    a,b,h=size;c=Vector((s*c[0],c[1],c[2]))
    def P(t,k):
        q,d=k;X=superp(cos(t),.52)*a*q*(1+.10*sin(t));Z=superp(sin(t),.60)*h*q*(1+.16*cos(t))
        X,Y=X*cos(yaw)-d*sin(yaw),X*-sin(yaw)*1+d*cos(yaw);return (c.x+s*X,c.y+Y,c.z+Z)
    A=seq(0,tau,N(28,9))[:-1]
    grid('13 B Mirror',A,[(.90,-.012),(.99,-.010),(1.,.002),(.93,b*.55),(.72,b*.92),(.38,b*1.1),(.02,b*1.14)],P,mat,closedU=True,rev=s>0)
    grid('13 B Mirror glass',A,[(.90,-.0115),(.02,-.010)],P,CHROME,closedU=True,rev=s<0)
    if stalk:tube('13 B Mirror arm',bend([(s*p[0],p[1],p[2]) for p in stalk],5),sr,mat,N(12,5))
def turnlamp(c,s,aim=(0,1),mat=DARK,size=(.036,.013,.014)):
    a,b,h=size
    ellipsoid('B Indicator',c,(a,b,h),mat,16,8)
    if not lod:ellipsoid('B Indicator lens',(c[0]+s*a*.12,c[1]+aim[1]*b*.38,c[2]),(a*.78,b*.78,h*.72),GOLD,14,7)
def footpeg(s,c,L=.085,mat=SILVER,plate_=None):
    x,y,z=c
    tube('B Peg',[(s*x,y,z),(s*(x+L),y-.006,z+.004)],[.0105,.0095],mat,N(12,6))
    if not lod:
        for i in range(9):p=x+.012+i*L*.095;tube('B Peg rib',[(s*p,y,z),(s*(p+.003),y,z)],.0122,mat,10)
def heatfins(c,w,d,h,n,mat=PIANO,round_=.25):
    """Stack of cooling fins; c centre of the foot, half width w, half depth d, height h."""
    if lod:block('B Fins',(c[0],c[1],c[2]+h/2),(w*2,d*2,h),mat);return
    sec=rrect(w,d,round_,4);core=rrect(w*.88,d*.88,round_,4);secs=[]
    for i in range(n):
        z=c[2]+h*i/n;t=h/n
        for sc,zz in ((core,z),(sec,z+t*.32),(sec,z+t*.62),(core,z+t*.94)):secs.append([(c[0]+a,c[1]+b,zz) for a,b in sc])
    loft('B Fins',secs,mat,True,False,True)

def facet(rows,poly,k=.8):
    """Pull a hull towards a hard polygon section: rows (y,hw,zt,zm,zb), poly [(a,b)] with a of hw and b -1..1 around zm."""
    L=lambda i:[(r[0],r[i]) for r in rows]
    def f(x,y,z):
        hw,zt,zm,zb=(lerp(L(i),y) for i in (1,2,3,4));a=abs(x);d=z-zm
        if a<1e-6 and abs(d)<1e-6:return (x,y,z)
        P=[(p[0]*hw,p[1]*((zt-zm) if p[1]>0 else (zm-zb))) for p in poly]
        for (ax,az),(bx,bz) in zip(P,P[1:]):
            ex,ez=bx-ax,bz-az;D=a*ez-d*ex
            if abs(D)<1e-12:continue
            t=(ax*ez-az*ex)/D;u=(ax*d-az*a)/D
            if t>0 and -1e-6<=u<=1+1e-6:
                q=mix(1,t,k);return (x*q,y,zm+d*q)
        return (x,y,z)
    return f
