# Summon portal (Muse, 2026-12-21)

16-frame one-shot necromantic summoning portal: crack of green light -> pale rune circle with rising bone fragments -> dark green/black mist portal opens, peak frame 8 -> holds open frames 9-11 -> sinks and thins -> frame 16 is a faint rune circle on the ground, held as the final frame. Do NOT loop it. The centre of the portal is empty/dark - the summoned creature appears there in game. No hero/creature/body in the sheet, no reference used. Honest notes: frame 2 is very faint and frames 15-16 are a faint rune circle, as generated; magenta background was keyed out with despill, 0 magenta pixels in the opaque area, checked visually on a dark contact sheet.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector uploads UTF-8 only. Run once:

```
python public/art/sprites/summon-portal/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG signatures.
Frames: `summon-portal-01..16-trimmed.png`, 4x4 sheet order left-to-right, top-to-bottom, original cell 512x512, bottom anchor at the rune circle (bbox bottom y~461-466, circle centre x~256). `manifest.json` gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale. One-shot ~110 ms/frame, frame 16 held.

## Prompt for DeepSeek

```text
Thornvael: summon portal 16 is in main,
public/art/sprites/summon-portal/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/summon-portal/decode_sprites.py
16 transparent PNG summon-portal-01..16-trimmed.png, 4x4 sheet order
left-to-right, top-to-bottom, original cell 512x512, bottom anchor at
the rune circle (bbox bottom y~461-466, centre x~256). manifest.json
gives bbox in the original cell - restore uniform frame and pivot
before wiring, no per-frame rescale.
One-shot ~110 ms/frame, do NOT loop: crack of green light, rune
circle with rising bones, portal opens peak frame 8, holds open,
sinks, frame 16 faint rune circle held as the final frame. Frame 2
is very faint as generated. The portal centre is empty/dark - the
summoned creature appears there; no creature is baked in.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without
Ivaylo ordering. When wiring: live build, real screenshot/video of
summoning in game, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
```
