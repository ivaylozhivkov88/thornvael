# slash-arc flipbook (Muse, 2026-12-21)

Melee slash arc VFX, 16 frames, 4x4 flipbook, cell 512x512, centre anchor.
Covers Cleave Arc, Hamstring Cut, Sunder Plate, Executioner's Blow
(differentiate in code by size/colour/speed). Replaces the wrong bone_spear
clip for those skills. No character/hand/weapon in the effect — the weapon
is in the hero attack sprites. Sweep runs upper-left to lower-right; rotate
the quad to the attack direction in code.

Source sheet: Gemini_Generated_Image_-_2026-12-21T131925.741.jpeg (Ivaylo, Gemini).
Magenta #FF00FF removed with despill.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

    python public/art/sprites/slash-arc/decode_sprites.py

That writes the real PNG/GIF/JPG next to this README and verifies PNG
signatures: `slash-arc-01..16-trimmed.png`, `slash-arc-flipbook-16.gif`,
`slash-arc-contact.jpg`. `manifest.json` gives each frame bbox in the
original 512x512 cell — restore a uniform frame and centre pivot before
wiring. In the wiring commit include the decoded PNG and remove the .b64
files. Muse owns the visual work; remove from the queue and mark done by
Muse. Live build + real screenshot/video + targeted tests + green CI/Deploy
pair with run IDs, otherwise honest BLOCKED.
