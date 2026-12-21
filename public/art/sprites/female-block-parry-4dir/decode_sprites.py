#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script into this folder."""
import base64, os, sys
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,"b64")
n=0
for name in sorted(os.listdir(b64dir)):
    if not name.endswith(".b64"): continue
    data=base64.b64decode(open(os.path.join(b64dir,name)).read())
    open(os.path.join(here,name[:-4]),"wb").write(data); n+=1
print(f"decoded {n} files into {here}")
