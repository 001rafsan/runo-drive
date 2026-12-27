# Kalo Nagin: fully faired four-cylinder sport bike. Own shape and name.
def fender(c,R,w,a0,a1,mat,drop=.030,taper=(.5,.75),n=26,lipd=.004,sq=.62):
    """Mudguard round the wheel centre c=(y,z); angles from straight up, positive to the front (degrees)."""
    U=seq(-1,1,N(18,7));V=seq(a0,a1,N(n,8))
    def P(u,v,d=0):
        t=(v-a0)/(a1-a0);k=1-(1-taper[0])*max(0,1-t*4)**2-(1-taper[1])*max(0,t*4-3)**2;a=abs(u)
        x=sign(u)*w*k*min(1,a*1.25)**.9;r=R-drop*max(0,(a-.62)/.38)**1.5-d+ .004*(1-min(1,a*1.4))
        g=math.radians(v);return (x*(1-d*4),c[0]+r*sin(g),c[1]+r*cos(g))
    grid('B Fender',U,V,P,mat);grid('B Fender under',U,V,lambda u,v:P(u,v,.004),DARK,rev=True)
    if not lod:
        for v in (a0,a1):tube('B Fender lip',[P(u,v,.002) for u in U],.0024,mat,6)
        for u in (-1,1):tube('B Fender lip',[P(u,v,.002) for v in V],.0024,mat,6)
def sportengine(cl=(.03,.40),r=.074,w=.17,cyl=(.27,.58)):
    """Dark inline engine: cases, covers, head."""
    hull('B Cases',[(-.20,.10,.52,.42,.32,.7,.7),(-.13,.145,.60,.42,.25,.6,.6),(.05,w,.60,.42,.23,.55,.6),(.20,w,.58,.42,.24,.6,.6),(.31,.13,.50,.40,.28,.7,.7)],DARK,24,14)
    a=.42;q=Vector((cos(a+pi/2),sin(a+pi/2)));p=Vector((cos(a),sin(a)))
    c0=Vector((.16,.50))
    pts=[(c0+q*u+p*v) for u,v in ((-.02,-.11),(.30,-.10),(.34,-.06),(.34,.08),(.28,.11),(-.02,.11))]
    extrude('B Block',[(.05+x*0+v.x*.0+ (v.y-.5)*-.30+.16+(v.x-.16)*1.0*.0+ (0 if i in(0,5) else 0),v.y) for i,v in enumerate(pts)] if False else [(.06,.56),(.13,.80),(.20,.83),(.34,.77),(.36,.70),(.29,.48)],lambda y,z,d:(d,y,z),-.165,.165,PIANO,True)
    for s,y,z,R,x0,x1 in ((1,cl[0],cl[1],r,w-.02,w+.030),(-1,.13,.39,.062,w-.02,w+.020),(1,.17,.375,.040,w-.02,w+.012),(-1,.0,.42,.045,w-.03,w+.004)):
        disc('B Cover',(y,z),s*x0,s*x1,R,PIANO,.008,36,.004)
        if not lod:
            lathe('B Cover ring',(0,y,z),'x',[(s*(x1+.0005),R*.74),(s*(x1+.0035),R*.72),(s*(x1+.0035),R*.66),(s*(x1+.0005),R*.64)],DARK,36,rev=s<0)
            for i in range(8 if R>.06 else 6):
                a=i*tau/(8 if R>.06 else 6)+.2;q_=(y+(R+.006)*cos(a),z+(R+.006)*sin(a))
                disc('B Lug',q_,s*(x0+.005),s*(x1-.012),.0095,PIANO,.002,12);bolt((s*(x1-.012),*q_),.0055,'x',s,STEEL)
def spar(path,w=.017,h=.044,mat=DARK,sc=None,name='B Frame spar'):
    for s in (-1,1):sweep(name,bend([(s*x,y,z) for x,y,z in path],7),rrect(w,h,.32,4),mat,(0,.2,1),sc)
