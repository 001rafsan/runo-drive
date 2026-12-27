# The rider: one shared figure in rigid parts. Rest pose is standing, pivots are the joints.
# Right-hand limbs only, the game mirrors them. Bones hang down -z, the front of the body is +y.
LEATHER,HIDE,SUIT=21,22,23
def organ(name,keys,matfn,nu=40,nv=40,mod=None):
    """Closed skin over horizontal sections (z,cx,cy,rx,rfront,rback,squareness), one crisp material per cell."""
    keys=sorted(keys);C=[[(k[0],k[i]) for k in keys] for i in range(1,7)]
    nu,nv=(nu,nv) if not lod else (12,max(6,nv//4));za,zb=keys[0][0],keys[-1][0]
    Z=[za]+[mix(keys[1][0],keys[-2][0],i/(nv-1)) for i in range(nv)]+[zb]
    P=np.zeros((len(Z),nu,3));A=[tau*(i+.5)/nu for i in range(nu)]
    for j,z in enumerate(Z):
        cx,cy,rx,rf,rb,e=(curve(z,c) for c in C)
        for i,a in enumerate(A):
            s,c=sin(a),cos(a);p=(cx+rx*sign(s)*abs(s)**e,cy+(rf if c>0 else rb)*sign(c)*abs(c)**e,z)
            P[j,i]=mod(*p,(math.degrees(a)+180)%360-180) if mod and 0<j<len(Z)-1 else p
    du=np.roll(P,-1,1)-np.roll(P,1,1);dv=np.zeros_like(P);dv[1:-1]=P[2:]-P[:-2];dv[0]=P[1]-P[0];dv[-1]=P[-1]-P[-2]
    n=-np.cross(du,dv);l=np.linalg.norm(n,axis=2,keepdims=True);n=n/np.maximum(l,1e-12);n[0]=(0,0,-1);n[-1]=(0,0,1)
    if (n[len(Z)//2]*(P[len(Z)//2]-P[len(Z)//2].mean(axis=0))).sum()<0:n[1:-1]*=-1
    groups={}
    for j in range(len(Z)-1):
        for i in range(nu):
            a=(math.degrees(tau*(i+1)/nu)+180)%360-180;m=matfn(a,(Z[j]+Z[j+1])/2) if callable(matfn) else matfn
            groups.setdefault(m,[]).append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
    V=P.reshape(-1,3);NN=n.reshape(-1,3);out=[]
    for m,fs in groups.items():
        ids={};vs=[];F=[]
        for f in fs:
            r=[]
            for k in f:
                if k not in ids:ids[k]=len(vs);vs.append(k)
                r.append(ids[k])
            F.append(r)
        ob=mesh(name,[tuple(V[k]) for k in vs],F,m);ob.data.normals_split_custom_set_from_vertices([tuple(NN[k]) for k in vs]);out.append(ob)
    return out
def ribs(z,a,b,pitch,h):return h*sin((z-a)/pitch*tau)*smooth(a,a+.01,z)*smooth(b,b-.01,z) if not lod and a<z<b else 0
def push(p,c,d):
    v=Vector((p[0]-c[0],p[1]-c[1],0));l=v.length;return tuple(Vector(p)+v*(d/l)) if l>1e-6 else p
def fold(x,y,z,k=1.):return 0 if lod else .0016*k*(sin(z*155+3*sin(x*38+y*21))*sin(y*41-x*33+z*28))
def r_thigh():
    K=[(.080,0,-.01,.004,.004,.004,1),(.062,0,-.01,.058,.060,.066,.95),(.01,0,-.008,.084,.086,.096,.92),(-.10,0,.002,.087,.090,.093,.90),(-.24,0,.006,.076,.081,.075,.90),(-.35,0,.006,.063,.070,.061,.92),(-.43,0,.004,.057,.064,.055,.92),(-.472,0,0,.040,.046,.040,1),(-.487,0,0,.004,.004,.004,1)]
    def m(a,z):
        if 58<a<118 and -.31<z<-.02:return SUIT if 66<a<110 and -.295<z<-.035 else HIDE
        return LEATHER
    organ('R Thigh',K,m,40,54,lambda x,y,z,a:push((x,y,z),(0,0),(ribs(z,-.42,-.32,.0125,.0022) if abs(a)<75 else 0)+fold(x,y,z)))
def r_shin():
    K=[(.060,0,0,.004,.004,.004,1),(.044,0,.004,.040,.046,.040,1),(.00,0,.008,.059,.066,.056,.92),(-.05,0,.006,.059,.063,.060,.92),(-.13,0,-.004,.056,.054,.069,.92),(-.185,0,-.006,.054,.051,.068,.92),(-.195,0,-.006,.061,.058,.075,.92),(-.26,0,-.004,.055,.054,.066,.92),(-.36,0,0,.046,.050,.051,.95),(-.43,0,.002,.043,.050,.047,.95),(-.455,0,.002,.028,.03,.03,1),(-.462,0,0,.004,.004,.004,1)]
    def m(a,z):
        if z<-.190:return HIDE if abs(a)<38 and -.40<z<-.215 else PIANO if z>-.208 else LEATHER
        if abs(a)<48 and -.095<z<.032:return SUIT if abs(a)<38 and -.082<z<.02 else HIDE
        return LEATHER
    organ('R Shin',K,m,40,58,lambda x,y,z,a:push((x,y,z),(0,0),fold(x,y,z,.8)+(ribs(z,-.02,.05,.012,.0016) if abs(a)>110 else 0)))
    ellipsoid('R Knee slider',(.058,.018,-.012),(.017,.036,.044),PIANO,14,8);ellipsoid('R Knee pad',(.050,.018,-.012),(.018,.043,.052),HIDE,14,8)
    if not lod:block('R Boot buckle',(.056,-.012,-.27),(.012,.034,.020),SILVER,.003);block('R Boot buckle',(.050,-.010,-.335),(.012,.030,.018),SILVER,.003)
def r_boot():
    hull('R Boot',[(-.092,.006,-.02,-.04,-.062,1,1),(-.086,.030,.010,-.035,-.078,.8,.6),(-.05,.041,.045,-.025,-.084,.8,.5),(.00,.044,.058,-.028,-.084,.8,.5),(.05,.046,.026,-.036,-.080,.8,.5),(.11,.048,-.012,-.050,-.082,.8,.5),(.165,.042,-.032,-.058,-.082,.8,.5),(.196,.026,-.046,-.062,-.078,.8,.6),(.205,.005,-.058,-.064,-.070,1,1)],LEATHER,26,24)
    hull('R Sole',[(-.094,.024,-.074,-.080,-.092,.4,.4),(-.05,.043,-.074,-.080,-.096,.4,.4),(-.01,.044,-.074,-.080,-.094,.4,.4),(.01,.044,-.074,-.079,-.086,.4,.4),(.11,.050,-.074,-.079,-.088,.4,.4),(.17,.043,-.072,-.077,-.086,.4,.4),(.206,.018,-.066,-.071,-.078,.5,.5)],TIRE,18,16)
    ellipsoid('R Toe slider',(.040,.125,-.052),(.013,.048,.018),PIANO,12,8);ellipsoid('R Ankle cup',(.041,-.004,.004),(.012,.030,.030),HIDE,12,8)
def r_upper():
    K=[(.082,0,0,.004,.004,.004,1),(.066,0,0,.040,.042,.044,1),(.02,0,0,.071,.070,.074,.95),(-.05,0,0,.066,.063,.068,.95),(-.15,0,.002,.054,.055,.058,.95),(-.24,0,0,.048,.047,.051,.95),(-.29,0,0,.046,.044,.050,.95),(-.324,0,0,.028,.028,.030,1),(-.336,0,0,.004,.004,.004,1)]
    def m(a,z):
        if 28<a<152 and -.095<z<.058:return SUIT if 40<a<140 and -.080<z<.046 else HIDE
        return LEATHER
    organ('R Upper arm',K,m,36,44,lambda x,y,z,a:push((x,y,z),(0,0),(ribs(z,-.28,-.17,.0125,.0018) if abs(a)<70 else 0)+fold(x,y,z,.9)))
    ellipsoid('R Shoulder cup',(.060,-.004,.018),(.017,.040,.046),PIANO,14,8)
def r_fore():
    K=[(.056,0,0,.004,.004,.004,1),(.042,0,-.002,.030,.030,.034,1),(.00,0,-.002,.047,.044,.053,.95),(-.06,0,0,.047,.045,.048,.95),(-.13,0,0,.041,.040,.042,.95),(-.150,0,0,.040,.039,.040,.95),(-.160,0,0,.049,.047,.048,.92),(-.20,0,0,.043,.039,.040,.92),(-.255,0,0,.034,.029,.030,.92),(-.282,0,0,.024,.02,.02,1),(-.290,0,0,.004,.004,.004,1)]
    def m(a,z):
        if z<-.155:return HIDE if 40<a<140 and -.24<z<-.17 else LEATHER
        if abs(a)>118 and -.08<z<.03:return SUIT
        if 60<a<112 and -.145<z<-.02:return HIDE
        return LEATHER
    organ('R Forearm',K,m,36,44,lambda x,y,z,a:push((x,y,z),(0,0),fold(x,y,z,.8)))
    ellipsoid('R Elbow cup',(.0,-.047,-.004),(.028,.014,.040),PIANO,14,8);block('R Cuff strap',(.0,.045,-.178),(.046,.008,.020),PIANO,.003)
def r_hand():
    hull('R Palm',[(-.112,.008,.034,.028,.020,1,1),(-.105,.024,.045,.028,.008,.8,.8),(-.08,.032,.053,.030,.004,.75,.75),(-.04,.042,.054,.032,.011,.7,.7),(.00,.045,.052,.034,.016,.7,.7),(.025,.044,.043,.030,.013,.7,.7),(.037,.034,.034,.026,.016,.9,.9),(.041,.006,.028,.026,.022,1,1)],LEATHER,24,16)
    for i,x in enumerate((-.0335,-.0112,.0112,.0330)):
        r=(.0108,.0113,.0110,.0098)[i];tube('R Finger',bend([(x,.020,.034),(x,.040,.022),(x,.046,.000),(x,.034,-.021),(x*.98,.012,-.030),(x*.96,-.006,-.026)],4),[r]*1 if False else r,LEATHER,N(12,5));ellipsoid('R Knuckle',(x,.030,.037),(.0095,.012,.009),HIDE,10,6)
    tube('R Thumb',bend([(-.036,-.060,.018),(-.052,-.036,.002),(-.050,-.008,-.022),(-.040,.012,-.028)],4),.0118,LEATHER,N(12,5))
    hull('R Hand guard',[(-.075,.010,.060,.054,.048,1,1),(-.055,.028,.065,.054,.046,.8,.8),(-.01,.034,.061,.050,.042,.8,.8),(.010,.022,.056,.048,.040,1,1)],PIANO,16,8)
def r_torso():
    K=[(-.075,0,0,.004,.004,.004,1),(-.06,0,0,.110,.080,.085,.85),(-.01,0,-.002,.150,.097,.106,.85),(.08,0,-.010,.150,.099,.106,.85),(.17,0,-.022,.156,.103,.106,.84),(.27,0,-.030,.176,.112,.114,.82),(.36,0,-.028,.192,.112,.116,.80),(.425,0,-.020,.190,.102,.112,.82),(.468,0,-.010,.166,.088,.098,.92),(.500,0,.002,.108,.072,.080,.98),(.520,0,.012,.068,.062,.066,1),(.553,0,.020,.064,.060,.062,1),(.560,0,.020,.050,.048,.050,1),(.562,0,.02,.004,.004,.004,1)]
    def m(a,z):
        b=abs(a)
        if z>.515:return HIDE if z>.545 else LEATHER
        if b>152 and .06<z<.17:return LEATHER
        if b>112 and .20<z<.455:
            edge=b<120 or z<.212 or z>.445;return HIDE if edge else SUIT
        if b<64 and .30<z<.46:return HIDE if b>56 or z<.312 else SUIT
        if 78<b<100 and .02<z<.36:return SUIT
        return LEATHER
    def f(x,y,z,a):
        b=abs(a);d=fold(x,y,z,1.1)*(1 if b<110 or z<.2 else .35)
        if b>130:d+=ribs(z,.05,.175,.0145,.0026)-.007*smooth(172,180,b)*smooth(.16,.24,z)*smooth(.36,.30,z)
        if b<8:d-=.0025
        d+=.010*tent(b,38,30)*tent(z,.35,.09);return push((x,y,z),(0,-.02),d)
    obs=organ('R Torso',K,m,72,74,f)
    organ('R Hump',[(.335,0,-.120,.004,.004,.004,1),(.345,0,-.118,.032,.02,.014,1),(.39,0,-.108,.058,.03,.038,.9),(.45,0,-.090,.064,.04,.054,.9),(.505,0,-.066,.052,.04,.050,.95),(.535,0,-.052,.030,.03,.032,1),(.542,0,-.045,.004,.004,.004,1)],PIANO,24,20)
    if not lod:
        ob=next(o for o in obs if o.data.materials[0]==mats[SUIT]);allv=Skin(ob)
        for g_,h_,m_ in ((.0155,.0010,LEATHER),(.0082,.0024,HIDE)):legend('R Name','RAFSAN',lambda x,z,d:tuple(Vector(on(allv,'y',-1,(x,z),h_+d))),0,.285,.052,.034,.0455,g_,m_)
        tube('R Zip',[(0,lerp([(.02,.094),(.17,.079),(.27,.081),(.36,.083),(.43,.078),(.48,.074)],z)+.002,z) for z in seq(.02,.48,24)],.0022,SILVER,5)
def r_pelvis():
    K=[(-.138,0,-.03,.004,.004,.004,1),(-.125,0,-.03,.085,.055,.075,.9),(-.07,0,-.022,.152,.092,.118,.85),(-.01,0,-.012,.172,.101,.126,.84),(.05,0,-.006,.164,.101,.116,.85),(.09,0,-.003,.156,.101,.110,.85),(.105,0,0,.146,.093,.10,.85),(.112,0,0,.004,.004,.004,1)]
    def m(a,z):
        b=abs(a)
        if z>.074:return PIANO
        if 70<b<118 and z>-.08:return SUIT if 78<b<110 else HIDE
        return LEATHER
    organ('R Pelvis',K,m,48,34,lambda x,y,z,a:push((x,y,z),(0,-.015),fold(x,y,z)-.010*smooth(168,180,abs(a))*smooth(.04,-.03,z)))
def r_helmet():
    C=Vector((0,.030,.122))
    def H(az,el,d=0):
        a,e=math.radians(az),math.radians(el);ce=abs(cos(e))**.88;ca,sa=cos(a),sin(a);f=smooth(-8,-34,el)*smooth(68,20,abs(az))
        x=(.1215+d)*sign(sa)*abs(sa)**.94*ce*(1-.10*smooth(-20,-55,el));y=((.147 if ca>0 else .143)+d)*sign(ca)*abs(ca)**.94*ce+f*.020;z=(.129 if e>0 else .140)*sin(e)*(1+d/.13)
        return tuple(C+Vector((x,y,max(z,-.112+.022*smooth(60,150,abs(az))))))
    AZ=[a for a in seq(-180,180,N(60,18)+1)][:-1];EL=[-62,-56]+seq(-52,84,N(34,9))+[89.9]
    def m(az,el):
        b=abs(az)
        if b<13 and el>30:return HIDE if b>8 else SUIT if False else PIANO
        if el<-34 and b<70:return PIANO
        if 96<b<150 and -8<el<14:return HIDE
        return PAINT
    P=np.array([[H(a,e) for a in AZ] for e in EL]);du=np.roll(P,-1,1)-np.roll(P,1,1);dv=np.gradient(P,axis=0);n=np.cross(du,dv);n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-12)
    if (n*(P-np.array(C))).sum()<0:n*=-1
    n[-1]=(0,0,1);G={};L=len(AZ)
    for j in range(len(EL)-1):
        for i in range(L):
            am=AZ[i]+180/L;em=(EL[j]+EL[j+1])/2
            if abs(am)<66 and -13<em<27:continue
            G.setdefault(m(am,em),[]).append((j*L+i,j*L+(i+1)%L,(j+1)*L+(i+1)%L,(j+1)*L+i))
    V=P.reshape(-1,3);NN=n.reshape(-1,3)
    for mt,F in G.items():
        ids=sorted({k for f in F for k in f});ix={k:i for i,k in enumerate(ids)};ob=mesh('R Helmet',[tuple(V[k]) for k in ids],[[ix[k] for k in f] for f in F],mt);ob.data.normals_split_custom_set_from_vertices([tuple(NN[k]) for k in ids])
    U=seq(-80,80,N(40,10));W=seq(-17,31,N(16,5))
    grid('R Visor',U,W,lambda a,e:H(a,e,.0030-.006*smooth(66,80,abs(a))*0),GLASS)
    for e in (-17,31):tube('R Visor lip',[H(a,e,.0030) for a in U],.0024,PIANO,5)
    for s in (-1,1):
        tube('R Visor lip',[H(s*80,e,.0030) for e in W],.0024,PIANO,5);p=Vector(H(s*84,4,.001));lathe('R Visor hinge',tuple(p),'x',[(0,.024),(s*.007,.022),(s*.009,.0005)],PIANO,22,rev=s<0)
        if not lod:
            hull('R Top vent',[(C.y+.045,.003,C.z+.128,C.z+.124,C.z+.12,1,1),(C.y+.035,.016,C.z+.136,C.z+.124,C.z+.115,.8,.8),(C.y-.01,.018,C.z+.139,C.z+.124,C.z+.115,.8,.8),(C.y-.05,.008,C.z+.130,C.z+.120,C.z+.11,1,1)],PIANO,14,8,lambda x,y,z:(x+s*.048,y,z-.012))
    grid('R Neck',seq(0,tau,N(28,9)+1)[:-1],[0,1],lambda a,t:(C.x+sin(a)*mix(.098,.060,t),C.y-.004+cos(a)*mix(.115,.065,t),C.z-mix(.108,.06,t)),TIRE,closedU=True)
    block('R Chin vent',tuple(Vector(H(0,-38,.001))),(.060,.012,.016),TIRE,.004,(-.35,0,0))
    foil_=[H(a,58-abs(a-180)*.35 if False else 40,.002) for a in seq(140,220,N(16,6))]
    sweep('R Fin',[tuple(Vector(p)+Vector((0,-.004,.004))) for p in foil_],rrect(.010,.004,.4,3),PIANO,scale=lambda t:(max(.15,1-abs(2*t-1)**2),1))
    tube('R Neck roll',bend([(C.x+sin(a)*.098,C.y-.004+cos(a)*.116,C.z-.106+.020*smooth(1.2,2.6,min(a,tau-a))) for a in seq(0,tau,N(24,9))],1),.0085,TIRE,8)
SPECS['rider']=dict(kind='bike',rider=True,wheels=(.3,.3),axles=(-.7,.7),ends=(-.8,.8),groups=[('pelv',r_pelvis,(0,0,.93)),('tors',r_torso,(0,0,.95)),('helm',r_helmet,(0,.018,1.475)),
    ('uarm',r_upper,(.182,-.012,1.370)),('farm',r_fore,(.182,-.012,1.080)),('hand',r_hand,(.182,.07,.80)),('thig',r_thigh,(.088,0,.92)),('shin',r_shin,(.088,0,.49)),('boot',r_boot,(.088,0,.07))])
