def w16spec(wide):
    k=.045 if wide else 0
    return dict(style=0,wide=wide,ends=(-2.20,2.31),axles=(-1.33,1.385),wheels=(.366,.350),track=1.02+k,hub=.872+k,base=.125 if not wide else .105,
     tyre=(.147+(.006 if wide else 0),.268 if not wide else .285),rim='twin' if not wide else 'multi',spokes=5 if not wide else 20,hubface=.108,lip=ALLOY if not wide else SILVER,gap=.024 if not wide else .014,
     width=[(-2.20,.86),(-2.02,.955),(-1.72,1.0+k),(-1.33,1.018+k),(-.95,.995+k*.6),(-.55,.945),(-.1,.925),(.45,.925),(.85,.945),(1.1,.975+k*.6),(1.385,.995+k),(1.7,.975+k*.8),(1.98,.905+k*.4),(2.18,.79),(2.31,.66)],
     waist=[(-2.20,.80),(-1.9,.865),(-1.45,.895),(-1.05,.865),(-.55,.785),(0,.735),(.55,.725),(1.0,.745),(1.385,.755),(1.7,.715),(1.95,.64),(2.16,.545),(2.31,.47)],
     hood=[(-2.20,.90),(-1.9,.955),(-1.4,.985),(-.6,.93),(.2,.87),(.85,.825),(1.35,.765),(1.75,.695),(2.05,.64),(2.31,.59)],
     shoulder=[(-2.20,.09),(-1.6,.125),(-1.0,.12),(-.4,.085),(.4,.08),(1.0,.095),(1.4,.105),(1.9,.09),(2.31,.06)],
     roll=[(-2.20,.16),(-1.4,.23),(-.6,.16),(.4,.13),(1.0,.17),(1.5,.21),(2.0,.20),(2.31,.16)],
     flat=.36,crown=.022,
     door=[(0,0),(.12,.006),(.30,.022),(.50,.034),(.66,.05),(.8,.082),(.92,.115),(1,.125)],
     quarter=[(0,0),(.2,.004),(.5,.02),(.75,.036),(1,.05)],cheek=[(0,0),(.3,.004),(.6,.016),(1,.022)],
     field=(.38,.64),blend=.15,flare=(.012,.06) if not wide else (.030,.085),
     nose=[(.105,.06),(.20,.035),(.30,.02),(.42,.005),(.52,0),(.585,.02),(.65,.07)],nosePlan=(.275,.14,.06),
     tail=[(.105,.20),(.22,.15),(.36,.11),(.50,.09),(.62,.085),(.71,.06),(.79,.012),(.84,0),(.92,.02)],tailPlan=(.10,.07,.06),
     ridges=[lambda y,u,x:.018*exp(-(x/.055)**2)*smooth(.6,1.0,y)*smooth(2.3,2.05,y),
             lambda y,u,x:.020*exp(-((u-.80)/.13)**2)*smooth(1.0,1.35,y)*smooth(2.2,1.75,y)],
     glass=([(-1.95,.925),(-1.55,1.01),(-1.1,1.095),(-.65,1.165),(-.25,1.205),(.02,1.21),(.22,1.195),(.45,1.13),(.72,1.015),(1.0,.875),(1.25,.72)],
       [(-1.95,.42),(-1.4,.48),(-.8,.535),(-.2,.57),(.2,.585),(.5,.615),(.9,.70),(1.25,.78)],
       [(-1.95,.10),(-1.1,.05),(-.35,.0),(.2,-.10),(.7,-.23),(1.25,-.33)],
       [(-1.95,.80),(-1.3,.86),(-.6,.86),(.2,.835),(.7,.835),(1.25,.80)]),
     roofCrown=.036,roofShape=[lambda s,u:.010*exp(-(u/.05)**2)*smooth(-1.7,-1.0,s)*smooth(.35,.0,s)],plate='RR 2026')
