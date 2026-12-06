#!/usr/bin/env python3
"""Procedural helmets for the plate-knight hero sprite (step 1: models + test frames).

The hero is pre-rendered from Mixamo (tools/render-mixamo.py); the download has its own
helmet mesh, but equipment must be swappable, so the three silhouette-carrying shapes are
built here from lathes/tubes instead of downloaded:

  kettle  - shallow dome + wide flat brim, face open (tier 1)
  great   - tapered cylinder, thin horizontal eye slit + 6 breath holes (tier 2)
  horned  - dome + brow band + two symmetric swept horns (tier 3, tallest)

Each helmet is one object, bone-parented to `mixamorig:Head` with an explicit basis
(offset + rotation), and rendered with the *same* camera, lights, material and framing as
the shipped atlas, so a helmet layer can slot into the atlas later without re-registering.

  blender -b -P tools/gen-helmets.py -- --out C:\\Users\\SD\\AppData\\Local\\Temp\\opencode\\helmets

Outputs (all 96 px cells, transparent, RGBA):
  sheet-<name>.png       8 directions (0..315 deg) of one stand frame, one row
  compare-front.png      hero without a helmet + the three helmets, 4x nearest
  compare-side.png       same in profile
  overlay-dir<d>.png     debug: helmet over the shipped atlas stand tile (alignment check)

Nothing here touches src/ or the atlas; step 2 (layer + artbudget) is out of scope.
"""
import argparse
import glob
import json
import math
import os
import sys
import time

try:
    import bpy
    import bmesh
    import numpy as np
    from mathutils import Matrix, Vector
    HAS_BPY = True
except ImportError:
    HAS_BPY = False

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = "D:/thornvael-assets"
MIX = ASSETS + "/mixamo"
DEFAULT_OUT = r"C:\Users\SD\AppData\Local\Temp\opencode\helmets"
CELL = 96
DIRS8 = 8
GROUND_ROW = 0.85          # feet on 0.85 * cell, same anchor as the shipped atlas


# --------------------------------------------------- render-mixamo helpers (no main())
def pipeline():
    path = os.path.join(HERE, "render-mixamo.py")
    src = open(path, encoding="utf-8").read()
    cut = src.rfind("\nmain()")
    if cut < 0:
        raise SystemExit("render-mixamo.py: cannot find trailing main()")
    ns = {"__name__": "render_mixamo_lib", "__file__": path}
    exec(compile(src[:cut], path, "exec"), ns)
    return ns


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="gen-helmets.py")
    ap.add_argument("--character", default="",
                    help="hero FBX; default: the single '* J Nordstrom.fbx' under characters/")
    ap.add_argument("--idle", default=MIX + "/anim-v2/idle/Idle.fbx")
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--cell", type=int, default=CELL)
    ap.add_argument("--scale", type=int, default=2, help="supersample factor (rendered cell * scale)")
    ap.add_argument("--samples", type=int, default=20)
    ap.add_argument("--elev", type=float, default=30.0)
    ap.add_argument("--px-per-unit", type=float, default=41.8507,
                    help="shipped atlas fit (measured by render-mixamo --measure-only); "
                         "0 = measure the stand silhouette here")
    ap.add_argument("--fit-fill", type=float, default=0.729)
    ap.add_argument("--margin", type=float, default=2.0)
    ap.add_argument("--sun", type=float, default=9.0)
    ap.add_argument("--rim", type=float, default=5.0)
    ap.add_argument("--ambient", type=float, default=0.9)
    ap.add_argument("--exposure", type=float, default=0.3)
    ap.add_argument("--bench", type=int, default=0,
                    help="extra: render this many walk frames x 16 dirs to time a full pass")
    ap.add_argument("--only", default="")
    return ap.parse_args(argv)


# --------------------------------------------------------------- mesh primitives
def _ring(bm, r, y, segs, axis="Y"):
    out = []
    for i in range(segs):
        a = 2.0 * math.pi * i / segs
        if axis == "Y":
            co = (r * math.cos(a), y, r * math.sin(a))
        else:
            co = (r * math.cos(a), r * math.sin(a), y)
        out.append(bm.verts.new(co))
    return out


