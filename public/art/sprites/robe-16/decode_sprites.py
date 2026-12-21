#!/usr/bin/env python3
import base64, os, sys
base=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(base,"b64")
count=0
for name in sorted(os.listdir(b64dir)):
    if not name.endswith(".b64"): continue
    data=base64.b64decode(open(os.path.join(b64dir,name)).read())
    out=name[:-4]
    if out.endswith(".png") and not data.startswith(b"\x89PNG"):
        sys.exit(f"bad PNG signature: {out}")
    open(os.path.join(base,out),"wb").write(data); count+=1
print(f"decoded {count} files")
