import os,sys,time,mathutils
HERE=os.path.dirname(os.path.abspath(__file__));__file__=__file__
exec(compile(open(HERE+'/core.py',encoding='utf-8').read(),'core.py','exec'))
exec(compile(open(HERE+'/parts.py',encoding='utf-8').read(),'parts.py','exec'))
SPECS={};BUILD={}
for f in sorted(os.listdir(HERE)):
    if f.startswith('car_') or f.startswith('bike_'):exec(compile(open(HERE+'/'+f,encoding='utf-8').read(),f,'exec'))
def mat_table(s):
    m=make_materials(1);return m
def packet_or(group):return packet(group)
def run_bike(key,low):
    """Motorcycle packet: header, body, rear wheel, then named parts with their own pivots."""
    global mats,col,lod,fast,SKINS,wr,wf,axles,tail,nose,S
    BIKEMODE[0]=True;lod=low;s=S=SPECS[key];mats=mat_table(s)
    while len(mats)<24:m=bpy.data.materials.new('extra%d'%len(mats));mats.append(m)
    wr,wf=s['wheels'];axles=s['axles'];tail,nose=s['ends']
    root=collection(key+('L' if low else ''),scene.collection);t0=time.time();out=[]
    for name,fn,piv in s['groups']:
        if low and name in s.get('merge',()):continue
        g=collection(name,root);globals()['col']=g;fn()
        if low and name in s.get('into',{}):
            for n2 in s['into'][name]:next(f for n,f,p in s['groups'] if n==n2)()
        if name not in ('rear','fron') and not s.get('rider'):
            for ob in g.objects:ob.data.transform(mathutils.Matrix.Translation(-Vector(piv)))
        out.append((name,piv,packet2(g)[0]))
    if s.get('rider'):d=struct.pack('<4sI',b'RIDE',len(out));out=[None,None]+out
    else:d=struct.pack('<4s6f',b'STR1',0.,wr,wf,-axles[0],-axles[1],-tail)+out[0][2]+out[1][2]+struct.pack('<4sI',b'PART',len(out)-2)
    for name,p,pk in out[2:]:d+=struct.pack('<4s3f',name[:4].encode().ljust(4),p[0],p[2],-p[1])+pk
    d+=struct.pack('<4sI',b'TAGS',0)
    o=os.environ.get('OUT') or HERE+'/out';p='%s/%s%s.car'%(o,key,'-lite' if low else '');open(p,'wb').write(d);print('WROTE',p,len(d),'%.1fs'%(time.time()-t0))
def run(key,low):
    global mats,col,lod,fast,SKINS
    if SPECS[key].get('kind')=='bike':return run_bike(key,low)
    lod=low;s=SPECS[key];chassis_spec(s);mats=mat_table(s)
    root=collection(key+('L' if low else ''),scene.collection);col=body=collection('Body',root)
    t0=time.time();BUILD[key]();[k.refresh() for k in SKINS];print('built %.1fs'%(time.time()-t0))
    brakeCalipers()
    col=wh=collection('Wheel',root);wheels()
    a,tags=packet2(body);b,_=packet2(wh)
    d=struct.pack('<4s6f',b'STR1',hub,wr,wf,-axles[0],-axles[1],-tail)+a+b
    d+=struct.pack('<4sI',b'TAGS',len(tags))+b''.join(struct.pack('<III',*t) for t in tags)
    print('TAGS',tags)
    out=os.environ.get('OUT') or HERE+'/out'
    p='%s/%s%s.car'%(out,key,'-lite' if low else '');open(p,'wb').write(d);print('WROTE',p,len(d))
    if 'rail' in args and not low:rails_report(s)
def rails_report(s):
    # numbers for the see-through cabin of the game's glass shader
    f=lambda z:max(abs(v[0]) for v in roofSkin.v if abs(v[2]-z)<.02 and abs(v[1])<.35)
    a,b=f(1.0),f(.9);print('CABIN side x at 1.0 =%.3f slope=%.3f top=%.3f'%(a,(b-a)/.1,max(v[2] for v in roofSkin.v)))
fast='quick' in args;key=args[0]
if 'body' not in args:run(key,True)
if 'low' not in args:run(key,False)
