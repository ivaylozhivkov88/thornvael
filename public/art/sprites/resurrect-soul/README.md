# Resurrect soul effect (Muse)

One-shot Resurrect effect, 4x4 sheet = 16 frames, cell 512x512.
Soul/light rises upward from a ground ring; visibly stronger than Blessing.
Peak frame 6 (beams touch the top edge of the cell, as generated).
Frames 14-15 are only faint sparkles and frame 16 is empty, as generated -
the effect effectively ends around frame 13. GIF loops only for preview;
in game play once, do not loop.

Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only).
Run once:

    python public/art/sprites/resurrect-soul/decode_sprites.py

16 transparent PNG: resurrect-soul-01..16-trimmed.png, sheet order
left-to-right, top-to-bottom. manifest.json gives bbox in the original
512 cell - restore uniform frame and pivot before wiring, no per-frame
rescale. Ground ring near the bottom of the cell (bbox bottom ~473-493),
centre x=256; anchor the ring at the hero's feet, hero stands in the
empty middle. Magenta keyed with despill; translucent gold beams were
colour-corrected away from pink.

## Prompt for DeepSeek

```text
Thornvael: resurrect-soul effect is in main,
public/art/sprites/resurrect-soul/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/resurrect-soul/decode_sprites.py
16 transparent PNG resurrect-soul-01..16-trimmed.png, cell 512x512,
manifest.json bbox per frame - restore uniform frame/pivot, no per-frame
rescale. One-shot, no loop, ~110 ms/frame; peak frame 6, frames 14-16
nearly empty as generated. Ground ring anchored at the hero's feet,
soul/light rises around the hero; stronger than Blessing.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of Resurrect
in game, targeted tests, commit + green CI/Deploy pair with run IDs,
otherwise honest BLOCKED. In the wiring commit include decoded PNG and
remove .b64 files.
```
