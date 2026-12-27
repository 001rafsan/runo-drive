SKINS=[]
# Shared parts: canopy, windows, wheels, mirrors, sills, lamps. Loaded into core's namespace.
def canopy():
    global rise,rails,rake,brow,shellSkin,roofSkin
    rise,rails,rake,brow=S['glass']
    axis=seq(rise[0][0],rise[-1][0],N(66,18));blend=seq(0,1,14) if not lod else [0,.1,.23,.57,.86,1.]
    def point(u,s):return roof(s,u) if abs(u)<=1 else pillar(s,abs(u)-1,sign(u))
    U=[-x-1 for x in blend[:0:-1]]+seq(-1,1,N(28,8))+[x+1 for x in blend[1:]]
    roofSkin=Skin(grid('10 · Canopy',U,axis,point,PAINT));return roofSkin
def bodyAndCanopy():
    shell();sk=Skin([o for o in col.objects if o.name.startswith('00')][0]);rf=canopy();SKINS[:]=[sk,rf]
    return sk,rf,Ghost(sk),Ghost(rf)
def cowlClearance(x,y,z):return z
def roof(s,u,d=0):
    c=S.get('roofCrown',.03);x=curve(s,rails)*u;y=s+curve(s,rake)*u*u;z=curve(s,rise)-c*u*u-.008*u**6
    for fn in S.get('roofShape',()):z+=fn(s,u)
    return x,y,z+d
def window(name,skin,axis,side,poly,frame=.022,mat=GLASS,trim=None,lim=None,trimmat=SILVER):
    """Glass flush in the skin with a black frit; optional bright trim line round it."""
    g=cut(skin,inset(poly,frame),axis,side,lim=lim);lay(name+' glass',g,-.0015,mat,.004,PIANO)
    f=cut(skin,poly,axis,side,lim=lim);lay(name+' frit',f,.0012,PIANO,-.003)
    if trim and not lod:tube(name+' trim',[tuple(v) for v in (Vector(on(skin,axis,side,p,.002)) for p in densify(trim,.02))],.0045,trimmat,6)
    return g
def wipers(z0=.93,x=((-.46,-.02),(-.03,.46))):
    if lod:return
    for a,b in x:
        def P(t,h):
            p=on(roofSkin,'z',1,(mix(a,b,t),z0+S.get('wiperBow',-.10)*mix(a,b,t)**2+.03*sin(pi*t)),h);return p
        tube('11 · Wiper blade',[P(t,.010) for t in seq(0,1,14)],.0045,DARK,5)
        tube('11 · Wiper arm',[P(-.02,.012),P(.12,.026),P(.35,.024),P(.5,.015)],.006,PIANO,6)
# ---------------------------------------------------------------- wheels
def bar(name,rows,mat,rev=False):
    """Spoke: rows of (radius, angle, half width, front depth, thickness)."""
    secs=[]
    for r,a,h,d,t in rows:
        ring=[]
        for u,q in ((-1,-t),(-1,-t*.18),(-.72,0),(.72,0),(1,-t*.18),(1,-t)):
            b=r*0+h*u;ring.append((d+q,r*cos(a)-b*sin(a),r*sin(a)+b*cos(a)))
        secs.append(ring)
    n=6;vs=[p for s in secs for p in s];fs=[]
    for j in range(len(secs)-1):
        for i in range(n-1):fs.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
    return mesh(name,vs,fs,mat,False)
def rimBase(w,r,lipmat=ALLOY,dish=0.,barrel=ALLOY):
    o=(0,0,0)
    lathe('33 · Barrel',o,'x',[(-w*.87,r*.98),(-w*.87,r-.017),(w*.60-dish,r-.024),(w*.90,r-.015)],barrel,N(56,16),rev=True)
    lathe('33 · Lip',o,'x',[(w*.86,r-.002),(w*.945,r+.006),(w*.995,r+.004),(w,r-.004),(w*.985,r-.008),(w*.94,r-.016),(w*.60-dish,r-.03)] if not lod else [(w*.9,r),(w,r-.004),(w*.8,r-.03)],lipmat,N(64,18))
def hubcap(d,R=.03,ring=SILVER,nuts=5,nr=.047,face=PIANO,text=None):
    o=(0,0,0)
    lathe('34 · Hub',o,'x',[(.03,R*2.1),(d-.012,R*2.15),(d-.004,R*1.9),(d-.003,R*1.05)],ALLOY,N(36,12))
    lathe('34 · Cap',o,'x',[(d-.006,R),(d+.004,R*.96),(d+.007,R*.7),(d+.008,.0005)],face,N(28,10))
    if lod:return
    lathe('34 · Cap ring',o,'x',[(d,R*1.06),(d+.006,R*1.02),(d+.006,R*.92),(d+.002,R*.88)],ring,28)
    for a in seq(0,tau,nuts)[:-1]:lathe('34 · Nut',(0,nr*cos(a+.3),nr*sin(a+.3)),'x',[(d-.012,.0095),(d-.001,.009),(d+.001,.006),(d+.001,.0003)],STEEL,6)
