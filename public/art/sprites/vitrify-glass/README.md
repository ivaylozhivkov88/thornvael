# Vitrify glass (Muse, 2026-12-21)

16-frame one-shot vitrification effect: orange cracks flare on the ground, a molten shell rises around the target, peak heat at frame 6, then the cracks cool and the shell hardens into pale glass/stone. Frame 16 is the final held pose - hold it while the target stays vitrified, do not loop. No body/corpse and no meteor baked in; the empty centre is where the hero/enemy stands in game. Replaces the old meteor visual for Vitrify.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/vitrify-glass/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `vitrify-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, bottom anchor (base y~488-498). `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. One-shot ~110 ms/frame in the preview GIF, last frame held. Honest note: frames 13-16 are nearly identical, as generated - that is the cooled final shell.

Muse owns visuals; what Muse does is removed from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real screenshot/video of Vitrify in game (no meteor), targeted tests, commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
