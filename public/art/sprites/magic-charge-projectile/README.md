# magic-charge-projectile-loop-16 (Muse, 2026-12-21)

Separate flying magic charge projectile for Thornvael: 16-frame seamless
flight loop, cut from Ivaylo's Gemini sheet
`Gemini_Generated_Image_-_2026-12-21T134933.103.jpeg` (2048x2048, 4x4).
Magenta #FF00FF removed with despill; checked on dark background, no pink halo.

Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only).
Run once: `python public/art/sprites/magic-charge-projectile/decode_sprites.py`

- 16 transparent PNG: `magic-charge-01..16-trimmed.png`, read left to right,
  top to bottom. Cell 512x512; `manifest.json` gives each frame bbox in the
  original cell - restore a uniform frame and pivot before wiring, no
  per-frame rescale.
- Orb core sits at approx (290,259) in the cell in every frame (stable
  within ~5 px); energy trail streams left, flight direction is right.
  Code moves and rotates the projectile toward the target.
- Loop: compact orb -> grows/brighter, peak glow frame 6, settles to
  smallest frame 12, grows again, frame 16 back near frame 1. Suggested
  ~90 ms/frame while in flight.
- Colour is near-white / pale silver-blue on purpose: tint in code per
  magic school (fire orange, ice cyan, lightning yellow, poison green,
  necro). Do not bake one school colour into the sprite.
- No impact in the sprite: on hit, play the separate impact effect
  (PX4 / blunt-impact etc.), same as arrow/bolt projectiles.

## Prompt for DeepSeek (wiring)

```text
Thornvael: magic-charge projectile loop 16 is in main,
public/art/sprites/magic-charge-projectile/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/magic-charge-projectile/decode_sprites.py
16 transparent PNG magic-charge-01..16-trimmed.png, cell 512x512,
manifest.json bbox per frame - restore uniform frame/pivot, no per-frame
rescale. Orb core approx (290,259), trail left, flight right; code moves
and rotates it toward the target, loops ~90ms/frame in flight, tints per
magic school (near-white sprite on purpose). On hit play the separate
impact effect, no impact baked in. Wire together with arrow-projectile
and bolt-projectile. Muse owns visuals; what Muse does is removed from
the queue and marked done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1
without Ivaylo ordering. When wiring: live build, real screenshot/video
of a magic bolt in flight + tinted per school, targeted tests, commit +
green CI/Deploy pair with run IDs, otherwise honest BLOCKED. In the
wiring commit include decoded PNG and remove .b64 files.
```
