"""Decode the base64 sprite transport files next to this script."""
import base64
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
b64dir = os.path.join(here, "b64")
count = 0
for name in sorted(os.listdir(b64dir)):
    if not name.endswith(".b64"):
        continue
    with open(os.path.join(b64dir, name), "r", encoding="ascii") as fh:
        data = base64.b64decode(fh.read())
    out = os.path.join(here, name[:-4])
    with open(out, "wb") as fh:
        fh.write(data)
    if out.endswith(".png") and not data.startswith(b"\x89PNG\r\n\x1a\n"):
        print("BAD PNG", out)
        sys.exit(1)
    count += 1
print(f"decoded {count} files")
