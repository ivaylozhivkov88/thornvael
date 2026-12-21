#!/usr/bin/env python3
"""Decode base64 sprite files in this folder (connector uploads UTF-8 only)."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent
count = 0
for b64 in sorted(root.rglob("*.b64")):
    out = b64.parent.parent / b64.name[:-4]
    out.write_bytes(base64.b64decode(b64.read_text().strip()))
    count += 1
    print(out.relative_to(root))
print(f"decoded {count} files")
