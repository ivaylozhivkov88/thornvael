# Act 3 props — citadel and coast

16 transparent PNG props (citadel and coast): banner-pole, iron-gate,
ballista, catapult, war-drums, shield-rack, lighthouse, dock,
fishing-boat, ship-wreck, barrels-nets, anchor, cliff-rocks,
seagull-nest, harbor-crane, pier-lamp. Original cell 512x512,
manifest.json gives bbox in the original cell. Files are base64 text
in b64/*.b64 (connector uploads UTF-8 only). Run once:

python public/art/sprites/props-act3/decode_sprites.py

Note: ship-wreck has a slight pink tint on its left edge as generated.

## Prompt for DeepSeek

```text
Thornvael: Act 3 props are in main,
public/art/sprites/props-act3/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/props-act3/decode_sprites.py
16 transparent PNG: banner-pole, iron-gate, ballista, catapult,
war-drums, shield-rack, lighthouse, dock, fishing-boat, ship-wreck,
barrels-nets, anchor, cliff-rocks, seagull-nest, harbor-crane,
pier-lamp (each <name>-trimmed.png), original cell 512x512.
manifest.json gives bbox in the original cell - restore uniform
frame/pivot, bottom anchor at the prop base, scale relative to the
hero (lighthouse/iron-gate/ballista/catapult bigger than hero,
drums/barrels/lamp lower), no per-prop rescale that breaks relative
scale. Note: ship-wreck has a slight pink tint on its left edge as
generated.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Wire the 16 citadel/coast props into Act 3
zones so they read as real places, not empty maps. Do not jump the
wiring slices A-F order or RDY8 -> Q10 -> TP1 without Ivaylo
ordering.
When wiring: live build, real screenshot from an Act 3 citadel/coast
zone with the props in place, targeted tests, commit + green
CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the wiring
commit include decoded PNG and remove .b64 files.
```
