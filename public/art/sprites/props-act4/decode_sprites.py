#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ back to PNG/JPG next to this script."""
import base64, os
here = os.path.dirname(os.path.abspath(__file__))
b64dir = os.path.join(here, "b64")
for fn in sorted(os.listdir(b64dir)):
    if fn.endswith(".b64"):
        data = base64.b64decode(open(os.path.join(b64dir, fn)).read())
        out = os.path.join(here, fn[:-4])
        open(out, "wb").write(data)
        print(out, len(data))
