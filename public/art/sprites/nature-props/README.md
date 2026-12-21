# nature-props

16 nature props for the town and surroundings, cut from a 4x4 sheet
(source: Gemini_Generated_Image_52df5b5ca0cc82d0.jpeg), each cell one
object, transparent PNG, magenta #FF00FF removed with despill
(0 magenta pixels in the opaque part, contact sheet checked on a
dark background).

Objects in sheet order (left to right, top to bottom):
oak-tree, pine-tree, dead-tree, birch-tree, berry-bush, fern,
tall-grass, mushrooms, mossy-rock, rocks-pile, tree-stump,
fallen-log, bridge, reeds, wildflowers, bramble.

Files are base64 text in `b64/*.b64` (the connector uploads UTF-8
only). Run once:

```text
python public/art/sprites/nature-props/decode_sprites.py
```

That writes 16 trimmed PNG (`<name>-trimmed.png`) plus
`nature-props-contact.jpg` next to this README. `manifest.json`
gives each object's bbox in the original 512x512 cell.

## Prompt for DeepSeek

```text
Thornvael: nature props are in main,
public/art/sprites/nature-props/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/nature-props/decode_sprites.py
16 transparent trimmed PNG: oak-tree, pine-tree, dead-tree,
birch-tree, berry-bush, fern, tall-grass, mushrooms, mossy-rock,
rocks-pile, tree-stump, fallen-log, bridge, reeds, wildflowers,
bramble. manifest.json gives bbox in the original 512x512 cell -
restore uniform frame/pivot before wiring, no per-object rescale
that breaks relative scale (trees tall, grass/flowers low).
Muse owns the visuals; what Muse does is removed from the queue
and marked done by Muse. Wire the 16 nature props into the town
and surroundings (point 6 of the look addendum: richer terrain in
Thornwick Market and around it, no more flat grey ground / empty
squares). Bottom anchor at the base of each prop, scale relative
to the hero (hero clearly readable, trees taller than the hero,
bushes/grass below waist height). Do not jump the wiring slices
A-F order or RDY8 -> Q10 -> TP1 without Ivaylo ordering; this set
belongs with the slice A look fixes (points 4-6).
When wiring: live build, real screenshot of Thornwick Market and
surroundings with the props in place, targeted tests, commit +
green CI/Deploy pair with run IDs, otherwise honest BLOCKED.
In the wiring commit include decoded PNG and remove .b64 files.
```