def spokes(w,r,kind,mat=ALLOY,face=None):
    n=S['spokes'];R=r-.012;L=[]
    def add(rows,m=mat):L.append(bar('33 · Spoke',rows,m))
    for a in seq(0,tau,n)[:-1]:
        if kind=='mesh':        # interlaced thin Y mesh
            for s in (-1,1):
                add([(.05,a,.012,.105,.03),(.10,a+s*.03,.0085,.112,.028),(R*.62,a+s*.16,.0075,.120,.026),(R,a+s*.29,.0085,.118,.034)])
        elif kind=='multi':     # many straight thin blades
            add([(.045,a,.0105,.112,.03),(R*.5,a+.012,.0068,.106,.028),(R*.85,a+.02,.0066,.098,.03),(R,a+.022,.010,.096,.036)])
        elif kind=='twin':      # five twin Y spokes with a deep step
            for s in (-1,1):
                add([(.045,a+s*.17,.016,.112,.032),(R*.45,a+s*.115,.0115,.124,.03),(R*.72,a+s*.135,.0105,.126,.03),(R,a+s*.215,.013,.112,.036)])
                add([(R*.60,a+s*.13,.0065,.123,.024),(R*.82,a+s*.30,.0065,.119,.024),(R,a+s*.40,.0085,.112,.03)])
        elif kind=='blade':     # swept split blades
            add([(.045,a,.020,.108,.03),(R*.42,a+.05,.0125,.121,.03),(R*.74,a+.06,.0095,.122,.03),(R,a+.00,.0125,.110,.036)])
            add([(R*.40,a+.055,.0095,.120,.026),(R*.70,a+.21,.0085,.121,.026),(R,a+.33,.0125,.110,.034)])
        elif kind=='star':      # five wide faceted arms, each opening to a V
            add([(.045,a,.027,.108,.034),(R*.42,a,.021,.122,.034),(R*.60,a,.020,.126,.032)])
            for s in (-1,1):add([(R*.52,a+s*.045,.0125,.125,.03),(R*.78,a+s*.125,.0105,.124,.03),(R,a+s*.20,.0135,.112,.036)])
        elif kind=='five':      # classic five arms with a dish
            add([(.045,a,.034,.092,.036),(R*.45,a,.027,.088,.034),(R*.78,a,.027,.070,.032),(R,a,.036,.052,.036)])
    merge('33 · Spokes',L)
def wheels():
    w,r=S['tyre'];o=(0,0,0)
    tyre(w,r);rotor(r)
    rimBase(w,r,S.get('lip',ALLOY),S.get('dish',0.))
    spokes(w,r,S['rim'],S.get('rimmat',ALLOY))
    hubcap(S.get('hubface',.112),*S.get('cap',()))
# ---------------------------------------------------------------- body furniture
def mirror(y0,z0,cx,size=(.115,.055,.085),mat=PAINT,low=PIANO,sweep=.23,foot=(.80,.05,-.10),square=.8):
    a,b,c=size
    for s in (-1,1):
        def shell_(t,p):
            d,k=p;X=superp(cos(t),square)*a*k;Z=superp(sin(t),square)*b*k
            return s*(cx+X),y0+d*c/.1-X*sweep,z0+Z+.10*X+.04*d
        prof=[(-.046,1),(-.024,1),(.016,.98),(.041,.91),(.065,.775),(.086,.6),(.096,.37),(.103,.02)] if not lod else [(-.05,.97),(.011,1.),(.073,.7),(.1,.02)]
        U=seq(0,pi,N(14,4));V=seq(pi,tau,N(14,4))
        grid('13 · Mirror crown',U,prof,shell_,mat,rev=s>0);grid('13 · Mirror lower',V,prof,shell_,low,rev=s>0)
        A=seq(0,tau,N(28,9))[:-1]
        grid('13 · Mirror rim',A,[(-.063,.84),(-.071,.87),(-.07,.94),(-.046,1.003)] if not lod else [(-.06,.8),(-.05,.97)],shell_,PIANO,rev=s>0,closedU=True)
        grid('13 · Mirror glass',A,[(-.067,.01),(-.065,.852)],shell_,CHROME,rev=s>0,closedU=True)
        if not lod:
            led=[shell_(-.09,p) for p in [(-.019,1.002),(.012,.99),(.041,.92),(.065,.785),(.086,.61)]];tube('13 · Mirror repeater',led,.003,GOLD,5)
        fx,fy,fz=foot
        tube('13 · Mirror arm',[(s*fx,y0+fy,z0+fz),(s*mix(fx,cx-a,.55),y0+fy*.6,z0+fz*.62),(s*(cx-a*.55),y0-.005,z0-b*.72)],[.027,.017,.022] if not lod else .02,PIANO,10)
