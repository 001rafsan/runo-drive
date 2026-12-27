#!/bin/bash
# shot.sh name hex file views [width] [bike] -> out/name_view.png + sheet
cd ~/.runo/lab/forge
B="/c/Program Files/Blender Foundation/Blender 4.5/blender.exe"
"$B" -b --factory-startup --python-exit-code 1 --python shot.py -- "$(cygpath -m "$PWD")/out/$1.png" "$2" "$3" "$4" ${5:-900} $6 2>&1 | grep -v "^Fra\|Saved\|^$\|Time" | tail -12
python -X utf8 - "$1" "$4" <<'P'
import sys
from PIL import Image
n,v=sys.argv[1],sys.argv[2].split(',');im=[Image.open('out/%s_%s.png'%(n,x.replace(':','_'))).convert('RGB') for x in v]
c=2 if len(im)>1 else 1;w,h=im[0].size;r=(len(im)+c-1)//c;s=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(im):s.paste(m,(i%c*w,i//c*h))
s.save('out/%s.jpg'%n,quality=90)
P
