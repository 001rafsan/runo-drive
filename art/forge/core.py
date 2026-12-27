"""Rafsan Rider vehicle forge. Reuses the helper functions of the MIT-licensed Strada coachwork
script (see LICENSE-STRADA.txt) and adds: free body specs, real cut-outs, conformal panels, new parts.
blender -b --factory-startup --threads 6 --python-exit-code 1 --python forge.py -- <key> [low|body] [quick]"""
import os,sys,math,struct
import numpy as np
SRC=os.path.expanduser('~/.runo/ref/strada/art/coach_runo.py')
_t=open(SRC,encoding='utf-8').read()
_t=_t[:_t.index("only=sorted({int(c)")]
exec(compile(_t.replace('Path(__file__)','Path(SRC)').replace('values+=(neighbours','values=values+(neighbours'),SRC,'exec'))
import bmesh
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

GLYPHS['N']=(((0,0),(0,1),(1,0),(1,1)),)
GLYPHS['M']=(((0,0),(0,1),(.5,.36),(1,1),(1,0)),)
GLYPHS['9']=(tuple((1-a,1-b) for a,b in GLYPHS['6'][0]),)
GLYPHS['4']=(((.72,0),(.72,1),(0,.30),(1,.30)),)
GLYPHS['W']=(((0,1),(.25,0),(.5,.72),(.75,0),(1,1)),)
GLYPHS['D']=(((0,0),(0,1),(.62,1),(.88,.9),(1,.70),(1,.30),(.88,.10),(.62,0),(0,0)),)
GLYPHS['Y']=(((0,1),(.5,.45),(1,1)),((.5,.45),(.5,0)))
GLYPHS['X']=(((0,0),(1,1)),((0,1),(1,0)))
S={}            # the running vehicle's spec
def tent(x,c,w):return max(0.,1-abs(x-c)/w)
def lerp(keys,x):
    if x<=keys[0][0]:return keys[0][1]
    for (a,p),(b,q) in zip(keys,keys[1:]):
        if x<=b:return mix(p,q,(x-a)/(b-a))
    return keys[-1][1]

# ---------------------------------------------------------------- body surface from a spec
_top0,_side0=top,sideX
def chassis_spec(s):
    global S,car,wb,wr,wf,track,axles,tail,nose,hub,deckbase,coachSurface,width,waist,hood,shoulder,roll
    S=s;coachSurface=None;car=s.get('style',1)
    wr,wf=s['wheels'];axles=s['axles'];tail,nose=s['ends'];wb=axles[1]-axles[0]
    track=s['track'];hub=s['hub'];deckbase=s.get('base',.13)
    width,waist,hood,shoulder,roll=s['width'],s['waist'],s['hood'],s['shoulder'],s['roll']
def top(y,a):
    W=curve(y,width);B=curve(y,waist);H=curve(y,hood);rx=curve(y,roll);rz=curve(y,shoulder);k=abs(a)
    if k<=.7:
        u=k/.7;f=smooth(S.get('flat',.34),1,u);x=(W-rx)*u
        z=mix(H,B+rz,f)-S.get('crown',.02)*u*u*(1-f)
        for fn in S.get('ridges',()):z+=fn(y,u,x)
    else:
        t=(k-.7)/.3*pi*.5;p=S.get('square',1.);x=W-rx+rx*abs(sin(t))**p;z=B+rz*abs(cos(t))**p
    return x*sign(a),z
def topheight(y,x):
    W=curve(y,width);rx=curve(y,roll)
    if abs(x)<=W-rx:return top(y,abs(x)/(W-rx)*.7)[1]
    p=S.get('square',1.)
    return curve(y,waist)+curve(y,shoulder)*max(0,1-((abs(x)-W+rx)/rx)**(2/p))**(.5*p)
def archDistance(y,z):
    rear=y<(axles[0]+axles[1])*.5
    r=wr if rear else wf
    return math.hypot(y-axles[0 if rear else 1],max(0,z-r))-(r+S.get('gap',.022))
