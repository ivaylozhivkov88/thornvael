# Male walk 4dir (Muse, 2026-12-21)

Male hero walk cycle, 4 directions x 4 frames, seamless loop per direction
(~160 ms/frame in the preview GIFs; run = same cycle faster in code).
Rows south/east/north/west, columns: left-foot contact -> passing ->
right-foot contact -> passing, frame 4 loops into frame 1. Cell 512x512,
feet near the bottom of the cell (bbox bottom 500-504), bottom anchor,
head height stable with a slight natural bob.

Honest note, as generated: south/north frames are subtler (small leg
alternation toward/away from viewer), east/west show a clear stride.
Frames 1/3 and 2/4 are near-identical pairs, as generated.

No weapon/armor/helmet/shield/boots/cape in the sheet, for slot layering:
equipped items stay visible while walking and follow the body and its
bob frame by frame in code.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

```
python public/art/sprites/male-walk-4dir/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG
signatures. Frames: `male-walk-{south,east,north,west}-01..04-trimmed.png`
plus one GIF loop per direction and a contact sheet. `manifest.json`
gives bbox in the original 512x512 cell - restore uniform frame and
pivot before wiring, no per-frame rescale.

## Prompt for DeepSeek

```text
Thornvael: male walk 4dir is in main,
public/art/sprites/male-walk-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/male-walk-4dir/decode_sprites.py
16 transparent PNG male-walk-{south,east,north,west}-01..04-trimmed.png,
rows south/east/north/west, walk loop contact -> passing -> contact ->
passing, cell 512x512, bottom anchor. manifest.json bbox per frame -
restore uniform frame/pivot, no per-frame rescale. South/north frames
are subtler, east/west show a clear stride, as generated.
Wire together with female-walk-4dir: while moving the hero plays the
walk loop for his direction instead of sliding on the static carrying
pose; run is the same cycle faster. No weapon/armor/helmet/shield/
boots in the sheet, for slot layering - equipped items stay visible
while walking and follow the body and its bob frame by frame.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of walking
in game (all 4 directions, equipped items following the bob), targeted
tests, commit + green CI/Deploy pair with run IDs, otherwise honest
BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
```
