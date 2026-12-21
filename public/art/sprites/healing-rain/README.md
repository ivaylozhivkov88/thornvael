# Healing Rain loop (Muse, 2026-12-21)

16-frame seamless loop zone effect for Healing Rain: pale cyan healing rain falling in a cylinder with golden sparkles and a glowing ground ring. Empty centre - the hero/enemy stands there in game. No hero/body/corpse in the sheet, no reference used.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/healing-rain/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `healing-rain-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512. Ground ring centre approx (256,455) in the cell, bottom-anchored zone effect. `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. Loop 1->...->16->1 while the zone is active (~110 ms/frame in the preview GIF): rain builds up, peak frame 6, fades to near-empty frame 12, builds again. Honest note: frames 1 and 12 are very faint as generated; the ground ring there is barely visible.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of Healing Rain in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
