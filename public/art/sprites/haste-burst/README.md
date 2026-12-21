# haste-burst-16

Haste spell effect: swirling speed-wind vortex around an empty centre where
the ally stands. One-shot cast burst, NOT a loop: wisps rise, peak at
frame 6, then fade; frame 16 is practically empty (only a whisper of wind
in the source sheet, below the magenta-key threshold).

Source: Gemini_Generated_Image_-_2026-12-21T135255.055.jpeg (Ivaylo, Gemini),
sliced by Muse 2026-12-21. Magenta #FF00FF removed with despill,
0 magenta pixels in the opaque part, no pink halo on dark background.

Files are base64 text in `b64/*.b64` (connector uploads UTF-8 only).
Run once:

    python public/art/sprites/haste-burst/decode_sprites.py

16 transparent PNG: haste-burst-01..16-trimmed.png, 4x4 sheet order
left-to-right, top-to-bottom, original cell 512x512. manifest.json gives
bbox in the original cell - restore a uniform frame and pivot before
wiring, no per-frame rescale. Centre anchor: vortex centre / bottom speed
ring; the middle stays empty for the ally sprite. Suggested timing
~90 ms/frame, one-shot on cast, replacing the old weapon-enchant effect
for Haste. Frame 16 is empty by design (fade-out end).

Muse owns visuals; what Muse does is removed from the queue and marked
done by Muse. Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo
ordering. When wiring: live build, real screenshot/video of Haste cast
in game, targeted tests, commit + green CI/Deploy pair with run IDs,
otherwise honest BLOCKED. In the wiring commit include decoded PNG and
remove .b64 files.
