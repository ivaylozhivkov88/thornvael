import base64, os, glob
here=os.path.dirname(os.path.abspath(__file__))
n=0
for p in sorted(glob.glob(os.path.join(here,"b64","*.b64"))):
    data=base64.b64decode(open(p,"rb").read())
    name=os.path.basename(p)[:-4]
    if name.endswith(".png"): assert data[:8]==b"\x89PNG\r\n\x1a\n", name
    open(os.path.join(here,name),"wb").write(data); n+=1
print(f"decoded {n} files")
