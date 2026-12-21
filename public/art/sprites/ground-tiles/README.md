# Ground tiles (Muse visuals)

16 ground textures for the town and surroundings, cut by Muse from
Ivaylo's Gemini sheet `Gemini_Generated_Image_7c9c25fc9f1718ef.jpeg`
(2048x2048, 4x4 grid, each cell 512x512). Unlike the sprite sheets,
these cells are FULL textures: no magenta background, no transparency.

Files are base64 text in `b64/*.b64` because the upload connector only
carries UTF-8. Run once:

```text
python public/art/sprites/ground-tiles/decode_sprites.py
```

Tiles in sheet order (left to right, top to bottom):

1. `cobblestone-worn.png`
2. `cobblestone-clean.png`
3. `cobblestone-moss.png`
4. `cobblestone-broken.png`
5. `dirt-road.png`
6. `dirt-ruts.png`
7. `dirt-muddy.png`
8. `gravel-path.png`
9. `grass-dark.png`
10. `grass-stones.png`
11. `grass-flowers.png`
12. `grass-dry.png`
13. `stone-slabs.png`
14. `wooden-planks.png`
15. `straw-floor.png`
16. `ash-ground.png`

Plus `ground-tiles-contact.jpg` (labeled contact sheet) and
`manifest.json` (cell positions, sizes, sha256, opposite-edge
difference per tile as a rough seamlessness hint).

Honest notes, as generated: the sheet textures bleed a little across
cell borders - most visibly `wooden-planks` has a stone strip on its
left edge. Opposite-edge differences in the manifest are moderate
(about 9-21 mean abs diff), so tiling seams may show on some tiles,
especially `straw-floor`, `grass-dry`, `gravel-path` and
`wooden-planks` top/bottom. Check in game and report honestly which
tiles do not repeat cleanly; mirror/offset tiling or a code blend is
acceptable if a seam shows, do not silently ship visible seams.

## Prompt for DeepSeek

```text
Thornvael: ground tiles 16 are in main,
public/art/sprites/ground-tiles/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/ground-tiles/decode_sprites.py
16 full-texture PNG 512x512, NO magenta, NO transparency:
cobblestone-worn/clean/moss/broken, dirt-road/ruts/muddy,
gravel-path, grass-dark/stones/flowers/dry, stone-slabs,
wooden-planks, straw-floor, ash-ground. manifest.json lists order,
cells, sha256 and opposite-edge differences.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Wire the tiles as town/surroundings ground so
the ground is not flat grey (addendum point 6): cobblestone/stone
slabs in Thornwick Market, dirt/gravel paths, grass variants outside,
planks/straw indoors/stable, ash in burned areas. Each cell is a full
texture meant to repeat - check the seamless edges IN GAME and report
honestly if a tile does not repeat cleanly (wooden-planks has a stone
strip on its left edge as generated; straw-floor, grass-dry and
gravel-path have the largest edge differences). Mirror/offset tiling
or a blend is fine if a seam shows.
When wiring: live build, real screenshot from Thornwick Market on the
new ground, targeted tests, commit + green CI/Deploy pair with run
IDs, otherwise honest BLOCKED. In the wiring commit include decoded
PNG and remove .b64 files.
```
