# Arrow volley flipbook (Muse, 2026-12-21)

16-frame VFX flipbook: volley of arrows raining diagonally (upper-left to lower-right) into an area, landing dust/splinters, then dissolving. Covers Volley of Reeds (replaces bone_spear placeholder).

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/arrow-volley/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `arrow-volley-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512. `manifest.json` gives bbox in the original cell - restore uniform frame and centre pivot before wiring. Note: frames 15-16 are near-empty in the generated sheet; animation effectively ends at frame 14. Peak frame 7 nearly touches cell edges (bbox x 2-490) but is not cropped.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of the effect in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
