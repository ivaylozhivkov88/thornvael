# Dungeon props

16 dungeon/interior props sliced from a 4x4 sheet by Muse visuals.
Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only).
Run `python public/art/sprites/dungeon-props/decode_sprites.py` once
to decode. Note: the cage chains touch the top edge of their cell as
generated.

## Prompt for DeepSeek

```text
Thornvael: dungeon props are in main,
public/art/sprites/dungeon-props/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/dungeon-props/decode_sprites.py
16 transparent PNG: altar, sarcophagus, cage, wall-torch, bookshelf,
war-table, throne, portal, crystals, bones, treasure-chest,
spike-trap, alchemy-table, armor-stand, chains, statue (each
<name>-trimmed.png), original cell 512x512. manifest.json gives bbox
in the original cell - restore uniform frame/pivot, bottom anchor at
the prop base, scale relative to the hero (throne/portal/bookshelf
taller than hero, tables/chest lower), no per-prop rescale that
breaks relative scale. Note: the cage chains touch the top edge of
their cell as generated.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Wire the 16 dungeon/interior props into
dungeons and interiors so they read as real places, not empty maps.
Do not jump the wiring slices A-F order or RDY8 -> Q10 -> TP1
without Ivaylo ordering.
When wiring: live build, real screenshot from a dungeon/interior
with the props in place, targeted tests, commit + green CI/Deploy
pair with run IDs, otherwise honest BLOCKED. In the wiring commit
include decoded PNG and remove .b64 files.
```
