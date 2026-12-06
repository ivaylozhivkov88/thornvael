# Mixamo knight hero atlas — implementation report

Branch `feat/render-mixamo`, worktree `C:\Users\SD\AppData\Local\Temp\opencode\tv-mixamo`
(not pushed). Reference report for the previous pass: `.planning/SPRITES-PIPELINE.md`.

## 1. What shipped

| file | what |
|---|---|
| `tools/render-mixamo.py` | new headless-Blender renderer: body-only fit, hip travel strip, bone-parented props, 16 directions |
| `tools/pack-atlas.mjs` | `--neutralize-team` / `--no-head-guard` opt-ins, widened cloth classifier, role totals in the log |
| `tools/art-sheet.mjs` | dependency-free judge sheets (`compare.png`, `contact-sheet.png`) packed straight from the atlases |
| `public/sprites/hero-warrior-mixamo.{png,mask.png,json}` | 2048² atlas, 96 px cells, 416 frames (26 anim frames × 16 directions) |
| `assets.json` | three provenance entries (`license: own`, source, note) |
| `THIRD_PARTY.md` | Mixamo character + clips, Quaternius props; only the rendered PNGs ship |
| `src/sprites/units.ts` | `UNIT_ART` gains `hero-warrior-mixamo`; `HERO_CLASS_ART` is unchanged, `HERO_CLASS_ART_MIXAMO` + `heroArtForClassVariant()` expose the A/B |
| `tests/sprites.test.ts` | 2 new tests (contract-valid sheet, variant routing); 18 existing tests untouched and green |

