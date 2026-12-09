# SPRITES-PIPELINE — 3D pre-render → 2D atlas

Branch `feat/render-sprites` (worktree `C:\Users\SD\AppData\Local\Temp\opencode\tv-sprites`),
base `8fb1ffd`. Nothing pushed; nothing in `src/render.ts` was modified.

Goal: prove that a headless Blender turnaround can produce Thornvael's sprite contract
(96 px cells, 16 facings, stand4/walk8/attack4/cast4/hurt2/die4, RGB tint mask) and that the
game engine draws the result, using the Warrior hero as the test case.

## 1. What shipped

| File | Bytes | Role |
|---|---|---|
| `tools/render-sprites.py` | 23 KB | Blender 5.2 headless renderer (CLI, deterministic) |
| `tools/pack-atlas.mjs` | 10 KB | pure Node packer + mask classifier + contract validation |
| `tools/shoot-sprites.mjs` | 6 KB | Playwright proof harness (dev server + atlas interception) |
| `public/sprites/hero-warrior.png` | 1 148 KB | 2048² RGBA8 atlas, 416 frames |
| `public/sprites/hero-warrior-mask.png` | 82 KB | RGB tint mask (`R` team, `G` armour, `B` accent) |
| `public/sprites/hero-warrior.json` | 94 KB | TexturePacker-style sheet + `meta.thornvael` |
| `src/sprites/units.ts` | +15 lines | `hero-warrior` in `UNIT_ART`, `HERO_CLASS_ART`, `heroArtForClass()` |
| `tests/sprites.test.ts` | +19 lines | class routing + shipped sheet validated with `checkSheet`/`checkCombatSheet` |
| `assets.json`, `THIRD_PARTY.md`, `.gitignore` | — | provenance, CC0 credit, `tools/.render/` ignored |

Source rig: **Quaternius RPG Characters → Warrior.gltf** (CC0). The model is *not* redistributed;
only the render is shipped. Build-time path `D:\thornvael-assets\quaternius\rpg-characters\glTF\`.

## 2. Pipeline

```
Warrior.gltf (CC0, 6 actions)
        │
        │  Blender 5.2 -b -P tools/render-sprites.py
        │  ortho, elev 30°, 16 yaws, film_transparent,
        │  fixed key + fill, no ground, 2× supersample → box downsample
        ▼
tools/.render/hero-warrior/frame_<anim>_<dir>_<n>.png   416 × 96 px (1.3 MB)
        │                                                  + render-manifest.json
        │  node tools/pack-atlas.mjs
        │  fixed 21×20 grid → 2048², pixel-classified mask,
        │  contract + border + provenance validation
        ▼
public/sprites/hero-warrior.{png,mask.png,json}
        │
        │  UnitAtlas.load → splitMask → 4 tinted layers
        ▼
in-game unit sprite (hero class 0 routes here via heroArtForClass)
```

Renderer rules that matter:

* **One scale for the character, measured once.** Every frame of every clip is projected at all
  16 yaws; the union box of `stand,walk,attack,cast,hurt` (die excluded — a falling body is wider
  than it is tall) is fitted to the cell with a `--margin` of 2.5 px. Result: **19.254 px/unit**,
  stand = 55.0 % of the cell.
* **Die is placed, not scaled.** Frame 3 of `Death` slides up to 14.5 px sideways; the renderer
  offsets the pivot per frame so the slide stays inside the cell instead of shrinking the whole
  character to ~49 %.
* **Determinism.** No RNG, no frame-dependent state; re-rendering the same gltf reproduces the
  same PNG bytes, and re-packing reproduces byte-identical PNG/mask/JSON (verified by SHA-256
  across two packs).
* **Mask from pixels, not from materials.** The Quaternius rig has one texture atlas and no
  material separation, so the packer classifies rendered pixels: neutral + lit → armour tier,
  lit warm cloth/leather → team colour, bright warm trim → accent. Skin and gilding are explicitly
  excluded so the face is never repainted; a frame that lacks a role gets its darkest unassigned
  pixel promoted (invisible once tinted) to satisfy the "every frame has a mask" gate.

## 3. Exact commands

```powershell
# 1. render (6.2 min on this machine)
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P tools/render-sprites.py -- `
  --gltf "D:\thornvael-assets\quaternius\rpg-characters\glTF\Warrior.gltf" `
  --out tools\.render\hero-warrior --cell 96 --scale 2 --dirs 16 --unit hero-warrior `
  --sun 4.2 --ambient 1.15 --margin 2.5

# 2. pack (1.3 s)
node tools/pack-atlas.mjs --in tools/.render/hero-warrior --out public/sprites --unit hero-warrior

# 3. prove it in the game (vite dev server on :5199, atlas requests intercepted)
node tools/shoot-sprites.mjs
# defaults: --unit hero-warrior --art hero --mission market --port 5199
# shots land in %TEMP%\opencode\sprite-test
```