def yoke(y,z,mat=PIANO,x=.105,t=.012,nut=True):
    """Triple clamp plate."""
    out=[(-x-.030,y+.028),(-x+.0,y+.044),(-.035,y+.022),(.035,y+.022),(x,y+.044),(x+.030,y+.028),(x+.030,y-.006),(x,y-.022),(.034,y-.048),(-.034,y-.048),(-x,y-.022),(-x-.030,y-.006)]
    extrude('B Yoke',rounded(out,.012,3),lambda a,b,d:(a,b,z+d-(b-y)*.44),-t,t,mat)
    if nut:lathe('B Yoke nut',(0,y-.010,z),'z',[(t,.020),(t+.012,.020),(t+.014,.016),(t+.014,.0005)],SILVER,6)
def dash(c,w=.085,h=.05,tilt=.9,mat=PIANO):
    """Instrument unit; screen faces the rider."""
    ca,sa=cos(tilt),sin(tilt);P=lambda x,v,d=0:(c[0]+x,c[1]-v*ca*0+v*ca-d*sa,c[2]+v*sa+d*ca) if False else (c[0]+x,c[1]+v*cos(tilt)-d*sin(tilt),c[2]+v*sin(tilt)+d*cos(tilt))
    extrude('B Dash',rounded([(-w,-h),(w,-h),(w*.94,h),(-w*.94,h)],.014,4),P,-.022,.0,mat)
    if not lod:
        extrude('B Dash screen',rounded([(-w*.86,-h*.74),(w*.86,-h*.74),(w*.82,h*.8),(-w*.82,h*.8)],.008,3),P,.0,.0012,DARK)
        arc=[(-w*.70+ (1.32*w)*t,h*(.18+.36*sin(pi*t*.6))) for t in seq(0,1,14)]
        for i,(a,b) in enumerate(zip(arc,arc[1:])):extrude('B Dash bar',[(a[0]+.001,a[1]),(b[0]-.001,b[1]),(b[0]-.001,b[1]+.006),(a[0]+.001,a[1]+.006)],P,.0013,.0018,RUBY if i>10 else WHITE)
        legend('B Dash digits','88',lambda x,z,d:P(x,z,.0016+d),.0,-h*.22,.024,.016,.022,.0032,WHITE,stamped=False)
def cans(path,rad,mat=DARK,tip=SILVER,band=True,sq=(1,1)):
    sweep('B Muffler',path,rrect(1,1,1.,6),mat,(1,0,0),lambda t:(lerp([(0,rad[0]),(.25,rad[1]),(.8,rad[1]),(1,rad[2])],t)*sq[0],lerp([(0,rad[0]),(.25,rad[1]),(.8,rad[1]),(1,rad[2])],t)*sq[1]),True)
def swingset(px=.118,h=.034,rearw=.09,chainx=-.100,mat=DARK,brace=True,hugger=PIANO,rr=.112,piv=(-.17,.43),front=(-.06,.43),chainmat=GOLD,cal=PIANO):
    """Swingarm, chain, hugger and rear brake. Hangs from the pivot."""
    a=axles[0]
    for s in (-1,1):
        sweep('B Swingarm',bend([(s*px*.72,piv[0]+.03,piv[1]),(s*px*.92,piv[0]-.08,piv[1]-.004),(s*px,piv[0]-.22,piv[1]-.028),(s*px,a+.10,wr+.022),(s*px,a-.045,wr+.002)],6),rrect(.0135,h,.35,4),mat,(0,0,1),lambda t:(1,lerp([(0,1.15),(.45,1.12),(.8,.86),(1,.62)],t)))
        if brace:sweep('B Swing brace',bend([(s*px*.86,piv[0]-.05,piv[1]+.055),(s*px*.98,piv[0]-.18,piv[1]+.062),(s*px,a+.16,wr+.062)],5),rrect(.009,.016,.35,3),mat,(0,0,1))
        extrude('B Axle block',rounded([(a-.052,wr-.026),(a+.045,wr-.030),(a+.045,wr+.030),(a-.052,wr+.026)],.007,3),lambda y,z,d:(s*(px+.013+d),y,z),-.004,.006,SILVER,s<0)
        disc('B Axle nut',(a,wr),s*(px+.012),s*(px+.030),.016,STEEL,.002,6 if not lod else 6)
    tube('B Swing pivot',[(-px*.8,*piv),(px*.8,*piv)],.026,mat,16)
    block('B Swing bridge',(0,piv[0]-.075,piv[1]+.012),(px*1.7,.05,.055),mat,.008)
    if not lod:
        chain(front,(a,wr),.040,rr,chainx,chainmat)
        sweep('B Chain guard',bend([(chainx,a+.02,wr+rr+.020),(chainx,a+.18,wr+rr+.022),(chainx,front[0]-.09,front[1]+.066)],5),rrect(.012,.0022,.3,2),PIANO,(0,0,1))
    fender((a,wr),wr+.022,rearw*.92,-18,66,hugger,.028,(.6,.55),20)
    caliper((a+.112,wr+.098),.088,.72,cal,(.020,.036,.024))
