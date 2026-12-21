# Sword attack sprites — 16 directions

Female + male, one attack keyframe per direction (sword strike, right hand),
clockwise from south in 22.5° sectors:
s, sse, se, ese, e, ene, ne, nne, n, nnw, nw, wnw, w, wsw, sw, ssw.

Files are base64 text in `b64/*.b64` (Muse GitHub connector uploads UTF-8 only).
Decode once:

    python public/art/sprites/sword-attack-16/decode_sprites.py

Sprites: `{female,male}-sword-attack-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png`
— 32 transparent PNGs. `manifest.json` gives bbox in the original 512x512 cell;
restore a uniform frame and pivot (center between feet) before wiring.

Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots
together; changing weapon never removes armor/helmet/shield/boots. This set is
the sword attack pose; carrying set is `public/art/sprites/sword-16/`.

Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless
Ivaylo orders. When wiring: live build, real screenshot, targeted tests,
commit + green CI/Deploy pair with run IDs, else honest BLOCKED. In the wiring
commit include the decoded PNGs and remove the .b64 files.

Known: SSE~S, NNE~N near duplicates, SSW almost frontal — Ivaylo decides on
regeneration, not DeepSeek.

## Prompt for DeepSeek

Thornvael: sword attack sprites in 16 directions (female + male) are in main,
public/art/sprites/sword-attack-16/. Read README.md there first, run
python public/art/sprites/sword-attack-16/decode_sprites.py once, 32 transparent
PNGs, angle sectors of 22.5 degrees clockwise from south, combine by slot,
do not jump RDY7 -> RDY8 -> Q10 -> TP1 unless Ivaylo orders.