SPECS['w16']=w16spec(False);SPECS['w16w']=w16spec(True)
def cband(sk,rf,ghosts,mat=DARK):
    """The big C behind the door, from the roof rail round to the sill."""
    skG,rfG=ghosts
    mid=[(.12,1.150,.012),(-.22,1.158,.020),(-.50,1.115,.034),(-.74,1.02,.050),(-.905,.87,.062),(-.955,.70,.066),(-.895,.52,.060),(-.72,.375,.048),(-.42,.285,.034),(-.02,.238,.020),(.35,.215,.010)]
    c=[Vector(p) for p in curvepoints(mid,5 if not lod else 2)];L=[];R=[]
    for i,p in enumerate(c):
        t=(c[min(len(c)-1,i+1)]-c[max(0,i-1)]);t.z=0;t.normalize();n=Vector((-t.y,t.x,0));L.append(tuple((p+n*p.z)[:2]));R.append(tuple((p-n*p.z)[:2]))
    poly=L+R[::-1]
    for s in (-1,1):
        for name,k,lim in (('upper',rf,lambda c:c.z>.80),('lower',sk,None)):
            p=cut(k,poly,'x',s,lim=lim);lay('16 · C recess '+name,p,-.030,mat,-.030,PIANO)
        # bright inner line following the C
        def at(p):
            a=on(rfG,'x',s,p,.002) if p[1]>.86 else on(skG,'x',s,p,.002);b=on(skG,'x',s,p,.002);return a if abs(a[0])>abs(b[0]) or p[1]>.95 else b
        if not lod:tube('16 · C line',[at(p) for p in densify(R if s else R,.02)],.0042,SILVER,6)
        netting('16 · C net',inset([(-.99,.86),(-.99,.56),(-.80,.42),(-.78,.95)],.0),lambda y,z:on(skG,'x',s,(y,z),-.024),.036,ACCENT,.82)
    return poly
