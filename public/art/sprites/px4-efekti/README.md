# PX4 flipbook effects (fire, smoke, ice, explosion)

Supplied by Ivaylo 2026-12-21, sliced by Muse. Each effect is a 4x4 flipbook:
16 frames, 512x512 cells, read left to right, top to bottom. Magenta removed
with despill; transparent background.

Files are base64 text in `<effect>/b64/*.b64` because the Muse GitHub
connector uploads only UTF-8. Run once:

    python public/art/sprites/px4-efekti/decode_sprites.py

That writes the real PNG/GIF/JPG next to each `b64/` folder and verifies PNG
signatures. Frames: `<effect>-01-trimmed.png` .. `<effect>-16-trimmed.png`;
`manifest.json` gives each frame bbox in the original 512x512 cell - restore
the uniform frame and centre pivot before wiring. Note: smoke frames 15-16
are essentially empty in the generated sheet (1x1 transparent trimmed).
Fire frames are bottom-anchored (flame base), the others centre-anchored.
