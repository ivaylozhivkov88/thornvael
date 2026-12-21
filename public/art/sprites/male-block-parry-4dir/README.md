# male-block-parry-4dir

Male hero block/parry animation, 4 directions x 4 frames, cut by Muse
from Ivaylo's Gemini sheet `Gemini_Generated_Image_-_2026-12-21T134506.367.jpeg`
(magenta #FF00FF removed with despill).

Rows: south / east / north / west.
Frames: raise guard -> absorb hit -> parry push -> recover.
Cell 512x512, bottom anchor (feet near bottom edge, bbox bottom 490-500).
`manifest.json` gives each frame bbox in the original cell; restore a
uniform frame and pivot before wiring, no per-frame rescale.

Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only):
16 trimmed PNG `male-block-parry-{south,east,north,west}-01..04-trimmed.png`,
4 GIF previews, 1 contact JPG. Decode once:

    python public/art/sprites/male-block-parry-4dir/decode_sprites.py

## Mandatory shield rule (Ivaylo, 2026-12-21 13:43)

Block/parry and Shield Bash are active ONLY if a shield is really
equipped - shown both on the portrait and on the in-game sprite.
Without an equipped shield: block/parry never triggers and Shield Bash
is inactive/unavailable and cannot be used.

The shield is NOT drawn in this sheet on purpose: it is a slot item,
drawn in code over the raised forearm and moved frame by frame with it.
No weapon/armour/helmet/boots/cloak in the sheet either, for slot
combining - everything equipped stays visible during the block.
Shield sparks are code effects, not in the sprite.

Notes as generated: west row is back three-quarter, west frame 4 turns
more to the front; south parry arm stays bent (not fully extended).

## Prompt for DeepSeek

```text
Thornvael: male block/parry 4dir is in main,
public/art/sprites/male-block-parry-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/male-block-parry-4dir/decode_sprites.py
16 transparent PNG: male-block-parry-{south,east,north,west}-01..04-trimmed.png,
rows south/east/north/west, frames raise guard -> absorb hit ->
parry push -> recover, cell 512x512, bottom anchor. manifest.json gives
bbox in the original cell - restore uniform frame and pivot before
wiring, no per-frame rescale.
Wire together with female-block-parry-4dir. MANDATORY (Ivaylo 13:43):
block/parry and Shield Bash are active only if a shield is really
equipped, shown on the portrait AND on the in-game sprite; without a
shield block/parry never triggers and Shield Bash is inactive/
unavailable. The shield itself is a slot item drawn in code over the
raised forearm, moving frame by frame; sparks are code effects.
Everything equipped stays visible during the block.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of block in
game (with shield equipped, and proof it does not trigger without),
targeted tests, commit + green CI/Deploy pair with run IDs, otherwise
honest BLOCKED. In the wiring commit include decoded PNG and remove
.b64 files.
```
