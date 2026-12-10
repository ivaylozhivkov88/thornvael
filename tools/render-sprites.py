#!/usr/bin/env python3
"""Pre-render a rigged glTF character into a 16-direction sprite run (headless Blender).

Pipeline:  glTF rig -> orthographic 3/4 camera -> PNG frame run -> tools/pack-atlas.mjs -> atlas.

  blender -b -P tools/render-sprites.py -- \
      --gltf <path.gltf> --out <dir> --cell 96 --scale 2 \
      --anims stand=Idle,walk=Walk,attack=Sword_Attack,cast=Idle_Attacking,hurt=RecieveHit,die=Death \
      --dirs 16

Design notes
  * One fixed camera + one fixed sun: the *model* is yawed in 22.5 degree steps, so every
    direction is lit identically (a turnaround, not a camera orbit).
  * Scale is derived from the projected bounding box of every sampled frame of every
    direction, so no pose can clip the cell; the ground point (model origin, z=0) is
    pinned to 85% of the cell height to match the sheet anchor (0.5, 0.85).
  * Renders at --cell * --scale and box-downsamples (premultiplied) to --cell, which is
    an exact area filter: no ringing, clean edges at the final size.
  * Output frame_<anim>_<dir>_<n>.png + render-manifest.json. Deterministic; re-running
    on the same inputs reproduces the same bytes.
"""
import argparse
import json
import math
import os
import struct
import sys
import time
import zlib

import bpy
import numpy as np
from mathutils import Vector

RUNTIME_FRAMES = {"stand": 4, "walk": 8, "attack": 4, "cast": 4, "hurt": 2, "die": 4}


# ---------------------------------------------------------------- PNG (no deps)
def read_png_rgba(path):
    with open(path, "rb") as f:
        data = f.read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit("%s: not a PNG" % path)
    p, w, h, idat = 8, 0, 0, []
    while p < len(data):
        n = struct.unpack(">I", data[p:p + 4])[0]
        kind = data[p + 4:p + 8]
        body = data[p + 8:p + 8 + n]
        if kind == b"IHDR":
            w, h, depth, color = struct.unpack(">IIBB", body[:10])
            if depth != 8 or color not in (2, 6):
                raise SystemExit("%s: expected 8-bit RGB/RGBA" % path)
            channels = 3 if color == 2 else 4
        elif kind == b"IDAT":
            idat.append(body)
        p += n + 12
    raw = zlib.decompress(b"".join(idat))
    stride = w * channels
    out = np.zeros((h, stride), dtype=np.uint8)
    prev = np.zeros(stride, dtype=np.int32)
    for y in range(h):
        base = y * (stride + 1)
        filt = raw[base]
        line = np.frombuffer(raw[base + 1:base + 1 + stride], dtype=np.uint8).astype(np.int32)
        if filt == 0:
            cur = line
        elif filt == 1:
            cur = line.copy()
            for x in range(channels, stride):
                cur[x] = (cur[x] + cur[x - channels]) & 255
        elif filt == 2:
            cur = (line + prev) & 255
        elif filt == 3:
            cur = line.copy()
            for x in range(stride):
                a = cur[x - channels] if x >= channels else 0
                cur[x] = (cur[x] + ((a + prev[x]) >> 1)) & 255
        elif filt == 4:
            cur = line.copy()
            for x in range(stride):
                a = cur[x - channels] if x >= channels else 0
                b = prev[x]
                c = prev[x - channels] if x >= channels else 0
                pp = a + b - c
                pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                cur[x] = (cur[x] + pred) & 255
        else:
            raise SystemExit("%s: bad PNG filter %d" % (path, filt))
        out[y] = cur.astype(np.uint8)
        prev = cur
    px = out.reshape(h, w, channels)
    if channels == 3:
        px = np.dstack([px, np.full((h, w, 1), 255, np.uint8)])
    return px


def write_png_rgba(path, rgba):
    h, w, _ = rgba.shape
    raw = np.concatenate([np.zeros((h, 1), np.uint8), rgba.reshape(h, w * 4)], axis=1)
    comp = zlib.compress(raw.tobytes(), 9)

    def chunk(kind, body):
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)))
        f.write(chunk(b"IDAT", comp))
        f.write(chunk(b"IEND", b""))


