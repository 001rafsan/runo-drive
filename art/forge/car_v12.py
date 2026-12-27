SPECS['v12']=dict(style=1,ends=(-2.36,2.47),axles=(-1.36,1.42),wheels=(.364,.350),track=1.02,hub=.868,base=.118,tyre=(.150,.272),rim='star',spokes=5,hubface=.110,lip=ALLOY,gap=.026,
 width=[(-2.36,.86),(-2.18,.955),(-1.9,1.005),(-1.36,1.022),(-1.0,1.005),(-.60,.955),(-.1,.925),(.4,.920),(.8,.945),(1.1,.99),(1.42,1.010),(1.75,1.0),(2.05,.945),(2.28,.85),(2.47,.72)],
 waist=[(-2.36,.80),(-2.0,.855),(-1.36,.865),(-.95,.83),(-.45,.755),(.2,.70),(.7,.69),(1.1,.715),(1.42,.720),(1.72,.675),(2.0,.585),(2.26,.485),(2.47,.41)],
 hood=[(-2.36,.90),(-2.0,.935),(-1.4,.94),(-.6,.89),(.2,.82),(.85,.755),(1.4,.665),(1.85,.575),(2.2,.495),(2.47,.435)],
 shoulder=[(-2.36,.07),(-1.6,.085),(-1.0,.085),(-.4,.07),(.4,.06),(1.0,.065),(1.45,.070),(2.0,.05),(2.47,.035)],
 roll=[(-2.36,.12),(-1.4,.16),(-.6,.11),(.4,.10),(1.0,.12),(1.5,.13),(2.1,.12),(2.47,.10)],
 flat=.28,crown=.012,square=.9,
 door=[(0,0),(.08,.006),(.18,.040),(.32,.056),(.50,.066),(.66,.082),(.8,.12),(.92,.155),(1,.17)],
 quarter=[(0,0),(.15,.002),(.4,.014),(.65,.034),(.85,.055),(1,.07)],cheek=[(0,0),(.2,.003),(.5,.016),(.75,.024),(1,.028)],
 field=(.40,.68),blend=.12,flare=(.014,.075),
 nose=[(.118,.035),(.17,.015),(.215,.018),(.30,.030),(.36,.022),(.41,.004),(.44,.0),(.49,.045),(.56,.13)],nosePlan=(.33,.10,.05),
 tail=[(.118,.22),(.22,.17),(.36,.12),(.50,.09),(.60,.075),(.70,.05),(.78,.008),(.83,0),(.90,.02)],tailPlan=(.10,.05,.05),
 ridges=[lambda y,u,x:.030*tent(u,.52,.085)*smooth(1.05,1.55,y)*smooth(2.42,1.9,y)-.016*smooth(.50,.0,u)*smooth(1.15,1.6,y)*smooth(2.4,1.9,y),
         lambda y,u,x:.020*smooth(.86,.99,u)*smooth(1.0,1.3,y)*smooth(2.2,1.7,y)],
 glass=([(-1.95,.935),(-1.55,.995),(-1.1,1.075),(-.65,1.135),(-.30,1.160),(0,1.158),(.22,1.135),(.48,1.06),(.80,.935),(1.12,.79),(1.38,.62)],
   [(-1.95,.44),(-1.2,.48),(-.6,.53),(-.05,.555),(.35,.60),(.9,.70),(1.38,.79)],
   [(-1.95,.10),(-1.0,.05),(-.3,.0),(.25,-.10),(.85,-.21),(1.38,-.28)],
   [(-1.95,.82),(-1.1,.86),(-.5,.845),(.2,.825),(.75,.83),(1.38,.79)]),
 roofCrown=.018,roofShape=[lambda s,u:-.022*smooth(.42,.0,abs(u))*smooth(-1.2,-.5,s)*smooth(.25,-.1,s)],plate='RR 1015')
