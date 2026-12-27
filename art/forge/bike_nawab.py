# Nawab Scrambler: old-school single with wire wheels, block tyres and a teardrop tank. Own shape and name.
SPECS['nawab']=dict(kind='bike',wheels=(.330,.338),axles=(-.720,.740),ends=(-.80,.80),spokes=18)
def rtube(name,pts,r,mat,n=10,sides=12):tube(name,bend(pts,n),r,mat,N(sides,5))
def nawab_body():
    # ---- frame of round tube
    for s in (-1,1):
        rtube('B Frame',[(s*.030,.455,.905),(s*.075,.330,.880),(s*.095,.10,.835),(s*.100,-.15,.790),(s*.098,-.45,.795),(s*.085,-.66,.840)],.0145,PIANO)
        rtube('B Frame',[(s*.030,.480,.800),(s*.070,.455,.640),(s*.085,.420,.420),(s*.090,.330,.255),(s*.095,.10,.232),(s*.098,-.12,.260),(s*.100,-.205,.400),(s*.100,-.190,.600),(s*.100,-.150,.790)],.0145,PIANO)
        rtube('B Frame',[(s*.100,-.205,.430),(s*.100,-.330,.600),(s*.100,-.500,.785)],.0125,PIANO)
    rtube('B Frame loop',[(-.085,-.66,.840),(-.070,-.72,.858),(0,-.745,.866),(.070,-.72,.858),(.085,-.66,.840)],.0145,PIANO)
    rtube('B Frame spine',[(0,.470,.880),(0,.20,.900),(0,-.10,.840)],.020,PIANO)
    lathe('B Headstock',(0,.452,.875),'z',[(-.090,.030),(-.090,.036),(.060,.034),(.060,.03)],PIANO,24)
    # ---- tank, cap, knee pads
    def tear(x,y,z):
        k=smooth(.12,-.10,y)*smooth(1.0,.86,z);return (x*(1-.10*k),y,z)
    tk=hull('B Tank',[(-.170,.034,.910,.872,.840,1,1),(-.150,.084,.955,.868,.808,.78,.88),(-.08,.124,1.015,.876,.788,.68,.8),(.04,.160,1.068,.892,.782,.64,.74),(.16,.180,1.090,.902,.786,.62,.72),(.27,.180,1.084,.910,.796,.64,.74),(.355,.152,1.048,.910,.820,.70,.8),(.402,.100,1.000,.906,.850,.82,.9),(.416,.044,.955,.905,.875,1,1)],PAINT,44,30,tear)
    tg=Skin(tk)
    if not lod:
        c=on(tg,'z',1,(0,.235),-.004);lathe('B Tank cap',c,'z',[(0,.030),(.004,.032),(.016,.032),(.020,.028),(.021,.0005)],CHROME,32)
        for i in range(18):a=i*tau/18;tube('B Cap knurl',[(c[0]+.0322*cos(a),c[1]+.0322*sin(a),c[2]+.005),(c[0]+.0322*cos(a),c[1]+.0322*sin(a),c[2]+.015)],.0016,CHROME,4)
        for s in (-1,1):
            tube('B Tank seam',[on(tg,'x',s,(max(-.115,y),lerp([(-.12,.824),(.1,.806),(.3,.818),(.40,.860)],y)),.001) for y in seq(-.12,.40,30)],.0028,PIANO,6)
            pin=[(.00,.985),(.12,1.016),(.25,1.022),(.355,.990)];tube('B Tank line',[on(tg,'x',s,p,.0006) for p in densify(pin,.02)],.0013,SILVER,5)
            legend('B Tank name','NAWAB',lambda y,z,d:tuple(Vector(on(tg,'x',s,(y,z),.0010+d))),.185,.922,.046,.030,.042,.0066,SILVER,stamped=False) if s>0 else legend('B Tank name','NAWAB',lambda y,z,d:tuple(Vector(on(tg,'x',s,(.37-y,z),.0010+d))),.185,.922,.046,.030,.042,.0066,SILVER,stamped=False)
    # ---- flat quilted seat
    def quilt(x,y,z):
        if lod or z<.86:return (x,y,z)
        a=(y*1.+x*.62)*tau/.052;b=(y*1.-x*.62)*tau/.052;q=min(abs(sin(a/2)),abs(sin(b/2)));return (x,y,z-.0055*(1-min(1,q/.42))**2)
    hull('B Seat',[(-.735,.045,.915,.890,.865,.8,.9),(-.715,.088,.932,.893,.858,.62,.8),(-.62,.110,.930,.885,.845,.55,.8),(-.45,.114,.905,.862,.825,.52,.8),(-.28,.110,.893,.850,.812,.52,.8),(-.16,.090,.905,.858,.815,.58,.8),(-.120,.060,.912,.870,.835,.75,.9)],DARK,64 if not lod else 12,96 if not lod else 8,quilt)
    for s in (-1,1):
        if not lod:tube('B Seat piping',[(s*x,y,z) for x,y,z in bend([(.060,-.122,.862),(.092,-.17,.850),(.113,-.30,.846),(.116,-.46,.858),(.112,-.62,.882),(.090,-.71,.892),(.045,-.740,.893)],6)],.0030,PIANO,6)
    # ---- stub tail, lamp, plate
    U=seq(-1,1,N(18,6))
    grid('B Rear guard',U,seq(0,1,N(12,5)),lambda u,v:(u*.075*(1-.16*v),-.60-.27*v,.842+.026*sin(v*2.2)-.030*u*u-.020*v),PIANO);grid('B Rear guard under',U,seq(0,1,N(12,5)),lambda u,v:(u*.073*(1-.16*v),-.60-.27*v,.837+.026*sin(v*2.2)-.030*u*u-.020*v),DARK,rev=True)
    lathe('B Tail lamp',(0,-.780,.862),'y',[(-.020,.036),(.014,.038),(.018,.034)],PIANO,28);lathe('B Tail lens',(0,-.780,.862),'y',[(.014,.033),(.024,.028),(.030,.016),(.031,.0005)],LED,28)
    rearhang((-.800,.835),(-.905,.735),'RR 1313',PIANO,.115)
    # ---- side covers, battery box
    for s in (-1,1):
        SF=tps([(-.18,.76,.128),(-.40,.76,.128),(-.18,.60,.122),(-.34,.62,.118),(-.28,.69,.140)])
    panel('B Side cover',smoothpoly([(-.130,.786,'c'),(-.132,.640),(-.175,.550),(-.260,.548),(-.410,.705),(-.445,.786,'c')],5),SF,PIANO,(1,-1),.02,.008,.008,DARK)
    hull('B Box',[(-.43,.080,.80,.74,.66,.6,.6),(-.30,.098,.81,.70,.58,.6,.6),(-.14,.098,.81,.70,.57,.6,.6)],DARK,20,6)
    # ---- the single: round cases, tall finned barrel
    hull('B Cases',[(-.23,.070,.510,.42,.330,.7,.7),(-.16,.115,.560,.42,.285,.6,.6),(.05,.128,.575,.42,.262,.6,.6),(.22,.112,.545,.42,.280,.7,.7),(.29,.070,.490,.41,.330,.8,.8)],DARK,28,14)
    for s,x0,x1 in ((1,.095,.158),(-1,.095,.150)):
        disc('B Side case',(.105,.405),s*x0,s*x1,.118,PIANO,.018,48,.006);disc('B Side case',(-.085,.425),s*x0,s*(x1-.012),.078,PIANO,.014,40,.004)
        if not lod:
            lathe('B Case ring',(0,.105,.405),'x',[(s*(x1+.001),.080),(s*(x1+.006),.077),(s*(x1+.006),.070),(s*(x1+.001),.067)],DARK,44,rev=s<0)
            disc('B Case hub',(.105,.405),s*x1,s*(x1+.010),.030,SILVER if s>0 else PIANO,.004,28)
            for i in range(9):a=i*tau/9+.2;q=(.105+.108*cos(a),.405+.108*sin(a));disc('B Lug',q,s*(x0+.01),s*(x1-.012),.011,PIANO,.002,12);bolt((s*(x1-.010),*q),.0062,'x',s,STEEL)
            for i in range(5):a=i*tau/6+1.8;q=(-.085+.070*cos(a),.425+.070*sin(a));disc('B Lug',q,s*(x0+.01),s*(x1-.022),.010,PIANO,.002,12);bolt((s*(x1-.020),*q),.0058,'x',s,STEEL)
    heatfins((0,.115,.540),.108,.116,.165,9,PIANO,.30);heatfins((0,.115,.708),.098,.106,.058,3,PIANO,.33)
    hull('B Rocker',[(.010,.060,.785,.760,.738,.8,.8),(.045,.092,.798,.762,.738,.6,.8),(.185,.092,.798,.762,.738,.6,.8),(.220,.060,.785,.760,.738,.8,.8)],DARK,24,8)
    if not lod:
        for s in (-1,1):
            for y in (.075,.120,.165):bolt((s*.093,y,.764),.0075,'x',s,SILVER)
        tube('B Plug lead',bend([(-.090,.150,.725),(-.120,.185,.745),(-.090,.22,.80)],6),.0042,DARK,8);tube('B Oil pipe',bend([(.132,.02,.46),(.142,.03,.60),(.110,.05,.735)],6),.0060,SILVER,10)
        tube('B Throttle',[(-.045,-.02,.700),(-.045,-.10,.700)],.028,DARK,20);lathe('B Filter',(0,-.115,.700),'y',[(-.03,.040),(.02,.046),(.03,.040)],DARK,24)
    # ---- skid plate with round holes
    sk_=[(.445,.560),(.448,.420),(.405,.290),(.330,.222),(.180,.204)]
    path=bend([(0,*p) for p in sk_],6);L=[0]
    for a,b in zip(path,path[1:]):L.append(L[-1]+math.dist(a,b))
    def skp(u,t,d=0):
        q=t*L[-1];i=next((k for k in range(len(L)-1) if q<=L[k+1]+1e-9),len(L)-2);f=(q-L[i])/max(1e-9,L[i+1]-L[i]);a,b=Vector(path[i]),Vector(path[i+1]);t_=(b-a).normalized();n=Vector((0,-t_.z,t_.y));p=a.lerp(b,f);o=max(0,abs(u)-.105);sg=1 if u>=0 else -1
        if n.y+(-n.z)<0:n=-n
        nn=n if o<=0 else (n*.35+Vector((sg*.94,0,0)));return tuple(p+Vector((sg*(min(abs(u),.105)+o*.35),0,0))+n*(.014-o*.92)+nn*d)
    grid('B Skid plate',seq(-.185,.185,N(26,8)),seq(0,1,N(30,8)),lambda u,t:skp(u,t),PIANO,rev=True)
    if not lod:
        vs=[];fs=[]
        for r_,t in enumerate(seq(.12,.72,8)):
            for u in (-.158,-.130,-.075,-.045,-.015,.015,.045,.075,.130,.158):
                k=len(vs)
                for m in range(12):a=m*tau/12;vs.append(skp(u+.0095*cos(a),t+.0095*sin(a)/L[-1],.0014))
                fs.append(tuple(range(k,k+12)))
        mesh('B Skid holes',vs,fs,DARK,False)
        for u in (-.095,.095):
            for t in (.04,.93):bolt(skp(u,t,.003),.007,'y',1,SILVER)
    # ---- exhaust down the right side
    rtube('B Header',[(.040,.215,.665),(.060,.300,.640),(.090,.372,.560),(.128,.360,.420),(.150,.290,.300),(.158,.140,.262),(.160,-.05,.270),(.160,-.150,.300)],.0215,PIANO,8,18)
    cans(bend([(.160,-.140,.297),(.164,-.25,.325),(.168,-.42,.368),(.170,-.56,.402)],6),(.026,.044,.036),PIANO)
    a=Vector((.170,-.56,.402));q=Vector((0,-1,.25)).normalized();tube('B Tail pipe',[a-q*.01,a+q*.045],[.026,.027],SILVER,20);tube('B Tail bore',[a,a+q*.0455],.0235,DARK,18)
    if not lod:
        tube('B Can band',[Vector((.1655,-.33,.345))-q*.008,Vector((.1655,-.33,.345))+q*.008],.0465,SILVER,28);extrude('B Can plate',rounded([(-.42,.372),(-.36,.356),(-.355,.374),(-.415,.390)],.005,2),lambda y,z,d:(.211+d,y,z),-.002,.002,GOLD)
    # ---- twin shocks, pegs, stand
    for s in (-1,1):
        coilover((s*.128,-.690,.420),(s*.112,-.560,.770),.027,PIANO,PIANO,10);footpeg(s,(.125,-.170,.345),.11,DARK)
        tube('B Pedal',bend([(s*.150,-.14,.335),(s*.178,-.04,.325),(s*.186,.045,.330)],4),.0068,SILVER,8);tube('B Pedal tip',[(s*.180,.045,.330),(s*.215,.045,.330)],.0088,DARK,8)
    tube('B Stand',bend([(-.105,-.06,.235),(-.155,-.14,.205),(-.178,-.30,.200)],4),.0105,DARK,8)