Screenshots live outside the repo in
`C:\Users\SD\AppData\Local\Temp\opencode\sprite-test-mixamo\`: `ingame.png`,
`contact-sheet.png`, `compare.png` (plus the older `after-desktop.png`, `hero-closeup.png`).

## 2. Renderer

`tools/render-mixamo.py` is a derivative of `tools/render-sprites.py` (the Quaternius path is
untouched). It exists because Mixamo needs six separate animation FBX files, per-clip bindings,
bone-parented props and a per-clip hip strip; folding all that into the body-only renderer would
have changed the shipped path.

Key decisions:

- **Bind by action object.** A Mixamo FBX always names its take `Armature|mixamo.com|Layer0`, so
  each imported action is renamed to the clip and bound to the character armature; the temporary
  armature/meshes are deleted. Blender 5.x actions have no `.fcurves` — keys are read from
  `action.layers[*].strips[*].channelbags[*].fcurves`.
- **Hip travel strip** (`strip_hip_travel`): the full world-Y (forward) component of the Hips
  translation is removed per keyframe, converted into the bone's local axes with
  `m3i = (arm.matrix_world @ bone.matrix_local).to_3x3().inverted()`. The vertical bob, side sway
  and every limb pose survive. Measured forward travel removed: stand 0.012, hurt 0.152, cast
  0.269, attack 0.577, die 1.058, walk **2.079** model units (the raw walk drifts ~2 m).
- **Weapons** are bone-parented (no constraint), attached in a reference pose and hidden per clip:
  - sword `Warrior_Sword.fbx` → `mixamorig:RightHand`, scale 0.26, clips stand/walk/attack/hurt/die,
  - staff `Wizard_Staff.fbx` → `mixamorig:RightHand`, scale 0.62, clip cast.
  The grip basis is solved in the clip's first frame so the rest-pose blade really points
  forward-down; the object is then re-parented in the rest pose, so it follows the hand in every
  keyed frame of that clip.
- **Sampling** per runtime counts: stand 4, walk 8, attack 4 (1/8/38/46 of 46), cast 4
  (1/26/51/76), hurt 2, die 4 (1/20/45/78 — the fall must reach the floor).

## 3. The six art fixes

1. **Camera/scale.** The shared scale is driven by the *stand silhouette span* (max over
   directions of the projected body bbox), not by the widest attack pose and not by the weapon.
   Attack/die never shrink the body. `stand_span = 1.991 u × 35.15 px/u = 69.98 px` → the packed
   atlas measures **66.6 px / 44.4 logical px** stand height (stock is 66 px / 44.0), and every
   stand direction passes the gate's 47-logical-px band.
   *Why not 66 px of body*: at the 30° camera a stride projects the front boot below the ground
   line, so the silhouette is ~7 % taller than head-to-sole. The gate (and the cell) measures the
   silhouette; fitting the body alone pushed stand cells to 73 px (48.7 logical) and failed.
2. **Lighting.** Key sun 5.2 (was 2.8–3.4 in earlier probes), rim 3.2, ambient 0.36, exposure
   −0.15 stops, `Standard` view transform, `film_transparent`, no ground shadows. Mean luma 39.6 %
   (Quaternius 26 %), peak 100 % vs 66 % on the Quaternius pass; the stock sheet also clips at
   100 %. The remaining pure-white pixels are the authored white sleeve texture (0.1–2.7 % of a
   stand cell), not metal highlight.
3. **Sword/staff placement.** Verified on all 16 directions (contact sheet), blade clears the
   body in stand/walk and reads as a swing in attack. Per-(clip, direction) pixel offsets keep a
   raised blade in one facing from pushing another facing's lunge through the cell bottom (max
   correction 1.6 px up on attack; 0 on stand).
4. **Hip strip** — see above; in-place.
5. **Mask classifies cloth.** `classify()` is colour-based (all three meshes share one material):
   skin first stays authored, then gilding → accent, then saturated red (hood/surcoat, shadowed
   folds included) → team, neutral greys → plate, warm mid-tones → team fallback.
6. **Even sampling** — see above; every direction of every clip is a distinct frame (`check-atlases`
   requires ≥2 hashes per direction).

## 4. Team colour

The knight's identity is the red hooded surcoat, so the team role is classified on *cloth*, not
skin: 39.2 % of the marked pixels in stand frames are team (stock 5.5 %, Quaternius 1.0 %).

Because the runtime multiplies a tint over the atlas pixel, red cloth under the navy team colour
would turn to mud. `pack-atlas.mjs --neutralize-team` therefore rewrites team-classified pixels to
their own luminance before packing: the painted folds survive, the runtime supplies the hue.
`--no-head-guard` is used for this art (the default head guard exists for the hand-authored head;
here it would protect the *hood* and split the coat red/navy). The face still stays authored
because the skin test runs first. All three mask channels are non-empty.

## 5. Comparison (measured from the packed atlases, stand frames)

| sheet | stand px | logical@64 | peak luma | mean luma | team % of mask |
|---|---|---|---|---|---|
| `hero` (hand-authored) | 66.0 | 44.0 | 100.0 | 20.6 | 5.5 |
| `hero-warrior` (Quaternius) | 53.2 | 35.5 | 66.0 | 26.0 | 1.0 |
| `hero-warrior-mixamo` (new) | **66.6** | **44.4** | **100.0** | **39.6** | **39.2** |

Three headline deltas vs the Quaternius pass: stand height **53.2 → 66.6 px (+25 %)**,
peak luma **66 % → 100 %** (stock 100 %), team cloth **1.0 % → 39.2 %**.

## 6. Wiring patch for `src/render.ts` (applied 2026-12-05)

`resolveHeroArtId()` used to return the hand-authored `'hero'`; the owner approved the switch to
the Mixamo atlas, so `resolveHeroArtId` now returns `heroArtForClassVariant(cls, 'hero-warrior-mixamo')`:

```diff
--- a/src/render.ts
+++ b/src/render.ts
@@ -20,0 +21,1 @@
+import { heroArtForClassVariant } from './sprites/units';
@@ -539,6 +540,3 @@
   private resolveHeroArtId(sim: Sim): UnitArt {
-    if (sim.hero?.cls === 1) return 'mage';
-    if (sim.hero?.cls === 2) return 'archer';
-    if (sim.hero?.cls === 3) return 'necromancer';
-    return 'hero';
+    return heroArtForClassVariant(sim.hero?.cls, 'hero-warrior-mixamo');
   }