def sideX(y,z):
    W=curve(y,width);B=curve(y,waist);zb=deckbase
    t=clamp((B-z)/(B-zb));d=archDistance(y,z)
    a,b=S.get('field',(.34,.62))
    f=smooth(axles[0]+wr*.0+a,axles[0]+b,y)*smooth(axles[1]-a,axles[1]-b,y)
    ins=mix(lerp(S['quarter'],t) if (y<0) else lerp(S.get('cheek',S['quarter']),t),lerp(S['door'],t),f)
    x=W-ins*smooth(.0,S.get('blend',.16),d)
    fl=S.get('flare',(.01,.05))
    x+=fl[0]*smooth(fl[1],fl[1]*.35,d)-.004*smooth(.008,-.002,d)
    for fn in S.get('sides',()):x+=fn(y,z,t,f)
    return x
def base(y):
    b=S.get('sill',(.03,.016))
    return deckbase+b[0]*smooth(axles[0]-wr*.6,tail,y)+b[1]*smooth(axles[1]+wf*.6,nose,y)
def lightRise(x):return 0.
def tailLine(z,x):
    d=lerp(S['tail'],z)
    for fn in S.get('tailRelief',()):d+=fn(x,z)
    return d
def noseLine(z,x):
    d=lerp(S['nose'],z)
    for fn in S.get('noseRelief',()):d+=fn(x,z)
    return d
def endInset(e,x,z):
    y=tail if e<0 else nose
    q=clamp(abs(x)/max(.2,sideX(y,z)),0,1.04)
    a,b,c=S['tailPlan'] if e<0 else S['nosePlan']
    return (tailLine(z,x) if e<0 else noseLine(z,x))+a*q*q+b*q**8+c*q**16
def bodyStations():
    ys=[];w=tail;g=S.get('gap',.022)
    counts=S.get('stations',(14,40,15))
    for i,(axle,r) in enumerate(zip(axles,(wr,wf))):
        R=r+g;start=axle-R-.025
        for y in seq(w,start,N(counts[i],4 if i==0 else 9))[:-1]:ys.append((y,base(y)))
        start2=axle+R+.025;z1,z2=base(start),base(start2)
        ys+=[(axle-R-.025*t*t,mix(r,z1,t)) for t in seq(1,0,N(6,1))[:-1]]
        ys+=[(axle+R*sin(a),r+R*cos(a)) for a in seq(-pi*.5,pi*.5,N(28,10))]
        ys+=[(axle+R+.025*t*t,mix(r,z2,t)) for t in seq(0,1,N(6,1))[1:-1]]
        w=start2
    ys+=[(y,base(y)) for y in seq(w,nose,N(counts[2],4))]
    return ys
def capRows(e):
    y=tail if e<0 else nose
    j=curve(y,waist)-S.get('join',.02);b=base(y)
    n=N(S.get('capRows',(19,13))[0 if e<0 else 1],5)
    rows=set(seq(b,j,n))
    if not lod:
        for z in S.get('rowsTail' if e<0 else 'rowsNose',()):
            if b+.004<z<j-.004:rows.add(z)
    rows=sorted(rows);out=[rows[0]]
    for z in rows[1:]:
        if z-out[-1]>.0035:out.append(z)
    return out,seq(0,1,N(6,2))[1:]

# ---------------------------------------------------------------- skin bookkeeping and cut-outs
class Skin:
    """A painted surface that can be opened: keeps the untouched normals for later lookups."""
    def __init__(self,ob):
        self.ob=ob;m=ob.data;m.calc_loop_triangles()
        self.v=np.array([v.co[:] for v in m.vertices]);self.t=np.array([t.vertices[:] for t in m.loop_triangles])
        n=np.zeros((len(self.v),3));vi=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',vi)
        c=np.empty(len(m.loops)*3,np.float32);m.corner_normals.foreach_get('vector',c);np.add.at(n,vi,c.reshape(-1,3))
        self.n=n/np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9)
        self.tree=BVHTree.FromPolygons(self.v.tolist(),self.t.tolist(),all_triangles=True)
    def normal(self,p):
        q,_,i,_=self.tree.find_nearest(Vector(p))
        a,b,c=(self.v[k] for k in self.t[i]);v0,v1,v2=b-a,c-a,np.array(q)-a
        d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1;den=d00*d11-d01*d01
        if abs(den)<1e-16:w=(1.,0.,0.)
        else:v=(d11*d20-d01*d21)/den;u=(d00*d21-d01*d20)/den;w=(1-v-u,v,u)
        n=sum(self.n[k]*x for k,x in zip(self.t[i],w));return Vector(n/max(1e-9,np.linalg.norm(n)))
    def hit(self,o,d,far=9):
        p=self.tree.ray_cast(Vector(o),Vector(d).normalized(),far)[0];return p
    def refresh(self):
        m=self.ob.data
        for p in m.polygons:p.use_smooth=True
        m.normals_split_custom_set_from_vertices([self.normal(v.co)[:] for v in m.vertices])
