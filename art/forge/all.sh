#!/bin/bash
cd ~/.runo/lab/forge
export OUT="$(cygpath -m "$PWD")/full"
B="/c/Program Files/Blender Foundation/Blender 4.5/blender.exe"
for k in "$@"; do
 "$B" -b --factory-startup --threads 5 --python-exit-code 1 --python forge.py -- $k rail 2>&1 | grep "built\|verts\|TAGS\|WROTE\|CABIN\|Error\|error" 
done
python -X utf8 pack.py