def downsample(rgba, factor):
    """Exact box filter over factor x factor blocks, done in premultiplied alpha."""
    if factor == 1:
        return rgba
    h, w, _ = rgba.shape
    f = factor
    a = rgba.astype(np.float32) / 255.0
    pre = np.dstack([a[:, :, :3] * a[:, :, 3:4], a[:, :, 3:4]])
    pre = pre.reshape(h // f, f, w // f, f, 4).mean(axis=(1, 3))
    alpha = pre[:, :, 3:4]
    rgb = np.where(alpha > 1e-6, pre[:, :, :3] / np.maximum(alpha, 1e-6), 0.0)
    out = np.dstack([rgb, alpha])
    return np.clip(np.rint(out * 255.0), 0, 255).astype(np.uint8)


# ------------------------------------------------------------------- scene
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="render-sprites.py")
    ap.add_argument("--gltf", required=True, help="glTF/GLB, or FBX (Mesh2Motion, Mixamo)")
    ap.add_argument("--out", default="", help="output dir (required unless --inspect)")
    ap.add_argument("--inspect", action="store_true",
                    help="print the rig's bones, actions and clip plan, then exit")
    ap.add_argument("--cell", type=int, default=48)
    ap.add_argument("--scale", type=int, default=2, help="supersample factor; render at cell*scale")
    ap.add_argument("--anims", default="stand=Idle,walk=Walk,attack=Sword_Attack,cast=Idle_Attacking,hurt=RecieveHit,die=Death")
    ap.add_argument("--dirs", type=int, default=16)
    ap.add_argument("--elev", type=float, default=30.0)
    ap.add_argument("--samples", type=int, default=48)
    ap.add_argument("--margin", type=float, default=1.0, help="cell pixels kept clear on every side")
    ap.add_argument("--fit-exclude", default="die",
                    help="clips that must not drive the shared scale (they are shrunk to fit instead)")
    ap.add_argument("--unit", default="", help="unit id recorded in the manifest")
    ap.add_argument("--sun", type=float, default=3.4)
    ap.add_argument("--ambient", type=float, default=0.85)
    ap.add_argument("--yaw-offset", type=float, default=0.0,
                    help="model yaw at direction 0; 0 when the rig faces -Y (sheet dir 0 = south)")
    ap.add_argument("--only", default="", help="comma separated anims (debug)")
    ap.add_argument("--measure-only", action="store_true")
    return ap.parse_args(argv)


def load_character(gltf):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ext = os.path.splitext(gltf)[1].lower()
    if ext == ".fbx":
        # Mesh2Motion and Mixamo both hand out FBX as often as glTF; the rig is not
        # touched here, because actions are picked by name further down.
        bpy.ops.import_scene.fbx(filepath=gltf)
    else:
        bpy.ops.import_scene.gltf(filepath=gltf)
    for o in list(bpy.data.objects):
        if o.type == "MESH" and (o.parent is None or o.name.lower().startswith("icosphere")):
            bpy.data.objects.remove(o, do_unlink=True)  # glTF helper sphere / loose props
    arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    if arm is None:
        raise SystemExit("no armature in %s" % gltf)
    pivot = bpy.data.objects.new("turnaround", None)
    bpy.context.scene.collection.objects.link(pivot)
    arm.parent = pivot
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    return arm, pivot, meshes


def set_action(arm, name):
    act = bpy.data.actions.get(name)
    if act is None:
        raise SystemExit("action %r not found (have: %s)" % (name, ", ".join(a.name for a in bpy.data.actions)))
    if arm.animation_data is None:
        arm.animation_data_create()
    arm.animation_data.action = act
    slots = getattr(act, "slots", None)
    if slots and len(slots):
        arm.animation_data.action_slot = slots[0]
    return act


def sample_frames(act, count):
    f0, f1 = act.frame_range
    if count <= 1:
        return [int(round(f0))]
    return [int(round(f0 + (f1 - f0) * i / count)) for i in range(count)]


def projected_points(meshes, elev, dirs, yaw_offset):
    """World-space vertices of the current frame, projected for every yaw step.
    Returns (dir, n, 2) screen-space points plus per-frame world z of the ground."""
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in meshes:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        arr = np.empty(len(me.vertices) * 3, dtype=np.float32)
        me.vertices.foreach_get("co", arr)
        co = arr.reshape(-1, 3)
        m = np.array(ev.matrix_world)
        pts.append(co @ m[0:3, 0:3].T + m[0:3, 3])
        ev.to_mesh_clear()
    p = np.concatenate(pts, axis=0) if pts else np.zeros((0, 3))
    se, ce = math.sin(math.radians(elev)), math.cos(math.radians(elev))
    out = np.empty((dirs, p.shape[0], 2), dtype=np.float64)
    for d in range(dirs):
        # Exactly the rotation the render pass applies (R(phi) about Z), so the measured
        # boxes are the rendered boxes rather than a mirrored approximation of them.
        phi = math.radians(yaw_offset - d * 360.0 / dirs)
        right = np.array([math.cos(phi), -math.sin(phi), 0.0])
        up = np.array([math.sin(phi) * se, math.cos(phi) * se, ce])
        out[d, :, 0] = p @ right
        out[d, :, 1] = p @ up
    return out


