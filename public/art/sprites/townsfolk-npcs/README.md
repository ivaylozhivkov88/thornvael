# Townsfolk NPCs (Muse, 2026-12-21)

16 town NPC sprites, one character per 512x512 cell, 4x4 sheet order
left-to-right, top-to-bottom: blacksmith, innkeeper, merchant, guard,
priest, herbalist, stable-boy, fisher, tailor, miner, baker, scribe,
hunter, grandmother, noble, beggar. Standing idle, facing the viewer,
full body, feet near the bottom of the cell (bbox bottom y=502-504,
see manifest.json). They replace the grey placeholder figures in town
(point 5 of the visual addendum, Ivaylo 21.12).

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

```
python public/art/sprites/townsfolk-npcs/decode_sprites.py
```

That writes the real PNG/JPG next to this README and verifies PNG
signatures. Files: `<name>-trimmed.png` for the 16 NPCs plus
`townsfolk-contact.jpg`. `manifest.json` gives each NPC's bbox in the
original 512x512 cell - restore uniform frame and bottom anchor at the
feet before wiring, no per-NPC rescale; NPCs share one scale relative
to the hero (heights 436-487 px in cell, grandmother/stable-boy
shorter as generated).

Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Wire together with Slice A / the visual addendum: town
NPCs use these sprites instead of grey placeholders, same scale
relative to the hero, bottom anchor at the feet. Do not jump
RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live
build, real screenshot from Thornwick Market with the NPCs in place,
targeted tests, commit + green CI/Deploy pair with run IDs, otherwise
honest BLOCKED. In the wiring commit include decoded PNG and remove
.b64 files.

Prompt for DeepSeek:

```text
Thornvael: townsfolk NPCs are in main,
public/art/sprites/townsfolk-npcs/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/townsfolk-npcs/decode_sprites.py
16 transparent PNG: blacksmith, innkeeper, merchant, guard, priest,
herbalist, stable-boy, fisher, tailor, miner, baker, scribe, hunter,
grandmother, noble, beggar (each <name>-trimmed.png), original cell
512x512. manifest.json gives bbox in the original cell - restore
uniform frame and bottom anchor at the feet before wiring, no
per-NPC rescale, one shared scale relative to the hero.
Wire as the town NPC sprites replacing the grey placeholder figures
in town (point 5 of the visual addendum). Muse owns visuals; what
Muse does is removed from the queue and marked done by Muse. Do not
jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring:
live build, real screenshot from Thornwick Market with NPCs in place
(no grey figures), targeted tests, commit + green CI/Deploy pair with
run IDs, otherwise honest BLOCKED. In the wiring commit include
decoded PNG and remove .b64 files.
```
