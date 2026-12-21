# Crossbow attack sprites — 16 directions (female + male)

Attack pose (crossbow shot, two hands, stock at shoulder, one loaded bolt,
barrel pointing in the facing direction) in 16 directions per model.
Sources: Gemini_Generated_Image__83.jpeg (male), __82.jpeg (female),
magenta #FF00FF chroma-key removed with despill.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads only UTF-8. Run once:

    python public/art/sprites/crossbow-attack-16/decode_sprites.py

Sprites: `{female,male}-crossbow-attack-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png`
— 32 transparent PNGs, one attack pose per direction, clockwise from south,
pick by angle in 16 sectors of 22.5 degrees. `manifest.json` gives the bbox
in the original 512x512 cell — restore a uniform frame and pivot (center
between the feet) before wiring.

Slot combining (Ivaylo's rule): weapon + armor/robe + helmet + shield +
boots at the same time; changing weapon does NOT remove armor/robe/helmet/
shield/boots. This set is the crossbow attack; the carrying set is
`public/art/sprites/crossbow-16/`.

Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless
Ivaylo orders it. When wiring: live build, real screenshot, targeted tests,
commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED.
Include the decoded PNGs in the wiring commit and remove the .b64 files.

Known: SSE~S, NNE~N near-duplicates, SSW almost frontal — Ivaylo decides on
regeneration, not you.
