# female-block-parry-4dir

Female hero block/parry, 4 directions (rows south/east/north/west), 4 frames:
raise guard -> absorb hit -> parry push -> recover. Cell 512x512, bottom anchor
(feet near bottom edge, bbox bottom 491-498). East/west are three-quarter front,
as generated. No weapon/armour/helmet/shield/boots/cloak in the sheet, for slot
compositing: the equipped shield is drawn over the raised arm in code and moves
with it frame by frame; all equipped gear stays visible during block.

MANDATORY RULE (Ivaylo, 2026-12-21 13:43): block/parry and Shield Bash are
active ONLY if a shield is really equipped - on the portrait AND on the sprite
in game. Without an equipped shield block/parry does not trigger and Shield
Bash is inactive/unavailable.

Files are base64 text in b64/*.b64 (connector uploads UTF-8 only). Run once:
    python public/art/sprites/female-block-parry-4dir/decode_sprites.py
16 transparent PNG: female-block-parry-{south,east,north,west}-01..04-trimmed.png
+ 4 GIF previews + contact sheet. manifest.json gives bbox in the original
512 cell - restore uniform frame and pivot before wiring, no per-frame rescale.

DeepSeek prompt: wire together with male block/parry when it arrives; shield
sparks are code-side. Muse owns visuals; what Muse does is removed from the
queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without
Ivaylo ordering. When wiring: live build, real screenshot/video in game,
targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest
BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
