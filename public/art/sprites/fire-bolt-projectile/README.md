# fire-bolt-projectile

Fire bolt projectile, 16 frames, seamless loop, pointing right.
Source sheet 4x4 left-to-right, top-to-bottom, cell 512x512, centre
anchor. Files are base64 text in `b64/*.b64` (connector uploads UTF-8
only). Run once:

```text
python public/art/sprites/fire-bolt-projectile/decode_sprites.py
```

Decodes 16 transparent PNG `fire-bolt-01..16-trimmed.png`, the loop GIF
and the contact sheet. `manifest.json` gives each frame's bbox in the
original 512 cell — restore the uniform frame and pivot before wiring,
no per-frame rescale.

## Prompt for DeepSeek

```text
Thornvael: fire bolt projectile 16 is in main,
public/art/sprites/fire-bolt-projectile/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/fire-bolt-projectile/decode_sprites.py
16 transparent PNG fire-bolt-01..16-trimmed.png, 4x4 sheet order
left-to-right, top-to-bottom, seamless loop frame 16 -> frame 1,
cell 512x512, centre anchor, bolt points right. manifest.json gives
bbox in the original cell - restore uniform frame and pivot before
wiring, no per-frame rescale.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. The projectile points right; movement and
rotation are in code. Wire for Fire Bolt / Cinder Lance flight
instead of fireball_explosion during flight - the explosion stays
for the impact. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without
Ivaylo ordering. When wiring: live build, real screenshot/video of
Fire Bolt in flight in game, targeted tests, commit + green
CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the
wiring commit include decoded PNG and remove .b64 files.
```
