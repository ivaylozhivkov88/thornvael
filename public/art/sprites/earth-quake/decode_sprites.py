#!/usr/bin/env python3
"""Decode the .b64 sprite files sitting next to this script."""
import base64
import pathlib
import sys

base = pathlib.Path(__file__).resolve().parent
written = []
for encoded in sorted((base / "b64").glob("*.b64")):
    target = base / encoded.name.removesuffix(".b64")
    payload = base64.b64decode(encoded.read_text())
    if target.suffix == ".png" and payload[:4] != b"\x89PNG":
        sys.exit("invalid PNG payload: " + target.name)
    target.write_bytes(payload)
    written.append(target.name)
print("decoded", len(written), "files")
