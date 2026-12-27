SPECS['v10']=dict(style=1,ends=(-2.22,2.30),axles=(-1.30,1.33),wheels=(.352,.342),track=1.045,hub=.893,base=.118,tyre=(.150,.262),rim='mesh',spokes=10,hubface=.106,lip=ALLOY,
 width=[(-2.22,.90),(-2.06,.985),(-1.82,1.035),(-1.3,1.052),(-.95,1.035),(-.60,.975),(-.1,.948),(.4,.945),(.75,.972),(1.0,1.022),(1.33,1.040),(1.68,1.030),(1.95,.975),(2.14,.885),(2.30,.77)],
 waist=[(-2.22,.80),(-1.9,.835),(-1.3,.85),(-.9,.82),(-.4,.75),(.2,.70),(.7,.70),(1.05,.712),(1.33,.705),(1.62,.665),(1.9,.58),(2.12,.495),(2.30,.425)],
 hood=[(-2.22,.885),(-1.9,.91),(-1.4,.92),(-.6,.87),(.2,.80),(.85,.735),(1.35,.655),(1.8,.565),(2.1,.50),(2.30,.455)],
 shoulder=[(-2.22,.075),(-1.6,.085),(-1.0,.09),(-.4,.075),(.4,.07),(1.0,.075),(1.4,.075),(1.9,.055),(2.30,.04)],
 roll=[(-2.22,.13),(-1.4,.19),(-.6,.13),(.4,.11),(1.0,.14),(1.5,.16),(2.0,.15),(2.30,.12)],
 flat=.30,crown=.016,
 door=[(0,0),(.08,.004),(.2,.034),(.34,.046),(.52,.052),(.66,.070),(.8,.125),(.92,.165),(1,.18)],
 quarter=[(0,0),(.15,.002),(.4,.012),(.65,.03),(.85,.05),(1,.065)],
 cheek=[(0,0),(.2,.004),(.5,.020),(.75,.028),(1,.03)],
 field=(.40,.66),blend=.13,flare=(.020,.085),
 nose=[(.118,.05),(.20,.030),(.30,.018),(.385,.004),(.43,0),(.47,.02),(.52,.07)],nosePlan=(.255,.10,.05),
 tail=[(.118,.19),(.22,.145),(.36,.10),(.50,.085),(.60,.075),(.70,.045),(.78,.004),(.83,0),(.89,.02)],tailPlan=(.06,.04,.05),
 ridges=[lambda y,u,x:.020*tent(u,.50,.10)*smooth(.75,1.1,y)*smooth(2.25,1.9,y),lambda y,u,x:.018*smooth(.86,.99,u)*smooth(.95,1.2,y)*smooth(2.1,1.6,y)],
 glass=([(-1.80,.925),(-1.45,.99),(-1.05,1.075),(-.65,1.135),(-.35,1.16),(-.05,1.165),(.18,1.145),(.42,1.075),(.72,.94),(1.02,.79),(1.28,.62)],
   [(-1.80,.50),(-1.2,.50),(-.6,.53),(-.05,.56),(.35,.60),(.85,.70),(1.28,.79)],
   [(-1.80,.10),(-1.0,.05),(-.3,.0),(.25,-.10),(.8,-.21),(1.28,-.28)],
   [(-1.80,.85),(-1.1,.875),(-.5,.86),(.2,.845),(.7,.85),(1.28,.81)]),
 roofCrown=.026)
