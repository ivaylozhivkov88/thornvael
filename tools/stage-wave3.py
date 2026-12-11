"""Stage the Wave 3/4 delivery art: combat atlases, ground objects and boss telegraphs.

Three jobs, each driven from `gemini-delivery/` or `assets/sprites/<id>/sliced/`:

  units      pack the 30 Act II-IV enemies and the 4 bosses with
             `tools/pack-atlas.py --staged` (2048x2048, 96px cells, anchor 0.5/0.85)
  objects    cut the chroma-keyed object paintings to their alpha bbox, scale them to
             a readable staging size, and pack them into `public/objects/wave3-objects`
  telegraphs copy the additive boss telegraphs into `public/boss-telegraphs/<boss>/`
             plus an `index.json` the renderer can read

`provenance` then writes/refreshes the `assets.json` rows for whatever was produced. It is
idempotent: re-running only touches the frames it owns.

Usage:
  python tools/stage-wave3.py units|objects|telegraphs|provenance|all [--check]
"""
import json
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DELIVERY = os.path.join(ROOT, "gemini-delivery")
CHECK = "--check" in sys.argv

ACT2 = ["fetish-blowdart", "witch-doctor", "spore-matron", "salt-crab", "lantern-eel",
        "sand-raider", "dune-lurker", "dune-scarab", "dune-beast", "claw-viper",
        "maggot-swarm"]
ACT3 = ["hollow-knight", "greater-mummy", "hollow-king", "pale-burrower", "ironbark",
        "rift-moth", "storm-kite", "stormtree", "wendigo-bruiser", "basalt-brute"]
ACT4 = ["ash-weaver", "doom-knight", "cinderhorn", "anvilmaw-smith", "redglass-drake",
        "silt-colossus", "crowned-maw", "frost-bell", "night-orchard"]
UNITS = [(u, "Act II") for u in ACT2] + [(u, "Act III") for u in ACT3] + \
        [(u, "Act IV") for u in ACT4]
BOSSES = [(u, "Wave 4 boss") for u in ["morvessa", "gorrathul", "vesperion", "ashkarath"]]

OBJECT_GROUPS = ["volcanic", "rocks", "ruins", "camp", "bones", "desert"]
OBJECT_MAX = 256          # longest side of a staged object, px
OBJECT_PAD = 2            # transparent gutter around the cut subject
ATLAS_SIDE = 2048

# Anchor = where the effect originates: the fan of a cone grows up out of its apex, a beam
# starts at its left edge, and ring/glyph are centred sigils on the ground.
TELEGRAPH_KINDS = [("cone", {"x": 0.5, "y": 1.0}), ("ring", {"x": 0.5, "y": 0.5}),
                   ("glyph", {"x": 0.5, "y": 0.5}), ("line", {"x": 0.0, "y": 0.5})]
TELEGRAPH_SCALE = 0.5     # the delivery is a 1360x765 canvas; half keeps detail, not weight


# --- max-rects packer (same shape as tools/pack-atlas.py, imported rather than copied) ------

def maxrects():
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        "pack_atlas", os.path.join(ROOT, "tools", "pack-atlas.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.MaxRects


# --- units ---------------------------------------------------------------------------------

def pack_units():
    done = []
    for unit, act in UNITS + BOSSES:
        src = os.path.join(ROOT, "assets", "sprites", unit, "sliced")
        if not os.path.isdir(src):
            done.append((unit, "no sliced dir"))
            continue
        if CHECK:
            done.append((unit, "would pack"))
            continue
        out = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "pack-atlas.py"),
                              src, os.path.join(ROOT, "public", "sprites"), unit, "--staged"],
                             capture_output=True, text=True)
        if out.returncode:
            done.append((unit, "FAILED: " + (out.stderr or out.stdout).strip()[:160]))
            continue
        done.append((unit, out.stdout.strip() or "ok"))
    return done


# --- objects -------------------------------------------------------------------------------

