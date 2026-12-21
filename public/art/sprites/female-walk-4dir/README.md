# Female walk 4 directions (Muse, 2026-12-21)

Heroine walk cycle, 4 directions x 4 frames: rows south / east / north / west, frames left-foot contact -> passing -> right-foot contact -> passing, seamless loop (frame 4 back to frame 1), ~160 ms/frame in the GIF previews. No weapon, armour, helmet, shield, boots or cape in the sheet, for slot combining; in code everything equipped stays visible while walking and follows the body and its bob frame by frame. South/north frames are finer/subtler, east/west show a clear stride, as generated.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/female-walk-4dir/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures: 16 trimmed PNG (`female-walk-{south,east,north,west}-01..04-trimmed.png`), 4 GIF previews, 1 contact sheet. Original cell 512x512, feet near cell bottom (bbox bottom 500-504), bottom anchor; `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescaling. East/west rows are three-quarter front as generated, not full profile.

## Prompt for DeepSeek

```text
Thornvael: female walk 4dir is in main,
public/art/sprites/female-walk-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/female-walk-4dir/decode_sprites.py
16 transparent PNG: female-walk-{south,east,north,west}-01..04-trimmed.png,
rows south/east/north/west, frames left-foot contact -> passing ->
right-foot contact -> passing, seamless loop frame 4 -> frame 1,
cell 512x512, bottom anchor. manifest.json gives bbox in the original
cell - restore uniform frame and pivot before wiring, no per-frame
rescaling. South/north frames are finer, east/west show a clear stride,
as generated; east/west are three-quarter front, not full profile.
No weapon/armour/helmet/shield/boots/cape in the sheet, for slot
combining - in code everything equipped stays visible while walking
and follows the body and its bob frame by frame, nothing disappears.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of walking
in game (all 4 directions, equipped gear following the bob), targeted
tests, commit + green CI/Deploy pair with run IDs, otherwise honest
BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
```
