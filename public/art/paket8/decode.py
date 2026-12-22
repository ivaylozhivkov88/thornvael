#!/usr/bin/env python3
"""Decode paket8 base64 sheets/images/audio; cut sheets to transparent PNG cells."""
import base64, json, os
from PIL import Image
import numpy as np
ROOT=os.path.dirname(os.path.abspath(__file__))
man=json.load(open(os.path.join(ROOT,"manifest.json")))
for s in man["sheets"]:
    data=base64.b64decode(open(os.path.join(ROOT,"sheets/b64",s["sheet"]+".b64"),"rb").read())
    tmp=os.path.join(ROOT,"sheets",s["sheet"]); open(tmp,"wb").write(data)
    arr=np.array(Image.open(tmp).convert("RGB")).astype(int)
    r,g,b=arr[:,:,0],arr[:,:,1],arr[:,:,2]
    alpha=np.where((r>140)&(b>110)&(g<110)&(r-g>90)&(b-g>60),0,255).astype("uint8")
    out=np.dstack([arr.astype("uint8"),alpha]); cell=s["cell"]; stem=s["sheet"][:-5]
    os.makedirs(os.path.join(ROOT,"sheets",stem),exist_ok=True)
    for c in s["cells"]:
        y,x=c["row"]*cell,c["col"]*cell
        Image.fromarray(out[y:y+cell,x:x+cell]).save(os.path.join(ROOT,"sheets",stem,c["file"]))
for im in man["images"]:
    data=base64.b64decode(open(os.path.join(ROOT,"images/b64",im["file"]+".b64"),"rb").read())
    open(os.path.join(ROOT,"images",im["file"]),"wb").write(data)
print("done",len(man["sheets"]),"sheets",len(man["images"]),"images")