def cut_source(path):
    """Crop a chroma-keyed painting to its subject, unmix the key and resize cleanly.

    The delivery is keyed against #FF00FF, so the alpha is roughly `1 - green` and every
    antialiased edge pixel is a magenta blend. Unmixing (C - (1-a)*K) / a recovers the real
    edge colour instead of leaving a magenta fringe, and the resize is done premultiplied so
    LANCZOS cannot smear the transparent side back into the subject.
    """
    import numpy as np

    im = Image.open(path).convert("RGBA")
    a = np.asarray(im, dtype=np.float32)
    key = np.array([255.0, 0.0, 255.0], dtype=np.float32)

    alpha = a[:, :, 3:4] / 255.0
    rgb = a[:, :, :3]
    if alpha.min() > 0.999:                    # no key left: key the corners instead
        corner = rgb[0, 0]
        near = np.abs(rgb - corner).sum(axis=2) < 40
        alpha = np.where(near, 0.0, 1.0).reshape(alpha.shape)
    with np.errstate(divide="ignore", invalid="ignore"):
        unmixed = (rgb - (1.0 - alpha) * key) / np.maximum(alpha, 1e-6)
    rgb = np.where(alpha > 0.003, np.clip(unmixed, 0, 255), 0.0)
    # Anything that stays strongly magenta (both red and blue well above green) is key colour
    # the delivery left opaque - a flap opening, a sliver between fingers. Drop it instead of
    # shipping a purple patch. Real crimson or purple cloth keeps min(r,b) near g, so mag ~ 0.
    mag_raw = np.minimum(rgb[:, :, 0], rgb[:, :, 2]) - rgb[:, :, 1]
    still_key = mag_raw > 45
    alpha = np.where(still_key[:, :, None], 0.0, alpha)
    alpha = np.where(alpha > 0.03, alpha, 0.0)

    # The paintings carry a thin violet rim glow along the silhouette (painted in at full
    # alpha, so the unmix cannot see it). Despill only the pixels within a few px of the
    # transparency, which is where the halo lives; interior purple cloth and moss stay.
    from PIL import ImageFilter
    solid = ((alpha[:, :, 0] > 0) * 255).astype(np.uint8)
    inner = np.asarray(Image.fromarray(solid).filter(ImageFilter.MinFilter(9)))
    near_edge = (solid > 0) & (inner == 0)
    mag = np.minimum(rgb[:, :, 0], rgb[:, :, 2]) - rgb[:, :, 1]
    hit = near_edge & (mag > 10)
    rgb[:, :, 0] = np.where(hit, rgb[:, :, 0] - mag * 0.9, rgb[:, :, 0])
    rgb[:, :, 2] = np.where(hit, rgb[:, :, 2] - mag * 0.9, rgb[:, :, 2])
    rgb = np.clip(rgb, 0, 255)

    art = Image.fromarray(
        np.dstack([rgb, alpha * 255.0]).astype(np.uint8), "RGBA")
    box = Image.fromarray((alpha[:, :, 0] * 255).astype(np.uint8)).getbbox()
    if not box:
        return None
    art = art.crop(box)

    w, h = art.size
    f = float(OBJECT_MAX) / max(w, h)
    if f < 1.0:
        size = (max(1, round(w * f)), max(1, round(h * f)))
        arr = np.asarray(art, dtype=np.float32)
        al = arr[:, :, 3:4] / 255.0
        rgb = arr[:, :, :3] * al
        premul = Image.fromarray(
            np.dstack([rgb, arr[:, :, 3:4]]).astype(np.uint8), "RGBA").resize(size, Image.LANCZOS)
        back = np.asarray(premul, dtype=np.float32)
        al2 = np.maximum(back[:, :, 3:4] / 255.0, 1e-6)
        rgb2 = np.clip(back[:, :, :3] / al2, 0, 255)
        art = Image.fromarray(
            np.dstack([rgb2, back[:, :, 3:4]]).astype(np.uint8), "RGBA")
    return art