def build_camera(scene, elev):
    cam_data = bpy.data.cameras.new("sprite-cam")
    cam_data.type = "ORTHO"
    cam_data.clip_start = 0.05
    cam_data.clip_end = 500.0
    cam = bpy.data.objects.new("sprite-cam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    se, ce = math.sin(math.radians(elev)), math.cos(math.radians(elev))
    forward = Vector((0.0, ce, -se))  # camera looks toward +Y and down
    cam.location = -forward * 60.0
    cam.rotation_euler = forward.to_track_quat("-Z", "Y").to_euler()
    return cam, forward


def build_light(scene, sun_energy, ambient, elev):
    world = bpy.data.worlds.new("sprite-world")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.42, 0.48, 0.60, 1.0)
    bg.inputs[1].default_value = ambient

    # 3-point studio rig (camera sits at -Y looking +Y; +X is right, +Z is up)
    # 1. Studio Key from NW (upper-left of camera, warm key with soft shadow edge)
    key_data = bpy.data.lights.new("Studio Key", "SUN")
    key_data.energy = sun_energy
    key_data.color = (1.0, 0.96, 0.90)
    key_data.angle = math.radians(12.0)
    key = bpy.data.objects.new("Studio Key", key_data)
    scene.collection.objects.link(key)
    key_aim = Vector((0.62, 0.55, -0.72)).normalized()
    key.rotation_euler = key_aim.to_track_quat("-Z", "Y").to_euler()

    # 2. Soft Studio Fill from opposite side (cool bounce so shadows retain form)
    fill_data = bpy.data.lights.new("Studio Fill", "SUN")
    fill_data.energy = sun_energy * 0.28
    fill_data.color = (0.76, 0.85, 1.0)
    fill_data.angle = math.radians(24.0)
    fill_data.use_shadow = False
    fill = bpy.data.objects.new("Studio Fill", fill_data)
    scene.collection.objects.link(fill)
    fill_aim = Vector((-0.70, 0.35, -0.45)).normalized()
    fill.rotation_euler = fill_aim.to_track_quat("-Z", "Y").to_euler()

    # 3. Crisp Studio Rim from behind/top-right (separates silhouette from dark terrain)
    rim_data = bpy.data.lights.new("Studio Rim", "SUN")
    rim_data.energy = sun_energy * 0.65
    rim_data.color = (0.92, 0.96, 1.0)
    rim_data.angle = math.radians(4.0)
    rim_data.use_shadow = False
    rim = bpy.data.objects.new("Studio Rim", rim_data)
    scene.collection.objects.link(rim)
    rim_aim = Vector((-0.65, -0.65, -0.38)).normalized()
    rim.rotation_euler = rim_aim.to_track_quat("-Z", "Y").to_euler()

    return key


def inspect_source(args):
    """Print what a rig actually provides, so a new exporter is mapped in minutes.

    Nothing is retargeted: this renderer plays actions by name, so the only thing a
    Mesh2Motion export has to satisfy is six named clips at a sane frame range.
    """
    arm, _pivot, meshes = load_character(os.path.abspath(args.gltf))
    bones = [b.name for b in arm.data.bones]
    actions = sorted(bpy.data.actions, key=lambda a: a.name)
    print(f"[inspect] source      : {args.gltf}")
    print(f"[inspect] armature    : {arm.name} ({len(bones)} bones, {len(meshes)} meshes)")
    print(f"[inspect] bones       : {', '.join(bones[:12])}{' ...' if len(bones) > 12 else ''}")
    print(f"[inspect] actions     : {len(actions)}")
    for a in actions:
        print(f"[inspect]   {a.name:<28} frames {a.frame_range[0]:.0f}..{a.frame_range[1]:.0f}")
    wanted = {}
    for spec in args.anims.split(","):
        if "=" in spec:
            clip, action = (s.strip() for s in spec.split("=", 1))
            wanted[clip] = action in bpy.data.actions
    missing = [f"{c}->{s.split('=', 1)[1].strip()}" for c, s in
               ((p.split("=", 1)[0].strip(), p) for p in args.anims.split(",") if "=" in p)
               if not wanted.get(c)]
    print(f"[inspect] clip plan   : {', '.join(f'{c}={w}' for c, w in wanted.items())}")
    print(f"[inspect] missing     : {', '.join(missing) if missing else 'none'}")
    return 0 if not missing else 1


