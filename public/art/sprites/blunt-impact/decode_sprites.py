#!/usr/bin/env python3
"""Decode b64/*.b64 next to this script into real PNG/GIF/JPG files."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
count = 0
for b64 in sorted((here / "b64").glob("*.b64")):
    data = base64.b64decode(b64.read_text())
    out = here / b64.name[:-4]
    out.write_bytes(data)
    if out.suffix == ".png" and not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise SystemExit(f"bad PNG signature: {out.name}")
    count += 1
print(f"decoded {count} files")
