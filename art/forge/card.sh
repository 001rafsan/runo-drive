#!/bin/bash
# card.sh key id hex view : garage picture with a clear background
cd ~/.runo/lab/forge; mkdir -p cards
B="/c/Program Files/Blender Foundation/Blender 4.5/blender.exe"
F="$(cygpath -m "$HOME")/Documents/UNO N/runo-drive/public/models/$2.car"
"$B" -b --factory-startup --python-exit-code 1 --python shot.py -- "$(cygpath -m "$PWD")/cards/$2.png" $3 "$F" $4 560 $5 card 2>&1 | grep -i error
python -X utf8 - $2 $4 <<'P'
import sys,os
from PIL import Image
i,v=sys.argv[1:3];m=Image.open('cards/%s_%s.png'%(i,v.replace(':','_'))).convert('RGBA')
b=m.getchannel('A').point(lambda x:255 if x>24 else 0).getbbox();print(i,m.size,b)
m.resize((420,int(420*m.height/m.width)),Image.LANCZOS).save(os.path.expanduser('~')+'/Documents/UNO N/runo-drive/public/cards/%s.webp'%i,quality=82,method=6)
P
