import base64, glob, os, sys
root = os.path.dirname(os.path.abspath(__file__))
count = 0
for b64 in sorted(glob.glob(os.path.join(root, "*", "b64", "*.b64"))):
    out = os.path.join(os.path.dirname(os.path.dirname(b64)), os.path.basename(b64)[:-4])
    data = base64.b64decode(open(b64).read())
    if out.endswith(".png") and not data.startswith(b"\x89PNG"):
        sys.exit(f"bad PNG signature: {out}")
    open(out, "wb").write(data); count += 1
print(f"decoded {count} files")
