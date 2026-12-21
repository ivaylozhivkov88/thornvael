#!/usr/bin/env python3
"""Decode base64 ground tiles next to this script (b64/*.b64 -> PNG/JPG)."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
for src in sorted((here / "b64").glob("*.b64")):
    out = here / src.name[:-4]
    out.write_bytes(base64.b64decode(src.read_text().strip()))
    print(out.name, out.stat().st_size)
