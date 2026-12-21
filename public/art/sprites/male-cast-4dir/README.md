# male-cast-4dir

Male hero cast animation, 4 directions x 4 frames.
Rows: south / east / north / west.
Frames: gather -> channel peak (hands high) -> release forward -> recover.
Cell 512x512, bottom anchor (feet bbox bottom 496-502), magenta #FF00FF removed with despill.
Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only). Run once:

```text
python public/art/sprites/male-cast-4dir/decode_sprites.py
```

16 transparent PNG: `male-cast-{south,east,north,west}-01..04-trimmed.png`,
plus 4 direction GIF previews and a contact sheet JPG.
`manifest.json` gives each frame bbox in the original 512 cell - restore a
uniform frame and pivot before wiring, no per-frame rescale.

No weapon/armor/helmet/shield/boots in the sheet, for slot combining -
everything equipped stays visible during casting. The spell effect is a
separate layer drawn over this pose; no effect is baked into the sprite.

## Prompt for DeepSeek

```text
Thornvael: male cast 4dir is in main,
public/art/sprites/male-cast-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/male-cast-4dir/decode_sprites.py
16 transparent PNG: male-cast-{south,east,north,west}-01..04-trimmed.png,
rows south/east/north/west, frames gather -> channel peak (hands high) ->
release forward -> recover, cell 512x512, bottom anchor.
manifest.json gives bbox in the original cell - restore uniform frame and
pivot before wiring, no per-frame rescale.
Wire together with female-cast-4dir: on spell cast the hero plays the cast
animation for his facing; no weapon/armor/helmet/shield/boots in the sheet
for slot combining, everything equipped stays visible during casting; the
spell effect is a separate layer over the pose.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of casting in
game, targeted tests, commit + green CI/Deploy pair with run IDs,
otherwise honest BLOCKED. In the wiring commit include decoded PNG and
remove .b64 files.
```
