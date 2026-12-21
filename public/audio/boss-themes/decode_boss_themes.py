#!/usr/bin/env python3
"""Decode base64 boss themes next to this script."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
for b64_file in sorted((here / "b64").glob("*.mp3.b64")):
    out = here / b64_file.name[:-4]
    out.write_bytes(base64.b64decode(b64_file.read_text()))
    print(out.name, out.stat().st_size)
