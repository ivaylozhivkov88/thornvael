#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script."""
import base64, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
count = 0
for b64 in sorted((here / "b64").glob("*.b64")):
    out = here / b64.name[:-4]
    data = base64.b64decode(b64.read_text())
    if out.suffix == ".png" and not data.startswith(b"\x89PNG"):
        sys.exit(f"bad PNG signature: {out.name}")
    out.write_bytes(data)
    count += 1
print(f"decoded {count} files")