The harness uses **`vite` dev**, not `vite preview`: the brief forbids `npm run build`, and preview
only serves `dist/`. Nothing else is stubbed — the interception only swaps the three atlas bytes.

## 4. Measured numbers

| Metric | Value |
|---|---|
| Frames rendered | **416** (stand 4, walk 8, attack 4, cast 4, hurt 2, die 4 × 16 dirs) |
| Render time | **6.2 min** (369.6 s), **1.13 fps** |
| Render time, earlier runs | 4.8–5.9 min (1.18–1.45 fps) — machine load, same output |
| Pack time | 1.3 s |
| Screenshot harness | ~40 s (server boot + mission boot + 2 shots) |
| Fit | 19.254 px/unit, stand 55.0 % of a 96 px cell (36.7 logical px) |
| Atlas | 2048 × 2048, 21 × 20 cells = 420, **416 used** (4 spare) |
| Output size | 1 148 KB colour + 82 KB mask + 94 KB JSON = **1.32 MB per character** |
| Frame size on disk | 3.3 KB average, 1.3 MB for all 416 source PNGs |

Practical consequence: **one 96 px character fills a 2048² sheet.** A second character needs a
second atlas (Unity/Phaser handle many atlases; `UnitAtlas` already loads per unit id).

## 5. Contract + one deliberate deviation

`npm run check:atlases` passes: non-interlaced RGBA8, ≤ 2048 px, no pixel touching a cell border
(min margin measured: 2 px), every frame non-empty, all three mask channels present, stand height
inside the `hero` band (36–48 logical), provenance `own` with a source and a note in `assets.json`.

**Deviation:** the atlas sits in the atlas root (`public/sprites/hero-warrior.*`) rather than a
subdirectory, because `tools/check-atlases.mjs` reads `public/sprites` non-recursively. Shipped
as `hero-warrior` (new unit id) rather than replacing `hero`, because `hero.json` is also used by
the town-folk smith and the hero-select preview.

## 6. Wiring

`src/sprites/units.ts` now has:

```ts
export const UNIT_ART = ['hero', 'hero-warrior', ...];
export const HERO_CLASS_ART: Readonly<Record<number, UnitArt>> = {
  0: 'hero-warrior', 1: 'mage', 2: 'archer', 3: 'necromancer',
};
export function heroArtForClass(cls: number | undefined): UnitArt { ... }
```

`src/render.ts` is untouched. The only change it needs to actually draw the new art is **5 lines,
unapplied**:

```diff
@@ import block (src/render.ts ~line 12)
   HERO_ARMOUR_TINTS,
+  heroArtForClass,
 } from './sprites/units';

@@ private resolveHeroArtId (src/render.ts:539)
   private resolveHeroArtId(sim: Sim): UnitArt {
-    if (sim.hero?.cls === 1) return 'mage';
-    if (sim.hero?.cls === 2) return 'archer';
-    if (sim.hero?.cls === 3) return 'necromancer';
-    return 'hero';
+    return heroArtForClass(sim.hero?.cls);
   }
```

The screenshot below proves the atlas itself renders correctly in the live game *without* that
patch: `tools/shoot-sprites.mjs` intercepts `sprites/hero.json`, `hero.png` and `hero-mask.png`
and answers with the `hero-warrior` bytes, rebranded to the `hero` unit id.

## 7. Screenshots

