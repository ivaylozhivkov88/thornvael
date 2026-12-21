#!/usr/bin/env python3
"""Decode base64 sprite transport files. Run: python public/art/sprites/axe-16/decode_sprites.py"""
import base64
from pathlib import Path
HERE = Path(__file__).resolve().parent
count = 0
for b64_file in sorted((HERE / "b64").glob("*.b64")):
    data = base64.b64decode(b64_file.read_bytes())
    out = HERE / b64_file.name[:-4]
    out.write_bytes(data)
    if out.suffix == ".png" and not data.startswith(b"\x89PNG"):
        raise SystemExit(f"BAD PNG signature: {out.name}")
    count += 1
    print(f"decoded {out.name} ({len(data)} bytes)")
print(f"OK: {count} files decoded into {HERE}")
