# Mercenaries — 16 companion sprites

16 mercenary companions for Thornvael, cut by Muse from Ivaylo's
Gemini sheet (4x4, magenta #FF00FF keyed out with despill, 0 magenta
pixels in the opaque area, verified on a dark contact sheet).

Files are base64 text in `b64/*.b64` because the GitHub connector
uploads UTF-8 only. Decode once:

```text
python public/art/sprites/mercenaries/decode_sprites.py
```

Result: 16 transparent trimmed PNG — swordswoman, axeman, archer,
crossbowman, battle-mage, necromancer, rogue, spearman, crusader,
barbarian, druid, knight, assassin, warlock, ranger, veteran
(each `<name>-trimmed.png`) plus `mercenaries-contact.jpg`.
Original cell 512x512; `manifest.json` gives each bbox in the
original cell, trimmed size and sha256. Feet sit near the cell
bottom (bbox bottom y=497-502); heights 430-486 px as generated.

## Prompt for DeepSeek

```text
Thornvael: mercenaries are in main,
public/art/sprites/mercenaries/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/mercenaries/decode_sprites.py
16 transparent PNG: swordswoman, axeman, archer, crossbowman,
battle-mage, necromancer, rogue, spearman, crusader, barbarian,
druid, knight, assassin, warlock, ranger, veteran (each
<name>-trimmed.png), original cell 512x512. manifest.json gives
bbox in the original cell - restore uniform frame and bottom
anchor at the feet before wiring, no per-mercenary rescale, one
shared scale relative to the hero.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Wire as the 16 mercenary companion sprites
fighting beside the hero. Do not jump the wiring slices A-F order
or RDY8 -> Q10 -> TP1 without Ivaylo ordering.
When wiring: live build, real screenshot with mercenaries beside
the hero in game, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit
include decoded PNG and remove .b64 files.
```