def pack_objects():
    rects = maxrects()
    names, arts = [], []
    for group in OBJECT_GROUPS:
        folder = os.path.join(DELIVERY, "objects", group)
        if not os.path.isdir(folder):
            continue
        for entry in sorted(os.listdir(folder)):
            if not entry.lower().endswith(".png"):
                continue
            art = cut_source(os.path.join(folder, entry))
            if art is None:
                continue
            names.append((group, entry[:-4]))
            arts.append(art)
    mr = rects(ATLAS_SIDE, ATLAS_SIDE)
    spots = []
    for art in arts:
        w, h = art.size[0] + OBJECT_PAD * 2, art.size[1] + OBJECT_PAD * 2
        p = mr.insert(w, h)
        if p is None:
            raise SystemExit("%d objects do not fit in %d" % (len(arts), ATLAS_SIDE))
        spots.append(p)
    frames = {}
    atlas = Image.new("RGBA", (ATLAS_SIDE, ATLAS_SIDE), (0, 0, 0, 0))
    for (group, stem), art, (x, y) in zip(names, arts, spots):
        w, h = art.size
        x, y = x + OBJECT_PAD, y + OBJECT_PAD
        atlas.paste(art, (x, y))
        key = "%s/%s" % (group, stem)
        frames[key] = {
            "frame": {"x": x, "y": y, "w": w, "h": h},
            "sourceSize": {"w": w, "h": h},
            "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
            "rotated": False, "trimmed": False,
            "anchor": {"x": 0.5, "y": 0.9},
        }
    sheet = {
        "frames": frames,
        "meta": {"app": "tools/stage-wave3.py", "version": "1.0",
                 "image": "wave3-objects.png", "format": "RGBA8888",
                 "size": {"w": ATLAS_SIDE, "h": ATLAS_SIDE}, "scale": "1"},
    }
    if not CHECK:
        out = os.path.join(ROOT, "public", "objects")
        os.makedirs(out, exist_ok=True)
        atlas.save(os.path.join(out, "wave3-objects.png"), optimize=True)
        with open(os.path.join(out, "wave3-objects.json"), "w", encoding="utf-8",
                  newline="\n") as f:
            json.dump(sheet, f, separators=(",", ":"))
    return names, atlas


# --- telegraphs ----------------------------------------------------------------------------

TELEGRAPH_MAX = 384        # longest side of a staged telegraph, px
TELEGRAPH_PAD = 4          # keep a hair of black so a hard bbox edge never clips a glow
TELEGRAPH_BORDER = 12      # outer frame strip of the delivered sheets, px