```

(Swap the variant string for `'hero-warrior'` to ship the Quaternius render instead; both are
published.) The screenshots were taken by intercepting the `hero` atlas in Playwright, so they show
the shipped renderer pipeline drawing the new bytes without any source change.

## 7. Verification (all run in the worktree)

| command | result |
|---|---|
| `npm run check:atlases` | passed (contract, decoded pixels, border, RGB mask, provenance) |
| `npm run check:repo` | passed (4946 files) |
| `npx tsc --noEmit` | 0 errors |
| `npx tsc --noEmit -p tsconfig.sw.json` | 0 errors |
| `npx @biomejs/biome@2.6.8 lint` | 0 errors, warnings/infos unchanged from baseline |
| `npx vitest run tests/sprites.test.ts` | 20/20 (18 existing + 2 new) |
| `npx vitest run tests/art-packs.test.ts tests/art-wave3.test.ts` | 11/11 |

`npm run build` was not run.

## 8. Cost

Final pass: **416 frames in 7.4 min** (0.94 fps, 20 EEVEE samples, 2× downsample, 96 px cells).
Total iteration for this phase was ~41 min of Blender time over three full renders plus a dozen
single-frame probes; packing is ~12 s, the judge sheets ~3 s.

## 9. Honest verdict / open items

- **Good**: silhouette now matches the stock hero (66 px), the six clips read clearly in all 16
  directions, the coat is a real team layer instead of 1 % speckles, and the hand is genuinely
  holding the sword (bone parenting, no constraints).
- **Compromise**: body head-to-sole is 63 px, not 66, because a 30° camera projects the stride.
  Fitting the body alone violates the 47-logical-px gate in 5 of 16 directions.
- **Blocker / known artefact**: the authored white sleeve texture clips to 255 in the brightest
  rim; it is the only reason peak luma is 100 %. If a hard ≤90 % peak is required, lower
  `--exposure` to about −0.5, at the cost of a visibly darker hero (mean 39.6 % → ~33 %).
- The resting sword is edge-on in some facings (thin line) and broad in others; it is a flat
  Quaternius prop at 96 px, so this is expected without a second pose.
- `HERO_CLASS_ART` is still dead code in `render.ts` until the patch above is applied.

## 10. Reproduce

```powershell
$b = "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
& $b -b -P tools/render-mixamo.py -- `
  --character "D:\thornvael-assets\mixamo\character\Knight D Pelegrini.fbx" `
  --anims "stand=...\Idle.fbx,walk=...\Walking.fbx,attack=...\Sword And Shield Slash.fbx,cast=...\Standing 2H Magic Attack 04.fbx,hurt=...\Standing React Small From Front.fbx,die=...\Falling Forward Death.fbx" `
  --weapon "sword=...\Warrior_Sword.fbx|mixamorig:RightHand|0.26|stand,walk,attack,hurt,die|-0.2,-0.48,-0.85" `
  --weapon "staff=...\Wizard_Staff.fbx|mixamorig:RightHand|0.62|cast|0,-0.12,0.99" `
  --out tools/.render/hero-warrior-mixamo --cell 96 --scale 2 --dirs 16 `
  --frames "attack=1,8,38,46;die=1,20,45,78" --samples 20 `
  --sun 5.2 --rim 3.2 --ambient 0.36 --unit hero-warrior-mixamo
node tools/pack-atlas.mjs --in tools/.render/hero-warrior-mixamo --unit hero-warrior-mixamo --neutralize-team --no-head-guard
node tools/art-sheet.mjs
```

## 11. Plate-knight pass (2026-12-06)

The shipped atlas is now rendered from the Mixamo plate-armour character by **J Nordstrom** instead of *Knight D Pelegrini*
(907a189). Two pipeline fixes came out of it:

- **Bone namespace.** nim-v2 clips key `mixamorig2:` while the character rigs use
  `mixamorig:`, so ind_action() bound the action to a rig with no matching channels and
  every clip rendered as a T-pose. etarget_action_bones() re-points each f-curve by the name
  after the last colon, only when the match is unambiguous (520 channels per clip).
- **Palette luminance.** The palette pass maps a masked pixel to `max(r,g,b) x tint`, so the
  first pass (mean 60 vs 118 for the shipped knight) collapsed into a flat silhouette.
  Final lighting: `--sun 9 --rim 5 --ambient 0.9 --exposure 0.3` (mean 74.5).
  Metallic was left as authored: lowering it did not move the palette result.

Reproduce:

```powershell
& <blender> -b -P tools/render-mixamo.py -- `
  --character (Get-ChildItem "D:\thornvael-assets\mixamo\characters\*\*J Nordstrom.fbx") `
  --anims "stand=...\idle\Idle.fbx,walk=...\walk\Walking.fbx,attack=...\attack\Sword And Shield Slash.fbx,cast=...\cast\Standing 2H Magic Attack 04.fbx,hurt=...\hurt\Standing React Small From Front 02.fbx,die=...\die\Falling Back Death.fbx" `
  --weapon "sword=...\Warrior_Sword.fbx|mixamorig:RightHand|0.26|stand,walk,attack,hurt,die|-0.2,-0.48,-0.85" `
  --weapon "staff=...\Wizard_Staff.fbx|mixamorig:RightHand|0.62|cast|0,-0.12,0.99" `
  --out tools/.render/hero-warrior-mixamo --cell 96 --scale 2 --dirs 16 --frames "attack=1,8,38,46" `
  --samples 20 --sun 9 --rim 5 --ambient 0.9 --exposure 0.3 --unit hero-warrior-mixamo
node tools/pack-atlas.mjs --in tools/.render/hero-warrior-mixamo --unit hero-warrior-mixamo --neutralize-team --no-head-guard
node tools/art-sheet.mjs --out $env:TEMP\plate-knight-sheet
```
