# dagger-attack-4dir

4-direction dagger attack animation (female + male), complements the 16-direction sets, does not replace them.

- Rows/directions: south (s), east (e), north (n), west (w)
- Frames: 1 windup, 2 raise, 3 strike (thrust), 4 followthrough
- Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only). Run once:
  `python public/art/sprites/dagger-attack-4dir/decode_sprites.py`
- Sprites: `{female,male}-dagger-attack-{s,e,n,w}-{1,2,3,4}-trimmed.png` — 32 transparent PNG.
- Pick direction from 4 sectors of 90 degrees, play frames 1->2->3->4.
- `manifest.json` gives bbox in the original 512x512 cell — restore uniform frame and pivot (centre between feet) before wiring.
- Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots together; changing weapon does NOT remove armor/robe/helmet/shield/boots.
- Dagger also covers the needle. Carrying set pending (dagger-16 not yet supplied); 16-dir attack: `dagger-attack-16/`.
- Wait for the other 4-direction attacks. Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless Ivaylo orders it.
- When wiring: live build, real screenshot, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include the decoded PNG and remove the .b64 files.