class Ghost(Skin):
    def __init__(self,sk):self.v,self.t,self.n,self.tree,self.ob=sk.v,sk.t,sk.n,sk.tree,None
AX={'x':(1,2,0),'y':(0,2,1),'z':(0,1,2)}
def inside(p,poly):
    x,y=p;c=False
    for (a,b),(d,e) in zip(poly,poly[1:]+poly[:1]):
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
    return c
def seg(p,a,b):
    ax,ay=a;bx,by=b;px,py=p;dx,dy=bx-ax,by-ay;l=dx*dx+dy*dy
    t=clamp(((px-ax)*dx+(py-ay)*dy)/l) if l else 0
    return math.hypot(px-ax-t*dx,py-ay-t*dy)
def rounded(pts,r=.02,n=4):
    """Round the corners of a closed polygon. A point may carry its own radius as a third value."""
    if lod:n=1
    out=[];L=len(pts)
    for i,p in enumerate(pts):
        rr=p[2] if len(p)>2 else r;p=Vector(p[:2]);a=Vector(pts[i-1][:2]);b=Vector(pts[(i+1)%L][:2])
        u=(a-p);v=(b-p);k=min(rr,u.length*.45,v.length*.45)
        if k<.0015:out.append(tuple(p));continue
        s=p+u.normalized()*k;e=p+v.normalized()*k
        out+=[tuple((1-t)**2*s+2*t*(1-t)*p+t*t*e) for t in seq(0,1,n)]
    return out
def inset(poly,d):
    """Offset a closed polygon inwards (positive d)."""
    area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]+poly[:1]));s=1 if area>0 else -1;out=[];L=len(poly)
    for i,p in enumerate(poly):
        a=Vector(poly[i-1]);b=Vector(poly[(i+1)%L]);p=Vector(p);u=(p-a);v=(b-p)
        if u.length<1e-7:u=v
        if v.length<1e-7:v=u
        u=u.normalized();v=v.normalized();n=Vector((-(u.y+v.y),u.x+v.x))
        if n.length<1e-5:n=Vector((-u.y,u.x))
        n=n.normalized();c=max(.45,n.dot(Vector((-u.y,u.x))))
        out.append(tuple(p+n*(s*d/c)))
    return out
class Patch:
    pass
def cut(skin,poly,axis,side,remove=True,lim=None,floor=None):
    """Cut the outline `poly` (2D, looking along `axis` from `side`=+1/-1) into a skin. Returns the piece."""
    i,j,k=AX[axis];ob=skin.ob;bm=bmesh.new();bm.from_mesh(ob.data)
    xs=[p[0] for p in poly];ys=[p[1] for p in poly];box=(min(xs)-.002,min(ys)-.002,max(xs)+.002,max(ys)+.002)
    floor={'x':.02,'y':.03,'z':.05}[axis] if floor is None else floor;end=(nose if side>0 else tail)
    def near(f,b):
        a=[v.co[i] for v in f.verts]
        if max(a)<b[0] or min(a)>b[2]:return False
        d=[v.co[j] for v in f.verts]
        return not(max(d)<b[1] or min(d)>b[3])
    def faces_(f):
        c=f.calc_center_median()
        if f.normal[k]*side<floor or lim and not lim(c):return False
        if axis=='y':return abs(c.y-end)<S.get('endReach',.62)
        return axis=='z' or c[k]*side>(.02 if BIKEMODE[0] and lim else .2)
    bm.normal_update()
    cand=[f for f in bm.faces if near(f,box) and faces_(f)]
    for p,q in zip(poly,poly[1:]+poly[:1]):
        if math.dist(p,q)<1e-6:continue
        e=.0005;b=(min(p[0],q[0])-e,min(p[1],q[1])-e,max(p[0],q[0])+e,max(p[1],q[1])+e)
        fs=[f for f in cand if near(f,b)]
        if not fs:continue
        co=[0,0,0];co[i],co[j]=p;no=[0,0,0];no[i],no[j]=q[1]-p[1],-(q[0]-p[0])
        geom=list({g for f in fs for g in (f,*f.edges,*f.verts)});old=set(cand)
        res=bmesh.ops.bisect_plane(bm,geom=geom,dist=2e-5,plane_co=co,plane_no=Vector(no).normalized())
        cand=[f for f in cand if f.is_valid]+[f for f in res['geom'] if isinstance(f,bmesh.types.BMFace) and f.is_valid and f not in old]
    sel=[f for f in cand if inside([f.calc_center_median()[i],f.calc_center_median()[j]],poly)]
    out=Patch();idx={};out.v=[];out.f=[];cnt={}
    for f in sel:
        r=[]
        for v in f.verts:
            if v.index not in idx or idx.get(v.index) is None:pass
            key=tuple(round(c,6) for c in v.co)
            if key not in idx:idx[key]=len(out.v);out.v.append(Vector(v.co))
            r.append(idx[key])
        out.f.append(r)
        for a,b in zip(r,r[1:]+r[:1]):cnt[(a,b)]=cnt.get((a,b),0)+1
    out.edge=[(a,b) for (a,b) in cnt if (b,a) not in cnt]
    out.n=[skin.normal(v) for v in out.v];out.axis=axis;out.side=side;out.poly=poly
    if remove:
        bmesh.ops.delete(bm,geom=sel,context='FACES');bm.to_mesh(ob.data);ob.data.update()
    bm.free();return out