def b_w16():
    wide=S['wide'];sk,rf,skG,rfG=bodyAndCanopy()
    fr=lambda x,z,d=0:on(skG,'y',1,(x,z),d);re=lambda x,z,d=0:on(skG,'y',-1,(x,z),d)
    # ---- glass and black roof
    ws=[(-.60,.26),(0,.185),(.60,.26),(.725,.93),(.42,1.05),(0,1.085),(-.42,1.05),(-.725,.93)]
    window('11 · Windscreen',rf,'z',1,rounded(ws,.06),.03);S['wiperBow']=-.17;wipers(.99)
    cband(sk,rf,(skG,rfG))
    for s in (-1,1):
        w=rounded([(.76,.845),(.30,1.075),(.02,1.132),(-.28,1.128),(-.52,1.065),(-.72,.93),(-.70,.835),(-.2,.812)],.03)
        window('12 · Side glass',rf,'x',s,w,.018,trim=None)
        seam('12 · Window split',rfG,'x',s,[(-.42,1.09),(-.52,.83)],.009,mat=PIANO,lift=.004)
    rp=rounded([(-.545,.20),(0,.135),(.545,.20),(.535,-.25),(.44,-1.05),(.36,-1.75),(-.36,-1.75),(-.44,-1.05),(-.535,-.25)],.06)
    if not wide:p=cut(rf,rp,'z',1);lay('11 · Roof panel',p,0,PIANO)
    else:p=cut(rf,rounded([(-.30,-.55),(.30,-.55),(.27,-1.75),(-.27,-1.75)],.05),'z',1);lay('11 · Deck panel',p,-.004,CARBON,-.004,PIANO)
    for s in (-1,1):
        if lod:break
        q=rounded([(s*.10,-.95),(s*.25,-.95),(s*.22,-1.55),(s*.10,-1.55)],.02)
        for i in range(5):
            y=-1.0-.12*i;grid('56 · Deck louvre',seq(.10,.235,5),[(.04,.004),(.0,.020),(-.045,.012),(-.05,.002)],lambda x,k:on(rfG,'z',1,(s*x,y+k[0]),k[1]),PIANO,rev=s<0)
    # ---- horseshoe
    hs=curvepoints([(0,.612,0),(.095,.596,0),(.158,.530,0),(.178,.40,0),(.170,.27,0),(.140,.155,0),(0,.140,0),(-.140,.155,0),(-.170,.27,0),(-.178,.40,0),(-.158,.530,0),(-.095,.596,0)],4 if not lod else 1,True)
    hs=[p[:2] for p in hs]
    p=cut(sk,hs,'y',1);rim('40 · Horseshoe wall',p,-.05,PIANO,True);lay('40 · Horseshoe back',p,-.05,DARK,flat=True)
    netting('40 · Horseshoe net',inset(hs,.012),lambda x,z:fr(x,z,-.022),.026,ACCENT,.80,True)
    ring=densify(hs,.02,True);tube('40 · Horseshoe frame',[fr(x,z,.004) for x,z in ring],.0125 if not lod else .015,PIANO,8,True)
    if not lod:tube('40 · Horseshoe edge',[fr(x,z,.014) for x,z in ring],.004,SILVER if not wide else ALLOY,6,True)
    em=[tuple(p) for p in rect(0,.545,.085,.046,.022,4)];extrude('43 · Crest',em,lambda x,z,d:fr(x,z,d),.0,.012,RED,True);legend('43 · Crest R','RR',lambda x,z,d:fr(-x,z,.0135+d),0,.545,.022,.017,.026,.0045,IVORY)
    # ---- side mouths, light blades
    for s in (-1,1):
        m=[(s*x,z) for x,z in rounded([(.215,.415),(.52,.425),(.795,.462),(.845,.40),(.835,.235),(.79,.165),(.235,.150)],.02)]
        p=cut(sk,m,'y',1);rim('40 · Mouth wall',p,-.10,PIANO,True);lay('40 · Mouth back',p,-.10,DARK,flat=True)
        netting('40 · Mouth net',inset(m,.008),lambda x,z:fr(x,z,-.045),.038,ACCENT,.80,True)
        ribbon('40 · Mouth brow',[(s*.215,.425),(s*.52,.437),(s*.80,.474)],fr,.016,PIANO,(0,.010),s<0)
        v=[(s*x,z) for x,z in rounded([(.875,.452),(.915,.44),(.925,.215),(.885,.18)],.01)]
        p=cut(sk,v,'y',1);lay('41 · Side slot',p,-.035,DARK,-.035,PIANO,True)
        hl=[(s*x,z) for x,z in rounded([(.485,.548),(.545,.530),(.865,.572),(.945,.632),(.915,.655),(.60,.612)],.012)]
        p=cut(sk,hl,'y',1);lay('44 · Lamp tray',p,-.018,PIANO,-.018,PIANO)
        for i in range(4):
            cx=.605+.080*i;cz=.572+.0135*i+.004*i
            q=rounded([(s*(cx+a*.030+.010*b),cz+b*.0175+a*.004) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],.007,2)
            at=lambda x,z,d:fr(x,z,d-.018)
            extrude('44 · Lamp cell',q,at,0,.012,ALLOY,s<0)
            b=densify(q,.02,True);tube('44 · Lamp frame light',[at(*a,.014) for a in b],.0034 if not lod else .007,WHITE,5,True)
            extrude('44 · Lamp eye',inset(q,.009),at,.012,.0155,WHITE,s<0)
        # hood intakes by the windscreen, hood stripes beside the spine
        q=rounded([(s*.60,1.18),(s*.80,1.10),(s*.835,1.21),(s*.64,1.31)],.02) if not wide else rounded([(s*.17,1.42),(s*.33,1.10),(s*.46,1.08),(s*.27,1.52)],.015)
        p=cut(sk,q,'z',1);lay('43 · Hood intake',p,-.022,DARK,-.022,PIANO)
        for i in range(3):
            if wide:break
            t=(i+.5)/3;seam('43 · Hood slat',skG,'z',1,[(s*mix(.615,.655,t),mix(1.19,1.29,t)),(s*mix(.80,.83,t),mix(1.115,1.20,t))],.006,mat=PIANO,lift=-.006)
        if not wide:
            st=[(s*x,y) for x,y in [(.085,2.13),(.155,2.10),(.235,1.75),(.33,1.20),(.36,1.03),(.27,1.02),(.225,1.25),(.150,1.75)]]
            p=cut(sk,st,'z',1);lay('43 · Hood stripe',p,0,PIANO)
        seam('43 · Hood line',skG,'z',1,[(s*x,y) for x,y in [(.20,2.17),(.30,1.98),(.46,1.62),(.585,1.25),(.64,1.02)]],.0028,smooth_=5)
        # doors
        seam('15 · Door line',skG,'x',s,[(.70,.80),(.68,.62),(.65,.42),(.58,.27),(.44,.225)],.0028,smooth_=5)
        h=rounded([(-.40,.725),(-.60,.735),(-.615,.70),(-.42,.692)],.012);p=cut(sk,h,'x',s);lay('15 · Handle',p,.007,PAINT if not wide else SILVER,.0,DARK)
        seam('15 · Handle gap',skG,'x',s,h,.003,True)
    # ---- lower black band, splitter, skirts
    def spl(u,k):
        a=abs(u);x=u*(.90+(.06 if wide else 0));yb=nose-.045-.29*u*u-.13*a**8-.06*a**16;return x,yb+k[0],.092+k[1]+(.02*a**6)
    grid('42 · Splitter',seq(-1,1,N(50,14)),[(-.26,.035),(-.02,.032),(.030+(.035 if wide else 0),.014),(.040+(.038 if wide else 0),.005),(.034+(.035 if wide else 0),-.002),(-.26,-.006)],spl,CARBON,rev=True)
    if not lod:ribbon('42 · Splitter edge',[(u*.86,.112+.01*u*u) for u in seq(-1,1,30)],lambda x,z,d:(x,spl(x/(.90+(.06 if wide else 0)),(.0,0))[1]+.034+(.035 if wide else 0)+d,z-.004),.008,PIANO if not wide else SILVER)
    for s in (-1,1):
        if wide:
            for z,l in ((.30,.20),(.19,.24)):extrude('42 · Canard',[(0,0),(l,.015),(l*.8,.075),(.0,.055)],lambda a,b,h:tuple(Vector(on(skG,'x',s,(1.99-a,z+.13*a),0))+Vector((s*b,0,h+.12*b))),0,.007,CARBON,s<0)
        blk=rounded([(-.86,.41),(-.955,.41),(-.965,.15),(-.55,.15)],.01) if not wide else rounded([(-.90,.54),(-1.0,.54),(-1.0,.13),(-.55,.13)],.01)
        p=cut(sk,blk,'x',s);lay('14 · Rear corner black',p,0,PIANO)
        if not wide:
            f=rounded([(1.93,.30),(1.80,.30),(1.80,.13),(2.1,.13)],.01)
    bladeSill([(-.08,.235),(-.012,.225),(.030,.170),(.075,.140),(.085,.122),(.07,.108),(-.05,.105)] if not wide else [(-.08,.245),(-.012,.235),(.05,.170),(.125,.135),(.140,.115),(.125,.100),(-.05,.095)],PIANO if not wide else CARBON,(.05,.05))
    if wide:
        for s in (-1,1):
            # black rear quarter
            q=rounded([(-.99,.985),(-.985,.80),(-1.0,.05),(-2.4,.05),(-2.4,.76),(-2.1,.80),(-1.9,.95),(-1.4,1.05)],.03);p=cut(sk,q,'x',s,floor=-1.1,lim=lambda c:s*c.x>.45 and c.z<1.);lay('15 · Dark quarter',p,0,PIANO)
            for y in (.72,.55):extrude('14 · Skirt winglet',[(0,0),(.17,0),(.12,.10),(.02,.08)],lambda a,b,d:(s*(sideX(y,.16)+.105+d),y+a-.08,.112+b),0,.006,CARBON,s<0)
    mirror(.52,.985,.985,(.112,.048,.085),PAINT if not wide else PIANO,foot=(.80,.05,-.10),square=.85,mat=PIANO) if False else mirror(.52,.985,.985,(.112,.048,.085),PIANO,PIANO,.23,(.80,.05,-.10),.85)
    # ---- tail
    b=rounded([(-.80,.625),(.80,.625),(.86,.715),(.70,.755),(-.70,.755),(-.86,.715)],.02);p=cut(sk,b,'y',-1);rim('51 · Tail wall',p,-.035,PIANO,True);lay('51 · Tail back',p,-.035,DARK,flat=True)
    netting('51 · Tail net',inset(b,.006),lambda x,z:re(x,z,-.022),.034,ACCENT,.8)
    bar_=[(u*.80,.700+.012*u*u) for u in seq(-1,1,N(40,10))]
    ledline('51 · Light bar',bar_,lambda x,z,d=0:re(x,z,d-.004),.020,LED,RUBY,False,.012)
    ledline('51 · Stop bar',[(u*.62,.662) for u in seq(-1,1,N(30,8))],lambda x,z,d=0:re(x,z,d-.012),.012,STOP,None,False,.012)
    lo=rounded([(-.87,.17),(.87,.17),(.875,.44),(.76,.56),(-.76,.56),(-.875,.44)],.04);p=cut(sk,lo,'y',-1);rim('55 · Lower wall',p,-.05,PIANO,True);lay('55 · Lower back',p,-.05,DARK,flat=True)
    netting('55 · Lower net',inset(rounded([(-.85,.32),(.85,.32),(.86,.43),(.75,.545),(-.75,.545),(-.86,.43)],.03),.008),lambda x,z:re(x,z,-.034),.044,ACCENT,.82)
    for s in (-1,1):
        for x in (.115,.245):pipe('54 · Exhaust',(s*x,tail+.045,.30),.055,.12,STEEL if not wide else SILVER,sq=.75)
        ledline('51 · Reverse',[(s*.66,.60),(s*.74,.604)],lambda x,z,d=0:re(x,z,d),.012,WHITE,PIANO,s>0,.010)
        seam('26 · Rear cut',skG,'x',s,[(-1.90,.60),(-2.05,.585),(-2.16,.60)],.0026)
    plateRear(.455,.075,S['plate'],.42)
    for i in range(6):
        x=(i-2.5)*.24;extrude('55 · Diffuser fin',[(-.02,.095),(.36,.11),(.36,.14),(.01,.255)],lambda a,z,d:(x+d,tail+.10+.10*x*x+a,z),-.004,.004,CARBON)
    grid('55 · Diffuser plane',seq(-1,1,N(30,8)),[(.45,.115),(.06,.195),(.0,.215),(-.014,.208),(-.0,.195),(.44,.10)],lambda u,k:(u*.86,tail+.085+.13*u*u+k[0],k[1]),PIANO)
    # ---- wing
    with Tag(1):
        if not wide:
            wg=lambda u,c,h:(u*.83,tail+.17-c+.09*u*u,1.075+h+.018*(1-u*u)-.12*c)
            foil('66 · Wing',seq(-1,1,N(30,8)),.27,PIANO,wg,.034,.012,12,True)
            for s in (-1,1):
                extrude('66 · Wing stay',[(tail+.24,.93),(tail+.10,.93),(tail+.02,1.07),(tail+.10,1.075)],lambda y,z,d:(s*(.47+d),y,z),0,.022,PIANO,s>0)
                extrude('66 · Wing tip',[(tail+.27,1.055),(tail+.0,1.03),(tail+.0,1.085),(tail+.24,1.098)],lambda y,z,d:(s*(.83+d),y,z),0,.012,PIANO,s>0)
        else:
            wg=lambda u,c,h:(u*1.0,tail+.13-c+.10*u*u,1.235+h+.02*(1-u*u)+.02*smooth(.7,1,abs(u))-.10*c)
            foil('66 · Wing',seq(-1,1,N(34,8)),.36,CARBON,wg,.030,-.014,12,True)
            for s in (-1,1):
                extrude('66 · Wing end',[(tail+.24,1.17),(tail-.20,1.16),(tail-.20,1.285),(tail+.12,1.285)],lambda y,z,d:(s*(1.0+d),y,z),0,.011,CARBON,s>0)
                extrude('66 · Wing stay',[(tail+.33,.95),(tail+.13,.93),(tail+.0,1.225),(tail+.09,1.235)],lambda y,z,d:(s*(.42+d),y,z),0,.014,ALLOY,s>0)
    with Tag(2):gtwing(skG,.90,tail+.05,1.265,.31,.42) if not wide else bootlip(skG,.72,tail+.05,.055,.12,PIANO,.08)
    with Tag(4):canards(skG,1.97,((.36,.17),(.27,.20)) if wide else ((.31,.18),(.22,.21)));lipkit(skG,.93 if not wide else .97,.080 if not wide else .078,.075,.045,(.29,.13,.06));skirtfins((-.45,.05,.5),.10 if not wide else .15,z=.100 if not wide else .092)
    with Tag(5):scoop(skG,1.42,1.80,.155,.045,PIANO)

BUILD['w16']=BUILD['w16w']=b_w16
