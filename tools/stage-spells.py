"""Stage the approved spell art (T-006) into runtime atlases.

Three deliveries, each packed into one uniform-cell sheet plus a Pixi spritesheet JSON
that `src/sprites/extra-atlases.ts` already knows how to load:

  anim    gemini-delivery/vfx/anim/<spell>_<nn>.png   18 spells x 8 frames, 128x128
          -> public/vfx/spells.{png,json}             keys "<spell>/<nn>"
  static  gemini-delivery/vfx/static/*.png           16 auras/effects, 256x256
          -> public/vfx/static.{png,json}             keys "<effect>"
  icons   gemini-delivery/skill-icons/<class>/<nn>.png  4 classes x 12, 64x64
          -> public/skillicons/skillicons.{png,json}  keys "<class>/<nn>"

The delivered art is painted on black for additive blending; the frames are packed as
delivered (black stays transparent under the additive blend the renderer will use), so no
pixel is rewritten. Rendering the sheets is a separate render-pass decision (T-006 forbids
`src/render.ts`, so the sheets are staged and loaded but not yet drawn).

`provenance` writes/refreshes the `assets.json` rows for whatever the three jobs produced.
It is idempotent: it only touches its own rows.

Usage:
  python tools/stage-spells.py all [--check]
  python tools/stage-spells.py anim|static|icons|provenance [--check]
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DELIVERY = os.path.join(ROOT, "gemini-delivery")
ASSETS_JSON = os.path.join(ROOT, "assets.json")
CHECK = "--check" in sys.argv

ANIM_SRC = os.path.join(DELIVERY, "vfx", "anim")
STATIC_SRC = os.path.join(DELIVERY, "vfx", "static")
ICONS_SRC = os.path.join(DELIVERY, "skill-icons")

ANIM_OUT = os.path.join(ROOT, "public", "vfx", "spells")
STATIC_OUT = os.path.join(ROOT, "public", "vfx", "static")
ICONS_OUT = os.path.join(ROOT, "public", "skillicons", "skillicons")

ANIM_CELL = 128
STATIC_CELL = 256
ICONS_CELL = 64
ANIM_FRAMES = 8
ICONS_PER_CLASS = 12
ANIM_SIDE = 2048
STATIC_SIDE = 2048
ICONS_SIDE = 1024

# Frame name -> anchor. Every sheet anchors its cell centre; the render pass places it.
ANIM_ANCHOR = {"x": 0.5, "y": 0.5}
STATIC_ANCHOR = {"x": 0.5, "y": 0.5}
ICONS_ANCHOR = {"x": 0.5, "y": 0.5}


def fail(msg):
    sys.stderr.write("stage-spells: " + msg + "\n")
    sys.exit(1)


def load(path):
    try:
        return Image.open(path).convert("RGBA")
    except Exception as e:  # noqa: BLE001 - surface the actual file instead of a traceback
        fail(f"cannot read {os.path.relpath(path, ROOT)}: {e}")


def expect_size(im, side, path):
    if im.size != (side, side):
        fail(f"{os.path.relpath(path, ROOT)} is {im.size[0]}x{im.size[1]}, expected {side}x{side}")


def grid(frames, cell, max_side):
    """Uniform-cell grid: how many columns fit the widest allowed sheet."""
    cols = max(1, max_side // cell)
    rows = (len(frames) + cols - 1) // cols
    while rows * cell > max_side:  # never exceed the loader/PNG limit
        cols += 1
        rows = (len(frames) + cols - 1) // cols
    return cols, rows


def pack(jobs, out_stem, cell, max_side, kind, anchor, animations=None):
    """jobs: list of (key, path). Writes <out_stem>.png and .json, or verifies in --check."""
    if not jobs:
        fail(f"no input frames for {kind}")
    png_path = out_stem + ".png"
    json_path = out_stem + ".json"
    cols, rows = grid(jobs, cell, max_side)
    size = (cols * cell, rows * cell)

    frames = {}
    for i, (key, _path) in enumerate(jobs):
        x = (i % cols) * cell
        y = (i // cols) * cell
        frames[key] = {
            "frame": {"x": x, "y": y, "w": cell, "h": cell},
            "spriteSourceSize": {"x": 0, "y": 0, "w": cell, "h": cell},
            "sourceSize": {"w": cell, "h": cell},
            "anchor": dict(anchor),
        }

    sheet = {
        "frames": frames,
        "meta": {
            "app": "tools/stage-spells.py",
            "version": "1.0",
            "image": os.path.basename(png_path),
            "format": "RGBA8888",
            "size": {"w": size[0], "h": size[1]},
            "cell": [cell, cell],
            "kind": kind,
            "staged": True,
            "blend": "additive",
            "source": os.path.relpath(os.path.dirname(jobs[0][1]), ROOT).replace("\\", "/"),
        },
    }
    if animations is not None:
        sheet["animations"] = animations

    if CHECK:
        if not (os.path.exists(png_path) and os.path.exists(json_path)):
            fail(f"missing staged output {os.path.relpath(png_path, ROOT)}")
        meta = json.load(open(json_path, encoding="utf-8"))
        if meta.get("frames") != frames:
            fail(f"{os.path.relpath(json_path, ROOT)} is stale (rerun without --check)")
        with Image.open(png_path) as im:
            if im.size != size:
                fail(f"{os.path.relpath(png_path, ROOT)} is {im.size[0]}x{im.size[1]}, expected {size}")
        return

    canvas = Image.new("RGBA", size, (0, 0, 0, 255))
    for i, (key, path) in enumerate(jobs):
        im = load(path)
        expect_size(im, cell, path)
        canvas.paste(im, ((i % cols) * cell, (i // cols) * cell))

    os.makedirs(os.path.dirname(png_path), exist_ok=True)
    canvas.save(png_path, "PNG")
    with open(json_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(sheet, f, indent=2)
        f.write("\n")
    print(f"{os.path.relpath(png_path, ROOT)}: {len(jobs)} frames, {size[0]}x{size[1]}")


def anim_jobs():
    if not os.path.isdir(ANIM_SRC):
        fail("missing gemini-delivery/vfx/anim")
    groups = {}
    for name in sorted(os.listdir(ANIM_SRC)):
        if not name.lower().endswith(".png"):
            continue
        stem = name[:-4]
        base, sep, idx = stem.rpartition("_")
        if not sep or not idx.isdigit():
            fail(f"unexpected vfx frame name {name} (want <spell>_<nn>.png)")
        groups.setdefault(base, {})[int(idx)] = os.path.join(ANIM_SRC, name)
    if not groups:
        fail("no vfx frames found")
    jobs, animations = [], {}
    for spell in sorted(groups):
        frames = groups[spell]
        if sorted(frames) != list(range(ANIM_FRAMES)):
            fail(f"{spell} has frames {sorted(frames)}, expected 0..{ANIM_FRAMES - 1}")
        keys = []
        for i in range(ANIM_FRAMES):
            key = f"{spell}/{i:02d}"
            keys.append(key)
            jobs.append((key, frames[i]))
        animations[spell] = keys
    return jobs, animations


def simple_jobs(folder, label):
    if not os.path.isdir(folder):
        fail(f"missing {os.path.relpath(folder, ROOT)}")
    jobs = []
    for name in sorted(os.listdir(folder)):
        if name.lower().endswith(".png"):
            jobs.append((name[:-4], os.path.join(folder, name)))
    if not jobs:
        fail(f"no {label} frames found")
    return jobs


def icon_jobs():
    if not os.path.isdir(ICONS_SRC):
        fail("missing gemini-delivery/skill-icons")
    jobs = []
    for cls in sorted(os.listdir(ICONS_SRC)):
        cdir = os.path.join(ICONS_SRC, cls)
        if not os.path.isdir(cdir):
            continue
        names = sorted(n for n in os.listdir(cdir) if n.lower().endswith(".png"))
        if len(names) != ICONS_PER_CLASS:
            fail(f"skill-icons/{cls} has {len(names)} icons, expected {ICONS_PER_CLASS}")
        for name in names:
            jobs.append((f"{cls}/{name[:-4]}", os.path.join(cdir, name)))
    if not jobs:
        fail("no skill icons found")
    return jobs


def provenance():
    rows = [
        ("public/vfx/spells.png", "Additive spell-cast animation atlas: 18 spells x 8 frames, 128px cells, black is transparent under additive blending."),
        ("public/vfx/spells.json", "Pixi spritesheet for public/vfx/spells.png: frame keys <spell>/<nn> plus per-spell animation sequences."),
        ("public/vfx/static.png", "Additive static effect/aura atlas: 16 effects, 256px cells, black is transparent under additive blending."),
        ("public/vfx/static.json", "Pixi spritesheet for public/vfx/static.png: one frame per effect."),
        ("public/skillicons/skillicons.png", "Skill-tree icon atlas: 4 classes x 12 icons, 64px cells, dark ornamented tile."),
        ("public/skillicons/skillicons.json", "Pixi spritesheet for public/skillicons/skillicons.png: frame keys <class>/<nn>."),
    ]
    data = json.load(open(ASSETS_JSON, encoding="utf-8"))
    by_path = {a["path"]: a for a in data["assets"]}
    changed = 0
    for path, note in rows:
        if not os.path.exists(os.path.join(ROOT, path)):
            fail(f"provenance target missing on disk: {path}")
        row = {
            "path": path,
            "license": "own",
            "source": "tools/stage-spells.py (T-006 gemini-delivery)",
            "note": note,
        }
        if by_path.get(path) != row:
            by_path[path] = row
            changed += 1
    if CHECK:
        if changed:
            fail(f"assets.json is missing/updated for {changed} staged rows")
        return
    data["assets"] = list(by_path.values())
    with open(ASSETS_JSON, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print(f"assets.json: {changed} row(s) written, {len(data['assets'])} total")


def main():
    jobs = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not jobs:
        jobs = ["all"]
    todo = set()
    for job in jobs:
        if job == "all":
            todo |= {"anim", "static", "icons", "provenance"}
        elif job in {"anim", "static", "icons", "provenance"}:
            todo.add(job)
        else:
            fail(f"unknown job {job}; want anim|static|icons|provenance|all")

    if "anim" in todo:
        frames, animations = anim_jobs()
        pack(frames, ANIM_OUT, ANIM_CELL, ANIM_SIDE, "vfx-anim", ANIM_ANCHOR, animations)
    if "static" in todo:
        pack(simple_jobs(STATIC_SRC, "static vfx"), STATIC_OUT, STATIC_CELL, STATIC_SIDE,
             "vfx-static", STATIC_ANCHOR)
    if "icons" in todo:
        pack(icon_jobs(), ICONS_OUT, ICONS_CELL, ICONS_SIDE, "skill-icons", ICONS_ANCHOR)
    if "provenance" in todo:
        provenance()


if __name__ == "__main__":
    main()
