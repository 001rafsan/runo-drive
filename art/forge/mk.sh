#!/bin/bash
# mk.sh key hex views [width] [extra forge args]
cd ~/.runo/lab/forge
B="/c/Program Files/Blender Foundation/Blender 4.5/blender.exe"
"$B" -b --factory-startup --threads 6 --python-exit-code 1 --python forge.py -- $1 ${5:-body quick} 2>&1 | grep -v "^$\|Blender\|^Fra" | tail -25
[ -n "$3" ] && ./shot.sh $1 $2 "$(cygpath -m "$PWD")/out/$1.car" "$3" ${4:-640} $6 | tail -3