def lay(name,pc,d,mat,wall=None,wallmat=None,flat=False):
    """Put a cut piece back, moved by d along the skin normal (or `flat`: along the cut axis)."""
    if not pc.f:print('EMPTY CUT',name);return
    k=AX[pc.axis][2];ax=Vector((0,0,0));ax[k]=pc.side
    mv=(lambda n:ax) if flat else (lambda n:n)
    vs=[v+mv(n)*d for v,n in zip(pc.v,pc.n)]
    ob=mesh(name,[tuple(v) for v in vs],pc.f,mat)
    ob.data.normals_split_custom_set_from_vertices([n[:] for n in pc.n])
    if wall is not None:
        rim(name+' edge',pc,d if wall is True else wall,wallmat if wallmat is not None else mat,flat)
    return ob
def rim(name,pc,d,mat,flat=False,lip=0.):
    """Wall strip along the outline from the skin (offset lip) to depth d."""
    k=AX[pc.axis][2];ax=Vector((0,0,0));ax[k]=pc.side
    verts=[];faces=[];ids={}
    def vid(i,t):
        if (i,t) not in ids:
            ids[i,t]=len(verts);n=ax if flat else pc.n[i];verts.append(tuple(pc.v[i]+n*(d*t+lip*(1-t))))
        return ids[i,t]
    for a,b in pc.edge:faces.append((vid(a,0),vid(b,0),vid(b,1),vid(a,1)))
    ob=mesh(name,verts,faces,mat)
    try:ob.data.set_sharp_from_angle(angle=.6)
    except Exception:pass
    return ob
def fill(name,poly,at,mat,rev=False):
    """Flat n-gon through at(x,y)."""
    pts=[Vector((*p,0)) for p in poly];tri=tessellate_polygon([pts])
    return mesh(name,[at(*p) for p in poly],[t[::-1] if rev else tuple(t) for t in tri],mat,False)
def netting(name,poly,at,cell,mat,gap=.8,rev=False,hexa=True):
    """Open grille of hexagon frames (or diamonds) inside an outline, hugging at(x,y)."""
    if lod:return
    xs=[p[0] for p in poly];ys=[p[1] for p in poly];verts=[];faces=[];row=0;sy=cell*.866 if hexa else cell*.5
    y=min(ys)-cell
    while y<max(ys)+cell:
        x=min(xs)-cell+(cell*.5 if row%2 else 0)
        while x<max(xs)+cell:
            if inside((x,y),poly):
                a0=len(verts);n=6 if hexa else 4
                for q in range(n):
                    a=(q+.5)*tau/6 if hexa else q*tau/4
                    for r in (1.,gap):
                        verts.append(at(x+cell*(.578 if hexa else .5)*r*cos(a),y+cell*(.578 if hexa else .5)*r*sin(a)))
                for q in range(n):
                    a=a0+q*2;b=a0+(q+1)%n*2;f=(a,b,b+1,a+1);faces.append(f[::-1] if rev else f)
            x+=cell
        y+=sy;row+=1
    if verts:return mesh(name,verts,faces,mat,False)
