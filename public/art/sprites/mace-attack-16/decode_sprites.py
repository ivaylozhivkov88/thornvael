import base64, os, glob
here=os.path.dirname(os.path.abspath(__file__))
count=0
for p in sorted(glob.glob(os.path.join(here,"b64","*.b64"))):
    name=os.path.basename(p)[:-4]
    data=base64.b64decode(open(p).read())
    if name.endswith(".png"):
        assert data[:8]==b"\x89PNG\r\n\x1a\n", name
    open(os.path.join(here,name),"wb").write(data)
    count+=1
print(f"decoded {count} files")
