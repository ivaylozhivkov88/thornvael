# Crossbow attack — 4 directions, full motion (female + male)

4-direction attack animation complementing the 16-direction sets.
Rows: south, east, north, west. Columns (frames): 1 raise, 2 aim (stock to
shoulder), 3 fire (bolt loosed), 4 lower.
Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Decode once:

```
python public/art/sprites/crossbow-attack-4dir/decode_sprites.py
```

Sprites: `{female,male}-crossbow-attack-{s,e,n,w}-{1,2,3,4}-trimmed.png` —
32 transparent PNG (4 directions x 4 frames). Pick direction from 4 sectors
of 90 degrees, play frames 1->2->3->4. `manifest.json` gives bbox in the
original 512x512 cell — restore uniform frame and pivot (centre between
feet) before wiring; ground line is stable (bbox bottom 492-498).
Note: south/north aim/fire point sideways in the generated sheets;
east/west are clean profiles. Magenta removed with despill, no pink halo.

Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots
together; changing weapon does NOT remove armor/robe/helmet/shield/boots.
Carrying set: `public/art/sprites/crossbow-16/`; 16-dir attack:
`crossbow-attack-16/`. This set complements the 16-dir sets, does not
replace them. Wait for the other 4-direction attacks (staff, wand).
Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless
Ivaylo orders it. When wiring: live build, real screenshot, targeted tests,
commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED.
In the wiring commit include the decoded PNG and remove the .b64 files.
