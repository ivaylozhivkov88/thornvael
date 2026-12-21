# Blessing light (Muse, 2026-12-21)

16-frame one-shot effect for Blessing: golden/pale light descending in a cone from above, white feathers and sparkles, glowing ground ring. Empty middle - the hero stands there in game. No hero/body/corpse in the sheet, no reference used. Peak frame 6; frames 14-16 are practically empty as generated, so the effect fades out by itself - do not loop it.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/blessing-light/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `blessing-light-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512. Ground ring centre approx (256,460) in the cell. `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. One-shot ~110 ms/frame. Honest note: the light is pale pink-gold as generated (peak frame 6 is clearly golden); magenta background was keyed out with despill, 0 magenta pixels in the opaque area.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of Blessing in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
