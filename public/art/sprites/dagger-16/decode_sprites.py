import base64, os, glob
here=os.path.dirname(os.path.abspath(__file__))
n=0
for p in sorted(glob.glob(os.path.join(here,"b64","*.b64"))):
    data=base64.b64decode(open(p).read())
    out=os.path.join(here,os.path.basename(p)[:-4])
    open(out,"wb").write(data); n+=1
    if out.endswith(".png"): assert data[:8]==bytes([137,80,78,71,13,10,26,10]), out
print(f"decoded {n} files")
