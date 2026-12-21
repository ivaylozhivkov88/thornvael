# Unique icons

16 unique legendary item icons sliced from a 4x4 sheet by Muse visuals.
Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only).
Run `python public/art/sprites/unique-icons/decode_sprites.py` once
to decode.

## Prompt for DeepSeek

```text
Thornvael: unique icons are in main,
public/art/sprites/unique-icons/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/unique-icons/decode_sprites.py
16 transparent PNG: caduceus, void-scepter, gilded-crown,
obsidian-maul, sun-shield, storm-mantle, earth-hammer,
primordial-crown, tempest-bow, prismatic-amulet, prismatic-ring,
shadow-boots, ironhide-amulet, ghost-treads, colossus-sword,
astral-signet (each <name>-trimmed.png), original cell 512x512.
manifest.json gives bbox in the original cell. Icons are centred
inventory icons - fit each into its inventory slot centred, uniform
slot size, no per-icon rescale that breaks relative readability.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. Wire the 16 unique icons into the inventory
for the matching unique items. Do not jump the wiring slices A-F
order or RDY8 -> Q10 -> TP1 without Ivaylo ordering.
When wiring: live build, real screenshot from the inventory with
the icons in place, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit
include decoded PNG and remove .b64 files.
```