def nawab_steer():
    AX_=((.450,.985),(.740,.338))
    for s in (-1,1):
        tube('B Fork tube',[(s*.100,.450,.985),(s*.100,mix(.450,.740,.52),mix(.985,.338,.52))],.0205,CHROME,20);tube('B Fork cap',[(s*.100,.4485,.988),(s*.100,.446,.994)],[.020,.017],SILVER,18)
        # rubber gaiter
        k=N(12,4);pts=[];rr=[]
        for i in range(k*2+1):
            t=mix(.27,.535,i/(k*2));pts.append((s*.100,mix(.450,.740,t),mix(.985,.338,t)));rr.append((.0335 if i%2 else .0265)-.003*i/(k*2))
        tube('B Gaiter',pts,rr,DARK,N(22,8))
        # lamp ears
        extrude('B Lamp ear',rounded([(.500,.915),(.520,.835),(.600,.845),(.596,.880)],.012,3),lambda y,z,d:(s*(.112+d),y,z),-.002,.003,PIANO,s<0)
    yoke(.452,.965,PIANO,.100);yoke(.520,.812,PIANO,.100,nut=False);tube('B Stem',[(0,.445,.96),(0,.512,.80)],.018,STEEL,12)
    bar_=bend([(0,.430,1.045),(.080,.430,1.046),(.160,.405,1.105),(.250,.350,1.130),(.320,.305,1.128)],6)
    for s in (-1,1):
        tube('B Handlebar',[(s*x,y,z) for x,y,z in bar_],.0112,PIANO,14);tube('B Riser',[(s*.040,.446,.972),(s*.040,.431,1.052)],.0150,PIANO,14)
        d=Vector((1,-.62,-.05)).normalized();g=Vector((.292,.323,1.130));grip(s,tuple(g),tuple(d))
        if s<0 or True:
            e=g+d*.150;p=(s*(e.x+.020),e.y+.012,e.z-.055)
            tube('B Mirror arm',bend([(s*e.x,e.y,e.z),(s*(e.x+.022),e.y-.004,e.z-.012),(s*(e.x+.022),e.y+.006,e.z-.040)],4),.0055,PIANO,8)
            lathe('13 B Mirror',p,'y',[(-.010,.043),(-.008,.046),(.004,.046),(.012,.038),(.016,.018),(.016,.0005)][::-1] if False else [(-.012,.0005),(-.012,.030),(-.006,.043),(.004,.046),(.010,.046),(.012,.043)],PIANO,32,rev=True);lathe('13 B Mirror glass',p,'y',[(.0105,.0435),(.0110,.0005)],CHROME,32)
    if not lod:rtube('B Brake hose',[(.150,.440,1.09),(.146,.505,1.01),(.130,.530,.90),(.126,.560,.78),(.122,.590,.66)],.0042,DARK,6,6);rtube('B Cable',[(-.150,.445,1.08),(-.120,.53,.98),(-.07,.50,.86)],.0042,DARK,6,6)
    # round lamp in a deep bowl
    c=(0,.590,.880);lathe('B Lamp bowl',c,'y',[(.085,.0005),(.080,.030),(.055,.066),(.015,.084),(-.030,.090),(-.034,.090)][::-1],PIANO,40,rev=False)
    lathe('B Lamp rim',c,'y',[(-.026,.0905),(-.036,.0955),(-.046,.0945),(-.050,.088),(-.046,.084)],CHROME,48,rev=True)
    lathe('B Lamp reflector',c,'y',[(-.046,.0845),(-.020,.070),(.010,.040),(.020,.0005)],CHROME,40,rev=True);lathe('B Lamp bulb',c,'y',[(-.012,.020),(-.034,.021),(-.038,.016),(-.040,.0005)],WHITE,24,rev=True)
    lathe('B Clock',(-.0,.500,1.010),'z',[(-.050,.030),(-.040,.044),(.006,.048),(.012,.046),(.012,.042)],PIANO,32);lathe('B Clock ring',(0,.500,1.010),'z',[(.009,.047),(.014,.046),(.014,.040)],CHROME,32);lathe('B Clock face',(0,.500,1.010),'z',[(.010,.042),(.0102,.0005)],DARK,28)
    if not lod:
        for i in range(11):
            a=mix(-2.4,2.4,i/10);p=lambda r,h=.0112:(r*sin(a),.500+r*cos(a),1.010+h);tube('B Clock tick',[p(.031),p(.038)],.0010,WHITE,4) if False else block('B Clock tick',p(.035),(.0018,.007,.0008),IVORY,0,(0,0,-a))
        block('B Clock hand',(-.010,.494,1.0215),(.0024,.030,.0010),RUBY,0,(0,0,1.0))
    for s in (-1,1):turnlamp((s*.160,.540,.840),s,(0,1),PIANO,(.024,.024,.018));tube('B Indicator stalk',[(s*.110,.530,.842),(s*.145,.540,.840)],.0065,PIANO,8)