def main():
    args = parse_args()
    if args.inspect:
        return inspect_source(args)
    if not args.out:
        raise SystemExit("--out is required unless --inspect")
    t_start = time.time()
    arm, pivot, meshes = load_character(os.path.abspath(args.gltf))
    sc = bpy.context.scene
    report = {"source": os.path.abspath(args.gltf), "cell": args.cell, "scale": args.scale,
              "dirs": args.dirs, "elevation": args.elev, "anims": {}, "frames": []}

    # What to render, and at which source frames.
    clips = {}
    for spec in args.anims.split(","):
        spec = spec.strip()
        if not spec:
            continue
        parts = spec.split("=")
        if len(parts) != 2:
            raise SystemExit("bad --anims entry %r (want clip=Action)" % spec)
        clip, action = parts[0].strip(), parts[1].strip()
        act = set_action(arm, action)
        n = RUNTIME_FRAMES.get(clip, 4)
        clips[clip] = {"action": action, "frames": sample_frames(act, n), "range": [act.frame_range[0], act.frame_range[1]]}
    order = [c for c in RUNTIME_FRAMES if c in clips]
    if args.only:
        keep = set(args.only.split(","))
        order = [c for c in order if c in keep]

    # ---- measure: project every sampled frame in every direction, in ground coordinates
    ext = {}
    for clip in order:
        c = clips[clip]
        set_action(arm, c["action"])
        ex = {"xmin": 1e18, "xmax": -1e18, "ymin": 1e18, "ymax": -1e18,
              "dirs": [[1e18, -1e18, 1e18, -1e18] for _ in range(args.dirs)], "per_frame": []}
        for f in c["frames"]:
            sc.frame_set(f)
            bpy.context.view_layer.update()
            pts = projected_points(meshes, args.elev, args.dirs, args.yaw_offset)
            ex["xmin"] = min(ex["xmin"], float(pts[:, :, 0].min()))
            ex["xmax"] = max(ex["xmax"], float(pts[:, :, 0].max()))
            ex["ymin"] = min(ex["ymin"], float(pts[:, :, 1].min()))
            ex["ymax"] = max(ex["ymax"], float(pts[:, :, 1].max()))
            frame_boxes = []
            for d in range(args.dirs):
                box = [float(pts[d, :, 0].min()), float(pts[d, :, 0].max()),
                       float(pts[d, :, 1].min()), float(pts[d, :, 1].max())]
                frame_boxes.append(box)
                b = ex["dirs"][d]
                b[0] = min(b[0], box[0])
                b[1] = max(b[1], box[1])
                b[2] = min(b[2], box[2])
                b[3] = max(b[3], box[3])
            ex["per_frame"].append(frame_boxes)
        ext[clip] = ex
    cell = args.cell
    fit_order = [c for c in order if c not in set(x.strip() for x in args.fit_exclude.split(",") if x.strip())] or order
    fxmin = min(ext[c]["xmin"] for c in fit_order); fxmax = max(ext[c]["xmax"] for c in fit_order)
    fymax = max(ext[c]["ymax"] for c in fit_order)
    fymin = min(ext[c]["ymin"] for c in fit_order)
    width, above, below = fxmax - fxmin, fymax, -fymin

    def fit_scale(w, up, down):
        """Shared scale: the feet stay pinned on the 0.85 anchor line, so the space above
        and below that line are separate budgets."""
        limits = [(cell - 2 * args.margin) / w, (0.85 * cell - args.margin) / up]
        if down > 0:
            limits.append((0.15 * cell - args.margin) / down)
        return min(limits)

    scale_px = fit_scale(width, above, below)
    x_center = (fxmin + fxmax) / 2

    def frame_px(s, xmin, xmax, ymin, ymax):
        """Cell-space bounds of a projected box at scale s (x right, y down)."""
        return (cell / 2.0 + (xmin - x_center) * s, cell / 2.0 + (xmax - x_center) * s,
                0.85 * cell - ymax * s, 0.85 * cell - ymin * s)

    def placement(s, xmin, xmax, ymin, ymax):
        """Smallest translation that keeps the box inside the margins."""
        x0, x1, y0, y1 = frame_px(s, xmin, xmax, ymin, ymax)
        dx = 0.0
        if x0 < args.margin:
            dx = args.margin - x0
        elif x1 > cell - args.margin:
            dx = cell - args.margin - x1
        dy = 0.0
        if y0 < args.margin:
            dy = args.margin - y0
        elif y1 > cell - args.margin:
            dy = cell - args.margin - y1
        return dx, dy

    # Clips outside the fit (a corpse lying flat spends most of its projection in front of
    # the feet, where a 15%-of-cell budget cannot hold it) get their own scale - the largest
    # one whose worst frame still fits a cell - and are then slid per frame so every frame
    # lands inside the margins. They never drive the shared scale, so standing characters
    # keep their size.
    span = cell - 2 * args.margin
    clip_scale = {}
    clip_offsets = {}
    for c in order:
        if c in fit_order:
            clip_scale[c] = scale_px
            clip_offsets[c] = [[placement(scale_px, *box) for box in frame]
                               for frame in ext[c]["per_frame"]]
            worst = max((max(abs(dx), abs(dy)) for frame in clip_offsets[c] for dx, dy in frame), default=0.0)
            if worst > 0.01:
                raise SystemExit("fit clip %s needs a %.2fpx offset - measurement is inconsistent" % (c, worst))
        else:
            w = max(box[1] - box[0] for box in ext[c]["dirs"])
            h = max(box[3] - box[2] for box in ext[c]["dirs"])
            own = min(span / w, span / h)  # translation can centre the box vertically
            clip_scale[c] = min(scale_px, own)
            clip_offsets[c] = [[placement(clip_scale[c], *box) for box in frame]
                               for frame in ext[c]["per_frame"]]
    slid = {c: max((max(abs(dx), abs(dy)) for frame in clip_offsets[c] for dx, dy in frame), default=0.0)
            for c in order}
    slide_clips = [c for c in order if c not in fit_order]

    def nudge(px_scale, box, dx, dy):
        """Add whatever extra translation the already-shifted box still needs."""
        x0, x1, y0, y1 = frame_px(px_scale, *box)
        x0, x1, y0, y1 = x0 + dx, x1 + dx, y0 + dy, y1 + dy
        if x0 < args.margin:
            dx += args.margin - x0
        elif x1 > cell - args.margin:
            dx += cell - args.margin - x1
        if y0 < args.margin:
            dy += args.margin - y0
        elif y1 > cell - args.margin:
            dy += cell - args.margin - y1
        return dx, dy
    fit = {"px_per_unit": scale_px, "fit_clips": fit_order, "bbox_width": width, "above_ground": above,
           "below_ground": below, "x_center": x_center, "margin_px": args.margin,
           "clip_px_per_unit": {c: round(clip_scale[c], 4) for c in order},
           "clip_ratio": {c: round(clip_scale[c] / scale_px, 4) for c in order},
           "clip_offsets_px": {c: [[[round(dx, 2), round(dy, 2)] for dx, dy in frame] for frame in clip_offsets[c]]
                               for c in order},
           "clip_extents": {c: {k: round(v, 4) for k, v in ext[c].items() if k not in ("dirs", "per_frame")}
                            for c in order}}
    print("[render] fit: %s w=%.3f above=%.3f below=%.3f -> %.3f px/unit (stand %.1f%% of cell)%s"
          % (",".join(fit_order), width, above, below, scale_px,
             100.0 * ext["stand"]["ymax"] * scale_px / cell if "stand" in ext else 0,
             "" if all(abs(clip_scale[c] - scale_px) < 1e-9 for c in order)
             else " | own scale: " + ", ".join("%s x%.3f (max slide %.1fpx)"
                                               % (c, clip_scale[c] / scale_px, slid[c])
                                               for c in order if abs(clip_scale[c] - scale_px) > 1e-9)),
          flush=True)
    if args.measure_only:
        print(json.dumps({"fit": fit, "clips": {k: v["frames"] for k, v in clips.items()}}, indent=1))
        return

    # ---- camera + light, sized so the ground point lands on the 0.85 anchor line
    cam, forward = build_camera(sc, args.elev)
    se, ce = math.sin(math.radians(args.elev)), math.cos(math.radians(args.elev))
    right_axis = Vector((1.0, 0.0, 0.0))
    up_axis = Vector((0.0, se, ce))

    def place_camera(px_per_unit):
        cam.data.ortho_scale = cell / px_per_unit
        view_center = right_axis * x_center + up_axis * ((0.85 * cell - cell / 2.0) / px_per_unit)
        cam.location = view_center - forward * 60.0
        cam.data.update_tag()

    place_camera(scale_px)
    build_light(sc, args.sun, args.ambient, args.elev)

    r = sc.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x = r.resolution_y = cell * args.scale
    r.resolution_percentage = 100
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    r.image_settings.color_depth = "8"
    r.image_settings.compression = 20
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.use_file_extension = True
    ee = sc.eevee
    for attr, value in (("taa_render_samples", args.samples), ("use_shadows", True), ("use_gtao", True)):
        if hasattr(ee, attr):
            try:
                setattr(ee, attr, value)
            except Exception:
                pass
    OUT_DIR = os.path.abspath(args.out)
    os.makedirs(OUT_DIR, exist_ok=True)

    # ---- render
    t_render = time.time()
    rendered = 0
    total_frames = sum(len(clips[c]["frames"]) * args.dirs for c in order)
    for clip in order:
        c = clips[clip]
        set_action(arm, c["action"])
        clip_entry = {"action": c["action"], "count": len(c["frames"]), "source_frames": c["frames"],
                      "source_range": c["range"], "px_per_unit": round(clip_scale[clip], 4),
                      "scale_ratio": round(clip_scale[clip] / scale_px, 4)}
        report["anims"][clip] = clip_entry
        place_camera(scale_px)
        k = clip_scale[clip] / scale_px
        pivot.scale = (k, k, k)
        tail = clip_offsets[clip][-1]  # per-dir translation that makes the last frame fit
        for i, f in enumerate(c["frames"]):
            sc.frame_set(f)
            bpy.context.view_layer.update()
            # Ease into the final placement so a falling body settles instead of snapping.
            t = i / (len(c["frames"]) - 1) if len(c["frames"]) > 1 else 1.0
            for d in range(args.dirs):
                pivot.rotation_euler = (0.0, 0.0, math.radians(args.yaw_offset - d * 360.0 / args.dirs))
                dx, dy = tail[d] if clip in slide_clips else (0.0, 0.0)
                dx, dy = dx * t, dy * t
                if clip in slide_clips:
                    dx, dy = nudge(clip_scale[clip], ext[clip]["per_frame"][i][d], dx, dy)
                pivot.location = right_axis * (dx / clip_scale[clip]) - up_axis * (dy / clip_scale[clip]) \
                    if (dx or dy) else (0.0, 0.0, 0.0)
                bpy.context.view_layer.update()
                hires = os.path.join(OUT_DIR, "_hires.png")
                r.filepath = hires
                bpy.ops.render.render(write_still=True)
                rgba = read_png_rgba(hires)
                if args.scale > 1:
                    rgba = downsample(rgba, args.scale)
                name = "frame_%s_%02d_%02d.png" % (clip, d, i)
                write_png_rgba(os.path.join(OUT_DIR, name), rgba)
                report["frames"].append(name)
                rendered += 1
                if rendered % 32 == 0:
                    el = time.time() - t_render
                    print("[render] %d/%d frames  %.2f fps  %.1f min elapsed"
                          % (rendered, total_frames, rendered / el, el / 60), flush=True)
        report["anims"][clip] = clip_entry
    hires_path = os.path.join(OUT_DIR, "_hires.png")
    if os.path.exists(hires_path):
        os.remove(hires_path)

    elapsed = time.time() - t_start
    report.update({"unit": args.unit, "fit": fit, "frames_rendered": rendered,
                   "source": os.path.basename(args.gltf),
                   "settings": {"cell": args.cell, "scale": args.scale, "dirs": args.dirs,
                                "elev": args.elev, "margin": args.margin, "yaw_offset": args.yaw_offset,
                                "sun": args.sun, "ambient": args.ambient, "fit_exclude": args.fit_exclude},
                   "seconds_total": round(elapsed, 1), "frames_per_second": round(rendered / max(elapsed, 1e-6), 3),
                   "blender": bpy.app.version_string, "generator": "tools/render-sprites.py"})
    with open(os.path.join(OUT_DIR, "render-manifest.json"), "w") as f:
        json.dump(report, f, indent=1, sort_keys=True)
    print("[render] done: %d frames in %.1f min (%.2f fps)" % (rendered, elapsed / 60, rendered / elapsed), flush=True)


main()
