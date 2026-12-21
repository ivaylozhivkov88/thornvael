# Mace attack sprites — 16 directions

Female + male mace attack poses (Spiked Cudgel, right hand), 16 directions
clockwise from south: s, sse, se, ese, e, ene, ne, nne, n, nnw, nw, wnw, w,
wsw, sw, ssw. Files are base64 text in `b64/*.b64` because the Muse GitHub
connector uploads UTF-8 only. Decode once:

    python public/art/sprites/mace-attack-16/decode_sprites.py

Sprites: `{female,male}-mace-attack-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png`
— 32 transparent PNGs, one attack pose per direction, pick by angle in 16
sectors of 22.5 degrees. `manifest.json` gives bbox in the original 512x512
cell — restore a uniform frame and pivot (center between feet) before wiring.

Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots
at once; changing weapon does NOT remove armor/robe/helmet/shield/boots.
This set is the mace attack; the carrying set is `public/art/sprites/mace-16/`.

Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless
Ivaylo orders it. When wiring: live build, real screenshot, targeted tests,
commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the
wiring commit include the decoded PNGs and remove the .b64 files.

Known: SSE~S, NNE~N near-duplicates, SSW almost frontal — Ivaylo decides on
regeneration, not you.

## Prompt for DeepSeek

```text
Thornvael: mace attack sprites in 16 directions (female + male) are in main,
public/art/sprites/mace-attack-16/. Read README.md there first.
python public/art/sprites/mace-attack-16/decode_sprites.py
32 transparent PNGs by 16 sectors of 22.5 degrees, attack pose replaces the
carrying pose, combine by slot. Wait for the other attacks; do not wire
before RDY7 -> RDY8 -> Q10 -> TP1 unless Ivaylo orders it.
```
