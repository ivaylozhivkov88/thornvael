# Male hit/flinch 4 directions (Muse, 2026-12-21)

Hero takes a hit, 4 directions x 4 frames: rows south / east / north / west, frames impact -> peak recoil -> stagger -> recover (guard). No weapon, armour, helmet, shield, boots or cape in the sheet, for slot combining; keep armour and weapon visible during hit in code so they do not disappear. No enemy, blood or impact stars - hit flash is code. Same motion as female-hit-flinch-4dir.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/male-hit-flinch-4dir/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures: 16 trimmed PNG (`male-hit-flinch-{south,east,north,west}-01..04-trimmed.png`), 4 GIF previews, 1 contact sheet. Original cell 512x512, feet near cell bottom (bbox bottom 498-504), bottom anchor; `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescaling. East/west rows are three-quarter front as generated, not full profile.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of hit reaction in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