def nawab_lower():
    for s in (-1,1):
        a,b=Vector((s*.100,.450,.985)),Vector((s*.100,.740,.338));t=(b-a).normalized();L=(b-a).length
        tube('B Slider',[a+t*L*.53,a+t*L*.545,a+t*L*.60,a+t*L*.93,b+t*.018,b+t*.024],[.0265,.0290,.0270,.0250,.0230,.014],PIANO,N(22,8));tube('B Axle lug',[(s*.082,.740,.338),(s*.122,.740,.338)],.022,PIANO,18)
    tube('B Axle',[(-.132,.740,.338),(.132,.740,.338)],.0105,STEEL,14);tube('B Axle nut',[(-.128,.740,.338),(-.138,.740,.338)],.017,SILVER,6)
    fender((.740,.338),.392,.078,-30,34,PIANO,.026,(.86,.80),22)
    for s in (-1,1):rtube('B Fender stay',[(s*.076,.700,.715),(s*.090,.640,.640),(s*.098,.630,.560)],.0055,PIANO,5,8)
    caliper((.652,.436),-.070,.95,PIANO,(.026,.044,.030));sweep('B Caliper arm',[(-.094,.690,.44),(-.082,.660,.44)],rrect(.010,.024,.3,2),PIANO)
def nawab_front():
    mototyre(.338,.071,.236,True,True);wirewheel(.236,.040,.046,.052);petal(-.070,.140,.066,-1,STEEL,PIANO,12,.0002)
