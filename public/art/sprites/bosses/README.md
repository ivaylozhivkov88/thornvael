# Bosses — 12 boss sprites, new style (Muse visuals)

12 bosses that had no own atlas now have art in the new style:
arch-mage, arch-warden, captain-draven, elder-juggernaut,
ember-overlord, high-tide-oracle, inquisitor, ironclad-leviathan,
krag-ironhide, lady-selene, malakor, matriarch-voss.

Source sheet 4 columns x 3 rows, each cell resized to 512x512,
magenta #FF00FF keyed out with despill, 0 magenta pixels in the
opaque part of every boss, checked visually on a dark contact sheet
(bosses-contact.jpg). Files are base64 text in b64/*.b64 because the
connector uploads UTF-8 only. Run once:

    python public/art/sprites/bosses/decode_sprites.py

manifest.json gives each boss bbox in the original 512x512 cell and
the trimmed size. Restore uniform frame and bottom anchor at the
feet/base before wiring; no per-boss rescale that breaks relative
scale.

## Prompt for DeepSeek

```text
Thornvael: bosses are in main, public/art/sprites/bosses/.
Read README.md there first. Files are base64 text in b64/*.b64.
Run once: python public/art/sprites/bosses/decode_sprites.py
12 transparent trimmed PNG: arch-mage, arch-warden, captain-draven,
elder-juggernaut, ember-overlord, high-tide-oracle, inquisitor,
ironclad-leviathan, krag-ironhide, lady-selene, malakor,
matriarch-voss (each <name>-trimmed.png), original cell 512x512.
manifest.json gives bbox in the original cell - restore uniform
frame and bottom anchor at the feet/base before wiring, no per-boss
rescale that breaks relative scale.
Muse owns visuals; what Muse does is removed from the queue and
marked done by Muse. The 12 bosses without their own atlas now have
art in the new style: standing poses, larger scale than normal
enemies relative to the hero (boss clearly bigger and imposing,
hero still readable beside it). Animations come after slice A; do
not jump the wiring slices A-F order or RDY8 -> Q10 -> TP1 without
Ivaylo ordering.
When wiring: live build, real screenshot with a boss beside the hero
in game, targeted tests, commit + green CI/Deploy pair with run IDs,
otherwise honest BLOCKED. In the wiring commit include decoded PNG
and remove .b64 files.
```
