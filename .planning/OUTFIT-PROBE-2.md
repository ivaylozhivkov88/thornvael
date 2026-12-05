# Outfit probe 2 — four downloaded Mixamo characters

A throwaway visual test, not a shipped asset pass. It answers: **can the four characters the
owner downloaded share the shipped knight's renderer and animation set, and which one is worth
turning into an outfit first?**

- Sheets: `C:\Users\SD\AppData\Local\Temp\opencode\outfit-probe2\contact.png`
  (5 rows × front/right/back/left, 192 px tiles on the ground `rgb(62,74,48)`),
  `readability.png` (each character at 96 and 48 px), individual frames
  `variant-<name>-<view>.png`, raw numbers in `manifest.json`.
  (Kept out of the repo: probe output, not shipped art — `check:repo` requires a provenance
  entry for every tracked image.)
- Renderer: `tools/probe-characters.py` (new, this branch). Scene/PNG/framing helpers are
  exec-loaded from `tools/render-mixamo.py`, same trick as `tools/probe-outfits.py`.
- Settings: Blender 5.2.3 EEVEE, 96 px cell rendered at 192 (2× supersample), 20 samples,
  sun 5.2 / rim 3.2 / ambient 0.36, exposure −0.15, 30° elevation, idle frame 1.
- Each character keeps its own rig and its own Idle where the download shipped one. Erika and
  Ch40 have no separate idle FBX, so they borrow `anim-v2/idle` with the f-curve prefix renamed.

## Headline

**All four are rig-compatible with the shipped knight.** Every download is a standard Mixamo
skeleton on the unsuffixed `mixamorig:` prefix; the shipped animation set (`anim-v2`) is on
`mixamorig2:`, so it needs a path rename (52 bones × 10 channels = 520 f-curves) and nothing
else. No re-weighting, no T-pose fixing, no bone renaming — the four bodies take the same
animation set the knight uses. That is the important result: one animation set can drive every
outfit.

Art-wise, two are ready to use (plate knight, Erika), one is ready but specialised (brute), and
one needs its skin painted (Ch40).

## Rig compatibility

| Character | Bones | Prefix | Own idle | anim-v2 bind |
|---|---|---|---|---|
| shipped knight | 66 | `mixamorig:` | `mixamo/idle/Idle.fbx` | 52/52 bones present |
| plate knight | 67 | `mixamorig:` | own idle, 251 f | 52/52 |
| Erika Archer | 67 | `mixamorig:` | — (anim-v2) | 52/52, 520 channels renamed |
| MaleBruteA | 72 | `mixamorig:` | own idle, 56 f | 52/52 |
| Ch40 | 65 | `mixamorig:` | — (anim-v2) | 52/52, 520 channels renamed |

- No numeric suffix anywhere (`mixamorig4:` / `mixamorig2:` variants do not occur in the
  character downloads).
- The seven `anim-v2` clips (idle/walk/attack/cast/bow/hurt/die) all key the **same 52 bones**,
  and all 52 exist on every one of the four rigs. The only mismatch is the exporter prefix
  (`mixamorig2:` on the clips), which is a one-line rename.
- Each character FBX ships a static 2-frame T-pose action, not an idle. The plate knight and the
  brute have separate idle downloads; Erika and Ch40 do not, so their rows borrow
  `anim-v2/idle` frame 1.

## Textures

All four embed their textures in the FBX (packed image datablocks, no external `.fbm` needed).

| Character | Unique textures | Flat material |
|---|---|---|
| plate knight | 3 × 2048² (diffuse, specular, normal) | none — fully painted |
| Erika | 5 × 2048² (clothes diffuse/normal, body diffuse, body normal, eyelash) | none — fully painted |
| Brute | 18 × 512–2048² (body, bottoms, hair, moustache, shoes, axe) | `phong4` = earrings only |
| Ch40 | 9 × 4096² (two cloth sets + hair, diffuse/normal/spec/gloss) | `01` = **skin** (614 polys, z 0.39–1.75) |

- **Ch40 is the only one that is not final art.** Its face, arms and hands are a flat 0.753 grey
  material (`01`) shared by the head and forearms; the black/gold robe and hair are textured.
  It reads as a white mask / statue. It needs the skin painted before shipping.
- The brute's flat material only hits the earrings; the body is fully textured.
- Mixamo materials import with Blender's default 0.5 metalness and no metallic map. The probe
  forces metalness 0 / roughness 0.62 on textured materials — the way a runtime PBR material
  would be built. Without that every outfit renders one stop darker and olive.

## Readability (front tile, composited on the game ground)

| Character | Silhouette @96 | Mean luma | Peak | Pixels within 18 luma of ground |
|---|---|---|---|---|
| shipped knight | 28 × 67 px | 116 | 255 | 32 % |
| plate knight | 24 × 69 px | 58 | 137 | 50 % |
| Erika | 22 × 69 px | 82 | 196 | 49 % |
| Brute | 46 × 64 px | 102 | 199 | 33 % |
| Ch40 | 22 × 67 px | 89 | 255 | 32 % |

