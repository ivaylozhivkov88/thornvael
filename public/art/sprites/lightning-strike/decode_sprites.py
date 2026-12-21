#!/usr/bin/env python3
"""Decode base64 sprite files in b64/ next to this script."""
import base64
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
B64 = os.path.join(HERE, "b64")

def main():
    count = 0
    for name in sorted(os.listdir(B64)):
        if not name.endswith(".b64"):
            continue
        with open(os.path.join(B64, name), "r", encoding="utf-8") as fh:
            data = base64.b64decode(fh.read())
        out = os.path.join(HERE, name[:-4])
        with open(out, "wb") as fh:
            fh.write(data)
        count += 1
        print("decoded", os.path.basename(out), len(data), "bytes")
    print(count, "files decoded")
    return 0 if count else 1

if __name__ == "__main__":
    sys.exit(main())
