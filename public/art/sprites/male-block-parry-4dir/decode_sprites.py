#!/usr/bin/env python3
"""Decode .b64 sprite files in b64/ next to this script into this folder."""
import base64
from pathlib import Path
here = Path(__file__).resolve().parent
for b64 in sorted((here / "b64").glob("*.b64")):
    out = here / b64.name[:-4]
    out.write_bytes(base64.b64decode(b64.read_text()))
    print(out.name)