def _bridge(bm, a, b):
    if len(a) == 1 and len(b) == 1:
        return
    if len(a) == 1:
        for i in range(len(b)):
            bm.faces.new((a[0], b[(i + 1) % len(b)], b[i]))
    elif len(b) == 1:
        for i in range(len(a)):
            bm.faces.new((a[i], a[(i + 1) % len(a)], b[0]))
    else:
        n = len(a)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))


def add_lathe(bm, profile, segs=32, close=False):
    """Solid of revolution around local Y (bone-local up). r==0 points become apexes."""
    rows = []
    for r, y in profile:
        rows.append([bm.verts.new((0.0, y, 0.0))] if r < 1e-6 else _ring(bm, r, y, segs))
    for a, b in zip(rows, rows[1:]):
        _bridge(bm, a, b)
    if close and len(rows) > 2:
        _bridge(bm, rows[-1], rows[0])
    return rows


def add_box(bm, lo, hi):
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    v = [bm.verts.new(c) for c in (
        (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
        (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
    for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2),
              (2, 6, 7, 3), (3, 7, 4, 0)):
        bm.faces.new([v[i] for i in f])


def add_cylinder_z(bm, r, z0, z1, cx, cy, segs=14):
    a = _ring(bm, r, z0, segs, axis="Z")
    b = _ring(bm, r, z1, segs, axis="Z")
    for v in a:
        v.co.x += cx
        v.co.y += cy
    for v in b:
        v.co.x += cx
        v.co.y += cy
    _bridge(bm, a, b)
    ca = bm.verts.new((cx, cy, z0))
    cb = bm.verts.new((cx, cy, z1))
    for i in range(segs):
        bm.faces.new((a[i], a[(i + 1) % segs], ca))
        bm.faces.new((b[(i + 1) % segs], b[i], cb))


def add_tube(bm, pts, radii, segs=14):
    rows = []
    n = len(pts)
    for i, (p, r) in enumerate(zip(pts, radii)):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        q = t.to_track_quat("Z", "Y")
        rows.append([bm.verts.new(p + q @ Vector((math.cos(2 * math.pi * k / segs) * r,
                                                  math.sin(2 * math.pi * k / segs) * r, 0.0)))
                     for k in range(segs)])
    for a, b in zip(rows, rows[1:]):
        _bridge(bm, a, b)
    # caps
    c0 = bm.verts.new(pts[0] - (pts[1] - pts[0]).normalized() * 0.05)
    c1 = bm.verts.new(pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.05)
    for i in range(segs):
        bm.faces.new((rows[0][(i + 1) % segs], rows[0][i], c0))
        bm.faces.new((rows[-1][i], rows[-1][(i + 1) % segs], c1))


def bezier(p0, p1, p2, p3, t):
    u = 1.0 - t
    return p0 * (u * u * u) + p1 * (3 * u * u * t) + p2 * (3 * u * t * t) + p3 * (t * t * t)


def new_object(name, bm, scene):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, me)
    scene.collection.objects.link(obj)
    return obj


def sharpen(obj, angle=35.0):
    mod = obj.modifiers.new("crisp", "EDGE_SPLIT")
    mod.use_edge_angle = True
    mod.split_angle = math.radians(angle)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def cut(obj, cutters):
    """Boolean difference, applied, cutters deleted. Solid lathes make this reliable."""
    for c in cutters:
        mod = obj.modifiers.new("cut", "BOOLEAN")
        mod.operation = "DIFFERENCE"
        mod.object = c
        try:
            mod.solver = "EXACT"
        except Exception:
            pass
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(c, do_unlink=True)


# ---------------------------------------------------------------- helmet models
def ovalize(bm, kz=1.36, zc=1.8):
    """A head is an egg, not a disc: stretch the lathe along the face axis (+local Z)
    and push it forward so the helm actually encloses the 13 cm-deep face instead of
    letting it poke through the front wall."""
    for v in bm.verts:
        v.co.z = v.co.z * kz + zc


def build_kettle(scene, h, mat):
    """Halfw/ytop from the bare head; sizes in bone-local centimetres."""
    r = h["r"] * 1.02
    top = h["ytop"] + 2.1
    brim_y = h["ytop"] - 4.6
    bm = bmesh.new()
    add_lathe(bm, [
        (0.0, top),
        (r * 0.42, top - 0.2),
        (r * 0.78, top - 1.4),
        (r * 0.97, top - 3.4),
        (r, top - 5.2),
        (r, brim_y + 1.6),
        (0.0, brim_y + 1.6),
    ], segs=32)
    ovalize(bm)
    # brim: round disc (real kettle hats are round), only shifted forward with the dome
    n0 = len(bm.verts)
    ri, ro = r * 0.90, r * 1.74
    add_lathe(bm, [
        (ri, brim_y + 2.0), (ro, brim_y + 0.5),
        (ro, brim_y - 0.6), (ri, brim_y + 0.9),
    ], segs=40, close=True)
    bm.verts.ensure_lookup_table()
    for v in bm.verts[n0:]:
        v.co.z += 1.8
    obj = new_object("helm-kettle", bm, scene)
    obj.data.materials.append(mat)
    return obj


def build_great(scene, h, mat, dark):
    r = h["r"] * 1.10
    top = h["ytop"] + 1.2
    bot = h["ybot"] + 2.6
    kz, zc = 1.36, 1.8
    bm = bmesh.new()
    add_lathe(bm, [
        (0.0, top),
        (r * 0.55, top - 0.15),
        (r * 0.85, top - 0.55),
        (r * 0.95, top - 1.5),
        (r * 0.97, top - 3.2),
        (r * 1.02, (top + bot) * 0.5),
        (r * 1.06, bot + 1.6),
        (r * 1.07, bot),
        (0.0, bot),
    ], segs=36)
    ovalize(bm, kz, zc)
    obj = new_object("helm-great", bm, scene)
    obj.data.materials.append(mat)
    obj.data.materials.append(dark)

    # eye slit + 6 breath holes: boxes/cylinders through the front plate only; the
    # back wall stays solid, and a dark liner behind the apertures keeps the
    # opening reading as a slit instead of a lit cavity at 96 px
    front = zc + r * 0.97 * kz
    slit_y = h["ytop"] - 6.4
    cutters = []
    bm = bmesh.new()
    add_box(bm, (-r * 0.68, slit_y - 1.3, 1.0), (r * 0.68, slit_y + 1.3, front + 3.0))
    c = new_object("cut-slit", bm, scene)
    cutters.append(c)
    for cx in (-r * 0.38, r * 0.38):
        for dy in (-3.4, -1.6, 0.2):
            bm = bmesh.new()
            add_cylinder_z(bm, 0.8, 1.0, front + 3.0, 0.0, 0.0, segs=12)
            cy = new_object("cut-hole", bm, scene)
            for v in cy.data.vertices:
                v.co.x += cx
                v.co.y += slit_y + dy
            cutters.append(cy)
    cut(obj, cutters)

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    n0 = len(bm.faces)
    add_box(bm, (-r * 0.72, slit_y - 4.6, front - 1.6), (r * 0.72, slit_y + 1.2, front - 0.3))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[n0:]:
        f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def build_horned(scene, h, mat):
    r = h["r"] * 1.06
    top = h["ytop"] + 2.2
    base = h["ytop"] - 5.4
    bm = bmesh.new()
    add_lathe(bm, [
        (0.0, top),
        (r * 0.44, top - 0.2),
        (r * 0.80, top - 1.4),
        (r * 0.97, top - 3.2),
        (r, top - 5.0),
        (r, base),
        (0.0, base),
    ], segs=32)
    # brow band, slightly proud of the dome
    add_lathe(bm, [(r * 0.98, base + 2.4), (r * 1.10, base + 2.0),
                   (r * 1.10, base + 0.6), (r * 0.98, base + 1.0)], segs=32, close=True)
    ovalize(bm)
    # horns: cubic bezier out, up and back in; 9 rings, radius 3.3 -> 0.35 cm
    for side in (-1.0, 1.0):
        p0 = Vector((side * r * 0.96, top - 4.4, 1.8))
        p1 = Vector((side * (r + 6.2), top - 3.9, 2.4))
        p2 = Vector((side * (r + 10.4), top + 1.4, 1.6))
        p3 = Vector((side * (r + 6.0), top + 7.6, 0.2))
        pts = [bezier(p0, p1, p2, p3, i / 8.0) for i in range(9)]
        radii = [3.3 * (1.0 - i / 8.0) ** 0.8 + 0.35 for i in range(9)]
        add_tube(bm, pts, radii, segs=14)
    obj = new_object("helm-horned", bm, scene)
    obj.data.materials.append(mat)
    return obj


# --------------------------------------------------------------- measurement
def head_ref(arm, meshes, scene):
    """Bare-skull box in head-bone local space (cm), and the baked helmet object."""
    pb = next(p for p in arm.pose.bones if p.name.rsplit(":", 1)[-1] == "Head")
    Mw = arm.matrix_world @ pb.matrix
    inv = Mw.inverted()
    rows = []
    for o in meshes:
        g = {x.name: x.index for x in o.vertex_groups}
        gi = next((idx for name, idx in g.items() if name.rsplit(":", 1)[-1] == "Head"), None)
        pts = []
        if gi is not None:
            for v in o.data.vertices:
                w = 0.0
                for gr in v.groups:
                    if gr.group == gi:
                        w = gr.weight
                if w >= 0.3:
                    pts.append(inv @ (o.matrix_world @ v.co))
        rows.append({"obj": o, "pts": pts, "frac": len(pts) / max(1, len(o.data.vertices))})
    # the helmet shell is the mesh that is essentially 100 % weighted to the head bone
    baked = max(rows, key=lambda r: r["frac"])
    baked = baked if baked["frac"] > 0.85 else None
    skin = [r for r in rows if r is not baked and r["pts"]]
    skin = max(skin, key=lambda r: len(r["pts"]))
    a = np.array([[p.x, p.y, p.z] for p in skin["pts"]])
    lo, hi = a.min(0), a.max(0)
    ref = {"lx": float(lo[0]), "hx": float(hi[0]), "ybot": float(lo[1]), "ytop": float(hi[1]),
           "zmin": float(lo[2]), "zmax": float(hi[2]), "r": float(hi[0] - lo[0]) / 2.0}
    if baked:
        b = np.array([[p.x, p.y, p.z] for p in baked["pts"]])
        ref["baked"] = {"name": baked["obj"].name, "r": float(b[:, 0].max() - b[:, 0].min()) / 2.0,
                        "ytop": float(b[:, 1].max()), "ybot": float(b[:, 1].min()),
                        "zmax": float(b[:, 2].max())}
    print("[helmets] head local: width %.2f height %.2f depth %.2f, top %.2f | baked %s"
          % (2 * ref["r"], ref["ytop"] - ref["ybot"], ref["zmax"] - ref["zmin"], ref["ytop"],
             (ref.get("baked") or {}).get("name", "none")), flush=True)
    return pb, Mw, inv, ref, (baked["obj"] if baked else None)


def attach(obj, arm, pb, offset, rot_deg):
    """Bone-parent with an explicit basis: geometry is built in head-bone local space."""
    obj.parent = None
    obj.parent = arm
    obj.parent_type = "BONE"
    obj.parent_bone = pb.name
    obj.matrix_parent_inverse = Matrix.Identity(4)
    local = Matrix.Translation(Vector(offset)) @ Matrix.Rotation(math.radians(rot_deg[0]), 4, "X") \
        @ Matrix.Rotation(math.radians(rot_deg[1]), 4, "Y") \
        @ Matrix.Rotation(math.radians(rot_deg[2]), 4, "Z")
    obj.matrix_world = arm.matrix_world @ pb.matrix @ local
    bpy.context.view_layer.update()
    b = obj.matrix_basis
    obj.data.calc_loop_triangles()
    print("[helmets] %s -> %s  basis loc %s rot %.1f deg  verts %d tris %d"
          % (obj.name, pb.name, tuple(round(v, 4) for v in b.translation),
             math.degrees(b.to_euler().z), len(obj.data.vertices),
             len(obj.data.loop_triangles)), flush=True)
    return obj


# ------------------------------------------------------------------ rendering
def setup_scene(scene, args, cell, px):
    cam, forward = M["build_camera"](scene, args.elev)
    se, ce = math.sin(math.radians(args.elev)), math.cos(math.radians(args.elev))
    up_axis = Vector((0.0, se, ce))
    cam.data.ortho_scale = cell / px
    cam.location = up_axis * ((GROUND_ROW * cell - cell / 2.0) / px) - forward * 60.0
    cam.data.update_tag()
    M["build_light"](scene, args.sun, args.rim, args.ambient)
    r = scene.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x = r.resolution_y = cell * args.scale
    r.resolution_percentage = 100
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    r.image_settings.color_depth = "8"
    r.image_settings.compression = 20
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = args.exposure
    scene.view_settings.look = "None"
    ee = scene.eevee
    for attr, value in (("taa_render_samples", args.samples), ("use_shadows", True),
                        ("use_gtao", True)):
        if hasattr(ee, attr):
            try:
                setattr(ee, attr, value)
            except Exception:
                pass
    return r


def shoot(scene, r, pivot, cell, dirs, scale, out_dir, tag, write=True):
    tiles = []
    hires = os.path.join(out_dir, "_hires.png")
    for d in range(dirs):
        pivot.rotation_euler = (0.0, 0.0, math.radians(-d * 360.0 / 16))
        bpy.context.view_layer.update()
        r.filepath = hires
        bpy.ops.render.render(write_still=True)
        rgba = M["read_png_rgba"](hires)
        if scale > 1:
            rgba = M["downsample"](rgba, scale)
        if write:
            M["write_png_rgba"](os.path.join(out_dir, "%s-%02d.png" % (tag, d)), rgba)
        tiles.append(rgba)
    if os.path.exists(hires):
        os.remove(hires)
    return tiles


def nearest(img, k):
    return np.repeat(np.repeat(img, k, axis=0), k, axis=1)


def main():
    args = parse_args()
    if not HAS_BPY:
        raise SystemExit("run with: blender -b -P tools/gen-helmets.py -- ...")
    global M
    M = pipeline()

    t0 = time.time()
    char = args.character
    if not char:
        found = glob.glob(os.path.join(MIX, "characters", "*", "* J Nordstrom.fbx"))
        if not found:
            raise SystemExit("no hero FBX found under %s/characters" % MIX)
        char = found[0]

    arm, meshes = M["load_character"](char)
    scene = bpy.context.scene
    print("[helmets] character %s | meshes %s" % (os.path.basename(char), [o.name for o in meshes]),
          flush=True)
    pb, Mw, inv, ref, baked = head_ref(arm, meshes, scene)

    # --- framing: same formula as the shipped renderer, stand only (offsets are 0 on stand)
    if args.px_per_unit > 0:
        px = args.px_per_unit
    else:
        proj = M["projected_points"](meshes, args.elev, 16, 0.0)
        cell = args.cell
        width = max(float(proj[d, :, 0].max() - proj[d, :, 0].min()) for d in range(16))
        above = float(proj[:, :, 1].max())
        span = float(proj[:, :, 1].max() - proj[:, :, 1].min())
        px = min((cell - 2 * args.margin) / width, (0.85 * cell - args.margin) / above,
                 args.fit_fill * cell / span)
    print("[helmets] framing %.3f px/unit (shipped atlas fit: 41.851)" % px, flush=True)

    # --- materials: metal, same family as the shipped steel, a touch darker than the
    # spec's #B8BCC4 so the 9/5/0.9 shipped lighting does not clip it to white
    steel = M["steel_material"]("helm-steel", (0.240, 0.258, 0.292), 1.0, 0.38)
    dark = M["steel_material"]("helm-dark", (0.035, 0.038, 0.045), 0.55, 0.68)

    # --- models
    builders = {"kettle": build_kettle, "great": build_great, "horned": build_horned}
    order = [n for n in ("kettle", "great", "horned") if not args.only or n in args.only.split(",")]
    offsets = {"kettle": ((0.0, 0.0, 0.0), (0.0, 0.0, 0.0)),
               "great": ((0.0, 0.0, 0.0), (0.0, 0.0, 0.0)),
               "horned": ((0.0, 0.0, 0.0), (0.0, 0.0, 0.0))}
    helms = {}
    for name in order:
        obj = build_great(scene, ref, steel, dark) if name == "great" else builders[name](scene, ref, steel)
        sharpen(obj)
        off, rot = offsets[name]
        attach(obj, arm, pb, off, rot)
        obj.hide_render = True
        helms[name] = obj

    if baked is not None:
        baked.hide_render = True

    # --- pose: the shipped stand/idle frame, hip drift stripped exactly as in the atlas
    new = M["import_fbx"](os.path.abspath(args.idle))
    src = next(o for o in new if o.type == "ARMATURE")
    act = src.animation_data.action
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    M["retarget_action_bones"](arm, act)
    M["strip_hip_travel"](arm, act)
    M["bind_action"](arm, act)
    frame = int(round(act.frame_range[0]))
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    print("[helmets] pose: %s frame %d (range %s)" % (os.path.basename(args.idle), frame,
          [round(v, 1) for v in act.frame_range]), flush=True)

    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)
    cam, pivot = None, None
    pivot = bpy.data.objects.new("turnaround", None)
    scene.collection.objects.link(pivot)
    arm.parent = pivot
    r = setup_scene(scene, args, args.cell, px)

    cell = args.cell
    sheets = {}
    tiles_by_name = {}
    side_tiles = {}
    front_tiles = {}

    def show(active):
        for n, o in helms.items():
            o.hide_render = (n != active)
        if baked is not None:
            baked.hide_render = True

    # 8-direction sheets per helmet
    for name in order:
        show(name)
        t = time.time()
        tiles = shoot(scene, r, pivot, cell, DIRS8, args.scale, out_dir, "helm-%s" % name)
        sheet = np.concatenate(tiles, axis=1)
        M["write_png_rgba"](os.path.join(out_dir, "sheet-%s.png" % name), sheet)
        sheets[name] = {"seconds": round(time.time() - t, 2), "tiles": 8}
        tiles_by_name[name] = tiles
        front_tiles[name] = tiles[0]
        side_tiles[name] = tiles[4]
        print("[helmets] sheet-%s.png  %.1fs for 8 dirs" % (name, time.time() - t), flush=True)

    # base hero without any helmet (the baked shell hidden too)
    show(None)
    base = shoot(scene, r, pivot, cell, DIRS8, args.scale, out_dir, "base")
    base_front, base_side = base[0], base[4]
    M["write_png_rgba"](os.path.join(out_dir, "sheet-base.png"), np.concatenate(base, axis=1))

    def compare(first, tiles, name):
        cols = [nearest(first, 4)] + [nearest(tiles[n], 4) for n in order]
        M["write_png_rgba"](os.path.join(out_dir, name), np.concatenate(cols, axis=1))

    compare(base_front, front_tiles, "compare-front.png")
    compare(base_side, side_tiles, "compare-side.png")

    # alignment debug: our helmet over the shipped stand tile (dir 0..7, frame 00)
    atlas_png = os.path.join(os.path.dirname(HERE), "public", "sprites",
                             "hero-warrior-mixamo.png")
    if os.path.exists(atlas_png) and cell == 96:
        atlas = M["read_png_rgba"](atlas_png)
        cols = atlas.shape[1] // cell
        bg = np.empty_like(base[0])
        bg[:, :, :3] = (62, 74, 48)
        bg[:, :, 3] = 255
        for name in order:
            for d in range(8):
                i = d * 4  # stand first, then direction, then frame
                x, y = (i % cols) * cell, (i // cols) * cell
                tile = atlas[y:y + cell, x:x + cell].astype(np.float32) / 255.0
                over = bg.astype(np.float32) / 255.0
                a = tile[:, :, 3:4]
                over[:, :, :3] = tile[:, :, :3] * a + over[:, :, :3] * (1 - a)
                o = tiles_by_name[name][d].astype(np.float32) / 255.0
                oa = o[:, :, 3:4]
                over[:, :, :3] = o[:, :, :3] * oa + over[:, :, :3] * (1 - oa)
                M["write_png_rgba"](os.path.join(out_dir, "overlay-%s-dir%02d.png" % (name, d)),
                                    np.clip(np.rint(over * 255.0), 0, 255).astype(np.uint8))

    # --- full-pass benchmark: one clip (walk, 8 frames) x 16 dirs, same write path
    bench = {}
    if args.bench > 0:
        show(order[0] if order else None)  # any silhouette; cost is geometry-independent
        bnew = M["import_fbx"](os.path.abspath(MIX + "/anim-v2/walk/Walking.fbx"))
        bsrc = next(o for o in bnew if o.type == "ARMATURE")
        bact = bsrc.animation_data.action
        for o in bnew:
            bpy.data.objects.remove(o, do_unlink=True)
        M["retarget_action_bones"](arm, bact)
        M["strip_hip_travel"](arm, bact)
        M["bind_action"](arm, bact)
        frames = M["sample_frames"](bact, args.bench)
        tmp = os.path.join(out_dir, "_bench")
        os.makedirs(tmp, exist_ok=True)
        rendered = 0
        t = time.time()
        for f in frames:
            scene.frame_set(f)
            bpy.context.view_layer.update()
            shoot(scene, r, pivot, cell, 16, args.scale, tmp, "bench", write=True)
            rendered += 16
        el = time.time() - t
        bench = {"frames": rendered, "seconds": round(el, 1),
                 "fps": round(rendered / el, 3),
                 "full_pass_frames": 416, "full_pass_seconds": round(416 * el / rendered, 1),
                 "full_pass_minutes": round(416 * el / rendered / 60.0, 1)}
        for f in glob.glob(os.path.join(tmp, "*.png")):
            os.remove(f)
        os.rmdir(tmp)
        print("[helmets] bench: %d frames in %.1fs -> %.3f fps; 16x26 = %.1f min"
              % (rendered, el, rendered / el, bench["full_pass_minutes"]), flush=True)

    # --- manifest (temp dir only; nothing is added to the repo)
    rec = {"source": os.path.basename(char), "px_per_unit": round(px, 4), "cell": cell,
           "scale": args.scale, "dirs": DIRS8, "pose": os.path.basename(args.idle),
           "head": {k: round(v, 2) for k, v in ref.items() if isinstance(v, float)},
           "baked_helmet": (ref.get("baked") or {}).get("name"),
           "helmets": {}, "bench": bench,
           "settings": {"sun": args.sun, "rim": args.rim, "ambient": args.ambient,
                        "exposure": args.exposure, "samples": args.samples, "elev": args.elev},
           "seconds": round(time.time() - t0, 1)}
    for name, obj in helms.items():
        obj.data.calc_loop_triangles()
        mat = obj.data.materials[0].node_tree.nodes.get("Principled BSDF")
        rec["helmets"][name] = {
            "verts": len(obj.data.vertices), "tris": len(obj.data.loop_triangles),
            "basis_translation": [round(v, 5) for v in obj.matrix_basis.translation],
            "height_cm": round(max(v.co.y for v in obj.data.vertices)
                               - min(v.co.y for v in obj.data.vertices), 2),
            "width_cm": round(max(v.co.x for v in obj.data.vertices)
                              - min(v.co.x for v in obj.data.vertices), 2),
            "metal": {"metallic": mat.inputs["Metallic"].default_value,
                      "roughness": mat.inputs["Roughness"].default_value},
            "render_seconds": sheets.get(name, {}).get("seconds"),
        }
    with open(os.path.join(out_dir, "helmets-manifest.json"), "w") as f:
        json.dump(rec, f, indent=1, sort_keys=True)
    print("[helmets] done in %.1fs -> %s" % (time.time() - t0, out_dir), flush=True)


main()
