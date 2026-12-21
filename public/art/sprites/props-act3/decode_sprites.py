import base64, os
here=os.path.dirname(os.path.abspath(__file__))
for f in sorted(os.listdir(os.path.join(here,"b64"))):
    if f.endswith(".b64"):
        data=base64.b64decode(open(os.path.join(here,"b64",f)).read())
        open(os.path.join(here,f[:-4]),"wb").write(data)
        print(f[:-4],len(data))
