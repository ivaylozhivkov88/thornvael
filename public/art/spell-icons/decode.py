#!/usr/bin/env python3
"""Decode b64/*.b64 back to binary files next to this script."""
import base64, pathlib
here=pathlib.Path(__file__).resolve().parent
for src in sorted((here/"b64").glob("*.b64")):
    dst=here/src.name[:-4]
    dst.write_bytes(base64.b64decode(src.read_text()))
    print(dst.name)
