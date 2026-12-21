import base64, os, sys
here=os.path.dirname(os.path.abspath(__file__))
count=0
for name in sorted(os.listdir(os.path.join(here,"b64"))):
    if not name.endswith(".b64"): continue
    data=base64.b64decode(open(os.path.join(here,"b64",name)).read())
    out=os.path.join(here,name[:-4])
    open(out,"wb").write(data)
    if out.endswith(".png") and not data.startswith(b"\x89PNG\r\n\x1a\n"):
        print("BAD PNG",out); sys.exit(1)
    count+=1
print(f"decoded {count} files")
