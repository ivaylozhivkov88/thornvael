# Staff 16 directions (female + male)

Thornvael staff sprites (Oak Staff, upright in right hand), 16 directions per model. Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only.

Decode once:

```
python public/art/sprites/staff-16/decode_sprites.py
```

Sprites: `{female,male}-staff-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png` — 32 transparent PNGs, clockwise from south, 16 sectors of 22.5 degrees. `manifest.json` gives bbox in the original 512x512 cell; restore a uniform frame and pivot (center between feet) before wiring.

Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots simultaneously; changing weapon must NOT remove armor/robe/helmet/shield/boots. This set is only the staff weapon slot; sword, axe, bow, mace, crossbow, armor, helmet, shield, boots and robe are in `public/art/sprites/<set>-16/`.

Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless Ivaylo orders it. When wiring: live build, real screenshot, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNGs and remove `.b64` files.

Known: SSE~S, NNE~N near-duplicates, SSW almost frontal — Ivaylo decides on regeneration.

## Prompt for DeepSeek

```text
Thornvael: staff 16-dir sprites (female+male) are in main, public/art/sprites/staff-16/. Read README.md there first. Run: python public/art/sprites/staff-16/decode_sprites.py. Use 32 transparent PNGs by 16 sectors of 22.5 degrees, manifest bbox/pivot. Combine slots weapon+armor/robe+helmet+shield+boots; changing weapon must not remove other slots. Do not jump RDY7->RDY8->Q10->TP1 unless Ivaylo orders. Wiring needs live build, screenshot, tests, green CI/Deploy or honest BLOCKED.
```
