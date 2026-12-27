import sys,struct,numpy as np
def load(p):
    d=open(p,'rb').read();h=struct.unpack('<6f',d[4:28]);o=28;g=[]
    q=d.rfind(b'TAGS');tags=[]
    if q>0:
        n=struct.unpack('<I',d[q+4:q+8])[0];tags=[struct.unpack('<III',d[q+8+i*12:q+20+i*12]) for i in range(n)]
    for _ in range(2):
        n,i=struct.unpack('<II',d[o:o+8]);o+=8;v=np.frombuffer(d,'<i2',n*8,o).reshape(-1,8);o+=n*16;ix=np.frombuffer(d,'<u4',i,o).reshape(-1,3);o+=i*4;g.append((v,ix))
    return h,g,tags
for k in sys.argv[1:]:
    h,g,tags=load(k);v,ix=g[0];p=v[:,:3]/12000;n=v[:,3:6]/32000;m=v[:,6]
    opt=np.zeros(len(v),bool)
    for t,a,b in tags:
        if t!=1:opt[np.unique(ix[a//3:b//3])]=True
    base=~opt
    print(k.split('/')[-1],'hub %.3f r %.3f %.3f rear %.3f front %.3f tail %.3f'%h)
    print('  nose %.3f tail %.3f half %.3f roof %.3f'%(-p[base,2].min(),p[base,2].max(),np.abs(p[(m==0)&base,0]).max(),p[(m==0)&base&(np.abs(p[:,2])<1),1].max()))
    gl=(m==1)&(p[:,1]>.73)&(p[:,2]>-1.32)&(p[:,2]<1.69)
    def fit(sel,a,b):
        if sel.sum()<4:return None
        s,c=np.polyfit(p[sel,1]-1,p[sel,b],1);return round(float(c),3),round(float(s),3)
    side=gl&(np.abs(n[:,0])>.6);q=p.copy();q[:,0]=np.abs(q[:,0])
    s,c=np.polyfit(p[side,1]-1,np.abs(p[side,0]),1);print('  side x@1 %.3f slope %.3f sill min %.3f max %.3f'%(c,-s,p[side,1].min(),p[side,1].max()))
    for nm,zz in(('front',-1),('rear',1)):
        w=gl&(n[:,2]*zz>.2)&(np.abs(p[:,0])<.3)&(np.abs(n[:,0])<.5)
        if w.sum()>3:
            s,c=np.polyfit(p[w,1]-1,p[w,2],1);print('  %s z@1 %.3f slope %.3f  y %.3f..%.3f z %.3f..%.3f'%(nm,c,s,p[w,1].min(),p[w,1].max(),p[w,2].min(),p[w,2].max()))
    # cowl height and hood line on the centre
    c=(m==0)&(np.abs(p[:,0])<.12)&base&(n[:,1]>.3)
    for z0 in(-1.8,-1.4,-1.0,1.7,2.0):
        w=c&(np.abs(p[:,2]-z0)<.08);print('  y(z=%.1f)=%s'%(z0,'%.3f'%p[w,1].max() if w.any() else '-'),end='')
    print()
    v2,_=g[1];q=v2[:,:3]/12000;r=np.hypot(q[:,1],q[:,2]);mm=v2[:,6]
    ty=np.isin(mm,(6,));print('  tyre x %.3f..%.3f rmin %.3f rmax %.3f  rim lip %.3f'%(q[ty,0].min(),q[ty,0].max(),r[ty].min(),r.max(),r[np.isin(mm,(4,5,15))].max()))
    # mirrors
    for sgn in(-1,):
        w=(p[:,0]*sgn>h[0]*.90)&(p[:,1]>.83)&(p[:,2]<-.2)&(p[:,2]>-1.1)&base
        if w.any():print('  mirror x>%.3f y %.3f..%.3f z %.3f..%.3f'%(np.abs(p[w,0]).min(),p[w,1].min(),p[w,1].max(),p[w,2].min(),p[w,2].max()))
