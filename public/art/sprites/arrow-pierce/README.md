# arrow-pierce flipbook 16 (Muse)

Single arrow pierce VFX for Bodkin Shot and Heartseeker, replacing the
bone_spear placeholder for those skills. Source sheet by Ivaylo (Gemini),
magenta #FF00FF keyed out with despill by Muse, 2026-12-21.

Files are base64 text in `b64/*.b64` because the Muse GitHub connector
uploads UTF-8 only. Run once:

    python public/art/sprites/arrow-pierce/decode_sprites.py

16 transparent PNG: `arrow-01..16-trimmed.png`, 4x4 flipbook, frames
left->right, top->bottom, cell 512x512. Arrow flies left->right along the
horizontal centre line, impact right of centre in frames 6-12; rotate the
whole clip toward the target in code. `manifest.json` gives bbox in the
original 512x512 cell - restore a uniform frame and pivot before wiring.
Note: frame 1 arrow enters cropped from the left edge and frame 5 trail
touches the left edge, as generated; that reads as entry/fastest frame.

Heartseeker: faster, brighter/larger trail (code tint/scale).
Muse owns the visual work; remove this from the queue and credit Muse.
When wiring: live build, real screenshot/video in game, targeted tests,
commit + green CI/Deploy pair with run IDs, otherwise honest BLOCKED.
In the wiring commit include the decoded PNG and remove the .b64 files.
