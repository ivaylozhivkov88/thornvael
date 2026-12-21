# Axe attack — 4 directions, full swing animation

Female + male, 4 directions (south, east, north, west) x 4 animation frames
(1 windup, 2 raise overhead, 3 strike, 4 followthrough). This complements the
16-direction static attack set; nothing is removed.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads
only UTF-8. Run once:

```text
python public/art/sprites/axe-attack-4dir/decode_sprites.py
```

That writes the real PNG/GIF/JPG files next to this README and checks PNG
signatures. Sprites:
`{female,male}-axe-attack-{s,e,n,w}-{1,2,3,4}-trimmed.png` (32 transparent PNG).
`manifest.json` gives bbox in the original 512x512 cell — restore a uniform
frame and pivot (centre between the feet) before wiring. Direction previews:
`{female,male}-axe-attack-4dir-{s,e,n,w}.gif`.

## Prompt for DeepSeek

```text
Thornvael: 4-direction axe attack animation (female + male) is in main,
public/art/sprites/axe-attack-4dir/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/axe-attack-4dir/decode_sprites.py
32 transparent PNG: {female,male}-axe-attack-{s,e,n,w}-{1,2,3,4}-trimmed.png
Rows/directions south, east, north, west; frames 1 windup, 2 raise overhead,
3 strike, 4 followthrough. Pick direction from 4 sectors of 90 degrees,
play frames 1->2->3->4. manifest.json gives bbox in the original 512x512
cell - restore uniform frame and pivot (centre between feet) before wiring.
Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots
together; changing weapon does NOT remove armor/robe/helmet/shield/boots.
Carrying set: public/art/sprites/axe-16/; 16-dir attack: axe-attack-16/.
Wait for the other 4-direction attacks. Do not jump the approved queue
RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless Ivaylo orders it. When wiring:
live build, real screenshot, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit include the
decoded PNG and remove the .b64 files.
```
