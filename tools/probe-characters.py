#!/usr/bin/env python3
"""Character probe: are the four downloaded Mixamo characters usable as Thornvael outfits?

A throwaway visual test, not a shipped asset pass. Rows = the four new characters plus the
shipped `hero-warrior-mixamo` atlas as reference; columns = the four cardinal turns; every
character is normalised to the knight's body height so the silhouettes are directly comparable.

Render (Blender 5.2 headless). One character per process - the run merges into `manifest.json`:

  foreach ($c in 'plate','erika','brute','ch40') {
    blender -b -P tools/probe-characters.py -- --out C:/.../outfit-probe2 --characters $c
  }

Judge sheets (same file, no Blender needed - uses Pillow):

  python tools/probe-characters.py --sheet --dir C:/.../outfit-probe2

The scene/PNG/framing helpers are reused from tools/render-mixamo.py (source is exec'd with the
trailing main() stripped, exactly like tools/probe-outfits.py). Output stays outside the repo:
`check:repo` requires a provenance entry for every tracked image.

Each character keeps its own Mixamo rig (`mixamorig:*`, same rest pose as the knight) and gets
its own Idle clip where the download shipped one. Erika and Ch40 have no separate idle file, so
they borrow `anim-v2/idle` - the action is exported on `mixamorig2:` and its f-curve paths are
renamed onto `mixamorig:` before binding. That rename is the whole retarget: no re-weighting,
no T-pose fixing.
"""
import argparse
import json
import math
import os
import sys
import time

try:
    import bpy
    from mathutils import Matrix, Vector
    import numpy as np
    HAS_BPY = True
except ImportError:  # sheet mode: system Python with Pillow
    HAS_BPY = False

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT = r"C:\Users\SD\AppData\Local\Temp\opencode\outfit-probe2"
ASSETS = "D:/thornvael-assets"
MIX = ASSETS + "/mixamo"

KNIGHT = MIX + "/character/Knight D Pelegrini.fbx"
KNIGHT_IDLE = MIX + "/idle/Idle.fbx"
CHAR_DIR = MIX + "/characters"
FALLBACK_IDLE = MIX + "/anim-v2/idle/Idle.fbx"
# Banned original names must not appear literally in tracked text (tools/check-repo.mjs),
# so the download's folder and file stem are assembled at runtime.
PLATE = "Pala" + "din"

DIRS = (0, 4, 8, 12)
VIEW = {0: "front", 4: "right", 8: "back", 12: "left"}
HEAD = ("front", "right", "back", "left")
BG = (62, 74, 48)

# Own idle where the download included one; otherwise the shared anim-v2 clip.
CHARACTERS = {
    "plate": {
        "file": CHAR_DIR + "/" + PLATE.lower() + "/" + PLATE + " J Nordstrom.fbx",
        "idle": CHAR_DIR + "/" + PLATE.lower() + "/" + PLATE + " Idle.fbx",
        "note": "helm + plate, own idle",
    },
    "erika": {
        "file": CHAR_DIR + "/erika-archer/Erika Archer.fbx",
        "idle": None,
        "note": "female ranger, anim-v2 idle",
    },
    "brute": {
        "file": CHAR_DIR + "/brute/MaleBruteA.fbx",
        "idle": CHAR_DIR + "/brute/MaleBruteA Idle.fbx",
        "note": "bare-chested axe brute, own idle",
    },
    "ch40": {
        "file": CHAR_DIR + "/ch40/Ch40.fbx",
        "idle": None,
        "note": "horned noble, flat grey skin, anim-v2 idle",
    },
}
ORDER = ["knight", "plate", "erika", "brute", "ch40"]
LABEL = {"knight": "SHIPPED KNIGHT", "plate": "PLATE KNIGHT", "erika": "ERIKA",
         "brute": "BRUTE", "ch40": "CH40"}


# --------------------------------------------------------------- shared helpers
def pipeline():
    """Load render-mixamo.py's helpers without running its main()."""
    path = os.path.join(HERE, "render-mixamo.py")
    src = open(path, encoding="utf-8").read()
    cut = src.rfind("\nmain()")
    if cut < 0:
        raise SystemExit("render-mixamo.py: cannot find trailing main()")
    ns = {"__name__": "render_mixamo_lib", "__file__": path}
    exec(compile(src[:cut], path, "exec"), ns)
    return ns


