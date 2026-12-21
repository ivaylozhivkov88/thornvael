#!/usr/bin/env python3
import base64, os
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,"b64")
for fn in sorted(os.listdir(b64dir)):
    if fn.endswith(".b64"):
        out=os.path.join(here,fn[:-4])
        open(out,"wb").write(base64.b64decode(open(os.path.join(b64dir,fn)).read()))
        print("decoded",fn[:-4])
