# render .car files for a look: blender -b --factory-startup --python shot.py -- out.png paintHex file.car view[,view...]
import bpy,sys,struct,math
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]
out,hexc,path,views=a[0],a[1],a[2],a[3].split(',')
W=int(a[4]) if len(a)>4 else 900
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
lin=lambda c:((c/255+.055)/1.055)**2.4 if c>10 else c/255/12.92
rgb=tuple(lin(int(hexc[i:i+2],16)) for i in (0,2,4))
M=[(rgb,.35,.22),((.012,.02,.026),.4,.05),((.008,.009,.012),.3,.25),((.004,.0045,.005),.1,.6),((.4,.42,.45),.92,.22),((.75,.75,.75),1,.1),((.012,.012,.013),0,.75),((.25,.004,.006),.2,.15),((1,.01,.003),0,.2),((1,.03,.01),0,.2),((.9,.96,1),0,.2),((.78,.78,.74),0,.4),((.01,.05,.35),.1,.3),((.9,.4,.03),.5,.25),((.02,.021,.022),.4,.28),((.07,.078,.088),.85,.28),((.65,.02,.01),.3,.3),((.2,.2,.18),.85,.35),((.035,.034,.032),.7,.32)]
M+=[((.1,.1,.1),0,.5)]*(21-len(M))+[((.022,.022,.024),0,.42),((.55,.55,.53),0,.45),(rgb,.0,.4)]
em={8:(1,.01,.003,.6),9:(1,.03,.01,3),10:(.85,.94,1,3)}
mats=[]
for i,(c,m,r) in enumerate(M):
    t=bpy.data.materials.new(str(i));t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
    if i in(0,2):b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.03
    if 'bfc' in a:
        nt=t.node_tree;g=nt.nodes.new('ShaderNodeNewGeometry');e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,0,1,1);e.inputs[1].default_value=2;x=nt.nodes.new('ShaderNodeMixShader');nt.links.new(g.outputs['Backfacing'],x.inputs[0]);nt.links.new(b.outputs[0],x.inputs[1]);nt.links.new(e.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],nt.nodes['Material Output'].inputs[0])
    if i in em:b.inputs['Emission Color'].default_value=(*em[i][:3],1);b.inputs['Emission Strength'].default_value=em[i][3]
    mats.append(t)
d=open(path,'rb').read()
ride=d[:4]==b'RIDE'
hub,wr,wf,rz,fz,tail=(0,)*6 if ride else struct.unpack('<6f',d[4:28]);p=28
def group(p,name):
    n,i=struct.unpack('<II',d[p:p+8]);p+=8
    v=np.frombuffer(d,'<i2',n*8,p).reshape(-1,8);p+=n*16
    ix=np.frombuffer(d,'<u4',i,p).reshape(-1,3);p+=i*4
    if name=='body' and TG:
        k=np.ones(len(ix),bool)
        for t,(x,y) in TG.items():
            if t not in show:k[x//3:y//3]=False
        ix=ix[k]
    pos=v[:,:3]/12000.;no=v[:,3:6]/32000.
    pos=np.stack([pos[:,0],-pos[:,2],pos[:,1]],1);no=np.stack([no[:,0],-no[:,2],no[:,1]],1)
    me=bpy.data.meshes.new(name);me.from_pydata(pos.tolist(),[],ix.tolist())
    for m in mats:me.materials.append(m)
    me.polygons.foreach_set('material_index',v[ix[:,0],6].astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(ix),bool))
    me.update();me.normals_split_custom_set_from_vertices(no.tolist())
    print(name,n,'verts',len(ix),'tris',{int(k):int(c) for k,c in zip(*np.unique(v[ix[:,0],6],return_counts=True))})
    return me,p
TG={};q=d.rfind(b'TAGS')
if q>0:
    n=struct.unpack('<I',d[q+4:q+8])[0];TG={t:(a,b) for t,a,b in (struct.unpack('<III',d[q+8+i*12:q+20+i*12]) for i in range(n))};d=d[:q]
show={int(x) for x in next((x[4:] for x in a if x.startswith('tag=')),'1').split('+')}
if ride:
    n=struct.unpack('<I',d[4:8])[0];p=8
    for i in range(n):
        nm=d[p:p+4].decode().strip();pv=struct.unpack('<3f',d[p+4:p+16]);p+=16
        me,p=group(p,nm)
        for s in ((1,-1) if pv[0] else (1,)):
            o=bpy.data.objects.new(nm,me);sc.collection.objects.link(o);o.location=(s*pv[0],-pv[2],pv[1]);o.scale=(s,1,1)
