#!/usr/bin/env python3
"""Decode boss theme MP3 files stored as base64 text in b64/."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
for b64_file in sorted((here / "b64").glob("*.b64")):
    out = here / b64_file.name[: -len(".b64")]
    out.write_bytes(base64.b64decode(b64_file.read_bytes()))
    print(f"decoded {out.name} ({out.stat().st_size} bytes)")
