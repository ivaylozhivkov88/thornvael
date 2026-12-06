#!/usr/bin/env python3
"""Pre-render a Mixamo character (separate animation FBX files) into a 16-direction sprite run.

Derived from tools/render-sprites.py, which stays the single-file glTF path. This variant
adds what a Mixamo download needs and what the first (Quaternius) pass got wrong:

  * one base character FBX + one FBX per clip; each animation's action is re-bound onto the
    character armature (same mixamorig:* skeleton), then the temp armature/meshes are deleted;
  * hip drift stripped: Mixamo clips translate the Hips forward, so the shared world delta
    (XY only) is removed with a linear ramp, keeping the vertical bob and the footfalls;
  * weapons imported from separate FBX files and bone-parented (parent_type=BONE) to
    mixamorig:RightHand with an explicit grip transform, hidden per clip;
  * the shared scale is fitted to the BODY bounding box only (weapons excluded), so the sword
    cannot shrink the character. The weapon may overflow; the frame is then shifted within
    the cell, never scaled down;
  * key + rim suns, so the silhouette separates from the dark terrain and metal highlights
    reach ~90% luma.

  blender -b -P tools/render-mixamo.py -- \
      --character "Knight.fbx" \
      --anims "stand=Idle.fbx,walk=Walking.fbx,attack=Slash.fbx,cast=Magic.fbx,hurt=React.fbx,die=Death.fbx" \
      --weapon "sword=Sword.fbx:mixamorig:RightHand:0.35" \
      --out tools/.render/hero-warrior-mixamo --cell 96 --scale 2 --unit hero-warrior-mixamo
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
from mathutils import Matrix, Vector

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
    if factor == 1:
        return rgba
    h, w, _ = rgba.shape
    f = factor
    a = rgba.astype(np.float32) / 255.0
    pre = np.dstack([a[:, :, :3] * a[:, :, 3:4], a[:, :, 3:4]])
    pre = pre.reshape(h // f, f, w // f, f, 4).mean(axis=(1, 3))
    alpha = pre[:, :, 3:4]
    rgb = np.where(alpha > 1e-6, pre[:, :, :3] / np.maximum(alpha, 1e-6), 0.0)
    return np.clip(np.rint(np.dstack([rgb, alpha]) * 255.0), 0, 255).astype(np.uint8)


# ------------------------------------------------------------------- scene
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="render-mixamo.py")
    ap.add_argument("--character", required=True)
    ap.add_argument("--anims", required=True, help="clip=path.fbx,...")
    ap.add_argument("--out", required=True)
    ap.add_argument("--cell", type=int, default=96)
    ap.add_argument("--scale", type=int, default=2)
    ap.add_argument("--dirs", type=int, default=16)
    ap.add_argument("--elev", type=float, default=30.0)
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--margin", type=float, default=2.0)
    ap.add_argument("--fit-fill", type=float, default=0.729,
                    help="stand silhouette height as a fraction of the cell (stock hero is 66/96)")
    ap.add_argument("--fit-exclude", default="die")
    ap.add_argument("--exposure", type=float, default=-0.15, help="tone exposure in stops")
    ap.add_argument("--frames", default="", help="clip=f1,f2,... overrides for even sampling")
    ap.add_argument("--weapon", action="append", default=[],
                    help="id=path.fbx:bone:scale[:clip,clip] (repeatable)")
    ap.add_argument("--weapon-forward", default="-0.55,-0.84",
                    help="world XY of the blade tip direction at the rest pose")
    ap.add_argument("--sun", type=float, default=7.0)
    ap.add_argument("--rim", type=float, default=4.2)
    ap.add_argument("--ambient", type=float, default=0.45)
    ap.add_argument("--yaw-offset", type=float, default=0.0)
    ap.add_argument("--unit", default="")
    ap.add_argument("--only", default="")
    ap.add_argument("--measure-only", action="store_true")
    ap.add_argument("--hide-baked-head", action="store_true",
                    help="drop the character's own download helmet (the mesh weighted to the Head "
                         "bone) from the framing fit and from the render, so equipment is swappable")
    ap.add_argument("--helmet", default="",
                    help="kettle|great|horned: render only that procedural helmet (built by "
                         "tools/gen-helmets.py) through the body's pose and framing, cropped to its head box")
    ap.add_argument("--crop-margin", type=int, default=4,
                    help="extra pixels around the --helmet head box (covers the per-direction nudge)")
    return ap.parse_args(argv)


def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    return [o for o in bpy.data.objects if o not in before]


def load_character(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import_fbx(os.path.abspath(path))
    arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    if arm is None:
        raise SystemExit("no armature in %s" % path)
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    if not meshes:
        raise SystemExit("no meshes in %s" % path)
    return arm, meshes


def action_fcurves(act):
    layers = getattr(act, "layers", None)
    if layers:
        for layer in layers:
            for strip in layer.strips:
                bags = getattr(strip, "channelbags", None) or []
                for bag in bags:
                    for fc in bag.fcurves:
                        yield fc
        return
    for fc in act.fcurves:
        yield fc


def retarget_action_bones(arm, act):
    """Re-point an action's channels at the character's bones.

    Mixamo exports do not agree on the bone namespace: the shipped anim clips key
    `mixamorig2:` while the character rigs are plain `mixamorig:`, so binding the action
    silently leaves the rig in its T-pose. Match by the name after the last ':' instead
    of hard-coding a prefix, and only when the match is unambiguous.
    """
    names = {pb.name for pb in arm.pose.bones}
    by_suffix = {}
    for n in names:
        by_suffix.setdefault(n.rsplit(":", 1)[-1], []).append(n)
    remapped = 0
    for fc in action_fcurves(act):
        dp = fc.data_path
        head = 'pose.bones["'
        if not dp.startswith(head):
            continue
        bone = dp[len(head):dp.index('"]', len(head))]
        if bone in names:
            continue
        candidates = by_suffix.get(bone.rsplit(":", 1)[-1], [])
        if len(candidates) != 1:
            continue
        fc.data_path = dp.replace('pose.bones["%s"]' % bone, 'pose.bones["%s"]' % candidates[0], 1)
        remapped += 1
    if remapped:
        print("[render] remapped %d f-curves onto the character rig" % remapped)
    return remapped


def bind_action(arm, act):
    if arm.animation_data is None:
        arm.animation_data_create()
    arm.animation_data.action = act
    slots = getattr(act, "slots", None)
    if slots and len(slots):
        try:
            arm.animation_data.action_slot = slots[0]
        except Exception:
            pass


def hip_world(arm, frame, bone_name):
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    return (arm.matrix_world @ arm.pose.bones[bone_name].head).copy()


def strip_hip_travel(arm, act, bone_name="mixamorig:Hips"):
    """Remove the world-Y (forward) component of the Hips translation, per key.

    Mixamo faces -Y, so Y is the travel direction for every download. Removing the whole
    forward component (not just the net ramp) keeps walk/attack/die on the grid cell while
    leaving the vertical bob, the side sway and every limb pose untouched.
    """
    bind_action(arm, act)
    f0 = int(round(act.frame_range[0]))
    p0 = hip_world(arm, f0, bone_name)
    bone = arm.data.bones[bone_name]
    m3i = (arm.matrix_world @ bone.matrix_local).to_3x3().inverted()
    loc = [fc for fc in action_fcurves(act)
           if fc.data_path == 'pose.bones["%s"].location' % bone_name]
    if not loc:
        return 0.0
    keys = sorted({int(round(kp.co[0])) for fc in loc for kp in fc.keyframe_points})
    delta = {}
    travel = 0.0
    for f in keys:
        p = hip_world(arm, f, bone_name)
        travel = max(travel, abs(p.y - p0.y))
        delta[f] = m3i @ Vector((0.0, -(p.y - p0.y), 0.0))
    for fc in loc:
        for kp in fc.keyframe_points:
            kp.co[1] += delta[int(round(kp.co[0]))][fc.array_index]
        fc.update()
    bpy.context.scene.frame_set(f0)
    bpy.context.view_layer.update()
    return round(travel, 4)


def sample_frames(act, count):
    f0, f1 = act.frame_range
    if count <= 1:
        return [int(round(f0))]
    return [int(round(f0 + (f1 - f0) * i / count)) for i in range(count)]


def projected_points(meshes, elev, dirs, yaw_offset):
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
    forward = Vector((0.0, ce, -se))
    cam.location = -forward * 60.0
    cam.rotation_euler = forward.to_track_quat("-Z", "Y").to_euler()
    return cam, forward


def build_light(scene, sun_energy, rim_energy, ambient):
    world = bpy.data.worlds.new("sprite-world")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.38, 0.44, 0.56, 1.0)
    bg.inputs[1].default_value = ambient
    key_data = bpy.data.lights.new("sprite-key", "SUN")
    key_data.energy = sun_energy
    key_data.angle = math.radians(12.0)
    key = bpy.data.objects.new("sprite-key", key_data)
    scene.collection.objects.link(key)
    key.rotation_euler = Vector((-0.62, 0.55, -0.72)).normalized().to_track_quat("-Z", "Y").to_euler()
    # Rim from behind/above the subject: a hard edge on the shoulders and helmet, which is what
    # separates the silhouette from Thornwick's dark ground. No shadow, so it cannot self-occlude.
    rim_data = bpy.data.lights.new("sprite-rim", "SUN")
    rim_data.energy = rim_energy
    rim_data.use_shadow = False
    rim_data.angle = math.radians(6.0)
    rim = bpy.data.objects.new("sprite-rim", rim_data)
    scene.collection.objects.link(rim)
    rim.rotation_euler = Vector((0.28, 0.92, -0.55)).normalized().to_track_quat("-Z", "Y").to_euler()
    # Cool bounce from the camera side so the shadow side keeps its form without lifting the
    # floor of the histogram (ambience stays low, shadows still read).
    fill_data = bpy.data.lights.new("sprite-fill", "SUN")
    fill_data.energy = sun_energy * 0.18
    fill_data.use_shadow = False
    fill = bpy.data.objects.new("sprite-fill", fill_data)
    scene.collection.objects.link(fill)
    fill.rotation_euler = Vector((0.7, 0.25, -0.45)).normalized().to_track_quat("-Z", "Y").to_euler()


def helmet_lib():
    """The procedural helmet builders live in tools/gen-helmets.py; load them without
    running its main(). It already loads this file the same way, so the dependency is
    one-way at call time (no import cycle)."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen-helmets.py")
    src = open(path, encoding="utf-8").read()
    cut = src.find("\ndef main()")
    if cut < 0:
        raise SystemExit("gen-helmets.py: cannot find def main()")
    ns = {"__name__": "gen_helmets_lib", "__file__": path}
    exec(compile(src[:cut], path, "exec"), ns)
    return ns


