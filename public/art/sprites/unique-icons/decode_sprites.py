import base64, os
here=os.path.dirname(os.path.abspath(__file__))
b64dir=os.path.join(here,"b64")
for f in sorted(os.listdir(b64dir)):
    if f.endswith(".b64"):
        data=base64.b64decode(open(os.path.join(b64dir,f)).read())
        open(os.path.join(here,f[:-4]),"wb").write(data)
        print(f[:-4],len(data))