def rearhang(p0,p1,text,mat=PIANO,ind=.105,tilt=.30,pl=(.19,.15)):
    """Plate holder with indicators and lamp below the tail."""
    sweep('B Plate stay',bend([(0,*p0),(0,(p0[0]*.55+p1[0]*.45),(p0[1]*.6+p1[1]*.4)),(0,*p1)],5),rrect(.026,.007,.4,3),mat,(0,0,1),lambda t:(mix(1.5,1,t),1))
    extrude('B Plate back',rounded([(-.085,-.075),(.085,-.075),(.07,.08),(-.07,.08)],.02,4),lambda x,z,d:(x,p1[0]+z*sin(tilt)-d*cos(tilt)+.008,p1[1]-.055+z*cos(tilt)+d*sin(tilt)),-.004,.002,mat)
    numberplate((0,p1[0]+.004,p1[1]-.055),tilt,text,*pl)
    for s in (-1,1):
        tube('B Indicator stalk',[(0,p1[0]+.03,p1[1]+.035),(s*ind*.75,p1[0]+.028,p1[1]+.036)],.0065,DARK,8);turnlamp((s*ind,p1[0]+.026,p1[1]+.036),s,(0,-1))
    block('B Plate lamp',(0,p1[0]+.010,p1[1]+.028),(.05,.018,.010),WHITE)

