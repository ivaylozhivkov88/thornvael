# Wand attack sprites — 16 directions (female + male)

Attack pose (casting with a wand, wand flicked forward in the facing
direction, bright cyan spark at the tip) in 16 directions per model.
Sources: Gemini_Generated_Image__87.jpeg (male), __86.jpeg (female),
magenta #FF00FF chroma-key removed with despill.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads only UTF-8. Run once:

    python public/art/sprites/wand-attack-16/decode_sprites.py

Sprites: `{female,male}-wand-attack-{s,sse,se,ese,e,ene,ne,nne,n,nnw,nw,wnw,w,wsw,sw,ssw}-trimmed.png`
— 32 transparent PNGs, one attack pose per direction, clockwise from south,
pick by angle in 16 sectors of 22.5 degrees. Wand is in the right hand.
`manifest.json` gives the bbox in the original 512x512 cell — restore a
uniform frame and pivot (center between the feet) before wiring.

Slot combining (Ivaylo's rule): weapon + armor/robe + helmet + shield +
boots at the same time; changing weapon does NOT remove armor/robe/helmet/
shield/boots. This set is the wand attack; the carrying set is
`public/art/sprites/wand-16/`. Other attacks are in
`public/art/sprites/{sword,axe,mace,dagger,bow,crossbow,staff}-attack-16/`.

Do not jump the approved queue RDY7 -> RDY8 -> Q10 -> TP1 for wiring unless
Ivaylo orders it. When wiring: live build, real screenshot, targeted tests,
commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED.
Include the decoded PNGs in the wiring commit and remove the .b64 files.

Known: SSE~S, NNE~N near-duplicates, SSW almost frontal — Ivaylo decides on
regeneration, not you.
