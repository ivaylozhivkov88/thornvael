#!/usr/bin/env python3
"""Decode the base64 sprite transport files into real PNG/GIF/JPG files.

Why base64: the Muse GitHub connector pushes UTF-8 text only, so the binary
sprites were uploaded as .b64 text. Run once after pulling:
    python public/art/sprites/sword-16/decode_sprites.py
Writes decoded files next to this script and verifies PNG signatures.
"""
import base64
from pathlib import Path

HERE = Path(__file__).resolve().parent
count = 0
for b64_file in sorted((HERE / "b64").glob("*.b64")):
    data = base64.b64decode(b64_file.read_bytes())
    out = HERE / b64_file.name[:-4]  # strip .b64
    out.write_bytes(data)
    if out.suffix == ".png" and not data.startswith(b"\x89PNG"):
        raise SystemExit(f"BAD PNG signature: {out.name}")
    count += 1
    print(f"decoded {out.name} ({len(data)} bytes)")
print(f"OK: {count} files decoded into {HERE}")
