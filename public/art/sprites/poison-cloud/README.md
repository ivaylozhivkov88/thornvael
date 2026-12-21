# Poison cloud (Muse, 2026-12-21)

16-frame looping lingering poison cloud: thick green gas ring with
bubbles and wisps, thinner empty centre where targets stand inside it.
The cloud breathes in the frames themselves - smaller/thinner at
frames 1 and 16, largest/densest around frames 7-9 - so wire it with a
uniform frame and pivot, NO per-frame rescale, or the breathing will
double up. Seamless loop, frame 16 flows back into frame 1. For the
Poison Cloud spell instead of the poison nova visual. No hero/enemy
baked in.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

```
python public/art/sprites/poison-cloud/decode_sprites.py
```

That writes the real PNG/GIF/JPG next to this README and verifies PNG
signatures. Frames: `poison-01..16-trimmed.png`, 4x4 sheet order
left-to-right, top-to-bottom, original cell 512x512, centre anchor.
`manifest.json` gives bbox in the original cell - restore uniform
frame and pivot before wiring. Loop ~140 ms/frame in the preview GIF.

Prompt for DeepSeek: Muse owns visuals; what Muse does is removed
from the queue and marked done by Muse. Do not jump RDY7 -> RDY8 ->
Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real
screenshot/video of Poison Cloud in game (lingering cloud loop, empty
centre, no nova burst), targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
