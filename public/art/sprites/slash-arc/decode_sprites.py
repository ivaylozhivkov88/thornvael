#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script (Muse GitHub connector uploads UTF-8 only)."""
import base64, os, sys
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,"b64")
count=0
for fn in sorted(os.listdir(b64dir)):
    if not fn.endswith(".b64"): continue
    data=base64.b64decode(open(os.path.join(b64dir,fn)).read())
    out=os.path.join(here,fn[:-4])
    open(out,"wb").write(data); count+=1
    if out.endswith(".png") and not data.startswith(b"\x89PNG"):
        print("BAD PNG",out); sys.exit(1)
print(f"decoded {count} files")