def densify(path,step=.02,loop=False):
    out=[];q=list(path)+([path[0]] if loop else [])
    for a,b in zip(q,q[1:]):
        n=max(1,int(math.ceil(math.dist(a,b)/(step*(4 if lod else 1)))))
        out+=[tuple(mix(Vector(a),Vector(b),t/n)) for t in range(n)]
    return out if loop else out+[tuple(q[-1])]
def on(skin,axis,side,p,d=0,reach=3.):
    """Point of the skin seen along an axis at 2D place p, lifted d along its normal."""
    i,j,k=AX[axis];o=[0,0,0];o[i],o[j]=p[0],p[1];o[k]=reach*side;r=[0,0,0];r[k]=-side
    h=skin.hit(o,r)
    if h is None:
        g=[0,0,0];g[i],g[j]=p[0],p[1];g[k]=side*(1 if axis=='x' else 2);h=skin.tree.find_nearest(Vector(g))[0]
    return tuple(h+skin.normal(h)*d)
def seam(name,skin,axis,side,path,r=.0026,loop=False,mat=DARK,lift=.0008,smooth_=0):
    if lod and r<.006:return
    if smooth_:path=[p[:2] for p in curvepoints([(*p,0) for p in path],smooth_,loop)]
    tube(name,[on(skin,axis,side,p,lift) for p in densify(path,.018,loop)],r,mat,5,loop)
def ribbon(name,path,at,w,mat,lift=(0,.004),rev=False,taper=None):
    """Flat light strip / trim blade of width w along a 2D path, at(x,y,d) places it."""
    pts=[Vector(p) for p in densify(path,.012)];rows=[]
    L=len(pts)
    for i,p in enumerate(pts):
        t=(pts[min(L-1,i+1)]-pts[max(0,i-1)]).normalized();n=Vector((-t.y,t.x));k=w*(taper(i/(L-1)) if taper else 1)
        rows.append([p-n*k*.5,p-n*k*.38,p+n*k*.38,p+n*k*.5])
    a,b=lift
    return grid(name,[0,1,2,3],list(range(L)),lambda c,r:at(rows[r][c].x,rows[r][c].y,b if c in(1,2) else a),mat,rev=rev)
def extrude(name,poly,at,d0,d1,mat,rev=False,cap=(True,True),bevel=0):
    """Solid prism of a 2D outline between two depths; at(x,y,d)."""
    n=len(poly);vs=[at(*p,d0) for p in poly]+[at(*p,d1) for p in poly];fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    tri=tessellate_polygon([[Vector((*p,0)) for p in poly]])
    if cap[0]:fs+=[tuple(t)[::-1] for t in tri]
    if cap[1]:fs+=[tuple(n+i for i in t) for t in tri]
    if rev:fs=[f[::-1] for f in fs]
    return mesh(name,vs,fs,mat,False,bevel)
def loft(name,sections,mat,closed=True,smooth_=True,cap=False,rev=False):
    """Skin through a list of equal-length 3D point rings."""
    n=len(sections[0]);vs=[tuple(p) for s in sections for p in s];fs=[]
    for j in range(len(sections)-1):
        for i in range(n if closed else n-1):
            k=(i+1)%n;f=(j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i);fs.append(f[::-1] if rev else f)
    if cap:
        a=tuple(range(n));b=tuple(range(len(vs)-n,len(vs)));fs+=[a[::-1] if not rev else a,b if not rev else b[::-1]]
    ob=mesh(name,vs,fs,mat,smooth_)
    if smooth_:
        try:ob.data.set_sharp_from_angle(angle=.75)
        except Exception:pass
    return ob
