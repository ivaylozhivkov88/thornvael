# blunt-impact flipbook (Muse, 2026-12-21)

Blunt impact / shockwave VFX, 16 frames, 4x4 flipbook, cell 512x512,
centre anchor. Covers Shield Bash and Whirlwind Maul (differentiate in
code by size/colour/speed). Replaces the wrong bone_spear clip for those
skills. No character/weapon in the effect. Dust ring with sparks, hollow
centre as generated; peak frame 7, then dust shreds dissipate.

Source sheet: Gemini_Generated_Image_-_2026-12-21T132003.540.jpeg (Ivaylo, Gemini).
Magenta #FF00FF removed with despill; no pink halo on dark background.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

    python public/art/sprites/blunt-impact/decode_sprites.py

That writes the real PNG/GIF/JPG next to this README and verifies PNG
signatures: `blunt-impact-01..16-trimmed.png`,
`blunt-impact-flipbook-16.gif`, `blunt-impact-contact.jpg`.
`manifest.json` gives each frame bbox in the original 512x512 cell -
restore a uniform frame and centre pivot before wiring. In the wiring
commit include the decoded PNG and remove the .b64 files. Muse owns the
visual work; remove from the queue and mark done by Muse. Live build +
real screenshot/video + targeted tests + green CI/Deploy pair with run
IDs, otherwise honest BLOCKED.
