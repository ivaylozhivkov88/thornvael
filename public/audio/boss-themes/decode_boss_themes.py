#!/usr/bin/env python3
"""Decode base64 boss themes next to this script.

Handles both single `<name>.mp3.b64` files and split
`<name>.mp3.part1.b64`, `<name>.mp3.part2.b64`, ... files
(large themes uploaded in parts).
"""
import base64
import re
from pathlib import Path

here = Path(__file__).resolve().parent
b64_dir = here / "b64"

for b64_file in sorted(b64_dir.glob("*.mp3.b64")):
    out = here / b64_file.name[:-4]
    out.write_bytes(base64.b64decode(b64_file.read_text()))
    print(out.name, out.stat().st_size)

parts = {}
for part_file in sorted(b64_dir.glob("*.mp3.part*.b64")):
    match = re.match(r"(.+\.mp3)\.part(\d+)\.b64$", part_file.name)
    if match:
        parts.setdefault(match.group(1), []).append(
            (int(match.group(2)), part_file)
        )

for name, chunks in sorted(parts.items()):
    text = "".join(
        chunk.read_text() for _, chunk in sorted(chunks)
    )
    out = here / name
    out.write_bytes(base64.b64decode(text))
    print(out.name, out.stat().st_size)