def b_v10():
    sk,rf,skCopy,rfCopy=bodyAndCanopy()
    F=lambda x,z,d=0:on(sk,'y',1,(x,z),d);T=lambda x,z,d=0:on(sk,'y',-1,(x,z),d)
    # ---- glass
    ws=[(-.60,.31),(0,.245),(.60,.31),(.735,.99),(.40,1.10),(0,1.135),(-.40,1.10),(-.735,.99)]
    window('11 · Windscreen',rf,'z',1,rounded(ws,.05),.03)
    S['wiperBow']=-.16;wipers(1.045)
    for s in (-1,1):
        w=rounded([(.80,.835),(.27,1.075),(-.12,1.118),(-.42,1.085),(-.86,.955),(-.70,.865),(-.2,.838)],.03)
        window('12 · Side glass',rf,'x',s,w,.020)
        q=rounded([(-.44,1.092),(-.88,.962),(-.73,.862),(-1.10,.868),(-1.42,.915),(-.95,1.02)],.012)
        p=cut(rf,q,'x',s);lay('16 · Quarter duct',p,-.02,DARK,-.02,PIANO)
    # ---- engine cover: black louvres between two buttresses
    ec=rounded([(-.42,-.62),(.42,-.62),(.40,-1.72),(-.40,-1.72)],.05)
    p=cut(rf,ec,'z',1);lay('56 · Engine bay',p,-.055,DARK,-.055,PIANO)
    for i in range(6 if not lod else 3):
        y=-.72-.165*i*(1 if not lod else 2)
        def slat(u,k):
            a,h=k;x=u*.40;return on(rfCopy,'z',1,(x,y+a),h)
        grid('56 · Engine louvre',seq(-1,1,N(20,5)),[(.055,-.03),(.045,-.006),(-.045,.012),(-.06,.004),(-.055,-.004)],slat,PIANO)
    # ---- lamps
    for s in (-1,1):
        hl=[(s*x,z) for x,z in rounded([(.43,.498),(.50,.474),(.80,.512),(.93,.606),(.89,.618),(.62,.556)],.01)]
        p=cut(sk,hl,'y',1);lay('44 · Lamp tray',p,-.022,PIANO,-.022,PIANO)
        at=lambda x,z,d=0:on(skCopy,'y',1,(s*x,z),d-.018)
        ledline('44 · Lamp upper',[(.465,.495),(.62,.532),(.88,.606)],at,.013,rev=s<0,lift=.012)
        ledline('44 · Lamp Y in',[(.60,.526),(.66,.497)],at,.011,rev=s<0,lift=.012)
        ledline('44 · Lamp Y out',[(.73,.562),(.80,.528)],at,.011,rev=s<0,lift=.012)
        for x,z in ((.69,.530),(.80,.564)):
            projector('44 · Projector',at(x,z,.012),(s*.12,1,.25),.024)
    # ---- mouth
    half=[(0,.300),(.15,.352),(.46,.368),(.70,.395),(.875,.425),(.905,.30),(.86,.185),(.62,.150),(0,.150)]
    mouth=rounded([(x,z) for x,z in half]+[(-x,z) for x,z in half[-2:0:-1]],.02)
    p=cut(sk,mouth,'y',1);rim('40 · Mouth wall',p,-.12,PIANO,True)
    lay('40 · Mouth back',p,-.12,DARK,flat=True)
    netting('40 · Mouth net',inset(mouth,.01),lambda x,z:on(skCopy,'y',1,(x,z),-.095),.042,ACCENT,.84,True)
    for z in (.20,.255,.31):
        grid('40 · Slat',seq(-.62,.62,N(30,8)),[(-.012,-.055),(-.004,-.022),(.006,-.022),(.010,-.055)],lambda x,k:on(skCopy,'y',1,(x,z+k[0]+.03*abs(x)),k[1]),CARBON,rev=True)
    for s in (-1,1):
        # painted blade across the outer intake
        bl=[(s*x,z) for x,z in [(.92,.415),(.80,.420),(.545,.165),(.665,.150)]]
        extrude('41 · Corner blade',bl,lambda x,z,d:on(skCopy,'y',1,(x,z),d),-.05,.004,PAINT,s<0,bevel=.004)
        bl=[(s*x,z) for x,z in [(.86,.405),(.835,.405),(.625,.170),(.65,.166)]]
        # canard
        extrude('42 · Canard',[(0,0),(.17,.02),(.13,.075),(.0,.06)],lambda a,b,h:tuple(Vector(on(skCopy,'x',s,(1.98-a,.33+.10*a),0))+Vector((s*b*1.0,0,h+.12*b))),0,.007,CARBON,s<0)
    # ---- splitter
    def spl(u,k):
        a=abs(u);x=u*(.985);yb=nose-.03-.255*u*u-.12*a**8-.05*a**16;return x,yb+k[0]+.03*(1-a**4),.088+k[1]+.012*a**6
    grid('42 · Splitter',seq(-1,1,N(50,14)),[(-.30,.022),(-.02,.022),(.050,.010),(.064,.003),(.060,-.003),(-.30,-.006)],spl,CARBON,rev=True)
    for s in (-1,1):extrude('42 · Splitter plate',[(1.80,.088),(2.10,.088),(2.06,.17),(1.86,.20)],lambda y,z,d:(s*(.985+d),y,z),-.004,.006,CARBON,s>0)
    # ---- side
    for s in (-1,1):
        duct=rounded([(-.98,.30),(-.52,.215),(-.60,.36),(-.86,.575),(-.985,.60)],.018)
        p=cut(sk,duct,'x',s);rim('16 · Side duct wall',p,-.13,PIANO,True);lay('16 · Side duct back',p,-.13,DARK,flat=True)
        for t in (.33,.62):
            seam('16 · Duct vane',skCopy,'x',s,[mix(Vector((-.98,.30)),Vector((-.985,.60)),t)[:],mix(Vector((-.52,.215)),Vector((-.70,.45)),t)[:]],.007,mat=ALLOY,lift=-.03)
        # vent behind the front wheel
        v=rounded([(.86,.52),(.79,.56),(.74,.34),(.80,.22),(.88,.22)],.012)
        p=cut(sk,v,'x',s);lay('16 · Fender vent',p,-.03,DARK,-.03,PIANO,True)
        for z in (.30,.38,.46):seam('16 · Fender slat',skCopy,'x',s,[(.76,z-.02),(.87,z+.02)],.006,mat=PIANO,lift=-.008)
        # door cut, handle, over-fender joints
        seam('15 · Door line',skCopy,'x',s,[(.70,.76),(.66,.62),(.62,.42),(.56,.27),(.40,.235),(-.34,.235),(-.52,.34),(-.66,.52),(-.70,.70),(-.62,.80)],.0028,smooth_=5)
        h=rounded([(-.36,.715),(-.60,.735),(-.61,.705),(-.38,.688)],.008);p=cut(sk,h,'x',s);lay('15 · Handle pocket',p,-.012,DARK,-.012,DARK)
        seam('15 · Front fender joint',skCopy,'x',s,[(1.86,.62),(1.80,.52),(1.80,.28)],.0026)
        seam('15 · Rear fender joint',skCopy,'x',s,[(-.93,.84),(-.93,.70),(-.90,.62)],.0026)
    bladeSill([(-.10,.17),(-.01,.165),(.045,.140),(.095,.128),(.112,.118),(.108,.106),(-.02,.100),(-.12,.108)],CARBON,(.06,.06))
    for s in (-1,1):
        for y in (-.70,.62):extrude('14 · Skirt winglet',[(0,0),(.16,0),(.10,.085),(.02,.07)],lambda a,b,d:(s*(sideX(y,.16)+.085+d),y+a-.08,.118+b),0,.006,CARBON,s<0)
    mirror(.60,.925,1.0,(.115,.050,.09),foot=(.80,.06,-.085),square=.72)
    # ---- hood lines
    seam('43 · Hood line',skCopy,'z',1,[(-.62,1.06),(-.60,1.35),(-.50,1.75),(-.33,2.02),(-.10,2.14),(.10,2.14),(.33,2.02),(.50,1.75),(.60,1.35),(.62,1.06)],.0028,smooth_=5)
    # ---- tail
    band_=[(-.80,.60),(.80,.60),(.84,.70),(.60,.735),(-.60,.735),(-.84,.70)]
    p=cut(sk,rounded(band_,.015),'y',-1);rim('51 · Tail band wall',p,-.03,PIANO,True);lay('51 · Tail band',p,-.03,PIANO,flat=True)
    netting('51 · Tail net',inset(rounded([(-.52,.61),(.52,.61),(.50,.72),(-.50,.72)],.01),.004),lambda x,z:on(skCopy,'y',-1,(x,z),-.018),.034,ACCENT,.82)
    for s in (-1,1):
        at=lambda x,z,d=0:on(skCopy,'y',-1,(s*x,z),d-.018)
        ledline('51 · Tail top',[(.57,.712),(.80,.695)],at,.012,LED,RUBY,s>0,.016)
        ledline('51 · Tail Y',[(.66,.703),(.60,.655),(.79,.625)],at,.012,LED,RUBY,s>0,.016)
        ledline('51 · Stop',[(.70,.668),(.80,.660)],at,.014,STOP,RUBY,s>0,.012)
        ledline('51 · Reverse',[(.56,.625),(.585,.640)],at,.010,WHITE,None,s>0,.010)
    low=rounded([(-.90,.16),(.90,.16),(.885,.42),(.70,.505),(-.70,.505),(-.885,.42)],.03)
    p=cut(sk,low,'y',-1);rim('55 · Lower wall',p,-.05,CARBON,True);lay('55 · Lower panel',p,-.05,DARK,flat=True)
    netting('55 · Lower net',inset(rounded([(-.88,.30),(.88,.30),(.86,.41),(.69,.49),(-.69,.49),(-.86,.41)],.02),.006),lambda x,z:on(skCopy,'y',-1,(x,z),-.035),.044,ACCENT,.84)
    p=cut(sk,rounded([(-.40,.52),(.40,.52),(.34,.600),(-.34,.600)],.02),'y',-1);lay('54 · Exhaust panel',p,-.012,PIANO,-.012,PIANO)
    for s in (-1,1):pipe('54 · Exhaust',(s*.165,tail+.050,.520),.060,.13,STEEL)
    plateRear(.345,.075,'RR 2026',.42)
    for i in range(7):
        x=(i-3)*.20
        extrude('55 · Diffuser fin',[(0,.10),(-.36,.12),(-.36,.15),(-.02,.29)],lambda a,z,d:(x+d,tail+.115+.10*x*x+(-a),z),-.004,.004,CARBON)
    def dif(u,k):return u*.88,tail+.10+.12*u*u+k[0],k[1]
    grid('55 · Diffuser plane',seq(-1,1,N(30,8)),[(.45,.115),(.06,.215),(.0,.235),(-.012,.228),(-.0,.215),(.44,.10)],dif,CARBON)
    # ---- wing
    with Tag(1):
        def wg(u,c,h):
            a=abs(u);return u*.93,tail+.10-(c-.12)+.05*a*a,1.175+h*1.0-.30*(c)*.18+.012*(1-a*a)
        foil('66 · Wing',seq(-1,1,N(30,8)),.34,CARBON,wg,.030,-.018,12,True)
        for s in (-1,1):
            extrude('66 · Wing end',[(tail+.27,1.12),(tail-.17,1.12),(tail-.17,1.235),(tail+.18,1.215)],lambda y,z,d:(s*(.93+d),y,z),0,.010,CARBON,s>0)
            extrude('66 · Wing stay',[(tail+.17,.86),(tail+.03,.86),(tail-.05,1.165),(tail+.02,1.165)],lambda y,z,d:(s*(.40+d)+s*.0,y,z),0,.012,PIANO,s>0)
    with Tag(2):bootlip(skCopy,.80,tail+.045,.055,.13,CARBON,.05)
    with Tag(4):canards(skCopy,1.99);lipkit(skCopy,1.0,.078,.075,.03,(.255,.12,.05));skirtfins((-.45,.05,.5),.135,z=.100)
    with Tag(5):scoop(skCopy,1.28,1.78,.20,.045)

BUILD['v10']=b_v10
