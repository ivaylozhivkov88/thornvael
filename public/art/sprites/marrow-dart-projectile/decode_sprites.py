#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script."""
import base64, os, sys
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,"b64")
count=0
for name in sorted(os.listdir(b64dir)):
    if not name.endswith(".b64"): continue
    data=base64.b64decode(open(os.path.join(b64dir,name)).read())
    out=os.path.join(here,name[:-4])
    open(out,"wb").write(data); count+=1
    print("decoded",name[:-4],len(data))
print(f"done: {count} files")
