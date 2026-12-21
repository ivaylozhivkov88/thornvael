# Aura animations sheet 4 (Muse, 2026-12-21)

4-frame loop aura rings, one aura per row of the source sheet: Vigor (leaves swirl), Redemption (feather soul wisps rise), Salvation (sun rays rotate/pulse), Concentration (diamond focus marks, inward pulse). Empty centre for the hero, ellipse seen slightly from above.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/aura-anim-4/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures: 16 trimmed PNG (`{vigor,redemption,salvation,concentration}-01..04-trimmed.png`), 4 loop GIF previews, 1 contact sheet. Original cell 512x512, centre anchor; `manifest.json` gives bbox in the original cell - restore uniform frame and centre pivot before wiring. Loop frames 1-2-3-4 while the aura is active (peak is frame 3); code may add slight alpha pulsing.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of the aura in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