SPECS['nagin']=dict(kind='bike',wheels=(.318,.300),axles=(-.695,.700),ends=(-.90,.89),wheeltxt='',spokes=5)
def nagin_body():
    global nose,tail
    nose,tail=.885,-.83
    # ---- nose cowl with a cockpit opening and lamp recesses
    K=[(.40,.232,1.005,.86,.735,.55,.8),(.50,.236,1.015,.855,.73,.55,.8),(.62,.220,.998,.842,.725,.58,.8),(.72,.188,.950,.820,.722,.66,.8),(.80,.142,.893,.800,.728,.74,.8),(.855,.092,.850,.788,.738,.82,.9),(.888,.044,.818,.780,.750,.92,.95),(.902,.010,.794,.774,.760,1,1)]
    def crease(x,y,z):
        k=smooth(.90,.74,y);j=smooth(.90,.84,y)*smooth(.52,.66,y);return (x*(1+.055*k*tent(z,.893-.35*max(0,y-.72),.030)),y,z+ .014*j*max(0,1-abs(x)/.045)-.006*j*tent(abs(x),.085,.05))
    ob=hull('B Cowl',K,PAINT,44,30,crease);sk=Skin(ob);SKINS[:]=[sk];G=Ghost(sk)
    hole=[(-.150,.40-.02),(.150,.40-.02),(.158,.50),(.128,.60),(.070,.675),(0,.700),(-.070,.675),(-.128,.60),(-.158,.50)]
    cut(sk,hole,'z',1,floor=-.2)
    if not lod:hull('B Cowl in',[(k[0],k[1]-.008,k[2]-.35 if k[0]<.7 else k[2]-.07,k[3]-.02,k[4]+.01,k[5],k[6]) for k in K if k[0]<.83],DARK,24,12)
    for s in (-1,1):
        L=[(s*a,b) for a,b in ((.030,.776),(.075,.768),(.134,.795),(.182,.846),(.198,.888),(.160,.874),(.092,.840),(.036,.802))]
        g=cut(sk,rounded(L,.008,3),'y',1,floor=.01,lim=lambda c:c.y>.58)
        lay('B Lamp cavity',g,-.026,PIANO,True,PIANO);lay('B Lamp glass',Ghostcut(G,rounded(inset(L,.004),.006,3)),-.022,PIANO) if False else None
        for (x,z,R) in ((.076,.796,.0190),(.128,.826,.0175)):
            p=Vector(on(G,'y',1,(s*x,z),-.030));projector('B Projector',tuple(p),(s*.20,1,0),R,WHITE,SILVER)
        if not lod:
            ribbon('B Lamp brow',[(s*.040,.7985),(s*.094,.8360),(s*.158,.8685),(s*.188,.8800)],lambda x,z,d:tuple(Vector(on(G,'y',1,(x,z),-.012+d))),.0055,WHITE,(0,.002),s<0)
    # chin intake
    ch=[(-.052,.752),(.052,.752),(.036,.728),(-.036,.728)]
    extrude('B Chin intake',ch,lambda x,z,d:(x,.838+d-(.752-z)*.9,z),-.06,.004,DARK)
    # ---- side fairing
    F=tps([(.72,.80,.170),(.66,.70,.176),(.60,.60,.186),(.56,.48,.182),(.50,.36,.160),(.42,.24,.118),(.28,.18,.098),(.05,.165,.088),(-.12,.19,.090),(.60,.88,.226),(.45,.93,.242),(.28,.88,.222),(.12,.79,.190),(.45,.70,.262),(.30,.70,.252),(.15,.66,.212),(.40,.52,.246),(.25,.50,.236),(.12,.45,.190),(.30,.34,.196),(.12,.30,.158),(0,.27,.130)])
    def f(y,z):
        x=F(y,z);l=(z-.70)+(.62-y)*.30;x+=.011*smooth(-.030,.004,l)*smooth(.55,.35,abs(y-.40))*smooth(.24,.10,l);m=(z-.40)-(y-.40)*.55;x+=.008*smooth(.02,-.012,m);return x
    out=smoothpoly([(.735,.795,'c'),(.690,.715),(.640,.630),(.612,.530),(.560,.420),(.478,.285),(.40,.205),(.26,.172),(.06,.160),(-.13,.172,'c'),(-.165,.205),(-.03,.262),(.075,.330),(.135,.420),(.150,.520),(.110,.620),(.060,.700,'c'),(.060,.742),(.170,.815),(.330,.885),(.480,.930),(.600,.905)],6)
    vent=[(.500,.655),(.300,.690),(.245,.640),(.300,.560),(.430,.545),(.495,.600)]
    panel('B Fairing',out,f,PAINT,(1,-1),.022,.007,.010,DARK,holes=[rounded(vent,.018,4)] if not lod else [])
    if not lod:
        for s in (-1,1):
            extrude('B Vent floor',vent,lambda y,z,d:(s*(f(y,z)-.045+d),y,z),0,.002,DARK,s<0)
            for i in range(3):
                q=[(.475-i*.060,.660-i*-.006),(.440-i*.060,.553+i*.006)]
                sweep('B Vent blade',[(s*(f(*p)-.018),p[0],p[1]) for p in (q[0],((q[0][0]+q[1][0])/2-.012,(q[0][1]+q[1][1])/2),q[1])],rrect(.016,.0028,.3,2),PIANO,(0,.6,.1))
            tube('B Fairing seam',[(s*(f(y,z)+.0004),y,z) for y,z in densify([(.150,.520),(.30,.430),(.45,.385),(.545,.395)],.02)],.0022,DARK,5)
            for p in ((.55,.86),(.20,.80),(.09,.35),(-.08,.21),(.47,.33)):bolt((s*(f(*p)+.001),*p),.0055,'x',s,STEEL)
            turnlamp((s*(f(.585,.655)+.004),.585,.655),s,(0,1),PIANO,(.012,.034,.016))
    hull('B Belly',[(-.15,.080,.215,.19,.165,.8,.8),(-.05,.088,.23,.19,.158,.7,.7),(.25,.094,.25,.20,.165,.7,.7),(.40,.080,.28,.23,.200,.7,.7),(.45,.05,.29,.26,.235,.8,.8)],PAINT,20,10)
    # ---- inside: engine, radiator, pipes, frame
    sportengine()
    block('B Radiator',(0,.525,.60),(.33,.030,.27),DARK,.004,(-.22,0,0))
    if not lod:
        for i in range(15):block('B Radiator fin',(0,.541-.0035*(i-7)*-.6,.60+(i-7)*.0165),(.30,.006,.0025),STEEL,0,(-.22,0,0))
    for x in (-.115,-.04,.04,.115):
        tube('B Header',bend([(x,.355,.70),(x,.430,.665),(x*.95,.462,.54),(x*.85,.430,.36),(x*.62,.330,.225),(x*.4,.20,.190)],6),.0185,STEEL,N(14,6))
    tube('B Collector',bend([(0,.24,.190),(.01,.05,.180),(.04,-.12,.195),(.085,-.22,.235),(.118,-.32,.295)],7),[.036]*1 and .034,STEEL,N(18,7))
    spar([(.055,.415,.865),(.110,.340,.840),(.158,.200,.770),(.166,.050,.690),(.150,-.09,.585),(.128,-.165,.470),(.116,-.175,.375)],.0155,.040,DARK,lambda t:(1,lerp([(0,1.1),(.3,1.1),(.75,1.),(1,1.15)],t)))
    lathe('B Headstock',(0,.408,.865),'z',[(-.075,.036),(-.075,.040),(.055,.036),(.055,.03)],DARK,24)
    # ---- tank, seat, tail
    def knee(x,y,z):
        k=smooth(.17,.02,y)*smooth(.985,.90,z)*.14+.05*smooth(.95,.84,z);return (x*(1-k),y,z)
    tk=hull('B Tank',[(-.168,.070,.885,.862,.80,.7,.9),(-.13,.098,.925,.872,.785,.62,.9),(-.05,.138,.983,.885,.775,.60,.9),(.06,.168,1.026,.895,.77,.58,.9),(.17,.176,1.040,.900,.775,.58,.9),(.27,.160,1.026,.900,.80,.62,.9),(.335,.118,.985,.898,.83,.72,.9),(.355,.075,.950,.895,.85,.9,.9)],PAINT,40,26,knee)
    tg=Skin(tk)
    if not lod:
        c=on(tg,'z',1,(0,.185),-.004);lathe('B Tank cap',c,'z',[(0,.046),(.006,.045),(.010,.040),(.010,.022),(.012,.020),(.012,.0005)],PIANO,36)
        for i in range(6):a=i*tau/6+.3;lathe('B Cap bolt',(c[0]+.034*cos(a),c[1]+.034*sin(a),c[2]+.009),'z',[(0,.004),(.002,.0035),(.002,.0003)],SILVER,8)
        for s in (-1,1):
            pad=[(-.085,.838),(.075,.838),(.100,.868),(.020,.905),(-.080,.898)]
            ring=densify(rounded(pad,.014,3),.012,True);c=(0,.868);R=[ring]+[[(mix(p[0],c[0],t),mix(p[1],c[1],t)) for p in ring] for t in (.3,.6,.9)]
            grid('B Knee grip',list(range(len(ring))),[0,1,2,3],lambda i,k:tuple(Vector(on(tg,'x',s,R[k][i],.0022))),DARK,closedU=True,rev=s<0)
    hull('B Seat',[(-.478,.120,.892,.862,.825,.7,.8),(-.455,.140,.872,.845,.805,.6,.8),(-.38,.142,.850,.828,.785,.55,.8),(-.28,.125,.842,.822,.780,.55,.8),(-.19,.094,.860,.835,.785,.6,.8),(-.125,.070,.892,.86,.80,.7,.8)],DARK,30,18)
    def tailmod(x,y,z):return (x,y,z+.006*max(0,1-abs(x)/.02)*smooth(-.55,-.7,y))
    tl=hull('B Tail',[(-.26,.100,.790,.775,.755,.8,.8),(-.36,.142,.805,.785,.752,.7,.8),(-.45,.158,.862,.815,.765,.6,.8),(-.51,.155,.918,.850,.790,.6,.8),(-.62,.132,.958,.892,.838,.6,.8),(-.73,.100,.978,.925,.880,.65,.8),(-.80,.070,.985,.945,.912,.75,.85),(-.830,.045,.980,.955,.932,.9,.9)],PAINT,36,24,tailmod)
    tt=Ghost(Skin(tl))
    hull('B Pillion pad',[(-.690,.055,.988,.975,.95,.7,.8),(-.66,.090,.996,.975,.94,.6,.8),(-.57,.108,.982,.955,.92,.6,.8),(-.515,.095,.950,.93,.90,.7,.8),(-.500,.06,.93,.92,.90,.9,.9)],DARK,24,12)
    if not lod:
        for s in (-1,1):tube('B Tail seam',[on(tt,'x',s,p,.0006) for p in densify([(-.36,.792),(-.55,.855),(-.70,.922),(-.80,.950)],.02)],.002,DARK,5)
    extrude('B Tail lamp',rounded([(-.060,.930),(.060,.930),(.046,.966),(-.046,.966)],.008,3),lambda x,z,d:(x,-.826-d+abs(x)*.55,z),-.008,.006,RUBY,True)
    ledline('B Tail light',[(-.050,.945),(0,.940),(.050,.945)],lambda x,z,d:(x,-.834-d+abs(x)*.55,z),.007,LED,None,True)
    rearhang((-.72,.880),(-.905,.700),'RR 1212')
    # undertray and battery box keep the middle closed
    hull('B Undertail',[(-.70,.060,.900,.87,.845,.8,.8),(-.45,.095,.80,.77,.735,.7,.8),(-.22,.080,.80,.72,.66,.6,.7),(-.08,.105,.83,.72,.58,.6,.7),(.22,.130,.86,.76,.66,.6,.7)],DARK,20,10)
    SC=tps([(-.10,.76,.140),(-.10,.62,.142),(-.22,.80,.128),(-.24,.66,.112),(-.36,.77,.128),(-.05,.70,.150)])
    panel('B Side cover',smoothpoly([(-.030,.780,'c'),(-.060,.660),(-.130,.585),(-.200,.600),(-.250,.700),(-.360,.760,'c'),(-.250,.795),(-.150,.810)],5),SC,PIANO,(1,-1),.022,.006,.008,DARK)
    for s in (-1,1):
        sweep('B Subframe',bend([(s*.110,-.13,.640),(s*.105,-.30,.700),(s*.090,-.52,.800),(s*.060,-.70,.880)],6),rrect(.010,.015,.35,3),DARK)
        sweep('B Subframe',bend([(s*.110,-.17,.500),(s*.100,-.30,.610),(s*.092,-.46,.765)],5),rrect(.008,.011,.35,3),DARK)
    coilover((0,-.23,.455),(0,-.12,.690),.030,RED,SILVER,7)
    # exhaust can on the right
    cans(bend([(.118,-.32,.295),(.150,-.38,.345),(.172,-.46,.385),(.186,-.60,.430),(.192,-.735,.470)],6),(.030,.072,.058),DARK,sq=(.80,1.16))
    a=Vector((.192,-.735,.470));d=Vector((.03,-1,.29)).normalized()
    for k,(t0,t1,r0,r1,m) in enumerate(((-.030,.016,.0605,.0585,SILVER),(.016,.022,.0585,.036,PIANO),(.022,-.05,.033,.030,DARK))):
        sweep('B Can end',[tuple(a+d*t0),tuple(a+d*t1)],rrect(1,1,1.,6),m,(1,0,0),lambda t:(mix(r0,r1,t)*.80,mix(r0,r1,t)*1.16),True)
    for s in (-1,1):
        extrude('B Heel plate',rounded([(-.16,.51),(-.13,.40),(-.24,.33),(-.33,.40),(-.31,.47),(-.22,.50)],.02,4),lambda y,z,d:(s*(.150+d),y,z),-.004,.004,SILVER,s<0)
        footpeg(s,(.155,-.285,.405));tube('B Pedal',bend([(s*.168,-.18,.385),(s*.178,-.10,.360),(s*.186,-.045,.352)],4),.0065,SILVER,8);tube('B Pedal tip',[(s*.180,-.045,.352),(s*.215,-.045,.352)],.0085,DARK,8)
    tube('B Stand',bend([(-.105,-.06,.215),(-.150,-.14,.190),(-.172,-.30,.190)],4),.0095,DARK,8)
    # mirrors on the cowl, dash inside it
    for s in (-1,1):mirrorpod(s,(.340,.470,1.105),.22,(.074,.030,.040),PIANO,[(.170,.600,.985),(.215,.575,1.030),(.285,.505,1.080)],.0085)
    dash((0,.475,.985),.078,.040,1.0)
    tube('B Dash stay',[(0,.60,.90),(0,.50,.97)],.02,DARK,8)