def clean_telegraph(path, kind):
    """Crop the delivered sheet down to the effect: drop the caption bar and the thin frame.

    The delivery is a 1360x765 additive sheet with a white caption ("1. DIRECTIONAL CONE ARC")
    baked into the top and a hairline border around the canvas. Both are burned into the pixels,
    so they have to be cut away: the caption band is found by its near-white text pixels and the
    frame by the outermost bright rows/columns. What is left is the effect alone, cropped to its
    own glow, so additive blending draws nothing extra on the ground.
    """
    import numpy as np

    im = Image.open(path).convert("RGB")
    a = np.asarray(im, dtype=np.int32).copy()
    lum = a.max(axis=2)                       # max channel: catches coloured glows too
    h, w = lum.shape

    # Caption: rows holding many neutral-bright pixels. Text is near-white - every channel
    # high - while the effects are tinted, so the weakest channel is the tell. It also catches
    # warm-white captions, and the band is only looked for in the top third where captions live.
    neutral = (a.min(axis=2) > 190)
    rows = neutral.sum(axis=1)
    rows[int(h * 0.35):] = 0
    text_rows = np.nonzero(rows > max(12, w // 100))[0]
    if len(text_rows):
        top, bottom = int(text_rows.min()), int(text_rows.max())
        # Black out the caption itself (not just its rows in the mask): the crop is a
        # rectangle, so anything above and below it would drag the text back in.
        a[max(0, top - 8):min(h, bottom + 9), :] = 0

    # Hairline frame: ~3 px lines at the top/left and a thicker strip at the bottom/right, so
    # it always sits inside the outermost band. Zeroing that band is exact enough and never
    # eats into the effect, which is inset much further.
    m = TELEGRAPH_BORDER
    a[:m, :] = 0
    a[-m:, :] = 0
    a[:, :m] = 0
    a[:, -m:] = 0
    lum = a.max(axis=2)

    # Bounding box from rows/columns that actually carry the effect: a stray 1 px line left
    # over from the frame is not allowed to stretch the crop.
    body = lum > 8
    col_hits = body.sum(axis=0)
    row_hits = body.sum(axis=1)
    cols = np.nonzero(col_hits > max(2, h * 0.004))[0]
    lines = np.nonzero(row_hits > max(2, w * 0.004))[0]
    if not len(cols) or not len(lines):
        return im, {"x": 0.5, "y": 0.5}
    x0, x1 = int(cols.min()), int(cols.max()) + 1
    y0, y1 = int(lines.min()), int(lines.max()) + 1

    if kind == "line":
        # the beam starts at its left tip; keep the anchor honest at x = 0
        x0 = max(0, x0 - 1)
        pad_l = 0
    else:
        pad_l = TELEGRAPH_PAD
    box = (max(0, x0 - pad_l), max(0, y0 - TELEGRAPH_PAD),
           min(w, x1 + TELEGRAPH_PAD), min(h, y1 + TELEGRAPH_PAD))
    art = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB").crop(box)
    aw, ah = art.size
    f = min(TELEGRAPH_SCALE, float(TELEGRAPH_MAX) / max(aw, ah))
    if f < 0.999:
        art = art.resize((max(1, round(aw * f)), max(1, round(ah * f))), Image.LANCZOS)
    anchor = {"x": 0.5, "y": 1.0} if kind == "cone" else (
        {"x": 0.0, "y": 0.5} if kind == "line" else {"x": 0.5, "y": 0.5})
    return art, anchor


def stage_telegraphs():
    out_root = os.path.join(ROOT, "public", "boss-telegraphs")
    index = {"app": "tools/stage-wave3.py", "version": "2.0", "additive": True,
             "cropped": "caption bar and hairline frame removed; effect cropped to its glow",
             "bosses": {}}
    done = []
    for boss in ["morvessa", "gorrathul", "vesperion", "ashkarath"]:
        kinds = {}
        for kind, _anchor in TELEGRAPH_KINDS:
            src = os.path.join(DELIVERY, "telegraphs", boss, kind + ".png")
            if not os.path.exists(src):
                continue
            im, anchor = clean_telegraph(src, kind)
            path = "%s/%s.png" % (boss, kind)
            if not CHECK:
                folder = os.path.join(out_root, boss)
                os.makedirs(folder, exist_ok=True)
                im.save(os.path.join(folder, kind + ".png"), optimize=True)
            kinds[kind] = {"image": path, "size": {"w": im.size[0], "h": im.size[1]},
                           "anchor": anchor}
            done.append("%s/%s %dx%d" % (boss, kind, im.size[0], im.size[1]))
        if kinds:
            index["bosses"][boss] = kinds
    if not CHECK:
        os.makedirs(out_root, exist_ok=True)
        with open(os.path.join(out_root, "index.json"), "w", encoding="utf-8",
                  newline="\n") as f:
            json.dump(index, f, indent=1, ensure_ascii=False)
            f.write("\n")
    return done


# --- provenance ----------------------------------------------------------------------------

def note_for_unit(unit, act):
    return ("%s %s: painted 4-frame walk cycle shipped as a staged combat sheet. Missing "
            "angles filled by mirroring or the nearest painted angle; stand/walk8/attack/"
            "cast/hurt/die replay the walk frames until the owner paints them "
            "(meta.thornvael.staged = true). Anchor 0.5/0.85, mask derived from alpha."
            % (act, unit))


def update_provenance(units_rows, object_keys):
    path = os.path.join(ROOT, "assets.json")
    raw = open(path, encoding="utf-8").read()
    manifest = json.loads(raw)
    by_path = {a["path"]: a for a in manifest["assets"]}
    added = updated = 0

    def put(p, source, note):
        nonlocal added, updated
        entry = by_path.get(p)
        if entry is None:
            entry = {"path": p, "license": "own"}
            manifest["assets"].append(entry)
            by_path[p] = entry
            added += 1
        else:
            updated += 1
        entry.update({"license": "own", "source": source, "note": note})

    for unit, act in units_rows:
        src = "tools/pack-atlas.py --staged (Wave 3/4 walk sheet, 96px)"
        note = note_for_unit(unit, act)
        for suffix in (".png", "-mask.png", ".json"):
            put("public/sprites/%s%s" % (unit, suffix), src, note)

    put("public/objects/wave3-objects.png", "tools/stage-wave3.py (Wave 3 objects atlas)",
        "Wave 3/4 ground objects (%s): chroma-keyed owner paintings cut to the alpha bbox, "
        "scaled to %dpx longest side, packed at anchor 0.5/0.9."
        % (", ".join(sorted({g for g, _s in object_keys})) or "none", OBJECT_MAX))
    put("public/objects/wave3-objects.json", "tools/stage-wave3.py (Wave 3 objects atlas)",
        "Pixi spritesheet for public/objects/wave3-objects.png; %d frames, anchor 0.5/0.9."
        % len(object_keys))

    for boss in ["morvessa", "gorrathul", "vesperion", "ashkarath"]:
        for kind, _anchor in TELEGRAPH_KINDS:
            put("public/boss-telegraphs/%s/%s.png" % (boss, kind),
                "tools/stage-wave3.py (Wave 4 telegraphs)",
                "Additive %s telegraph for the %s fight: the delivered sheet's caption bar and "
                "hairline frame are cut away, the effect is cropped to its own glow and scaled "
                "to <=384 px longest side. Black is transparent under additive blending."
                % (kind, boss))
    put("public/boss-telegraphs/index.json", "tools/stage-wave3.py (Wave 4 telegraphs)",
        "Index for the boss telegraph staging set: image, size and origin anchor per boss/kind "
        "(cone apex at the bottom centre, beam tip at the left edge, sigils centred).")

    if CHECK:
        print("(check only) would add %d and refresh %d provenance rows" % (added, updated))
        return added, updated
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(manifest, indent=1, ensure_ascii=False))
        f.write("\n")
    print("provenance: %d added, %d refreshed" % (added, updated))
    return added, updated


# --- main ----------------------------------------------------------------------------------

def main():
    jobs = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not jobs:
        raise SystemExit(__doc__)
    if "all" in jobs:
        jobs = ["units", "objects", "telegraphs", "provenance"]
    units = UNITS + BOSSES
    object_keys = []
    if "units" in jobs:
        rows = pack_units()
        bad = [r for r in rows if not r[1].startswith("staged")]
        print("units: %d packed%s" % (len(rows) - len(bad),
                                      "; problems: " + "; ".join("%s (%s)" % b for b in bad)
                                      if bad else ""))
    if "objects" in jobs:
        object_keys, atlas = pack_objects()
        print("objects: %d frames into %dx%d"
              % (len(object_keys), atlas.size[0], atlas.size[1]))
    if "telegraphs" in jobs:
        done = stage_telegraphs()
        print("telegraphs: %d files staged" % len(done))
    if "provenance" in jobs:
        update_provenance(units, object_keys)
    if CHECK:
        print("(check only - nothing written)")


if __name__ == "__main__":
    main()
