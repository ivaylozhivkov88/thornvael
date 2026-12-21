# Wind gust flipbook (Muse, 2026-12-21)

16-frame VFX flipbook: swirling wind vortex ring with empty centre, leaves and dust, counterclockwise. Covers Gale, Wind Ward, Gale Pin and Haste (Gale currently shows an electric field - wrong).

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/wind-gust/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `wind-gust-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, centre anchor, empty centre. `manifest.json` gives bbox in the original cell - restore uniform frame and centre pivot before wiring. Peak frame 7 (bbox x 34-479), no frame touches cell edges. Frame 1 is a single small streak left of centre; frames 15-16 are faint wisps, animation effectively ends around 14.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of the effect in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
