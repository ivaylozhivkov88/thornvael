# dagger-16 — carrying dagger, 16 directions (female + male)

The last missing carrying set. Files are base64 text in `b64/*.b64` because the
Muse GitHub connector uploads only UTF-8. Run once:

    python public/art/sprites/dagger-16/decode_sprites.py

32 transparent PNG: {female,male}-dagger-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png
Directions in sheet order: s, sse, se, ese, e, ene, ne, nne, n, nnw, nw, wnw, w, wsw, sw, ssw.
manifest.json gives bbox in the original 512x512 cell — restore uniform frame
and pivot (centre between feet) before wiring; ground line stable (bbox bottom 484-498).
Dagger in the character's right hand, walking/carrying pose, no armor/helmet/shield/boots.
Slot combining (Ivaylo rule): weapon + armor/robe + helmet + shield + boots together;
changing weapon does NOT remove armor/robe/helmet/shield/boots.
Attack sets: dagger-attack-16/ and dagger-attack-4dir/.
In the wiring commit include the decoded PNG and remove the .b64 files.
