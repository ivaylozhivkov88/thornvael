# Arrow projectile loop 16 (Muse, 2026-12-21)

Flying arrow projectile for the bow: seamless 16-frame flight loop.
The arrow stays centred in its 512x512 cell, horizontal, steel head
pointing right, feather fletching left; only the white air trail and
feathers animate. Movement and rotation toward the target are code-side.
This is the flying projectile only - impact is arrow-pierce, so there
is no double arrow: pose arrow in hands, this in flight, pierce on hit.

Files are base64 text in b64/*.b64 (connector uploads UTF-8 only).
Run once: python public/art/sprites/arrow-projectile/decode_sprites.py
16 transparent PNG: arrow-projectile-01..16-trimmed.png, 4x4 sheet order
left-to-right, top-to-bottom, original cell 512x512, centre anchor.
manifest.json gives bbox in the original cell - restore the uniform
frame and centre pivot before wiring, no per-frame rescale.
Tip x=483 in every frame; longest trail frame 6 reaches x=7; nothing
touches or is cropped by the cell edges. Loop 1..16 -> 1, ~90 ms/frame.

Covers bow shots: normal shot, Bodkin Shot, Heartseeker, Barbed Volley,
Piercing Longshot (differentiate in code by speed/tint/trail scale).

## Prompt for DeepSeek

```text
Thornvael: arrow projectile loop 16 is in main,
public/art/sprites/arrow-projectile/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/arrow-projectile/decode_sprites.py
16 transparent PNG: arrow-projectile-01..16-trimmed.png, 4x4 sheet order
left-to-right, top-to-bottom, original cell 512x512, centre anchor,
arrow horizontal pointing right, seamless flight loop ~90 ms/frame.
manifest.json gives bbox in the original cell - restore uniform frame
and centre pivot before wiring, no per-frame rescale. Tip x=483 in
every frame, longest trail frame 6 x=7, nothing cropped.
Wire as the flying bow projectile (normal shot, Bodkin Shot,
Heartseeker, Barbed Volley, Piercing Longshot), rotated toward the
target in code; impact stays arrow-pierce, no double arrow.
Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of the arrow
in flight in game, targeted tests, commit + green CI/Deploy pair with
run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
```