def build_helmet(name, arm, meshes, scene):
    """Attach one procedural helmet to the head bone in the current (rest) pose.

    Returns (object, ref) where ref is the measured head box in bone-local centimetres.
    The character's own baked helmet is hidden: equipment must be swappable, and a second
    shell under the layer would read as a double rim.
    """
    H = helmet_lib()
    pb, Mw, inv, ref, baked = H["head_ref"](arm, meshes, scene)
    if baked is not None:
        baked.hide_render = True
        meshes[:] = [m for m in meshes if m is not baked]
    steel = steel_material("helm-steel", (0.240, 0.258, 0.292), 1.0, 0.38)
    dark = steel_material("helm-dark", (0.035, 0.038, 0.045), 0.55, 0.68)
    if name == "great":
        obj = H["build_great"](scene, ref, steel, dark)
    elif name == "kettle":
        obj = H["build_kettle"](scene, ref, steel)
    elif name == "horned":
        obj = H["build_horned"](scene, ref, steel)
    else:
        raise SystemExit("unknown --helmet %r (kettle|great|horned)" % name)
    H["sharpen"](obj)
    H["attach"](obj, arm, pb, (0.0, 0.0, 0.0), (0.0, 0.0, 0.0))
    obj.hide_render = True
    return obj, ref, baked


