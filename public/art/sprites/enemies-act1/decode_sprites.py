#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ back to binary next to this script."""
import base64, os
here = os.path.dirname(os.path.abspath(__file__))
b64dir = os.path.join(here, "b64")
for name in sorted(os.listdir(b64dir)):
    if name.endswith(".b64"):
        data = base64.b64decode(open(os.path.join(b64dir, name)).read())
        out = os.path.join(here, name[:-4])
        open(out, "wb").write(data)
        print("decoded", out, len(data))