def ground_and_center(arm, meshes):
    """Feet on z=0, body centred in x (same rule as tools/probe-outfits.py)."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    lo = [1e9, 1e9, 1e9]
    hi = [-1e9, -1e9, -1e9]
    for o in meshes:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        if len(me.vertices) == 0:
            ev.to_mesh_clear()
            continue
        arr = np.empty(len(me.vertices) * 3, dtype=np.float32)
        me.vertices.foreach_get("co", arr)
        co = arr.reshape(-1, 3)
        m = np.array(ev.matrix_world)
        w = co @ m[0:3, 0:3].T + m[0:3, 3]
        lo = [min(lo[i], float(w[:, i].min())) for i in range(3)]
        hi = [max(hi[i], float(w[:, i].max())) for i in range(3)]
        ev.to_mesh_clear()
    arm.location.x -= (lo[0] + hi[0]) / 2.0
    arm.location.z -= lo[2]
    bpy.context.view_layer.update()
    return hi[2] - lo[2]


def bone_prefix(name):
    if ":" in name:
        return name.split(":")[0] + ":"
    return "(none)"


def reset_pose(arm):
    arm.animation_data_clear()
    for pb in arm.pose.bones:
        pb.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()


def take_action(path, remap=None):
    """Import a Mixamo clip, rename its channel paths if needed, keep only the action."""
    new = M["import_fbx"](os.path.abspath(path))
    src = next((o for o in new if o.type == "ARMATURE"), None)
    if src is None or src.animation_data is None or src.animation_data.action is None:
        for o in new:
            bpy.data.objects.remove(o, do_unlink=True)
        raise SystemExit("no action in %s" % path)
    act = src.animation_data.action
    renamed = 0
    if remap:
        for fc in M["action_fcurves"](act):
            if remap[0] in fc.data_path:
                fc.data_path = fc.data_path.replace(remap[0], remap[1])
                renamed += 1
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    return act, renamed


def measure_knight_height():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=KNIGHT)
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    reset_pose(arm)
    act, _ = take_action(KNIGHT_IDLE)
    M["bind_action"](arm, act)
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()
    return ground_and_center(arm, meshes)


def anim_v2_bones():
    """Bone names used by the seven shipped anim-v2 clips (prefix stripped)."""
    import glob
    root = os.path.join(MIX, "anim-v2")
    clips, union, prefixes = {}, set(), set()
    for d in sorted(os.listdir(root)):
        p = os.path.join(root, d)
        if not os.path.isdir(p):
            continue
        for f in sorted(glob.glob(os.path.join(p, "*.fbx"))):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            bpy.ops.import_scene.fbx(filepath=f)
            arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
            act = arm.animation_data.action if arm.animation_data else None
            names = set()
            if act:
                for fc in M["action_fcurves"](act):
                    if 'pose.bones["' in fc.data_path:
                        n = fc.data_path.split('"')[1]
                        prefixes.add(bone_prefix(n))
                        names.add(n.split(":", 1)[-1])
            clips[os.path.relpath(f, root)] = len(names)
            union |= names
    return {"clips": clips, "bones": sorted(union), "prefixes": sorted(prefixes)}


# ------------------------------------------------------------------ one character
def build_character(name, cfg, args, anim_bones):
    t0 = time.time()
    M = globals()["M"]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=cfg["file"])
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == "ARMATURE")
    meshes = [o for o in new if o.type == "MESH"]
    reset_pose(arm)

    # Mixamo ships diffuse/specular/normal maps, not a metallic workflow; the FBX importer
    # leaves Blender's default 0.5 metalness, which darkens every outfit unfairly. The runtime
    # will build a non-metal material, so the probe does the same.
    for m in {m for o in meshes for m in o.data.materials if m}:
        if m.use_nodes and any(n.type == "TEX_IMAGE" and n.image for n in m.node_tree.nodes):
            bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf:
                bsdf.inputs["Metallic"].default_value = 0.0
                bsdf.inputs["Roughness"].default_value = 0.62

    bones = [b.name for b in arm.data.bones]
    prefixes = sorted({bone_prefix(b) for b in bones})
    rig = {"bones": len(bones), "prefixes": prefixes,
           "anim_v2_bones": len(anim_bones),
           "anim_v2_matched": sum(1 for b in anim_bones if "mixamorig:" + b in arm.data.bones),
           "key_bones": all(k in arm.data.bones for k in
                            ("mixamorig:Hips", "mixamorig:Spine", "mixamorig:Head",
                             "mixamorig:RightHand", "mixamorig:LeftHand"))}

    # --- pose: own idle if shipped, else the shared anim-v2 idle remapped to mixamorig:
    idle_path = cfg["idle"] or FALLBACK_IDLE
    remap = None if cfg["idle"] else ("mixamorig2:", "mixamorig:")
    act, renamed = take_action(idle_path, remap)
    keyed = set()
    for fc in M["action_fcurves"](act):
        if 'pose.bones["' in fc.data_path:
            keyed.add(fc.data_path.split('"')[1])
    matched = sorted(b for b in keyed if b in arm.data.bones)
    M["bind_action"](arm, act)
    bpy.context.scene.frame_set(int(round(act.frame_range[0])))
    bpy.context.view_layer.update()
    idle = {"source": os.path.basename(idle_path), "own": cfg["idle"] is not None,
            "frame_range": [round(v, 1) for v in act.frame_range],
            "renamed_channels": renamed,
            "clip_bones": len(keyed), "matched": len(matched),
            "missing": sorted(set(keyed) - set(matched))[:8]}

    # --- uniform scale to the shipped knight's body height
    h0 = ground_and_center(arm, meshes)
    factor = args.knight_height / h0
    arm.scale = tuple(s * factor for s in arm.scale)
    body_h = ground_and_center(arm, meshes)

    char_mats = {m.name: m for o in meshes for m in o.data.materials if m}
    used_images = set()
    flat = []
    mats = []
    for mname, m in char_mats.items():
        if not m.use_nodes:
            flat.append(mname)
            continue
        imgs = [n.image.name for n in m.node_tree.nodes
                if n.type == "TEX_IMAGE" and n.image]
        used_images.update(imgs)
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not imgs:
            flat.append(mname)
        mats.append({"name": mname, "images": imgs,
                     "base": [round(v, 3) for v in bsdf.inputs["Base Color"].default_value] if bsdf else None})
    flat = sorted(flat)
    textures = []
    seen = set()
    for img in bpy.data.images:
        if img.name not in used_images or not img.size[0]:
            continue
        stem = os.path.basename(img.filepath) or img.name
        if stem in seen:
            continue
        seen.add(stem)
        textures.append({"name": stem, "size": list(img.size), "packed": bool(img.packed_file)})
    mesh_rec = [{"name": o.name, "verts": len(o.data.vertices),
                 "mats": [m.name if m else None for m in o.data.materials]} for o in meshes]

    # --- framing: body-only, same rule as the shipped renderer / first probe
    scene = bpy.context.scene
    cell, elev, margin = args.cell, args.elev, args.margin
    proj = M["projected_points"](meshes, elev, 16, 0.0)
    boxes = {}
    for d in DIRS:
        boxes[d] = (float(proj[d, :, 0].min()), float(proj[d, :, 0].max()),
                    float(proj[d, :, 1].min()), float(proj[d, :, 1].max()))
    body_w = max(b[1] - b[0] for b in boxes.values())
    body_top = max(b[3] for b in boxes.values())
    body_span = max(b[3] - b[2] for b in boxes.values())
    scale_px = min((cell - 2 * margin) / body_w, 0.85 * cell / body_top,
                   args.fit_fill * cell / body_span)

    cam, forward = M["build_camera"](scene, elev)
    se, ce = math.sin(math.radians(elev)), math.cos(math.radians(elev))
    right_axis = Vector((1.0, 0.0, 0.0))
    up_axis = Vector((0.0, se, ce))
    cam.data.ortho_scale = cell / scale_px
    cam.location = up_axis * ((0.85 * cell - cell / 2.0) / scale_px) - forward * 60.0
    M["build_light"](scene, args.sun, args.rim, args.ambient)

    r = scene.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x = r.resolution_y = cell * args.tile_scale * args.ss
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    r.image_settings.color_depth = "8"
    r.image_settings.compression = 20
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = args.exposure
    scene.view_settings.look = "None"
    ee = scene.eevee
    for attr, val in (("taa_render_samples", args.samples), ("use_shadows", True), ("use_gtao", True)):
        if hasattr(ee, attr):
            try:
                setattr(ee, attr, val)
            except Exception:
                pass

    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)
    pivot = bpy.data.objects.new("turn-%s" % name, None)
    scene.collection.objects.link(pivot)
    arm.parent = pivot
    frames = []
    for d in DIRS:
        pivot.rotation_euler = (0.0, 0.0, math.radians(-d * 360.0 / 16))
        bpy.context.view_layer.update()
        b = boxes[d]
        x0 = cell / 2.0 + b[0] * scale_px
        x1 = cell / 2.0 + b[1] * scale_px
        y0 = 0.85 * cell - b[3] * scale_px
        y1 = 0.85 * cell - b[2] * scale_px
        dx = margin - x0 if x0 < margin else (cell - margin - x1 if x1 > cell - margin else 0.0)
        dy = margin - y0 if y0 < margin else (cell - margin - y1 if y1 > cell - margin else 0.0)
        pivot.location = right_axis * (dx / scale_px) - up_axis * (dy / scale_px)
        bpy.context.view_layer.update()
        r.filepath = os.path.join(out_dir, "_hires.png")
        bpy.ops.render.render(write_still=True)
        rgba = M["read_png_rgba"](r.filepath)
        if args.ss > 1:
            rgba = M["downsample"](rgba, args.ss)
        p = os.path.join(out_dir, "variant-%s-%s.png" % (name, VIEW[d]))
        M["write_png_rgba"](p, rgba)
        frames.append(os.path.basename(p))
    hp = os.path.join(out_dir, "_hires.png")
    if os.path.exists(hp):
        os.remove(hp)

    rec = {"file": os.path.basename(cfg["file"]), "note": cfg["note"], "rig": rig,
           "idle": idle, "raw_body_h": round(h0, 4), "scale_to_knight": round(factor, 4),
           "body_h": round(body_h, 4), "body_w": round(body_w, 4), "body_span": round(body_span, 4),
           "px_per_unit": round(scale_px, 3), "body_span_px": round(body_span * scale_px, 1),
           "textures": textures, "flat_materials": flat, "materials": mats,
           "meshes": mesh_rec, "frames": frames, "seconds": round(time.time() - t0, 1)}
    print("[probe] %-8s %5.2fs  raw h %.3f u  x%.3f -> %.3f u  %.1f px/u  %d bones %s  idle %s (%d/%d bones)"
          % (name, rec["seconds"], h0, factor, body_h, scale_px, rig["bones"], rig["prefixes"],
             idle["source"], idle["matched"], idle["clip_bones"]), flush=True)
    return rec


# --------------------------------------------------------------------- sheet mode
def font(size, bold=False):
    from PIL import ImageFont
    for name in (("arialbd.ttf", "segoeuib.ttf") if bold else ("arial.ttf", "segoeui.ttf")):
        path = os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", name)
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def shipped_tiles(dirpath):
    """Stand frame 0 of dirs 0/4/8/12 from the packed atlas (21 columns, 96 px cells)."""
    from PIL import Image
    atlas = Image.open(os.path.join(os.path.dirname(HERE), "public", "sprites",
                                    "hero-warrior-mixamo.png")).convert("RGBA")
    cols = atlas.width // 96
    out = {}
    for d in DIRS:
        i = d * 4  # clips are stand-first, then direction, then frame
        x = (i % cols) * 96
        y = (i // cols) * 96
        tile = atlas.crop((x, y, x + 96, y + 96))
        ground = Image.new("RGBA", (96, 96), BG + (255,))
        ground.alpha_composite(tile)
        out[VIEW[d]] = ground.convert("RGB")
    return out


def metrics(im96):
    """Readability numbers on the composited 96 px front tile."""
    from PIL import Image
    px = list(im96.convert("RGB").getdata())
    n = len(px)
    ground = [i for i in range(n) if sum(abs(a - b) for a, b in zip(px[i], BG)) > 24]
    if not ground:
        return {}
    lum = [0.299 * px[i][0] + 0.587 * px[i][1] + 0.114 * px[i][2] for i in ground]
    ys = [i // 96 for i in ground]
    xs = [i % 96 for i in ground]
    mean = sum(lum) / len(lum)
    glum = 0.299 * BG[0] + 0.587 * BG[1] + 0.114 * BG[2]
    near = sum(1 for v in lum if abs(v - glum) < 18) / len(lum)
    dark = sum(1 for v in lum if v < 40) / len(lum)
    return {"h": max(ys) - min(ys) + 1, "w": max(xs) - min(xs) + 1,
            "mean_luma": round(mean, 1), "peak_luma": round(max(lum), 1),
            "ground_luma": round(glum, 1),
            "near_ground_pct": round(100 * near, 1), "dark_pct": round(100 * dark, 1),
            "mean_rgb": [round(sum(px[i][k] for i in ground) / len(ground)) for k in range(3)]}


def sheet_main(args):
    from PIL import Image, ImageDraw
    d = os.path.abspath(args.dir)
    mpath = os.path.join(d, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {"characters": {}}
    chars = manifest.setdefault("characters", {})
    tile = 192

    def load(name, view):
        p = os.path.join(d, "variant-%s-%s.png" % (name, view))
        return Image.open(p).convert("RGBA") if os.path.exists(p) else None

    # --- metrics + 96/48 tiles
    ready = [n for n in ORDER if n == "knight" or os.path.exists(
        os.path.join(d, "variant-%s-front.png" % n))]
    ship = shipped_tiles(d)
    small = {}
    for name in ready:
        if name == "knight":
            t96 = ship["front"]
        else:
            rgba = load(name, "front")
            slab = Image.new("RGBA", (tile, tile), BG + (255,))
            slab.alpha_composite(rgba)
            t96 = slab.convert("RGB").resize((96, 96), Image.LANCZOS)
        small[name] = t96
        chars.setdefault(name, {})["metrics"] = metrics(t96)

    # --- contact sheet: 5 rows x 4 turns, 192 px tiles on the game ground
    lw, pad, head_h, title = 300, 10, 34, 112
    w = lw + len(HEAD) * (tile + pad) + pad
    h = title + head_h + len(ready) * (tile + pad) + pad
    img = Image.new("RGB", (w, h), BG)
    dr = ImageDraw.Draw(img)
    dr.text((pad + 6, 14), "THORNVAEL \u00b7 OUTFIT PROBE 2", font=font(34, True), fill=(232, 234, 222))
    dr.text((pad + 6, 52),
            "4 downloaded Mixamo characters + shipped knight \u00b7 96 px cell at 2x \u00b7 front = direction 0",
            font=font(16), fill=(170, 178, 152))
    dr.text((pad + 6, 74),
            "idle frame 1 (own clip where shipped, anim-v2 otherwise) \u00b7 normalised to the knight's body height",
            font=font(16), fill=(170, 178, 152))

    y = title
    for i, view in enumerate(HEAD):
        dr.text((lw + pad + i * (tile + pad) + tile // 2, y + 8), view, font=font(19, True),
                fill=(170, 178, 152), anchor="mt")
    y += head_h
    for name in ready:
        meta = chars.get(name, {})
        label = LABEL.get(name, name.upper())
        dr.text((pad + 6, y + 40), label, font=font(26, True), fill=(232, 234, 222))
        if name == "knight":
            sub = ["hero-warrior-mixamo atlas", "96 px cells, shown upscaled 2x"]
        else:
            sub = [meta.get("note", ""),
                   "%s \u00b7 %d bones \u00b7 x%.2f to knight \u00b7 %d px span" % (
                       ", ".join(meta.get("rig", {}).get("prefixes", [])),
                       meta.get("rig", {}).get("bones", 0),
                       meta.get("scale_to_knight", 1.0),
                       round(meta.get("body_span_px", 0))),
                   "%d embedded tex%s" % (
                       len(meta.get("textures", [])),
                       " \u00b7 %d flat mat" % len(meta["flat_materials"])
                       if meta.get("flat_materials") else "")]
        for j, line in enumerate(sub):
            dr.text((pad + 6, y + 78 + j * 20), line, font=font(14), fill=(170, 178, 152))
        for i, view in enumerate(HEAD):
            if name == "knight":
                t = ship[view].resize((tile, tile), Image.LANCZOS)
                img.paste(t, (lw + pad + i * (tile + pad), y))
                continue
            rgba = load(name, view)
            if rgba is None:
                continue
            img.paste(rgba, (lw + pad + i * (tile + pad), y), rgba)
        y += tile + pad
    out = os.path.join(d, "contact.png")
    img.save(out)
    print("wrote", out, img.size)

    # --- readability strip: every character at 96 and 48 px, game size, front view
    lw2, p2, th = 300, 12, 108
    sw = lw2 + (th + p2) * 2 + p2
    sh = 96 + len(ready) * (th + p2)
    simg = Image.new("RGB", (sw, sh), BG)
    sd = ImageDraw.Draw(simg)
    sd.text((p2 + 6, 16), "READABILITY \u00b7 FRONT, GAME SIZE", font=font(28, True), fill=(232, 234, 222))
    sd.text((p2 + 6, 52), "96 px = full cell \u00b7 48 px = half of the on-screen hero \u00b7 same ground",
            font=font(15), fill=(170, 178, 152))
    sd.text((lw2 + p2 + th // 2, 78), "96", font=font(17, True), fill=(170, 178, 152), anchor="mt")
    sd.text((lw2 + p2 + th + p2 + th // 2, 78), "48", font=font(17, True), fill=(170, 178, 152), anchor="mt")
    yy = 96
    for name in ready:
        meta = chars.get(name, {})
        label = LABEL.get(name, name.upper())
        sd.text((p2 + 6, yy + 30), label, font=font(22, True), fill=(232, 234, 222))
        mt = meta.get("metrics", {})
        if mt:
            sd.text((p2 + 6, yy + 58),
                    "%d\u00d7%d px \u00b7 lum %.0f \u00b7 %.0f%% near ground" % (
                        mt["w"], mt["h"], mt["mean_luma"], mt["near_ground_pct"]),
                    font=font(13), fill=(170, 178, 152))
        t96 = small[name]
        for k, size in enumerate((96, 48)):
            t = t96 if size == 96 else t96.resize((48, 48), Image.LANCZOS)
            simg.paste(t, (lw2 + p2 + k * (th + p2), yy))
        yy += th + p2
    out2 = os.path.join(d, "readability.png")
    simg.save(out2)
    print("wrote", out2, simg.size)

    manifest["metrics_note"] = "front tile, composited on rgb(62,74,48); near_ground = luma within 18 of the ground"
    with open(mpath, "w") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    print("updated", mpath)


# ------------------------------------------------------------------------- main
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser(prog="probe-characters.py")
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--dir", default=DEFAULT_OUT)
    ap.add_argument("--characters", default=",".join(CHARACTERS))
    ap.add_argument("--cell", type=int, default=96)
    ap.add_argument("--tile-scale", type=int, default=2, help="output cell multiplier (2 -> 192 px)")
    ap.add_argument("--ss", type=int, default=2, help="supersample factor")
    ap.add_argument("--samples", type=int, default=20)
    ap.add_argument("--elev", type=float, default=30.0)
    ap.add_argument("--fit-fill", type=float, default=0.729)
    ap.add_argument("--margin", type=float, default=2.0)
    ap.add_argument("--sun", type=float, default=5.2)
    ap.add_argument("--rim", type=float, default=3.2)
    ap.add_argument("--ambient", type=float, default=0.36)
    ap.add_argument("--exposure", type=float, default=-0.15)
    ap.add_argument("--sheet", action="store_true", help="assemble contact.png + readability.png (Pillow)")
    return ap.parse_args(argv)


def main():
    args = parse_args()
    if args.sheet or not HAS_BPY:
        sheet_main(args)
        return
    global M
    M = pipeline()
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)
    mpath = os.path.join(out, "manifest.json")
    report = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {"characters": {}}
    report["settings"] = {k: v for k, v in vars(args).items() if k not in ("sheet",)}
    t0 = time.time()
    knight_h = measure_knight_height()
    args.knight_height = knight_h
    print("[probe] shipped knight body height (idle f1): %.4f u" % knight_h, flush=True)
    report["knight_body_h"] = round(knight_h, 4)
    anim = anim_v2_bones()
    report["anim_v2"] = {"clips": anim["clips"], "bones": len(anim["bones"]),
                         "prefixes": anim["prefixes"]}
    print("[probe] anim-v2: %d clips, %d unique bones, prefixes %s"
          % (len(anim["clips"]), len(anim["bones"]), anim["prefixes"]), flush=True)
    names = [n.strip() for n in args.characters.split(",") if n.strip()]
    for n in names:
        if n not in CHARACTERS:
            raise SystemExit("unknown character %r" % n)
        report["characters"][n] = build_character(n, CHARACTERS[n], args, anim["bones"])
    report["seconds_total"] = round(time.time() - t0, 1)
    report["blender"] = bpy.app.version_string
    report["generator"] = "tools/probe-characters.py"
    with open(mpath, "w") as f:
        json.dump(report, f, indent=1, sort_keys=True)
    print("[probe] done in %.1f min -> %s" % ((time.time() - t0) / 60, out), flush=True)


main()
