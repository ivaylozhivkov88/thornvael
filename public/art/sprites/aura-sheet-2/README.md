# Aura sheet 2 - animated aura rings (Muse, 2026-12-21)

4 auras x 4 loop frames each (row = aura, columns = frames 1-4, loop 1-2-3-4-1):
Holy Freeze (crystals grow/sparkle), Holy Shock (lightning arcs), Sanctuary (shield segments glow), Fanaticism (fast crimson streaks). Empty centre for the hero, ellipse seen slightly from above.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/aura-sheet-2/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `{holy-freeze,holy-shock,sanctuary,fanaticism}-01..04-trimmed.png`, original cell 512x512, centre anchor. `manifest.json` gives bbox in the original cell - restore uniform frame and centre pivot before wiring. Peak is frame 3 for all four; frame 4 settles back toward frame 1 for a smooth loop. No frame touches cell edges (widest bbox x 23-491).

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: loop frames under the hero with slight alpha pulse, live build, real screenshot/video in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