def nawab_rear():
    mototyre(.330,.080,.216,False,True);wirewheel(.216,.044,.060,.058);petal(.076,.118,.066,1,STEEL,PIANO,12,.0002);sprocket(-.084,.092,38)
def nawab_swing():
    a=axles[0]
    for s in (-1,1):
        rtube('B Swingarm',[(s*.075,-.205,.415),(s*.092,-.30,.405),(s*.104,-.50,.372),(s*.106,a+.03,wr+.012),(s*.106,a-.04,wr+.002)],.0165,PIANO,6,14)
        extrude('B Axle block',rounded([(a-.052,wr-.022),(a+.045,wr-.024),(a+.045,wr+.024),(a-.052,wr+.022)],.007,3),lambda y,z,d:(s*(.108+d),y,z),-.004,.006,SILVER,s<0);disc('B Axle nut',(a,wr),s*.112,s*.128,.015,STEEL,.002,6)
        tube('B Shock lug',[(s*.106,-.690,.350),(s*.118,-.690,.415)],.014,PIANO,12)
    tube('B Swing pivot',[(-.09,-.205,.415),(.09,-.205,.415)],.024,PIANO,16);tube('B Swing cross',[(-.10,-.345,.398),(.10,-.345,.398)],.015,PIANO,12)
    if not lod:chain((-.085,.420),(a,wr),.040,.092,-.084,STEEL,96)
    caliper((a+.098,wr+.070),.076,.60,PIANO,(.018,.034,.024))
SPECS['nawab'].update(groups=[('body',nawab_body,(0,0,0)),('rear',nawab_rear,(0,-.720,.330)),('stee',nawab_steer,(0,.470,.900)),('lowr',nawab_lower,(0,.470,.900)),('fron',nawab_front,(0,.740,.338)),('swng',nawab_swing,(0,-.205,.415))],
    merge=('lowr','swng'),into={'body':['swng'],'stee':['lowr']})
