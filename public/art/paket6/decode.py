#!/usr/bin/env python3
"""Decode paket6 base64 sheets/images; cut sheets to transparent PNG cells.

Usage: python decode.py [sheet-prefix]  (e.g. `enemies-act` for the enemy anim sheets only)
Sheets whose b64 was already decoded and removed are skipped when their cells exist.
Decode runs in memory, so no intermediate webp files are left in sheets/.
"""
import base64, json, os, io, sys
from PIL import Image
import numpy as np
ROOT=os.path.dirname(os.path.abspath(__file__))
man=json.load(open(os.path.join(ROOT,"manifest.json")))
only=sys.argv[1] if len(sys.argv)>1 else ""
done=skipped=0
for s in man["sheets"]:
    if only and not s["sheet"].startswith(only): continue
    cell=s["cell"]; stem=s["sheet"][:-5]; outdir=os.path.join(ROOT,"sheets",stem)
    b64=os.path.join(ROOT,"sheets/b64",s["sheet"]+".b64")
    if not os.path.exists(b64):
        if all(os.path.exists(os.path.join(outdir,c["file"])) for c in s["cells"]):
            skipped+=1; continue
        raise SystemExit(f"missing b64 and decoded cells: {s['sheet']}")
    data=base64.b64decode(open(b64,"rb").read())
    arr=np.array(Image.open(io.BytesIO(data)).convert("RGB")).astype(int)
    r,g,b=arr[:,:,0],arr[:,:,1],arr[:,:,2]
    alpha=np.where((r>140)&(b>110)&(g<110)&(r-g>90)&(b-g>60),0,255).astype("uint8")
    out=np.dstack([arr.astype("uint8"),alpha])
    os.makedirs(outdir,exist_ok=True)
    for c in s["cells"]:
        y,x=c["row"]*cell,c["col"]*cell
        Image.fromarray(out[y:y+cell,x:x+cell]).save(os.path.join(outdir,c["file"]))
    done+=1
if not only:
    for im in man["images"]:
        b64=os.path.join(ROOT,"images/b64",im["file"]+".b64")
        if not os.path.exists(b64): continue
        data=base64.b64decode(open(b64,"rb").read())
        open(os.path.join(ROOT,"images",im["file"]),"wb").write(data)
print("done",done,"sheets",skipped,"skipped")