def nagin_screen():
    B=lambda u:(.158*sin(u*1.32)/sin(1.32),.702-.205*u*u-.02*u**4,.972+.036*u*u);T=lambda u:(.112*u,.452-.055*u*u,1.150-.050*u*u-.01*u**4)
    def P(u,v,d=0):
        b,t=Vector(B(u)),Vector(T(u));q=b.lerp(t,v);k=4*v*(1-v);return (q.x*(1+.10*k),q.y+.022*k*(1-u*u*.6)-d,q.z+.016*k-d)
    grid('B Screen',seq(-1,1,N(30,9)),seq(0,1,N(16,5)),P,GLASS)
def nagin_steer():
    for s in (-1,1):usdfork(s*.105,(.402,.955),(.700,.300),.0265,.0205,.55,DARK,DARK,'u')
    yoke(.402,.940,PIANO);yoke(.480,.770,DARK,nut=False)
    tube('B Stem',[(0,.395,.93),(0,.470,.765)],.018,STEEL,12)
    for s in (-1,1):
        c=(.150,.395,.900);d=Vector((1,-.34,-.17)).normalized()
        lathe('B Clip-on',(s*.105,.420,.905),'z',[(-.016,.030),(-.016,.034),(.016,.034),(.016,.030)],PIANO,24)
        tube('B Bar',[(s*.125,.405,.905),(s*(c[0]+d.x*.09),c[1]+d.y*.09,c[2]+d.z*.09)],.011,DARK,12)
        g=Vector(c)+d*.085;grip(s,tuple(g),tuple(d))
    reservoir((.150,.455,.945),.018,.034)
    tube('B Hose',bend([(.15,.455,.945),(.10,.50,.93),(.06,.50,.84),(.10,.53,.74)],6),.004,DARK,6)
