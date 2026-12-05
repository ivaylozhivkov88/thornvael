# Equipment probe — Mixamo knight + Quaternius gear

A throwaway visual test, not a shipped system. It answers one question: **if we bolt
Quaternius armour and weapons onto the existing Mixamo knight, does it hold up at sprite
size?** Everything below is measured from the renders next to this file.

- Sheets: `C:\Users\SD\AppData\Local\Temp\opencode\outfit-probe\contact.png` (8 variants × 4 turns, 192 px tiles),
  `scale.png` (helmet3 at 192 / 96 / 48 px), individual frames
  `variant-<name>-<view>.png`, raw numbers in
  `probe-manifest.json`. (Kept out of the repo: probe output, not shipped art — `check:repo`
  requires a provenance entry for every tracked image.)
- Renderer: `tools/probe-outfits.py` (new, this branch), sheet builder `tools/probe-sheet.py`.
- Settings: Blender 5.2 EEVEE, 96 px cell rendered at 2x (192 px), 20 samples,
  sun 5.2 / rim 3.2 / ambient 0.36, 30° elevation, idle frame 1, ground-anchored at 0.85×cell.

## Headline

Two attach strategies were built and both work, but **neither is drop-in**:

1. **Rigid bone parenting** (props: helmets, pauldrons, weapons). Cheap, exact, survives
   any animation — a prop is parented to one bone and keeps a fixed offset. This is what
   the probe uses for the four knight rows.
2. **Rotation-only retarget** (whole bodies). The Quaternius humanoid rig takes the Mixamo
   Idle pose bone-by-bone; no re-weighting, no auto-weights, no T-pose fixing needed. This
   is what the four class rows use.

The blocker is not rigging, it is **art direction**: the two packs are different scales,
different proportions and different material conventions.

## What attached cleanly

| Variant | Body | Gear | Result |
|---|---|---|---|
| base | Mixamo Knight D Pelegrini | rpg `Warrior_Sword` | sword grips correctly, blade angled down-forward; reads at 96 px |
| helmet1 | Mixamo | `Helmet1` + `ShoulderPads` + sword | helmet seats on the head box; **pads invisible** (see below) |
| helmet2 | Mixamo | `Helmet2` + `Katana` | best helmet fit of the three — sits on the coif, face opening at eye level |
| helmet3 | Mixamo | `Helmet3` + `ShortSword` | helmet fits once lifted 0.05 u and scaled 0.90; short sword has the most readable silhouette |
| ranger | Quaternius retarget | `Ranger_Bow` | bow held at the left fist, vertical, clears the body |
| wizard | Quaternius retarget | `Wizard_Staff` | staff upright, butt on the ground, head above the shoulder |
| warrior | Quaternius retarget | rpg `Warrior_Sword` | same grip as base, on a different body |
| cleric | Quaternius retarget | `Cleric_Staff` | star head sits at shoulder height; slightly short for the body |

Grip anchoring is what makes weapons work: the prop's bbox bottom is pushed up by a
per-weapon `grip_at` fraction so the fist closes on the handle, then the prop's local +Z is
aimed along a supplied world direction. Nine props, zero hand edits.

## What does not attach cleanly

- **Shoulder pads are swallowed.** `ShoulderPads.fbx` imports and parents to `Spine2`
  without error, but the Mixamo knight already has large red pauldrons; the Quaternius
  pads end up *inside* them and are not visible from any of the four turns. Making them
  show would mean deleting the Mixamo pauldron geometry (a mesh edit, not an attach).
- **Helmets are full-face buckets.** All three Quaternius knight helmets are great helms
  with **no eye slit**. On the taller Mixamo head they cover the whole face; at 96 px the
  knight reads as an anonymous silver pot. Only `Helmet2` leaves a face opening at eye
  level. This is an asset-design problem — the Mixamo knight's face only survives with
  the original coif.
- **Helmet3 initially intersected the head** (skull poked through the brow). It needed a
  +0.05 u lift and a 0.90 scale. Each helmet needed its own offset — there is no single
  "helmet slot" transform.
- **Weapons are edge-on in the front view.** Rigid parenting fixes orientation at attach
  time, so the katana and short sword show as thin white lines from the front and only
  read from the side. A real system needs the prop to inherit hand twist, or a per-frame
  orientation that keeps the blade flat to camera.