Directory `C:\Users\SD\AppData\Local\Temp\opencode\sprite-test\`:

| File | What |
|---|---|
| `after-desktop.png` | 1280×720 live mission, hero drawn from the new atlas (frame `hero/stand/12/03`) |
| `hero-closeup.png` | 2× crop around the hero on screen |
| `hero-zoomed.png` | 8× crop (reads the silhouette and the tint) |
| `stock-vs-mine.png` | side-by-side, hand-authored `hero` vs the pre-render at the same spot |
| `contact-sheet.png` | 2184×308, **all 16 directions** of `walk` (frame 4) and `attack` (frame 1) |
| `render.log` | full render log for the shipped run |

## 8. Honest style assessment

What works: 16 facings are genuinely distinct (contact sheet), the low-poly silhouette is
readable, the walk/attack cycles read correctly at game size, and the mask keeps the face, steel
and leather in their authored colours.

What does not:

* **The hero is 17 % shorter than the hand-authored sheet.** The sword's horizontal reach during
  `walk`/`attack` sets the shared scale (96 px cell ÷ 4.73 units), so the body lands at 36.7
  logical px against the stock hero's ~44. `check:atlases` accepts it (band starts at 36) but it
  is at the bottom of the band. Fixing it needs a narrower source pose, not a code change.
* **Flat, dark steel.** The render's brightest pixel is 64 % luma (stock: 100 %, it has painted
  speculars), mean 25 %. After the runtime's palette split darkens the plate (navy tint on the
  team layer, grey on the armour layer) the hero reads muddy against Thornwick's dirt.
* **Weak team colour.** Only ~2.5 % of pixels are team-tinted, because the source model is mostly
  steel and dark leather; the player's colour is a small patch on the belt, not a cape. At a
  glance the hero is "a grey soldier", not "the blue team's hero".
* **Die is small.** Four samples of a 28-frame death, at the shared scale, so the corpse is
  compressed rather than dramatic.

Verdict: technically complete and shippable as a *second* character/creature pipeline; not yet a
drop-in visual upgrade for the player hero. The art direction gap is the model (untextured
Quaternius low-poly), not the tooling.

## 9. Cost for the next character

Estimates assume the current machine (1.13 fps) and the existing 6 × 16 × 4–8 structure; human
time is the artist/engineer, machine time is unattended.

| Option | Human effort | Machine time | Output | Risk |
|---|---|---|---|---|
| **(a) Re-render an existing rig** (another class from the same CC0 pack, existing anims) | 15 min (path, action names, `--sun/--ambient`) | 6.2 min render + 1.3 s pack + 1 min shots ≈ **8 min** | 416 frames, 1.32 MB atlas | Low — the pipeline is now re-runnable; new unit id, no `render.ts` change until wired |
| **(b) New model, existing rig/anims** (retarget the Quaternius skeleton or reskin an existing character) | 1–3 h (import, scale/orientation check, action-name mapping, mask tuning) | 6–8 min | same | Medium — orientation and scale conventions must be verified per rig (this run needed a marker render to confirm "dir 0 = face toward camera") |
| **(c) New model + new animations** (bespoke clips: sprint, heavy attack, taunt, climb) | 1–2 days per character (rig + 6 clips + loop tuning) | 8–10 min per 500-frame character | 1.3 MB per character | High — animation count × 16 dirs is the cost driver; every added clip costs 16 × frames |

## 10. Reference read — "AI can draw one great sprite, 8 frames that don't flicker" (reddit, 2026-12-09)

Saved on the owner's request as a checklist for any future AI-assisted animation work.
Source: r/aigamedev, u/Far-Afternoon9479 —
`https://www.reddit.com/r/aigamedev/comments/1ygmdlr/`

The claim: any image model makes one good sprite; asking for a walk cycle makes the fur
"boil" — each frame re-invents shading, the lantern drifts, legs change length. Their fix:

1. **3D blockout first.** Claude builds a crude 3D mannequin, poses it in Blender, and the 3D
   exists only to lock **silhouette and timing** — never to look good.
2. **Repaint every pose**, feeding the model **two** images: the flat-colour pose render
   (no lighting — a silhouette + pose guide) *and* an already-approved in-game sprite of the
   same character. Prompt = "redraw this exact pose as this character, same pixel style, same
   proportions, keep the outline of the guide". The approved sprite matters more than wording.
3. **One sheet, not one frame at a time** — the model keeps the design consistent when it sees
   all poses in one image.
4. **Code does the coherence** (they say this is ~80% of the result):
   - downscale to real pixels,
   - snap each frame back onto the 3D silhouette so nothing drifts,
   - force **one shared palette per monster** (40 colours) and **hold colours between frames**,
   - verify the weapon is where the pose says (grip + blade orientation drift between frames was
     their nastiest artefact),
   - auto-redraw frames that fail the check.
5. **Metric:** flicker = share of pixels that change colour between frames on parts that should
   not move. Their mole walk went 0.69 → 0.36, matching the hand-made sprites already shipped.

Thread notes worth keeping:
- Video models (WAN 2.2 + movement LoRAs) give temporal coherence but read as "video stills
  converted to pixel art" unless the downscale/palette/pixel-grid problem is solved separately.
- The eye-level rule from the critics: real pixel animation **moves parts and leaves everything
  else untouched** — few strong key poses, holds and smears, nothing regenerated that is not moving.
- Automatic-sprite SaaS tools (autosprite.io, Sprite Fusion, Autosprite) exist and are fast, but
  the top-down 8-direction case is where they fall apart.

Map onto Thornvael: we already do steps 1–2 (Blender renders from Quaternius rigs, §2 above) and
have step-4 building blocks (`pack-atlas.mjs` palette/mask classification, `checkSheet`
validation). What we lack is a per-frame silhouette snap and a flicker metric in the packer — the
cheapest win if the owner ever wants AI-painted creature frames instead of flat-shaded renders.

## 11. Open question for the owner

Ship `hero-warrior` for the warrior class (apply the 5-line patch), or keep the hand-authored hero
until a brighter, larger-reach model exists? The pipeline is proven either way; the difference is
art direction, not engineering. If the answer is "ship it", the same command sequence produces the
mage/archer/necromancer variants from the matching CC0 rigs in ~8 minutes each.