def b_v12():
    sk,rf,skG,rfG=bodyAndCanopy()
    fr=lambda x,z,d=0:on(skG,'y',1,(x,z),d);re=lambda x,z,d=0:on(skG,'y',-1,(x,z),d)
    ws=[(-.61,.36),(0,.29),(.61,.36),(.74,1.08),(.42,1.21),(0,1.245),(-.42,1.21),(-.74,1.08)]
    window('11 · Windscreen',rf,'z',1,rounded(ws,.05),.03);S['wiperBow']=-.17;wipers(1.145)
    for s in (-1,1):
        w=rounded([(.84,.815),(.32,1.065),(-.10,1.108),(-.45,1.070),(-.84,.935),(-.70,.835),(-.2,.812)],.03)
        window('12 · Side glass',rf,'x',s,w,.020)
        q=rounded([(-.47,1.085),(-.88,.945),(-.73,.835),(-1.15,.86),(-1.62,.935),(-1.02,1.03)],.012)
        p=cut(rf,q,'x',s);lay('16 · Quarter duct',p,-.024,DARK,-.024,PIANO)
        ribbon('16 · Quarter blade',[(-.75,.905),(-1.05,.93),(-1.45,.945)],lambda y,z,d=0:on(rfG,'x',s,(y,z),d),.020,PIANO,(-.004,.012),s>0)
    ec=rounded([(-.36,-.70),(.36,-.70),(.33,-1.85),(-.33,-1.85)],.05);p=cut(rf,ec,'z',1);lay('56 · Engine bay',p,-.06,DARK,-.06,PIANO)
    if not lod:
        for s in (-1,1):
            for i in range(6):
                y=-.86-.15*i;lathe('57 · Engine runner',(s*.12,y,.955-.075*(i/6)),'x',[(-.095,.032),(.095,.032)],RED if i%2 else ALLOY,14)
            tube('57 · Engine rail',[(s*.215,-.80,.99),(s*.205,-1.3,.955),(s*.19,-1.72,.925)],.016,SILVER,8)
        block('57 · Engine cover',(0,-1.25,.955),(.055,.85,.03),PIANO,.006,(-.075,0,0))
        for i in range(3):
            y=-.95-.32*i;tube('57 · Brace',[on(rfG,'z',1,(-.35,y+.10),-.004),on(rfG,'z',1,(0,y-.05),-.004),on(rfG,'z',1,(.35,y+.10),-.004)],.012,CARBON,8)
    # ---- front: black band between the lamps, body coloured chin, Y lights
    E=lambda x,z,d=0:onEnd(1,x,z,d)
    half=[(0,.318),(.16,.372),(.46,.398),(.62,.440),(.80,.515),(.90,.560),(.955,.555),(.965,.44),(.955,.30),(.93,.19),(.70,.165),(.30,.165),(0,.165)]
    f=rounded([(x,z) for x,z in half]+[(-x,z) for x,z in half[-2:0:-1]],.012);p=cut(sk,f,'y',1);rim('40 · Face wall',p,-.11,PIANO,True);lay('40 · Face back',p,-.11,DARK,flat=True)
    netting('40 · Centre net',inset(rounded([(-.40,.20),(.40,.20),(.36,.345),(0,.29),(-.36,.345)],.01),.004),lambda x,z:E(x,z,-.075),.036,ACCENT,.82,True)
    for s in (-1,1):
        netting('40 · Side net',inset(rounded([(s*.56,.225),(s*.88,.245),(s*.86,.355),(s*.54,.335)],.01),.004),lambda x,z:E(x,z,-.070),.034,ACCENT,.82,True)
        for z in (.25,.28,.31,.34):
            if not lod:ribbon('40 · Radiator fin',[(s*.60,z),(s*.80,z+.008)],lambda x,z,d=0:E(x,z,d-.05),.007,STEEL,(0,.006),s<0)
        # shelf under the hood edge holding the lamps
        n=N(24,6)
        grid('44 · Lamp shelf',seq(.10,.955,n),[0.,.35,.7,1.],lambda x,t:E(s*x,mix(lerp([(.10,.350),(.46,.392),(.62,.432),(.80,.505),(.90,.548),(.955,.54)],x),lerp([(.10,.325),(.50,.350),(.80,.385),(.955,.40)],x),t),-.055+.035*t),PIANO,rev=s>0)
        at=lambda x,z,d=0:E(s*x,z,d-.012)
        ledline('44 · Y upper',[(.930,.538),(.875,.470),(.810,.385)],at,.020,rev=s>0,lift=.016)
        ledline('44 · Y inner',[(.810,.385),(.65,.366),(.47,.352)],at,.018,rev=s>0,lift=.016)
        ledline('44 · Y lower',[(.810,.385),(.845,.325),(.885,.250)],at,.020,rev=s>0,lift=.016)
        projector('44 · Main lamp',E(s*.735,.432,-.030),(s*.10,1,.10),.030);projector('44 · Second lamp',E(s*.62,.400,-.030),(s*.06,1,.10),.022)
        if not lod:projector('44 · Low lens',E(s*.45,.285,-.045),(0,1,.06),.030,PIANO,ALLOY)
        # painted chin: a blade from the outer corner to the centre, folding down
        ch=[(s*x,z) for x,z in [(.985,.31),(.985,.165),(.72,.150),(.40,.150),(.30,.205),(.42,.222),(.70,.205),(.90,.255)]]
        extrude('41 · Chin blade',densify(ch,.04,True),lambda x,z,d:E(x,z,d),-.05,.012,PAINT,s<0)
        extrude('41 · Chin edge',[(s*x,z) for x,z in [(.40,.215),(.70,.200),(.90,.250),(.90,.243),(.70,.192),(.40,.207)]],lambda x,z,d:E(x,z,d),.008,.017,SILVER,s<0)
    extrude('42 · Centre lip',densify([(-.40,.175),(0,.160),(.40,.175),(.40,.140),(0,.130),(-.40,.140)],.05,True),lambda x,z,d:E(x,z,d),-.04,.022,CARBON,True)
    def spl(u,k):
        a=abs(u);x=u*.90;yb=nose-.06-.33*u*u-.11*a**8-.05*a**16;return x,yb+k[0],.094+k[1]+.02*a**4
    grid('42 · Splitter',seq(-1,1,N(46,12)),[(-.26,.03),(-.02,.026),(.030,.014),(.040,.005),(.034,-.002),(-.26,-.004)],spl,CARBON,rev=True)
    # ---- side
    for s in (-1,1):
        d=rounded([(-.60,.70),(-.97,.74),(-1.00,.52),(-.93,.30),(-.56,.205),(-.60,.33),(-.76,.47)],.015);p=cut(sk,d,'x',s);rim('16 · Scoop wall',p,-.15,PIANO,True);lay('16 · Scoop back',p,-.15,DARK,flat=True)
        ribbon('16 · Scoop vane',[(-.955,.60),(-.82,.47),(-.62,.28)],lambda y,z,d=0:on(skG,'x',s,(y,z),d-.03),.034,PIANO,(-.01,.012),s>0)
        b=rounded([(.86,.17),(.86,.47),(.79,.55),(.60,.215),(.62,.17)],.01);p=cut(sk,b,'x',s);lay('16 · Fender blade',p,-.02,PIANO,-.02,PIANO)
        seam('15 · Door line',skG,'x',s,[(.78,.735),(.745,.64),(.70,.50),(.58,.30),(.44,.235),(-.40,.235),(-.60,.36),(-.72,.52),(-.60,.70),(-.58,.80)],.0028,smooth_=4)
        h=rounded([(-.30,.700),(-.52,.715),(-.53,.685),(-.32,.672)],.006);p=cut(sk,h,'x',s);lay('15 · Handle pocket',p,-.010,DARK,-.01,DARK)
        # sharp crease running back over the door
        f=rounded([(1.98,.50),(1.88,.505),(1.86,.485),(1.96,.478)],.006);p=cut(sk,f,'x',s);lay('42 · Side marker',p,.003,GOLD,0,PIANO)
        # black strip on the front fender top
        t=[(s*x,y) for x,y in [(.86,1.12),(.93,1.16),(.93,1.62),(.88,1.72)]];p=cut(sk,rounded(t,.02),'z',1);lay('43 · Fender strip',p,0,PIANO)
    bladeSill([(-.09,.20),(-.005,.190),(.045,.150),(.085,.132),(.098,.118),(.09,.105),(-.05,.100)],PIANO,(.05,.05))
    if not lod:bladeSill([(.080,.140),(.100,.126),(.100,.119)],SILVER,(.12,.35))
    mirror(.66,.925,.99,(.118,.052,.095),foot=(.78,.06,-.085),square=.66)
    hoodl=[(-.60,1.16),(-.56,1.5),(-.42,1.95),(-.20,2.25),(-.05,2.33),(.05,2.33),(.20,2.25),(.42,1.95),(.56,1.5),(.60,1.16)];seam('43 · Hood line',skG,'z',1,hoodl,.0028,smooth_=4)
    # ---- tail: black hexagons, Y lights, high exhausts
    b=rounded([(-.80,.565),(.80,.565),(.87,.70),(.72,.755),(-.72,.755),(-.87,.70)],.012);p=cut(sk,b,'y',-1);rim('51 · Tail wall',p,-.045,PIANO,True);lay('51 · Tail back',p,-.045,DARK,flat=True)
    netting('51 · Tail net',inset(b,.006),lambda x,z:re(x,z,-.030),.034,ACCENT,.82)
    for s in (-1,1):
        at=lambda x,z,d=0:re(s*x,z,d-.014)
        ledline('51 · Y top',[(.48,.700),(.655,.665),(.84,.722)],at,.015,LED,RUBY,s>0,.016);ledline('51 · Y leg',[(.655,.665),(.70,.595)],at,.015,LED,RUBY,s>0,.016)
        ledline('51 · Stop',[(.70,.655),(.83,.690)],at,.011,STOP,None,s>0,.014);ledline('51 · Reverse',[(.55,.605),(.62,.600)],at,.012,WHITE,None,s>0,.010)
        hexa=[(s*.205+.105*cos(a),.640+.092*sin(a)) for a in seq(0,tau,6)[:-1]]
        extrude('54 · Exhaust hexagon',hexa,lambda x,z,d:(x,tail+.045-d,z),-.06,.045,SILVER,False,(False,False));extrude('54 · Exhaust inner',inset(hexa,.012),lambda x,z,d:(x,tail+.045-d,z),-.06,.043,DARK,True,(False,False))
        fill('54 · Exhaust bore',hexa,lambda x,z:(x,tail+.08,z),DARK)
    lo=rounded([(-.90,.17),(.90,.17),(.90,.40),(.74,.50),(-.74,.50),(-.90,.40)],.02);p=cut(sk,lo,'y',-1);rim('55 · Lower wall',p,-.05,PIANO,True);lay('55 · Lower back',p,-.05,DARK,flat=True)
    netting('55 · Lower net',inset(rounded([(-.88,.30),(.88,.30),(.88,.39),(.73,.485),(-.73,.485),(-.88,.39)],.02),.008),lambda x,z:re(x,z,-.034),.044,ACCENT,.82)
    plateRear(.385,.080,S['plate'],.42)
    for i in range(7):
        x=(i-3)*.21;extrude('55 · Diffuser fin',[(-.06,.10),(.36,.12),(.36,.15),(.0,.31)],lambda a,z,d:(x+d,tail+.10+.10*x*x+a,z),-.004,.004,CARBON)
    grid('55 · Diffuser plane',seq(-1,1,N(30,8)),[(.45,.115),(.06,.225),(.0,.245),(-.014,.236),(-.0,.222),(.44,.10)],lambda u,k:(u*.88,tail+.085+.13*u*u+k[0],k[1]),CARBON)
    with Tag(1):
        wg=lambda u,c,h:(u*.76,tail+.27-c+.12*u*u,.965+h+.012*(1-u*u)+.02*smooth(.55,1,abs(u))-.06*c)
        foil('66 · Wing',seq(-1,1,N(28,8)),.22,CARBON,wg,.026,.010,12,True)
        for s in (-1,1):extrude('66 · Wing stay',[(tail+.26,.89),(tail+.14,.89),(tail+.10,.965),(tail+.20,.97)],lambda y,z,d:(s*(.38+d),y,z),0,.016,PIANO,s>0)
    with Tag(2):gtwing(skG,.93,tail+.03,1.195,.32,.42)
    with Tag(4):canards(skG,2.10,((.30,.20),(.20,.22)));lipkit(skG,.95,.080,.075,.06,(.33,.11,.05));skirtfins((-.45,.05,.5),.115,z=.095)
    with Tag(5):scoop(skG,1.40,1.90,.17,.040)

BUILD['v12']=b_v12
