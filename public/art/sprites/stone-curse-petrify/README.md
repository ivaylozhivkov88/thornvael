# Stone Curse petrify (Muse, 2026-12-21)

16-frame one-shot petrification effect: dust bursts at the sides, a stone shell rises from both sides around the empty centre, closes over the top (frame 6 still has a hole, frame 7 sealed with glowing cracks) and settles into a solid rock mound. Frame 16 is the final pose - hold it while petrified, do NOT loop. No hero/body/corpse in the sheet; the target stands in the centre in game and the mound covers it. For Stone Curse (and Stone Skin visual if reused).

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/stone-curse-petrify/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `stone-curse-petrify-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, bottom-centre anchor (ground line near bottom of cell, bbox bottom 465-488). `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. One-shot ~110 ms/frame in the preview GIF, last frame held. Magenta removed with despill, 0 magenta pixels in the opaque part, no pink halo; dust kept warm grey as generated. Nothing touches the cell edges.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of petrification in game (target covered, frame 16 held, release when curse ends), targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
