# Female cast 4dir (Muse, 2026-12-21)

Female hero spellcasting body animation, 4 directions x 4 frames.
Rows south/east/north/west; frames gather -> channel peak (both hands
raised high) -> release forward (arms thrust toward facing) -> recover
(ready guard). One-shot cast, no loop; hold/extend channel peak frame 2
if a spell channels longer. No spell effect baked in - the magic effect
is a separate layer played over this pose. East/west are three-quarter
front, as generated. Feet near the bottom of the cell (bbox bottom
496-502), bottom anchor; channel-peak hands reach y=18-26, nothing is
cropped by the cell.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

```
python public/art/sprites/female-cast-4dir/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG
signatures. 16 transparent PNG:
`female-cast-{south,east,north,west}-01..04-trimmed.png`, original cell
512x512. `manifest.json` gives bbox in the original cell - restore
uniform frame and pivot before wiring, no per-frame rescale.

## Prompt for DeepSeek

```text
Thornvael: female cast 4dir is in main,
public/art/sprites/female-cast-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/female-cast-4dir/decode_sprites.py
16 transparent PNG: female-cast-{south,east,north,west}-01..04-trimmed.png,
rows south/east/north/west, frames gather -> channel peak (hands high)
-> release forward -> recover, cell 512x512, bottom anchor.
manifest.json gives bbox in the original cell - restore uniform frame
and pivot before wiring, no per-frame rescale. East/west are
three-quarter front, as generated.
No weapon/armor/helmet/shield/boots in the sheet, for slot combining -
in code everything equipped stays visible while casting and must not
disappear. The spell effect is a separate layer played over this pose;
no effect is baked into the sprite. Muse owns visuals; what Muse does
is removed from the queue and marked done by Muse. Wait for male cast -
Ivaylo gives it separately. Do not jump RDY7 -> RDY8 -> Q10 -> TP1
without Ivaylo ordering. When wiring: live build, real screenshot/video
of casting in game, targeted tests, commit + green CI/Deploy pair with
run IDs, otherwise honest BLOCKED. In the wiring commit include decoded
PNG and remove .b64 files.
```
