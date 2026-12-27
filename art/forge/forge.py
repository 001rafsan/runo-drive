import os,sys,time
HERE=os.path.dirname(os.path.abspath(__file__));__file__=__file__
exec(compile(open(HERE+'/core.py',encoding='utf-8').read(),'core.py','exec'))
exec(compile(open(HERE+'/parts.py',encoding='utf-8').read(),'parts.py','exec'))
SPECS={};BUILD={}
for f in sorted(os.listdir(HERE)):
    if f.startswith('car_') or f.startswith('bike_'):exec(compile(open(HERE+'/'+f,encoding='utf-8').read(),f,'exec'))
def mat_table(s):
    m=make_materials(1);return m
def packet_or(group):return packet(group)
def run(key,low):
    global mats,col,lod,fast,SKINS
    lod=low;s=SPECS[key];chassis_spec(s);mats=mat_table(s)
    root=collection(key+('L' if low else ''),scene.collection);col=body=collection('Body',root)
    t0=time.time();BUILD[key]();[k.refresh() for k in SKINS];print('built %.1fs'%(time.time()-t0))
    if s.get('kind')!='bike':brakeCalipers()
    col=wh=collection('Wheel',root);wheels() if s.get('kind')!='bike' else s['wheelfn']()
    a,tags=packet2(body);b,_=packet2(wh)
    d=struct.pack('<4s6f',b'STR1',hub,wr,wf,-axles[0],-axles[1],-tail)+a+b
    if s.get('kind')=='bike':
        col=st=collection('Steer',root);s['steerfn']();d+=packet2(st)[0]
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