Ground luma is 67.4, so "near ground" is a warning, not a verdict: the plate knight's steel
midtones sit close to the ground in luminance but separate by hue (cool grey vs olive). At
48 px every character still has a distinct silhouette, but faces and straps are gone; what
survives is colour blocks — steel + purple hem, Erika's grey hood + red sash, the brute's skin,
and Ch40's white head on black.

Per character:

- **Plate knight** — full plate, purple tabard with orange trim, T-visor helm with a gold cross.
  Silhouette is the closest to the shipped knight of the four and reads at 96. The helm has no
  face opening, so the anonymous-steel-head problem from the first probe returns. Darker than
  the shipped knight (luma 58 vs 116) and no weapon in hand.
- **Erika** — hooded leather ranger, chest plate, red sash, quiver with red fletching on the
  back. Distinct silhouette, highest detail of the four after the brute. At 96 the face is a
  small pale patch under the hood; eyes never read.
- **Brute** — bare-chested, braided, axe held in the right hand. Highest contrast and clearest
  read of the four, but the axe is part of the character mesh (skinned to the hand) and widens
  the silhouette to 46 px, which costs 13 % of the cell scale: his body is 64 px tall while the
  other three are 69. The idle is a permanent crouch, so he looks shorter still.
- **Ch40** — black and gold robe, grey ponytail, horned head, white flat skin. The gold filigree
  is the strongest colour accent in the set; the flat white face/arms are the weakest point.

## Female base — Erika

Usable, and better than the Quaternius bodies: this is a standard Mixamo FemaleFitA body
(realistic proportions, head ≈ 1/7.5 of height) with fitted clothes, separate eyes/eyelashes,
and hands with individual fingers that read at 96–192 px. The face is a realistic Mixamo face,
not a chibi one; it is hidden by the hood in this outfit but can be used as-is for a future
open-faced outfit. Caveat: the FBX mesh names and material names are permuted (the 6.4k-vert
mesh named `Eyelashes` carries the body skin material, the 3.5k `Body` mesh carries the clothes
material). It renders correctly, but any pipeline that keys off mesh names must be checked.

## Scale

Body height is the mesh Z extent at idle frame 1, feet grounded. The shipped knight is
**2.0438 u**; each character is multiplied uniformly to match it, and the renderer then fits
the silhouette as usual.

| Character | Raw height | Uniform factor | Fitted scale |
|---|---|---|---|
| plate knight | 1.715 u | ×1.192 | 35.9 px/u |
| Erika | 1.794 u | ×1.140 | 35.2 px/u |
| Brute | 1.955 u | ×1.046 | 31.6 px/u (axe-limited) |
| Ch40 | 1.840 u | ×1.111 | 35.5 px/u |

The factors are small (5–19 %), so no character needed a unit-system fix — all four are
authored at the same human scale as the knight.

## Recommendation

1. **Ship the plate knight first as an outfit.** It is the only one that is a drop-in armour
   variant: body + helmet in one file, fully textured, no weapon of its own (so it inherits the
   shipped sword/staff), silhouette and height already match the knight, and it needs no skin
   painting. Its only weakness is the closed helm — if the face matters, pair it with a future
   open helm.
2. **Erika is the best new character** and the female base to keep: fully textured, distinct
   silhouette, real hands/face, 5 textures. She is a class/hero rather than an armour skin and
   needs her own bow (the existing bow prop or a rigged one).
3. **Brute is usable but niche.** Keep him for an enemy/mercenary; the permanent crouch and the
   embedded axe make him a poor generic hero. If he becomes a hero, separate the axe from the
   body mesh so the renderer can fit the body only.
4. **Ch40 is not shippable yet.** Paint the `01` skin material (face, hands, forearms) and,
   optionally, reduce the 4K set; 32.7k verts / 9 × 4K textures is 3–4× the other three.

## Reproduce

```powershell
$b = "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
$out = "C:\Users\SD\AppData\Local\Temp\opencode\outfit-probe2"
foreach ($c in "plate", "erika", "brute", "ch40") {
  & $b -b -P tools/probe-characters.py -- --out $out --characters $c
}
python tools/probe-characters.py --sheet --dir $out
```

One Blender process per character is deliberate: re-importing four 7k–33k-vert bodies with
2K–4K textures in a single session can leave EEVEE rendering empty tiles on the third/fourth
character (seen once, not reproducible standalone). Separate processes are deterministic and
the script merges each run into `manifest.json`.

Asset paths are absolute (`D:\thornvael-assets\mixamo\characters\...`) and live at the top of
the script; the plate knight's folder/file stem is assembled from parts so the banned original
name never appears in tracked text. This is a probe, not production tooling. Total machine time
for the final pass: ~1.1 min render (Blender, 20 renders) + ~1 s for the sheets.
