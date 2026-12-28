# copies the finished cars into the game with their ids, and splits out the wheel styles
import struct,shutil,sys,os
import os;M=os.path.expanduser('~').replace(os.sep,'/')+'/Documents/UNO N/runo-drive/public/models/'
ids=dict(v10=6,w16=7,w16w=8,v12=9,civ=10,mk2=11)
for k,i in ids.items():
    for l in('','-lite'):
        if os.path.exists('full/%s%s.car'%(k,l)):shutil.copyfile('full/%s%s.car'%(k,l),M+'%d%s.car'%(i,l))
def wheel(p):
    d=open(p,'rb').read();o=28;n,i=struct.unpack('<II',d[o:o+8]);o+=8+n*16+i*4;n,i=struct.unpack('<II',d[o:o+8]);return d[o:o+8+n*16+i*4]
for s,i in {1:6,2:8,3:10,4:9,5:11,6:1}.items():
    for l in('','-lite'):
        w=wheel(M+'%d%s.car'%(i,l));open(M+'rim-%d%s.bin'%(s,l),'wb').write(w);print(s,l,len(w))
