# Ice storm (Muse, 2026-12-21)

16-frame looping effect: a ring of wind-blown snow, ice crystals and frost shards spiraling around an empty centre - targets stand inside it in game. No hero/body in the sheet, no reference used. For Ice Storm / Chain Frost / Brine Frost / Grave Chill, replacing the shared frost nova visual.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/ice-storm/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `ice-storm-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, centre anchor approx (256,266) in the cell. `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. Loop ~110 ms/frame.

Honest notes, as generated: the ring is nearly the same in every frame - the shards and snow shift slightly, so rotation reads as a slow churn, not a fast spin; frame 1 is a little smaller/higher than the rest, so the 16->1 loop step is the most visible one. A slight code rotation of the whole sprite can strengthen the spin if needed. There is a faint violet tint on some edges as generated; magenta background was keyed out with despill, 0 magenta pixels in the opaque area.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of Ice Storm in game (targets visible in the empty centre), targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
