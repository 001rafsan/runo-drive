# Half-size copies of the distant pictures for phones: python art/lands/half.py  (Pillow 11.3 or newer)
# Every channel is reduced on its own. Alpha carries roughness or occlusion, not opacity.
from PIL import Image
import os
src=os.path.join(os.path.dirname(__file__),'..','..','public','surface');dst=os.path.join(src,'half')
os.makedirs(dst,exist_ok=True)
for name in ['luce','tramonto','aretes','treeline','villages','stella','bridges','forte','tunnels']:
    picture=Image.open(os.path.join(src,name+'.avif'));picture.load()
    size=(picture.width//2,picture.height//2)
    small=Image.merge(picture.mode,[c.resize(size,Image.BOX) for c in picture.split()])
    small.save(os.path.join(dst,name+'.avif'),quality=80,subsampling='4:4:4',speed=4,alpha_premultiplied=False)
