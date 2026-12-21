# Bolt projectile loop (Muse, 2026-12-21)

16-frame seamless loop of a flying crossbow bolt projectile, centred in the cell and pointing right in every frame. Visibly shorter, thicker and heavier than the arrow projectile, with a large iron head. No hero, no crossbow, no impact - movement and rotation toward the target are done in code; on hit play the impact effect (blunt-impact / arrow-pierce). This avoids a "double bolt": the bolt in the sprite hands is the pose, after firing this separate projectile flies.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/bolt-projectile/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `bolt-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, centre anchor, bolt pointing right on the horizontal centre line (tip x=473, centre y~256). `manifest.json` gives bbox in the original cell - restore uniform frame and centre pivot before wiring, no per-frame rescale. Loop 1->...->16->1 while flying (~80 ms/frame in the preview GIF). Honest note: in frames 5-6 the speed trail touches the left cell edge, as generated; the bolt itself is never cropped.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of the bolt in flight in game, targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