- **Three different unit conventions in the packs.** Helmet scale is keyed to head height
  (`head_h / 1.489` → 0.21), knight weapons to body height (`body_h / 5.597` → 0.37–0.43),
  rpg weapons to body height (`body_h / 2.95` → 0.98–1.04). Guessing one factor for
  everything puts helmets underground or swords the size of the character.

## Retarget pitfalls (the class rows)

- The Quaternius FBX imports with **no `ARMATURE` modifier link problem**, but its cloth
  and armour pieces (`Cloak`, `Pouch`, `ArmGuard.L/R`) are separate rigid meshes with **no
  vertex groups**. They stay in the rest pose while the skinned body moves. They had to be
  bone-parented by hand (`Spine2`, `Hips`, `LeftForeArm`, `RightForeArm`) — the same rigid
  limit a real outfit system would hit for pouches and pauldrons.
- The rig has 38 bones; only **19 map to Mixamo** (`Root`, `Body`, `*_end` helpers do not).
  19/38 is enough for the stand pose: feet stay on the ground and the silhouette is
  correct. It would not be enough for a full walk cycle without a proper constraint rig.
- The Mixamo clips must be bound **before** the character is deleted, and the bow pack is
  exported on a `mixamorig2:` skeleton — the f-curve paths have to be renamed or the action
  binds to nothing (silent, no error, T-pose result).
- Read bone matrices from `armature.evaluated_get(depsgraph)`, not `armature.pose.bones`:
  the direct read returns rest matrices for the primary action.
- **The rpg pack has no textures at all** (flat grey materials, no image nodes). The class
  rows are flat-tinted clay (ranger green, wizard blue, warrior brown, cleric bone) purely
  so the silhouettes can be judged. They are not representative of final colour.
- Proportions differ: rpg bodies are 2.93–3.07 u tall with heads 0.7 u (chibi), Mixamo is
  2.04 u with a 0.34 u head. Side by side they read as two different games.

## Cost

Per-variant render time (Blender 5.2, EEVEE, 4 turns, 192 px tiles): **6.1–11.1 s**.
Full 8-variant sheet including scene builds: **~1.1 min** on this machine.
One-off script cost: two sessions of iteration, mostly on anchor/scale math.

## Recommendation

**Do not build an outfit system on Mixamo-gear-first.** The knight's own silhouette
(pauldrons, coif, tabard) fights every Quaternius piece: pads vanish, helmets swallow the
face, and the weapon grip needs per-weapon orientation.

If outfits are wanted, pick one of these and commit:

- **A. Single pack, Mixamo rig (recommended).** Keep the knight and only use gear authored
  for it. Per-outfit effort: ~15 min of anchor/scale tuning per prop (helmet 0.21 scale,
  weapon 0.37–0.43) + one hand-authored orientation per weapon. No code change to
  `src/render.ts`; the attach data is a JSON table of `{bone, offset, scale, yaw}`.
- **B. Quaternius retarget as a whole second rig.** Viable and cheap to *pose* (19 bones),
  but the chibi proportions mean they cannot share a sprite atlas with the Mixamo knight
  without looking like a different game. Per-outfit effort: ~10 min per class (tint +
  weapon anchor) **plus** the rigid cloth/armour pieces need bone parenting per body.
  Budget 2–3 h to cover 4 classes cleanly.
- **C. Skip outfits for now.** The probe does not show a look that justifies either path.

**Best-looking variant: `helmet3`** — the broad short sword reads clearly at 96 px and the
helmet, once lifted, sits like a real helm rather than a floating pot. `helmet2` is the
best *fitting* helmet but the katana is invisible edge-on from the front, which is fatal
for a top-down/three-quarter game.

## Reproduce

```
blender -b -P tools/probe-outfits.py -- --out <dir> --variants base,helmet1,helmet2,helmet3,ranger,wizard,warrior,cleric
python tools/probe-sheet.py --dir <dir>
```

Asset paths are absolute (`D:\thornvael-assets\...`) and hardcoded at the top of
`probe-outfits.py`; the script is a probe, not production tooling.