def bladeSill(profile,mat=CARBON,ends=(.05,.05),shape=None):
    """Side skirt between the wheels: profile of (out, z) from the body's lower edge."""
    r0=axles[0]+wr+ends[0];f0=axles[1]-wf-ends[1]
    for s in (-1,1):
        def P(t,v):
            y=mix(r0,f0,t);x,z=v
            if shape:x,z=shape(t,x,z)
            return s*(sideX(y,max(z,deckbase+.03))+x),y,z
        grid('14 · Side skirt',seq(0,1,N(34,8)),profile,P,mat,rev=s<0)
        for t in (0,1):fill('14 · Skirt end',[(i,0) for i in range(3)],lambda i,_:P(t,profile[[0,len(profile)//2,-1][int(i)]]),mat)
def ledline(name,path,at,w,mat=WHITE,bezel=ALLOY,rev=False,lift=.004):
    if bezel is not None and not lod:ribbon(name+' bezel',path,at,w*1.7,bezel,(0,lift*.55),rev)
    ribbon(name,path,at,w,mat,(lift*.4,lift),rev)
def projector(name,centre,aim,R,mat=WHITE,ringmat=SILVER,ringlight=None):
    """Round lamp unit facing along `aim`."""
    f=Vector(aim).normalized();x=f.cross(Vector((0,0,1))).normalized();y=x.cross(f);c=Vector(centre);A=seq(0,tau,N(26,9))[:-1]
    at=lambda a,p:c+(x*cos(a)+y*sin(a))*(p[0]*R)+f*(p[1]*R)
    if not lod:
        grid(name+' bezel',A,[(1.08,-.6),(1.06,.02),(.98,.12),(.9,.08)],at,ringmat,closedU=True)
        grid(name+' bowl',A,[(.9,.08),(.72,-.35),(.58,-.42)],at,CHROME,closedU=True)
        if ringlight is not None:grid(name+' halo',A,[(.98,.13),(.93,.16),(.88,.13)],at,ringlight,closedU=True)
    turned(name+' lens',A,[(.60 if not lod else 1.,-.42),(.56,-.1),(.42,.10),(.22,.2),(0.,.23)],at,mat)
def pipe(name,c,R,depth=.09,mat=SILVER,inner=DARK,sq=1.,ys=1.):
    lathe(name+' tip',c,'y',[(-depth,R*1.02),(-.004,R*1.03),(.003,R),(.002,R*.93),(-.006,R*.88)],mat,N(40,12),ys,sq)
    lathe(name+' bore',c,'y',[(-.006,R*.88),(-.05,R*.82),(-.055,.001)],inner,N(30,10),ys,sq)
def plateRear(z,off,text,w=.51,skin=True,ybase=None):
    y0=tail if ybase is None else ybase
    def pt(x,h,d=0):return x,y0+off+.09*(h-z)-d,h
    if lod:
        block('20 · Plate',pt(0,z),(w,.02,.112),IVORY);legend('20 · Reg',text,lambda x,y,d:(x,y0+off-.013,y),0,z,.07,.034,.05,.0095,DARK);return
    plate('20 · Plate frame',rect(0,z,w+.03,.136,.01,3),pt,PIANO,.03,.003);plate('20 · Plate enamel',rect(0,z,w,.112,.006,3),lambda x,y,d:pt(x,y,d+.004),IVORY,.004,.0008)
    legend('20 · Reg',text,lambda x,y,d:pt(x,y,.0062+d),0,z,.07,.034,.05,.0092,DARK,stamped=False)

# ---------------------------------------------------------------- optional parts shared by every car
def gtwing(skG,span,y,z,chord=.30,foot=.40,mat=CARBON,plates=.13,dy=0.):
    """Tall track wing on two swan stays."""
    wg=lambda u,c,h:(u*span,y+.10-c+.05*u*u,z+h+.012*(1-u*u)-.10*c)
    foil('66 · GT wing',seq(-1,1,N(30,8)),chord,mat,wg,.030,-.016,12,True)
    for s in (-1,1):
        extrude('66 · GT end',[(y+.17,z-plates*.5),(y-chord-.0,z-plates*.62),(y-chord-.0,z+plates*.35),(y+.08,z+plates*.35)],lambda a,b,d:(s*(span+d),a,b),0,.010,mat,s>0)
        f=on(skG,'z',1,(s*foot,y+dy+.12),0);g=on(skG,'z',1,(s*foot,y+dy-.02),0)
        extrude('66 · GT stay',[(y+dy+.17,f[2]-.012),(y+dy+.0,g[2]-.012),(y-.06,z-.005),(y+.03,z+.0)],lambda a,b,d:(s*(foot+d),a,b),0,.012,ALLOY,s>0)
def bootlip(skG,half,y,rise=.045,chord=.10,mat=PAINT,sweep=.09):
    """Low lip along the rear edge of the deck."""
    U=seq(-1,1,N(34,10))
    def P(u,k):
        x=u*half;yy=y+sweep*u*u;b=on(skG,'z',1,(x,yy+chord*(1-k[0])),0);f=smooth(1.02,.90,abs(u));return b[0],b[1],b[2]+k[1]*rise*f-.002
    grid('66 · Boot lip',U,[(-.25,0),(.0,.10),(.45,.42),(.92,1.),(1.0,.98),(1.03,.70),(.98,-.1)],P,mat)
def canards(skG,y,zs=((.31,.19),(.21,.22)),mat=CARBON):
    for s in (-1,1):
        for z,l in zs:extrude('42 · Canard',[(0,0),(l,.012),(l*.80,.072),(.02,.055)],lambda a,b,h:tuple(Vector(on(skG,'x',s,(y-a,z+.14*a),0))+Vector((s*b,0,h+.14*b))),0,.007,mat,s<0)
def lipkit(skG,w,z,out=.055,y0=.07,plan=(.24,.12,.07),mat=CARBON):
    """Wider splitter blade with end plates and two rods."""
    def spl(u,k):
        a=abs(u);x=u*w;yb=nose-y0-plan[0]*u*u-plan[1]*a**8-plan[2]*a**16;return x,yb+k[0],z+k[1]
    grid('42 · Track splitter',seq(-1,1,N(44,12)),[(-.20,.016),(out-.02,.015),(out,.008),(out-.002,.0),(-.20,-.002)],spl,mat,rev=True)
    for s in (-1,1):
        e=spl(s,(0,0));extrude('42 · Track plate',[(e[1]-.17,z),(e[1]+out-.02,z),(e[1]+out-.05,z+.085),(e[1]-.15,z+.105)],lambda y,q,d:(s*(w+d),y,q),-.003,.006,mat,s>0)
        if not lod:
            a=spl(s*.34,(out-.03,.012));b=onEnd(1,s*.32,z+.17,-.004);tube('42 · Splitter rod',[a,b],.0045,SILVER,6)
def skirtfins(ys,w=.10,mat=CARBON,z=None):
    for s in (-1,1):
        for y in ys:extrude('14 · Track winglet',[(0,0),(.17,0),(.11,.095),(.02,.078)],lambda a,b,d:(s*(sideX(y,.18)+w+d),y+a-.08,(z or deckbase-.005)+b),0,.006,mat,s<0)
        r0=axles[0]+wr+.06;f0=axles[1]-wf-.06
        grid('14 · Track skirt',seq(0,1,N(24,6)),[(-.05,.012),(w,.010),(w+.012,.004),(w,-.004),(-.05,-.004)],lambda t,k:(s*(sideX(mix(r0,f0,t),.18)+k[0]),mix(r0,f0,t),(z or deckbase-.005)+k[1]),mat,rev=s<0)
def scoop(skG,y0,y1,w=.17,h=.055,mat=PAINT):
    """Bonnet scoop facing forwards."""
    V=seq(0,1,N(12,4));U=seq(-1,1,N(18,6))
    def P(u,v):
        k=(1-smooth(.55,1.,v))*smooth(0,.06,v+.06);x=u*w*(1-.22*v);b=on(skG,'z',1,(x,mix(y1,y0,v)),0);f=(1-abs(u)**5);return b[0],b[1],b[2]+h*k*f+.0005
    grid('43 · Scoop',U,V,P,mat,rev=True)
    fr_=[P(u,0) for u in U];gd=[on(skG,'z',1,(p[0],p[1]),.0012) for p in fr_]
    grid('43 · Scoop mouth',list(range(len(U))),[0,1],lambda i,t:tuple(mix(Vector(gd[i]),Vector(fr_[i]),t)+Vector((0,-.018,0))),DARK)
    if not lod:tube('43 · Scoop rim',fr_,.0045,mat,6)