def helmet_crop(arm, obj, clips, order, clip_scale, cell, elev, dirs, yaw_offset, clamp_margin, pad,
                ext, dir_offset, clip_offsets, fit_order):
    """Fixed head box in 96-cell pixel coordinates, unioned over every frame and direction.

    This must mirror the render loop exactly: same clip scale, same per-frame/per-direction
    nudge (dir_offset for fitted clips, the ramped tail for cast/die) and the same margin
    clamp. Otherwise a nudged frame lands outside the shipped crop and loses a horn tip.
    """
    x0 = y0 = 1e18
    x1 = y1 = -1e18
    for clip in order:
        c = clips[clip]
        bind_action(arm, c["action"])
        s = clip_scale[clip]
        tail = clip_offsets[clip][-1]
        for i, f in enumerate(c["frames"]):
            bpy.context.scene.frame_set(f)
            bpy.context.view_layer.update()
            pts = projected_points([obj], elev, dirs, yaw_offset)
            t = i / (len(c["frames"]) - 1) if len(c["frames"]) > 1 else 1.0
            for d in range(dirs):
                if clip in fit_order:
                    dx, dy = dir_offset[clip][d]
                else:
                    dx, dy = tail[d]
                    dx, dy = dx * t, dy * t
                bx0, bx1, by0, by1 = ext[clip]["per_frame"][i][d]
                # same expression as main()'s frame_px(); x_center is 0 by contract
                bx0, bx1 = cell / 2.0 + bx0 * s, cell / 2.0 + bx1 * s
                by0, by1 = 0.85 * cell - by1 * s, 0.85 * cell - by0 * s
                bx0, bx1, by0, by1 = bx0 + dx, bx1 + dx, by0 + dy, by1 + dy
                if bx0 < clamp_margin:
                    dx += clamp_margin - bx0
                elif bx1 > cell - clamp_margin:
                    dx += cell - clamp_margin - bx1
                if by0 < clamp_margin:
                    dy += clamp_margin - by0
                elif by1 > cell - clamp_margin:
                    dy += cell - clamp_margin - by1
                xs = cell / 2.0 + pts[d, :, 0] * s + dx
                ys = 0.85 * cell - pts[d, :, 1] * s + dy
                x0 = min(x0, float(xs.min())); x1 = max(x1, float(xs.max()))
                y0 = min(y0, float(ys.min())); y1 = max(y1, float(ys.max()))
    ox = int(math.floor(x0 - pad))
    oy = int(math.floor(y0 - pad))
    w = int(math.ceil(x1 + pad)) - ox
    h = int(math.ceil(y1 + pad)) - oy
    w = max(8, int(math.ceil(w / 8.0)) * 8)
    h = max(8, int(math.ceil(h / 8.0)) * 8)
    w, h = min(w, cell), min(h, cell)
    ox = max(0, min(ox, cell - w))
    oy = max(0, min(oy, cell - h))
    return ox, oy, w, h


