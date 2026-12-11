"""Pack rendered unit frames into a colour atlas, a mask atlas and a Pixi spritesheet JSON.

Input folder (written by tools/render-unit.py):  <in>/<anim>_<dd>_<nn>.png  and  <anim>_<dd>_<nn>_m.png
Usage:  python tools/pack-atlas.py <in_dir> <out_dir> <unit> [--selftest]
        python tools/pack-atlas.py <in_dir> <out_dir> <unit> --preview

--preview packs only the clips that are present (a walk-only staging sheet, for
example), derives a white mask from the alpha when no _m file exists, and marks the
sheet `"preview": true`. It is for looking at art in the browser; it is NOT a shippable
atlas, because the runtime contract needs all six clips and their painted masks.
Contract: docs/SPRITE-CONTRACT.md.  Own code, MaxRects best-short-side-fit.
"""
import json
import os
import re
import shutil
import sys

from PIL import Image

DIRECTIONS = 16
ANIMS = {"stand": 4, "walk": 8, "attack": 4, "cast": 4, "hurt": 2, "die": 4}
MAX_ATLAS = int(os.environ.get("MAX_ATLAS", "1024"))
FRAME_RE = re.compile(r"^(stand|walk|attack|cast|hurt|die)_(\d{2})_(\d{2})\.png$")



class MaxRects:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.free = [(0, 0, w, h)]

    def insert(self, fw, fh):
        best = None
        for (x, y, w, h) in self.free:
            if fw <= w and fh <= h:
                score = (min(w - fw, h - fh), max(w - fw, h - fh))
                if best is None or score < best[0]:
                    best = (score, x, y)
        if best is None:
            return None
        _, px, py = best
        out = []
        for (x, y, w, h) in self.free:
            if px >= x + w or px + fw <= x or py >= y + h or py + fh <= y:
                out.append((x, y, w, h))
                continue
            if px > x:
                out.append((x, y, px - x, h))
            if px + fw < x + w:
                out.append((px + fw, y, x + w - px - fw, h))
            if py > y:
                out.append((x, y, w, py - y))
            if py + fh < y + h:
                out.append((x, py + fh, w, y + h - py - fh))
        self.free = [r for i, r in enumerate(out)
                     if not any(j != i and o[0] <= r[0] and o[1] <= r[1]
                                and o[0] + o[2] >= r[0] + r[2] and o[1] + o[3] >= r[1] + r[3]
                                for j, o in enumerate(out))]
        return px, py


def discover(in_dir):
    """Every frame file present, in the canonical anim/direction/frame order."""
    order = {a: i for i, a in enumerate(ANIMS)}
    names = []
    for entry in os.listdir(in_dir):
        m = FRAME_RE.match(entry)
        if m:
            names.append((m.group(1), int(m.group(2)), int(m.group(3))))
    names.sort(key=lambda t: (order[t[0]], t[1], t[2]))
    return names


def mask_from_alpha(im):
    """A white silhouette with the frame's own alpha: enough to draw a preview."""
    mask = Image.new("RGBA", im.size, (255, 255, 255, 0))
    mask.putalpha(im.getchannel("A"))
    return mask


STAGED_CLIPS = {"stand": 4, "walk": 8, "attack": 4, "cast": 4, "hurt": 2, "die": 4}
# Which walk frame each staged clip replays while the real clip is still being painted.
STAGED_SOURCE = {"stand": [0, 0, 1, 0], "walk": [0, 1, 2, 3, 0, 1, 2, 3],
                 "attack": [0, 1, 2, 3], "cast": [1, 2, 3, 2], "hurt": [0, 1], "die": [2, 3, 3, 3]}
# The shipped art keeps the neutral subject under ~47 logical px (70 px at a 96 px cell);
# larger subjects read as giants next to the hero, so staged sheets are fitted to it.
STAGED_TARGET_HEIGHT = 69


def alpha_bbox(im):
    return im.getchannel("A").point(lambda v: 255 if v >= 128 else 0).getbbox()


def scale_feet(im, factor, bottom):
    """Scale around the feet row: keeps the anchor honest and crunches alpha back to 0/255."""
    w, h = im.size
    nw, nh = max(1, int(round(w * factor))), max(1, int(round(h * factor)))
    pm = im.convert("RGBa").resize((nw, nh), Image.LANCZOS).convert("RGBA")
    pm.putalpha(pm.getchannel("A").point(lambda v: 255 if v >= 128 else 0))
    box = alpha_bbox(pm)
    dy = bottom - box[3]
    dx = (w - nw) // 2
    if box[1] + dy < 0:
        dy -= box[1] + dy
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(pm, (dx, dy))
    return out


