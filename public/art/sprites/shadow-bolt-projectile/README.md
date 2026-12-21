# Shadow bolt projectile loop 16 (Muse, 2026-12-21)

Flying shadow bolt projectile: seamless 16-frame flight loop.
The bolt stays centred in its 512x512 cell, horizontal, dark smoky core
pointing right with a cold violet-blue rim, shadow wisps streaming left;
only the smoke curls and sheds motes. Movement and rotation toward the
target are code-side. For the shadow bolt spells, replacing the
procedural shadow effect.

Files are base64 text in b64/*.b64 (connector uploads UTF-8 only).
Run once: python public/art/sprites/shadow-bolt-projectile/decode_sprites.py
16 transparent PNG: shadow-bolt-projectile-01..16-trimmed.png, 4x4 sheet
order left-to-right, top-to-bottom, original cell 512x512, centre anchor.
manifest.json gives bbox in the original cell - restore the uniform
frame and centre pivot before wiring, no per-frame rescale.
Core front x=460-464, longest tail x=53; nothing touches or is cropped
by the cell edges. Loop 1..16 -> 1, ~90 ms/frame. Magenta keyed with
despill preserving the dark core and violet-blue rim, 0 magenta pixels
in the opaque area, checked on a dark contact sheet.

## Prompt for DeepSeek

```text
Thornvael: shadow bolt projectile loop 16 is in main,
public/art/sprites/shadow-bolt-projectile/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/shadow-bolt-projectile/decode_sprites.py
16 transparent PNG: shadow-bolt-projectile-01..16-trimmed.png, 4x4 sheet
order left-to-right, top-to-bottom, original cell 512x512, centre anchor,
bolt horizontal pointing right, seamless flight loop ~90 ms/frame.
manifest.json gives bbox in the original cell - restore uniform frame
and centre pivot before wiring, no per-frame rescale.
Wire as the flying shadow bolt projectile for the shadow bolt spells,
replacing the procedural shadow effect; movement and rotation toward
the target are in code.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of the shadow
bolt in flight in game, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
```