def steel_material(name, base, metallic=0.9, roughness=0.3):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def attach_weapon(spec, arm, char_meshes, default_forward, bind_ref, ref_clips):
    """id=path|bone|scale[|clip,clip[|dx,dy,dz]] -> (id, obj, clips).

    The grip offset is solved in a *reference pose* (first frame of the weapon's first clip),
    so the blade really points down-forward when the hero idles, not only in the T-pose.
    """
    parts = spec.split("=", 1)
    if len(parts) != 2:
        raise SystemExit("bad --weapon %r" % spec)
    wid, rest = parts
    fields = rest.split("|")
    path, bone, scale = fields[0], fields[1], float(fields[2])
    clips = [c.strip() for c in fields[3].split(",") if c.strip()] if len(fields) > 3 else None
    fwd = [float(v) for v in fields[4].split(",")] if len(fields) > 4 else default_forward

    bind_ref(next((c for c in (clips or []) if c in ref_clips), None))
    pb = arm.pose.bones[bone]
    # Bone parenting anchors objects at the bone tail, so the parent matrix includes it.
    parent_pose = arm.matrix_world @ pb.matrix @ Matrix.Translation((0.0, pb.length, 0.0))
    head_pose = arm.matrix_world @ pb.matrix
    grip = head_pose.translation + (head_pose.to_3x3() @ Vector((0.0, pb.length * 0.35, 0.0)))
    target = Vector(fwd).normalized()
    rot = target.to_track_quat("Z", "Y").to_matrix().to_4x4()
    desired = Matrix.Translation(grip) @ rot @ Matrix.Scale(scale, 4)
    basis = parent_pose.inverted() @ desired

    before = set(bpy.data.objects)
    import_fbx(os.path.abspath(path))
    new = [o for o in bpy.data.objects if o not in before]
    obj = next((o for o in new if o.type == "MESH"), None)
    if obj is None:
        raise SystemExit("no mesh in weapon %s" % path)
    for o in new:
        if o is not obj:
            bpy.data.objects.remove(o, do_unlink=True)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.data.materials.clear()
    if wid == "staff":
        obj.data.materials.append(steel_material("sprite-staff", (0.34, 0.21, 0.11), 0.1, 0.6))
    else:
        obj.data.materials.append(steel_material("sprite-sword", (0.52, 0.54, 0.60), 0.15, 0.5))

    bind_ref(None)  # back to the rest pose: the stored basis is pose-independent
    pb = arm.pose.bones[bone]
    parent_pose = arm.matrix_world @ pb.matrix @ Matrix.Translation((0.0, pb.length, 0.0))
    obj.parent = arm
    obj.parent_type = "BONE"
    obj.parent_bone = bone
    obj.matrix_world = parent_pose @ basis
    bpy.context.view_layer.update()
    print("[render] weapon %s -> %s scale %.3f, clips %s, grip %s"
          % (wid, bone, scale, clips or "ALL", tuple(round(v, 3) for v in obj.matrix_world.translation)), flush=True)
    return wid, obj, clips


