#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script."""
import base64, pathlib
here = pathlib.Path(__file__).resolve().parent
count = 0
for f in sorted((here / "b64").glob("*.b64")):
    out = here / f.name[:-4]
    out.write_bytes(base64.b64decode(f.read_text()))
    count += 1
print(f"decoded {count} files")
