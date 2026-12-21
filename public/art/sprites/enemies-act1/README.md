# Enemies Act 1

16 Act 1 enemies in the new Thornvael style, standing poses for
scale/style check. Left/right animations come after slice A.
Source sheet: Gemini_Generated_Image_6c9a6b1dc5694cad.jpeg (4x4,
512x512 cells, magenta #FF00FF removed with despill, 0 magenta
pixels in the opaque part of every enemy).

Files are base64 text in `b64/*.b64` because the connector uploads
UTF-8 only. Decode once:

```text
python public/art/sprites/enemies-act1/decode_sprites.py
```

`manifest.json` gives each enemy's bbox in the original 512x512
cell; restore uniform frame and bottom anchor before wiring.

## Prompt for DeepSeek

```text
Thornvael: enemies Act 1 are in main,
public/art/sprites/enemies-act1/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/enemies-act1/decode_sprites.py
16 transparent PNG: briar-hound, thorn-boar, gnoll, imp, skeleton,
zombie, cinderling, spore-matron, claw-viper, gloom-stag,
fallen-shaman, quill-fiend, rootbound, pale-burrower, mire-wisp,
hollow-knight (each <name>-trimmed.png), original cell 512x512.
manifest.json gives bbox in the original cell - restore uniform
frame and bottom anchor at the feet/base before wiring, no
per-enemy rescale that breaks relative scale, one shared scale
relative to the hero.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. These are the 16 Act 1 enemies in the new
style, standing poses for scale/style check; left/right animations
come after slice A. Do not jump the wiring slices A-F order or
RDY8 -> Q10 -> TP1 without Ivaylo ordering.
When wiring: live build, real screenshot with enemies beside the
hero in game, targeted tests, commit + green CI/Deploy pair with
run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
```