def main():
    args = parse_args()
    t_start = time.time()
    arm, char_meshes = load_character(args.character)
    sc = bpy.context.scene
    helm_obj = None
    if args.helmet or args.hide_baked_head:
        if args.helmet:
            helm_obj, _head_ref, _baked = build_helmet(args.helmet, arm, char_meshes, sc)
        else:
            _lib = helmet_lib()
            _pb, _Mw, _inv, _ref, _baked = _lib["head_ref"](arm, char_meshes, sc)
            if _baked is not None:
                _baked.hide_render = True
                char_meshes = [m for m in char_meshes if m is not _baked]
    char_names = {o.name for o in char_meshes}
    report = {"source": os.path.basename(args.character), "cell": args.cell, "scale": args.scale,
              "dirs": args.dirs, "elevation": args.elev, "anims": {}, "frames": [], "weapons": {},
              "hip_strip": {}}

    # ---- load every clip, rebind its action, strip hip drift, delete the temp rig
    overrides = {}
    for spec in args.frames.split(";"):
        if "=" in spec:
            clip, nums = spec.split("=", 1)
            overrides[clip.strip()] = [int(n) for n in nums.split(",") if n.strip()]
    clips = {}
    for spec in args.anims.split(","):
        spec = spec.strip()
        if not spec:
            continue
        clip, path = spec.split("=", 1)
        clip, path = clip.strip(), path.strip()
        new = import_fbx(os.path.abspath(path))
        anim_arms = [o for o in new if o.type == "ARMATURE"]
        if not anim_arms:
            raise SystemExit("no armature in %s" % path)
        src = anim_arms[0]
        act = src.animation_data.action if src.animation_data else None
        if act is None:
            raise SystemExit("no action in %s" % path)
        act.name = clip
        retarget_action_bones(arm, act)
        for o in new:
            bpy.data.objects.remove(o, do_unlink=True)
        travel = strip_hip_travel(arm, act)
        report["hip_strip"][clip] = {"forward_travel_units": travel}
        n = RUNTIME_FRAMES.get(clip, 4)
        frames = overrides.get(clip) or sample_frames(act, n)
        clips[clip] = {"action": act, "frames": frames, "range": [act.frame_range[0], act.frame_range[1]]}
    order = [c for c in RUNTIME_FRAMES if c in clips]
    if args.only:
        keep = set(args.only.split(","))
        order = [c for c in order if c in keep]

    # ---- weapons (bone-parented; grip solved in each weapon's reference pose)
    sc = bpy.context.scene

    def set_pose(clip):
        if clip is None:
            arm.animation_data.action = None
            for pb in arm.pose.bones:
                pb.matrix_basis = Matrix.Identity(4)
            sc.frame_set(1)
        else:
            bind_action(arm, clips[clip]["action"])
            sc.frame_set(clips[clip]["frames"][0])
        bpy.context.view_layer.update()

    set_pose(None)
    weapons = []
    for spec in args.weapon:
        fwd = [float(v) for v in args.weapon_forward.split(",")]
        wid, obj, wclips = attach_weapon(spec, arm, char_meshes, fwd, set_pose, clips)
        weapons.append((wid, obj, wclips))
        report["weapons"][wid] = {"bone": obj.parent_bone, "clips": wclips,
                                  "verts": len(obj.data.vertices)}
    weapon_objs = [o for _, o, _ in weapons]
    all_meshes = char_meshes + weapon_objs

    # Turnaround pivot: the model is yawed, camera and lights stay fixed.
    pivot = bpy.data.objects.new("turnaround", None)
    bpy.context.scene.collection.objects.link(pivot)
    arm.parent = pivot

    sc = bpy.context.scene

    def active_meshes(clip):
        return char_meshes + [o for _, o, wclips in weapons if wclips is None or clip in wclips]

    def visible_for(clip):
        for _, obj, wclips in weapons:
            obj.hide_render = wclips is not None and clip not in wclips

    # ---- measure: body-only for the shared scale, body+weapon for placement
    ext = {}
    for clip in order:
        c = clips[clip]
        bind_action(arm, c["action"])
        visible_for(clip)
        ex = {"body": None, "full": None, "dirs": [[1e18, -1e18, 1e18, -1e18] for _ in range(args.dirs)],
              "per_frame": [], "per_frame_body": []}
        for f in c["frames"]:
            sc.frame_set(f)
            bpy.context.view_layer.update()
            body = projected_points(char_meshes, args.elev, args.dirs, args.yaw_offset)
            full = projected_points(active_meshes(clip), args.elev, args.dirs, args.yaw_offset)
            boxes = []
            body_boxes = []
            for d in range(args.dirs):
                box = [float(full[d, :, 0].min()), float(full[d, :, 0].max()),
                       float(full[d, :, 1].min()), float(full[d, :, 1].max())]
                bbox = [float(body[d, :, 0].min()), float(body[d, :, 0].max()),
                        float(body[d, :, 1].min()), float(body[d, :, 1].max())]
                boxes.append(box)
                body_boxes.append(bbox)
                b = ex["dirs"][d]
                b[0] = min(b[0], box[0]); b[1] = max(b[1], box[1])
                b[2] = min(b[2], box[2]); b[3] = max(b[3], box[3])
            ex["per_frame"].append(boxes)
            ex["per_frame_body"].append(body_boxes)
            bb = [min(b[2] for b in body_boxes), max(b[3] for b in body_boxes)]
            if ex["body"] is None:
                ex["body"] = [bb[0], bb[1]]
            else:
                ex["body"] = [min(ex["body"][0], bb[0]), max(ex["body"][1], bb[1])]
        ex["full"] = [min(b[2] for b in ex["dirs"]), max(b[3] for b in ex["dirs"])]
        ext[clip] = ex

    cell = args.cell
    fit_order = [c for c in order if c not in set(x.strip() for x in args.fit_exclude.split(",") if x.strip())] or order
    # Body only: height above the ground point (feet at z=0) across every fitted frame.
    above = max(ext[c]["body"][1] for c in fit_order)
    stand_above = ext["stand"]["body"][1] if "stand" in ext else above
    # The gate measures the *silhouette* of a stand cell, and a stride projects its front foot
    # below the ground line, so the height that must fit is the whole projected span, not just
    # "top above ground". Fit that span; the head then lands slightly lower than a 2D sheet but
    # the whole body - boots included - stays inside the 47 logical px band.
    stand_span = max(box[3] - box[2] for frame in ext["stand"]["per_frame_body"] for box in frame) \
        if "stand" in ext else max(ext[c]["body"][1] - ext[c]["body"][0] for c in fit_order)
    below = max(0.0, -min(ext[c]["body"][0] for c in fit_order))
    width = max(max(b[1] - b[0] for fr in ext[c]["per_frame_body"] for b in fr) for c in fit_order)
    target_px = args.fit_fill * cell

    def fit_scale(w, up, span):
        # The stock hero's silhouette is the reference (66/96 of the cell). The union box is
        # only a hard ceiling: a raised-arm attack pose must not make the whole hero smaller.
        limits = [(cell - 2 * args.margin) / w, (0.85 * cell - args.margin) / up,
                  target_px / span]
        return min(limits)

    scale_px = fit_scale(width, above, stand_span)
    # The anchor stays at x=0.5 of the cell (the model is centred on its own origin).
    x_center = 0.0

    def frame_px(s, xmin, xmax, ymin, ymax):
        return (cell / 2.0 + (xmin - x_center) * s, cell / 2.0 + (xmax - x_center) * s,
                0.85 * cell - ymax * s, 0.85 * cell - ymin * s)

    def placement(s, xmin, xmax, ymin, ymax):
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

    span = cell - 2 * args.margin
    clip_scale = {}
    clip_offsets = {}
    dir_offset = {}
    for c in order:
        if c in fit_order:
            clip_scale[c] = scale_px
            # One offset per (clip, direction): constant down the whole clip so the feet never
            # jitter inside a cycle, but free per facing — a raised sword in one direction must
            # not push the lunging feet of another direction through the bottom of the cell.
            per_dir = []
            for d in range(args.dirs):
                lx = min(frame[d][0] for frame in ext[c]["per_frame"])
                rx = max(frame[d][1] for frame in ext[c]["per_frame"])
                ty = min(frame[d][2] for frame in ext[c]["per_frame"])
                by = max(frame[d][3] for frame in ext[c]["per_frame"])
                per_dir.append(placement(scale_px, lx, rx, ty, by))
            dir_offset[c] = per_dir
            clip_offsets[c] = [[per_dir[d] for d in range(args.dirs)]
                               for _ in ext[c]["per_frame"]]
        else:
            w = max(box[1] - box[0] for frame in ext[c]["per_frame"] for box in frame)
            h = max(box[3] - box[2] for frame in ext[c]["per_frame"] for box in frame)
            own = min(span / w, span / h)
            clip_scale[c] = min(scale_px, own)
            clip_offsets[c] = [[placement(clip_scale[c], *box) for box in frame]
                               for frame in ext[c]["per_frame"]]
    fit = {"px_per_unit": round(scale_px, 4), "fit_clips": fit_order,
           "body_above_ground": round(above, 4), "body_below_ground": round(below, 4),
           "body_width": round(width, 4), "target_px": round(target_px, 2),
           "body_stand_px": round(ext["stand"]["body"][1] * scale_px, 2) if "stand" in ext else None,
           "stand_span_units": round(stand_span, 4),
           "stand_span_px": round(stand_span * scale_px, 2),
           "margin_px": args.margin,
           "clip_px_per_unit": {c: round(clip_scale[c], 4) for c in order},
           "clip_ratio": {c: round(clip_scale[c] / scale_px, 4) for c in order},
           "dir_offset_px": {c: [[round(v, 2) for v in pair] for pair in dir_offset[c]]
                             for c in order if c in dir_offset},
           "clip_extents": {c: {"body": [round(v, 4) for v in ext[c]["body"]],
                                "full": [round(v, 4) for v in ext[c]["full"]]} for c in order}}
    print("[render] fit body-only: above=%.3f width=%.3f -> %.3f px/unit; stand body %.1fpx of %d (target %.1f)"
          % (above, width, scale_px,
             ext["stand"]["body"][1] * scale_px if "stand" in ext else 0, cell, target_px), flush=True)
    for c in order:
        pairs = dir_offset.get(c, [])
        moved = [(d, p) for d, p in enumerate(pairs) if p != (0.0, 0.0)]
        if moved:
            print("[render] %s: frame fill -> %d/%d directions offset, max %s px (body scale unchanged)"
                  % (c, len(moved), len(pairs),
                     [round(max(abs(v) for _, p in moved for v in p), 2)]), flush=True)
    if args.measure_only:
        print(json.dumps({"fit": fit, "clips": {k: v["frames"] for k, v in clips.items()}}, indent=1))
        return

    # ---- camera + light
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
    build_light(sc, args.sun, args.rim, args.ambient)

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
    sc.view_settings.exposure = args.exposure
    sc.view_settings.look = "None"
    r.use_file_extension = True
    ee = sc.eevee
    for attr, value in (("taa_render_samples", args.samples), ("use_shadows", True), ("use_gtao", True)):
        if hasattr(ee, attr):
            try:
                setattr(ee, attr, value)
            except Exception:
                pass
    out_dir = os.path.abspath(args.out)
    os.makedirs(out_dir, exist_ok=True)

    # ---- helmet layer: a fixed head box, unioned over every frame and direction, so the
    # shipped sheet is a crop of the same cell the body uses (same pose, same offsets).
    head_box = None
    if helm_obj is not None:
        head_box = helmet_crop(arm, helm_obj, clips, order, clip_scale, cell, args.elev, args.dirs,
                               args.yaw_offset, args.margin, args.crop_margin,
                               ext, dir_offset, clip_offsets, fit_order)
        print("[render] helmet %s head box x=%d y=%d %dx%d px of %d"
              % (args.helmet, head_box[0], head_box[1], head_box[2], head_box[3], cell), flush=True)

    t_render = time.time()
    rendered = 0
    total_frames = sum(len(clips[c]["frames"]) * args.dirs for c in order)
    for clip in order:
        c = clips[clip]
        bind_action(arm, c["action"])
        visible_for(clip)
        if helm_obj is not None:
            # body and weapons stay in the frame measurement but never in the pixels
            for o in char_meshes + weapon_objs:
                o.hide_render = True
            helm_obj.hide_render = False
        clip_entry = {"action": c["action"].name, "count": len(c["frames"]), "source_frames": c["frames"],
                      "source_range": [round(v, 2) for v in c["range"]],
                      "px_per_unit": round(clip_scale[clip], 4),
                      "scale_ratio": round(clip_scale[clip] / scale_px, 4)}
        report["anims"][clip] = clip_entry
        place_camera(scale_px)
        k = clip_scale[clip] / scale_px
        pivot.scale = (k, k, k)
        tail = clip_offsets[clip][-1]
        for i, f in enumerate(c["frames"]):
            sc.frame_set(f)
            bpy.context.view_layer.update()
            t = i / (len(c["frames"]) - 1) if len(c["frames"]) > 1 else 1.0
            for d in range(args.dirs):
                pivot.rotation_euler = (0.0, 0.0, math.radians(args.yaw_offset - d * 360.0 / args.dirs))
                if clip in fit_order:
                    dx, dy = dir_offset[clip][d]
                else:
                    dx, dy = tail[d]
                    dx, dy = dx * t, dy * t
                # nudge the already-shifted box, same rule as the parent pipeline
                x0, x1, y0, y1 = frame_px(clip_scale[clip], *ext[clip]["per_frame"][i][d])
                x0, x1, y0, y1 = x0 + dx, x1 + dx, y0 + dy, y1 + dy
                if x0 < args.margin:
                    dx += args.margin - x0
                elif x1 > cell - args.margin:
                    dx += cell - args.margin - x1
                if y0 < args.margin:
                    dy += args.margin - y0
                elif y1 > cell - args.margin:
                    dy += cell - args.margin - y1
                pivot.location = right_axis * (dx / clip_scale[clip]) - up_axis * (dy / clip_scale[clip]) \
                    if (dx or dy) else (0.0, 0.0, 0.0)
                bpy.context.view_layer.update()
                hires = os.path.join(out_dir, "_hires.png")
                r.filepath = hires
                bpy.ops.render.render(write_still=True)
                rgba = read_png_rgba(hires)
                if head_box is not None:
                    ox, oy, hw, hh = head_box
                    s = args.scale
                    rgba = rgba[oy * s:(oy + hh) * s, ox * s:(ox + hw) * s]
                if args.scale > 1:
                    rgba = downsample(rgba, args.scale)
                name = "frame_%s_%02d_%02d.png" % (clip, d, i)
                write_png_rgba(os.path.join(out_dir, name), rgba)
                report["frames"].append(name)
                rendered += 1
                if rendered % 32 == 0:
                    el = time.time() - t_render
                    print("[render] %d/%d frames  %.2f fps  %.1f min elapsed"
                          % (rendered, total_frames, rendered / el, el / 60), flush=True)
    hires_path = os.path.join(out_dir, "_hires.png")
    if os.path.exists(hires_path):
        os.remove(hires_path)

    elapsed = time.time() - t_start
    report.update({"unit": args.unit, "fit": fit, "frames_rendered": rendered,
                   "helmet": args.helmet or None,
                   "helmet_cell": [head_box[2], head_box[3]] if head_box else None,
                   "helmet_crop": [head_box[0], head_box[1]] if head_box else None,
                   "hero_cell": cell,
                   "settings": {"cell": args.cell, "scale": args.scale, "dirs": args.dirs,
                                "elev": args.elev, "margin": args.margin, "yaw_offset": args.yaw_offset,
                                "sun": args.sun, "rim": args.rim, "ambient": args.ambient,
                                "fit_fill": args.fit_fill, "fit_exclude": args.fit_exclude,
                                "frames_override": overrides},
                   "seconds_total": round(elapsed, 1), "frames_per_second": round(rendered / max(elapsed, 1e-6), 3),
                   "blender": bpy.app.version_string, "generator": "tools/render-mixamo.py"})
    with open(os.path.join(out_dir, "render-manifest.json"), "w") as f:
        json.dump(report, f, indent=1, sort_keys=True)
    print("[render] done: %d frames in %.1f min (%.2f fps)" % (rendered, elapsed / 60, rendered / elapsed), flush=True)


main()
