#!/usr/bin/env python3
"""Repack the delivered town buildings into public/art-wave3/city-buildings.{png,json}.

T-007 (13.12.2026): `gemini-delivery/buildings/<city>/<role>.png` (4 cities x 5
roles, already transparent, no chroma key left) replaces the procedural art.

The atlas contract does not change: same frame names, same per-role sizes, same
anchors, same RGBA8888. Sizes are asserted against ROLE_SIZE below, so a delivery
drawn at another size fails instead of silently rescaling (rule from the task).

Usage:
  python tools/stage-city-buildings.py            # write the atlas
  python tools/stage-city-buildings.py --check     # verify the atlas is current
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = ROOT / "gemini-delivery" / "buildings"
OUT_PNG = ROOT / "public" / "art-wave3" / "city-buildings.png"
OUT_JSON = ROOT / "public" / "art-wave3" / "city-buildings.json"

CITIES = ("thornwick", "redmarsh", "oakhaven", "ironcamp")
ROLES = ("tavern", "smithy", "temple", "gate", "watchtower")

# Contract: the sizes the game already draws (unchanged since the first atlas).
ROLE_SIZE = {
    "gate": (128, 112),
    "smithy": (112, 112),
    "tavern": (112, 112),
    "temple": (112, 120),
    "watchtower": (88, 128),
}
ANCHOR = (0.5, 0.9)
PAD = 2
ATLAS_W = 1024


def sources() -> list[tuple[str, str, Path]]:
    """(city, role, path) in atlas order, failing loudly on a missing file."""
    found: list[tuple[str, str, Path]] = []
    for city in CITIES:
        for role in ROLES:
            path = SRC / city / f"{role}.png"
            if not path.exists():
                raise SystemExit(f"missing delivery file: {path.relative_to(ROOT)}")
            found.append((city, role, path))
    return found


def pack(paths: list[tuple[str, str, Path]]) -> tuple[Image.Image, dict]:
    """Shelf-pack the frames at 1:1; the json is the contract, not the layout."""
    x, y, shelf_h = PAD, PAD, 0
    placed: list[tuple[str, str, Image.Image, int, int]] = []
    for city, role, path in paths:
        im = Image.open(path).convert("RGBA")
        want = ROLE_SIZE[role]
        if im.size != want:
            raise SystemExit(
                f"{path.relative_to(ROOT)} is {im.size[0]}x{im.size[1]}, contract is {want[0]}x{want[1]}"
            )
        if x + im.width + PAD > ATLAS_W:
            x = PAD
            y += shelf_h + PAD
            shelf_h = 0
        placed.append((city, role, im, x, y))
        x += im.width + PAD
        shelf_h = max(shelf_h, im.height)
    height = y + shelf_h + PAD

    sheet = Image.new("RGBA", (ATLAS_W, height), (0, 0, 0, 0))
    frames: dict[str, dict] = {}
    for city, role, im, fx, fy in placed:
        sheet.paste(im, (fx, fy), im)
        w, h = im.size
        frames[f"{city}/{role}"] = {
            "frame": {"x": fx, "y": fy, "w": w, "h": h},
            "sourceSize": {"w": w, "h": h},
            "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
            "rotated": False,
            "trimmed": False,
            "anchor": {"x": ANCHOR[0], "y": ANCHOR[1]},
        }
    meta = {
        "app": "tools/stage-city-buildings.py",
        "version": "2.0",
        "image": "city-buildings.png",
        "format": "RGBA8888",
        "size": {"w": ATLAS_W, "h": height},
        "scale": 1,
    }
    return sheet, {"frames": frames, "meta": meta}


def digest(im: Image.Image) -> str:
    return hashlib.sha256(im.tobytes()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="verify the committed atlas matches the delivery")
    args = ap.parse_args()

    sheet, atlas = pack(sources())

    if args.check:
        if not OUT_PNG.exists() or not OUT_JSON.exists():
            print("atlas missing: run without --check first", file=sys.stderr)
            return 1
        current = Image.open(OUT_PNG).convert("RGBA")
        if digest(current) != digest(sheet):
            print("stale atlas: public/art-wave3/city-buildings.png differs from the delivery", file=sys.stderr)
            return 1
        on_disk = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        if on_disk != atlas:
            print("stale json: public/art-wave3/city-buildings.json differs from the packer output", file=sys.stderr)
            return 1
        print(f"city buildings atlas is current ({len(atlas['frames'])} frames)")
        return 0

    sheet.save(OUT_PNG, optimize=True)
    # Same shape as the atlas it replaces: two-space indent, LF, frames sorted by key.
    ordered = {"frames": {k: atlas["frames"][k] for k in sorted(atlas["frames"])}, "meta": atlas["meta"]}
    with open(OUT_JSON, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {OUT_PNG.relative_to(ROOT)} ({sheet.width}x{sheet.height}) and the json, {len(atlas['frames'])} frames")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
