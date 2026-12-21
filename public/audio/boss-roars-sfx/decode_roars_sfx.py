#!/usr/bin/env python3
"""Decode base64 boss roars + weapon SFX next to this script."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
for b64 in sorted((here / "b64").glob("*.mp3.b64")):
    out = here / b64.name[: -len(".b64")]
    out.write_bytes(base64.b64decode(b64.read_text()))
    print(out.name, out.stat().st_size)
