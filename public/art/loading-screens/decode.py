import base64,os,glob
for p in sorted(glob.glob('b64/*.b64')):
    out=os.path.basename(p)[:-4]
    open(out,'wb').write(base64.b64decode(open(p).read()))
    print(out)