else:
    body,p=group(p,'body')
    o=bpy.data.objects.new('body',body);sc.collection.objects.link(o)
    if p<len(d):
        wh,p=group(p,'wheel')
        bike=d[p:p+4]==b'PART'
        if bike:
            o=bpy.data.objects.new('w',wh);sc.collection.objects.link(o);o.location=(0,-rz,wr)
            n=struct.unpack('<I',d[p+4:p+8])[0];p+=8
            for i in range(n):
                nm=d[p:p+4].decode().strip();pv=struct.unpack('<3f',d[p+4:p+16]);p+=16
                me,p=group(p,nm);o=bpy.data.objects.new(nm,me);sc.collection.objects.link(o);o.location=(pv[0],-pv[2],pv[1])
                if nm=='scre':
                    g=bpy.data.materials.new('sc');g.use_nodes=True;q=g.node_tree.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=(.02,.022,.025,1);q.inputs['Alpha'].default_value=.38;q.inputs['Roughness'].default_value=.04
                    for k in range(len(me.materials)):me.materials[k]=g
        else:
            for ax,r in((-rz,wr),(-fz,wf)):
                for s in(-1,1):
                    o=bpy.data.objects.new('w',wh);sc.collection.objects.link(o)
                    o.location=(hub*s,ax,r);o.scale=(1,r/wr,r/wr)
                    if s<0:o.rotation_euler=(0,0,math.pi)
# studio
bpy.ops.mesh.primitive_plane_add(size=60);f=bpy.context.object
t=bpy.data.materials.new('f');t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.16,.165,.175,1);b.inputs['Roughness'].default_value=.4;f.data.materials.append(t)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],cr.inputs[0]);nt.links.new(cr.outputs[0],nt.nodes['Background'].inputs[0])
e=cr.color_ramp.elements;e[0].position=0;e[0].color=(.12,.13,.14,1);e[1].position=1;e[1].color=(.85,.9,1,1)
x=e.new(.28);x.color=(.16,.17,.19,1);x=e.new(.34);x.color=(.55,.58,.62,1)
def area(loc,size,sy,power):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=size;l.size_y=sy;l.energy=power;q=bpy.data.objects.new('a',l);sc.collection.objects.link(q);q.location=loc;q.rotation_euler=(Vector((0,0,.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4,5,5),5,.7,420);area((5,3,4),.7,5,300);area((0,-6,4),6,.7,300)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=14;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.threads_mode='FIXED';sc.render.threads=6
sc.view_settings.view_transform='AgX'
V={'f34':((-4.6,5.6,1.35),(0,.12,.5),45),'f34r':((4.6,5.6,1.35),(0,.12,.5),45),'r34':((-4.4,-5.8,1.5),(0,-.1,.5),45),'side':((-9,0,1.0),(0,0,.56),62),'front':((0,9,1.0),(0,0,.55),68),'rear':((0,-9,1.1),(0,0,.55),68),'top':((-.001,0,11),(0,0,0),62),'low':((3.2,5.2,.62),(0,.5,.5),38),'hi':((-3.6,4.4,3.0),(0,.1,.45),42),
 'mf':((-1.9,3.6,1.6),(0,0,.82),52),'mb':((1.6,-3.7,1.8),(0,0,.86),52),'ms':((4.2,0,1.2),(0,0,.82),52),'mh':((-.62,1.05,1.72),(0,0,1.52),52),'mhb':((.62,-1.15,1.75),(0,0,1.38),46),'mc':((.75,.95,.95),(.18,.05,.82),50),
 'bf':((-2.6,2.9,1.2),(0,0,.62),48),'br':((-2.4,-3.0,1.25),(0,0,.62),48),'bs':((-4.6,0,.85),(0,0,.62),62),'bfr':((2.6,2.9,1.2),(0,0,.62),48),'bff':((0,4.4,1.),(0,0,.62),58),'bl':((4.6,0,.85),(0,0,.62),62),'brr':((2.4,-3.0,1.25),(0,0,.62),48),'bt':((-1.2,-2.6,2.6),(0,.1,.75),48),'bn':((-1.1,1.9,1.25),(0,.45,.8),52)}
if 'card' in a:
    sc.render.film_transparent=True;f.is_shadow_catcher=True;sc.cycles.samples=40
sc.render.resolution_x=W;sc.render.resolution_y=int(W*.62)
for v in views:
    if ':' in v:
        q=[float(x) for x in v.split(':')];V[v]=(q[:3],q[3:6],q[6])
    loc,to,lens=V[v];co.location=loc;cam.lens=lens;co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=out.replace('.png','_%s.png'%v.replace(':','_'));bpy.ops.render.render(write_still=True)