def nagin_lower():
    for s in (-1,1):
        usdfork(s*.105,(.402,.955),(.700,.300),.0265,.0205,.55,DARK,DARK,'l')
        caliper((.612,.372),s*.0725,-.62+pi/2,PIANO,(.026,.056,.030))
        sweep('B Caliper arm',[(s*.100,.655,.36),(s*.086,.620,.375)],rrect(.010,.024,.3,2),DARK)
    tube('B Axle',[(-.128,.700,.300),(.128,.700,.300)],.0125,STEEL,14);tube('B Axle nut',[(.120,.700,.300),(.134,.700,.300)],.019,SILVER,6)
    fender((.700,.300),.330,.076,-34,62,PAINT,.050,(.62,.42),28)
    for s in (-1,1):sweep('B Fender stay',bend([(s*.078,.655,.590),(s*.094,.650,.520),(s*.106,.648,.440)],4),rrect(.004,.026,.3,2),PAINT)
def nagin_front():
    mototyre(.300,.060,.216,True);motorim(.216,.047,PIANO);caststar(.216,.047,PIANO,6,'blade',.030,.058)
    for s in (-1,1):petal(s*.0725,.155,.100,s)
def nagin_rear():
    mototyre(.318,.090,.216,False);motorim(.216,.072,PIANO);caststar(.216,.072,PIANO,6,'blade',.036,.075)
    petal(.088,.110,.068,1);sprocket(-.100,.112,43)
SPECS['nagin'].update(groups=[('body',nagin_body,(0,0,0)),('rear',nagin_rear,(0,-.695,.318)),('stee',nagin_steer,(0,.420,.880)),('lowr',nagin_lower,(0,.420,.880)),('fron',nagin_front,(0,.700,.300)),('swng',lambda:swingset(chainmat=STEEL),(0,-.17,.43)),('scre',nagin_screen,(0,0,0))],
    merge=('lowr','swng'),into={'body':['swng'],'stee':['lowr']})