def foil(name,span,chord,mat,at,thick=.022,camber=.02,n=11,rev=False):
    """Wing: span stations u, chord profile points; at(u,c,h) -> 3D."""
    prof=[]
    m=N(n,5)
    for i in range(m+1):
        c=i/m;t=thick*(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.5075*c**4)*2;prof.append((c,camber*sin(pi*c)+t*.55))
    for i in range(m-1,0,-1):
        c=i/m;t=thick*(1.4845*sqrt(c)-.63*c-1.758*c*c+1.4215*c**3-.5075*c**4)*2;prof.append((c,camber*sin(pi*c)-t*.45))
    return loft(name,[[at(u,c*chord,h) for c,h in prof] for u in span],mat,True,True,True,rev)

# ---------------------------------------------------------------- optional parts and the packet
TAG=0
class Tag:
    def __init__(self,n):self.n=n
    def __enter__(self):
        global TAG;self.o=TAG;TAG=self.n
    def __exit__(self,*a):
        global TAG;TAG=self.o
_mesh0=mesh
def mesh(*a,**k):
    ob=_mesh0(*a,**k)
    if TAG:ob['tag']=TAG
    return ob
def packet2(group):
    """STR1 part plus the triangle ranges of every optional group (calipers stay last)."""
    bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();av=[];ai=[];tg=[];pc=[];offset=0
    key=lambda o:(2 if o.name.startswith('32') else 1 if o.get('tag') else 0,o.get('tag',0))
    for ob in sorted(group.objects,key=key):
        m=ob.evaluated_get(deps).data;m.calc_loop_triangles()
        if not len(m.loop_triangles):continue
        pos=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',pos)
        vi=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',vi)
        nos=np.empty(len(m.loops)*3,np.float32);m.corner_normals.foreach_get('vector',nos)
        ix=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('loops',ix)
        t=ob.get('tag',0)
        av.append(np.concatenate([pos.reshape(-1,3)[vi],nos.reshape(-1,3),np.full((len(vi),1),mats.index(ob.data.materials[0]),np.float32),np.full((len(vi),1),t,np.float32)],axis=1))
        ai.append(ix+offset);offset+=len(vi);tg+=[t]*(len(ix)//3)
        side=pos.reshape(-1,3).mean(axis=0);q=0
        if '13 · Mirror' in ob.name and 'arm' not in ob.name:q=100 if side[0]<0 else 101
        elif ob.name.startswith('20 ·') and side[1]<0:q=102
        pc+=[q]*(len(ix)//3)
    v,inv=np.unique(np.round(np.vstack(av),6),axis=0,return_inverse=True);indices=inv.ravel()[np.concatenate(ai)].astype('<u4');tg=np.array(tg);pc=np.array(pc)
    v=v[:,[0,2,1,3,5,4,6]].copy();v[:,2]*=-1;v[:,5]*=-1
    packed=np.zeros((len(v),8),dtype='<i2');packed[:,:3]=np.round(v[:,:3]*12000);packed[:,3:6]=np.round(v[:,3:6]*32000)
    tri=indices.reshape(-1,3);xyz=packed[tri,:3].astype(np.float32);area=np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0])
    keep=np.any(area!=0,axis=1);flip=np.sum(area*np.sum(v[tri,3:6],axis=1),axis=1)<0;tri[flip]=tri[flip][:,::-1]
    used,first,slots=np.unique(tri[keep].ravel(),return_index=True,return_inverse=True);order=np.argsort(first)
    remap=np.empty(len(order),dtype='<u4');remap[order]=np.arange(len(order));indices=remap[slots.ravel()];tg=tg[keep];pc=pc[keep]
    v=v[used[order]];packed=packed[used[order]];packed[:,6]=v[:,6]
    # occlusion: optional parts must not darken the paint they can be taken off from
    base_=tg==0;shade=bake_shading(v[:,:3],v[:,3:6],indices,packed[:,6])
    packed[:,7]=shade;print(group.name,len(v),'verts',len(indices)//3,'triangles',flush=True)
    rows=[]
    for t in sorted(set(tg.tolist())-{0}):
        w=np.nonzero(tg==t)[0];rows.append((t,int(w[0])*3,int(w[-1]+1)*3));assert len(w)==w[-1]-w[0]+1,'split tag'
    if not lod:
        for t in (100,101,102):
            w=np.nonzero(pc==t)[0]
            if len(w) and len(w)==w[-1]-w[0]+1:rows.append((t,int(w[0])*3,int(w[-1]+1)*3))
    return struct.pack('<II',len(v),len(indices))+packed.tobytes()+indices.tobytes(),rows