def resolve_dirs(available):
    """Fill all 16 directions: own art first, then its mirror, then the nearest angle."""
    def circ(a, b):
        d = abs(a - b) % DIRECTIONS
        return min(d, DIRECTIONS - d)
    mapping = {}
    for d in range(DIRECTIONS):
        if d in available:
            mapping[d] = (d, False)
            continue
        mirrored = (DIRECTIONS - d) % DIRECTIONS
        if mirrored in available:
            mapping[d] = (mirrored, True)
            continue
        mapping[d] = (min(available, key=lambda s: circ(s, d)), False)
    return mapping


def staged_frame(clip, i, count):
    """Walk frame that stands in for clip frame i. Uses all 8 painted frames when they exist."""
    if clip == "walk":
        return i % count
    base = STAGED_SOURCE[clip][i % len(STAGED_SOURCE[clip])]
    return base % count


def pack_staged(in_dir, out_dir, unit, target_h=STAGED_TARGET_HEIGHT, skip=()):
    """Turn a walk-only staging folder into a contract-valid combat sheet.

    Every direction is filled by mirroring or by the nearest painted angle, and every clip
    the artist has not painted yet replays the walk frames. The sheet is marked
    `staged: true` so nobody mistakes it for final art. `skip` drops directions whose
    frames were cut badly (a fragment of the subject instead of the subject).
    """
    available = sorted({d for _a, d, _i in discover(in_dir)} - set(skip))
    if not available:
        raise SystemExit("no walk frames to stage in %s" % in_dir)
    mapping = resolve_dirs(available)

    source = {}
    counts = {}
    for frame_anim, frame_dir, idx in discover(in_dir):
        if frame_anim != "walk" or frame_dir not in available:
            continue
        source[(frame_dir, idx)] = Image.open(
            os.path.join(in_dir, "walk_%02d_%02d.png" % (frame_dir, idx))).convert("RGBA")
        counts[frame_dir] = max(counts.get(frame_dir, 0), idx + 1)
    for d in set(s for s, _m in mapping.values()):
        if counts.get(d, 0) < 1:
            raise SystemExit("direction %02d has no walk frames" % d)
    cw, ch = next(iter(source.values())).size

    # A painted direction that is much shorter or taller than the rest (a foreshortened front
    # view, a three-quarter view drawn at another scale) reads as a different creature in game
    # and is rejected by check:atlases (neutral subject must stay inside 32..47 logical px, i.e.
    # 48..70 px on a 96 px cell). Such directions are re-scaled around the feet to the unit's
    # median stand height; the whole sheet is then capped at the contract ceiling.
    stand_idx = sorted(set(STAGED_SOURCE["stand"]))
    heights = {}
    for s in sorted(set(s for s, _m in mapping.values())):
        hs = []
        for i in stand_idx:
            if (s, i) not in source:
                continue
            box = alpha_bbox(source[(s, i)])
            if box and box[3] > 0:
                hs.append(box[3] - box[1])
        if hs:
            heights[s] = max(hs)
    known = sorted(heights.values())
    median_h = known[len(known) // 2] if known else 0
    lo, hi = int(round(32 * ch / 64.0)), int(round(47 * ch / 64.0))
    cap = int(round(target_h * ch / 96.0))
    goal = max(lo, min(hi, median_h, cap)) if median_h else 0
    factors = {}
    for s, h in heights.items():
        if goal and (h < lo or h > hi):
            factors[s] = min(float(hi) / h, float(goal) / h)
    for (s, i), im in list(source.items()):
        f = factors.get(s, 1.0)
        if f < 0.999 or f > 1.001:
            box = alpha_bbox(im)
            source[(s, i)] = scale_feet(im, f, box[3] if box else ch)
    tallest = 0
    for d in range(DIRECTIONS):
        s, _m = mapping[d]
        for i in stand_idx:
            if (s, i) not in source:
                continue
            box = alpha_bbox(source[(s, i)])
            if box:
                tallest = max(tallest, box[3] - box[1])
    factor = min(1.0, float(cap) / tallest) if tallest else 1.0
    if factor < 0.999:
        for (s, i), im in list(source.items()):
            box = alpha_bbox(im)
            source[(s, i)] = scale_feet(im, factor, box[3] if box else ch)

    # A walk cycle often has a squash/crouch frame that is legitimately shorter than the
    # readable-height band (check:atlases wants every stand frame inside 32..47 logical px).
    # The stand proxy picks the frames that sit inside the band instead of the crouch, so a
    # staged sheet never fights the contract on a pose the runtime never uses as "neutral".
    stand_ok = {}
    for s in sorted(set(s for s, _m in mapping.values())):
        inside = []
        for i in range(counts.get(s, 0)):
            if (s, i) not in source:
                continue
            box = alpha_bbox(source[(s, i)])
            if box and lo <= box[3] - box[1] <= hi:
                inside.append(i)
        stand_ok[s] = inside if len(inside) >= 2 else None

    names = [(clip, d, i) for clip in STAGED_CLIPS for d in range(DIRECTIONS) for i in range(STAGED_CLIPS[clip])]
    side = 2048 if cw == 96 else 1024
    mr = MaxRects(side, side)
    spots = []
    for _ in names:
        p = mr.insert(cw, ch)
        if p is None:
            raise SystemExit("%d staged frames do not fit in %dx%d" % (len(names), side, side))
        spots.append(p)

    color = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    mask = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    frames, anims = {}, {a: [] for a in STAGED_CLIPS}
    for (clip, d, i), (x, y) in zip(names, spots):
        src_dir, flip = mapping[d]
        picked = stand_ok.get(src_dir)
        if clip == "stand" and picked:
            idx = picked[i % len(picked)]
        else:
            idx = staged_frame(clip, i, counts[src_dir])
        im = source[(src_dir, idx)]
        if flip:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        mk = Image.new("RGBA", im.size, (255, 255, 255, 0))
        mk.putalpha(im.getchannel("A"))
        color.paste(im, (x, y))
        mask.paste(mk, (x, y))
        name = "%s/%s/%02d/%02d" % (unit, clip, d, i)
        frames[name] = {
            "frame": {"x": x, "y": y, "w": cw, "h": ch},
            "sourceSize": {"w": cw, "h": ch},
            "spriteSourceSize": {"x": 0, "y": 0, "w": cw, "h": ch},
            "rotated": False, "trimmed": False, "anchor": {"x": 0.5, "y": 0.85},
        }
        anims[clip].append(name)

    os.makedirs(out_dir, exist_ok=True)
    color.save(os.path.join(out_dir, unit + ".png"), optimize=True)
    mask.save(os.path.join(out_dir, unit + "-mask.png"), optimize=True)
    sheet = {
        "frames": frames,
        "animations": anims,
        "meta": {
            "image": unit + ".png", "format": "RGBA8888", "size": {"w": side, "h": side}, "scale": "1",
            "thornvael": {"contract": 1, "unit": unit, "directions": DIRECTIONS, "cell": [cw, ch],
                          "anims": STAGED_CLIPS, "mask": unit + "-mask.png", "staged": True,
                          "derivedFrom": "walk", "sourceDirs": available,
                          "mirroredDirs": [d for d in range(DIRECTIONS) if mapping[d][1]],
                          "fittedScale": round(factor, 3)},
        },
    }
    with open(os.path.join(out_dir, unit + ".json"), "w") as f:
        json.dump(sheet, f, separators=(",", ":"))
    return side, len(names), factor, available


def pack(in_dir, out_dir, unit, preview=False):
    if preview:
        names = discover(in_dir)
        if not names:
            raise SystemExit("no frames to pack in %s" % in_dir)
        anims_seen = {a: 0 for a in ANIMS}
        for anim, _d, i in names:
            anims_seen[anim] = max(anims_seen[anim], i + 1)
    else:
        names = []
        for anim, n in ANIMS.items():
            for d in range(DIRECTIONS):
                for i in range(n):
                    names.append((anim, d, i))
    first = Image.open(os.path.join(in_dir, "%s_%02d_%02d.png" % (names[0][0], names[0][1], names[0][2])))
    cw, ch = first.size
    if cw % 8 or ch % 8:
        raise SystemExit("cell %dx%d is not a multiple of 8" % (cw, ch))
    side = 256
    while True:
        if side > MAX_ATLAS:
            raise SystemExit("frames do not fit in %d x %d" % (MAX_ATLAS, MAX_ATLAS))
        mr = MaxRects(side, side)
        spots = []
        for _ in names:
            p = mr.insert(cw, ch)
            if p is None:
                break
            spots.append(p)
        if len(spots) == len(names):
            break
        side *= 2
    color = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    mask = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    frames, anims = {}, {a: [] for a in ANIMS}
    derived = 0
    for (anim, d, i), (x, y) in zip(names, spots):
        base = "%s_%02d_%02d" % (anim, d, i)
        im = Image.open(os.path.join(in_dir, base + ".png")).convert("RGBA")
        mask_path = os.path.join(in_dir, base + "_m.png")
        if os.path.exists(mask_path):
            mk = Image.open(mask_path).convert("RGBA")
        elif preview:
            mk = mask_from_alpha(im)
            derived += 1
        else:
            raise SystemExit("%s has no mask (%s_m.png)" % (base, base))
        if im.size != (cw, ch) or mk.size != (cw, ch):
            raise SystemExit("%s has a different size" % base)
        color.paste(im, (x, y))
        mask.paste(mk, (x, y))
        name = "%s/%s/%02d/%02d" % (unit, anim, d, i)
        frames[name] = {
            "frame": {"x": x, "y": y, "w": cw, "h": ch},
            "sourceSize": {"w": cw, "h": ch},
            "spriteSourceSize": {"x": 0, "y": 0, "w": cw, "h": ch},
            "rotated": False, "trimmed": False, "anchor": {"x": 0.5, "y": 0.85},
        }
        anims[anim].append(name)
    os.makedirs(out_dir, exist_ok=True)
    color.save(os.path.join(out_dir, unit + ".png"), optimize=True)
    mask.save(os.path.join(out_dir, unit + "-mask.png"), optimize=True)
    thornvael = {"contract": 1, "unit": unit, "directions": DIRECTIONS, "cell": [cw, ch],
                 "anims": anims_seen if preview else ANIMS, "mask": unit + "-mask.png"}
    if preview:
        thornvael["preview"] = True
        thornvael["derivedMasks"] = derived
    sheet = {
        "frames": frames,
        "animations": anims,
        "meta": {
            "image": unit + ".png", "format": "RGBA8888", "size": {"w": side, "h": side}, "scale": "1",
            "thornvael": thornvael,
        },
    }
    with open(os.path.join(out_dir, unit + ".json"), "w") as f:
        json.dump(sheet, f, separators=(",", ":"))
    return side, len(names), derived


def selftest(tmp):
    """Synthetic frames: a coloured block whose position encodes direction and frame."""
    os.makedirs(tmp, exist_ok=True)
    for anim, n in ANIMS.items():
        for d in range(DIRECTIONS):
            for i in range(n):
                im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
                mk = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
                for px in range(8, 24):
                    for py in range(8, 24):
                        im.putpixel((px, py), (d * 16, i * 30, 90, 255))
                        mk.putpixel((px, py), (255, 0, 0, 255))
                im.save(os.path.join(tmp, "%s_%02d_%02d.png" % (anim, d, i)))
                mk.save(os.path.join(tmp, "%s_%02d_%02d_m.png" % (anim, d, i)))

    # preview mode: a walk-only sheet with no masks must still pack, deriving them from alpha
    partial = tmp + "-walk-only"
    os.makedirs(partial, exist_ok=True)
    made = 0
    for d in (2, 14):
        for i in range(4):
            shutil.copyfile(os.path.join(tmp, "walk_%02d_%02d.png" % (d, i)),
                            os.path.join(partial, "walk_%02d_%02d.png" % (d, i)))
            made += 1
    side, count, derived = pack(partial, tmp + "-preview-out", "selftest-preview", preview=True)
    if count != made or derived != made:
        raise SystemExit("preview selftest packed %d frames with %d derived masks, expected %d/%d"
                         % (count, derived, made, made))
    with open(os.path.join(tmp + "-preview-out", "selftest-preview.json")) as f:
        preview_sheet = json.load(f)
    if not preview_sheet["meta"]["thornvael"].get("preview"):
        raise SystemExit("preview selftest did not mark the sheet as preview")
    if len(preview_sheet["animations"]["walk"]) != made:
        raise SystemExit("preview selftest lost walk frames")
    print("preview selftest: %d frames, %d derived masks, %dx%d" % (count, derived, side, side))


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[2] == "--selftest":
        selftest(sys.argv[1])
        print("synthetic frames written to", sys.argv[1])
    elif len(sys.argv) >= 5 and sys.argv[4] == "--staged":
        skip = []
        for arg in sys.argv[5:]:
            if arg.startswith("--skip="):
                skip = [int(x) for x in arg.split("=", 1)[1].split(",") if x.strip()]
        side, count, factor, dirs = pack_staged(sys.argv[1], sys.argv[2], sys.argv[3], skip=skip)
        print("staged %d frames into %dx%d from dirs %s; fitted x%.3f%s"
              % (count, side, side, dirs, factor, ("; skipped %s" % skip) if skip else ""))
    elif len(sys.argv) == 5 and sys.argv[4] == "--preview":
        side, count, derived = pack(sys.argv[1], sys.argv[2], sys.argv[3], preview=True)
        print("packed %d preview frames into %dx%d; %d masks derived from alpha"
              % (count, side, side, derived))
    elif len(sys.argv) == 4:
        side, count, _derived = pack(sys.argv[1], sys.argv[2], sys.argv[3])
        print("packed %d frames into %dx%d" % (count, side, side))
    else:
        raise SystemExit(__doc__)
