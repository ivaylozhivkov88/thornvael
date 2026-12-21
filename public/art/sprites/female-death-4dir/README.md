# female-death-4dir

Female hero death animation, 4 directions x 4 frames, sliced by Muse from Ivaylo's Gemini sheet (2026-12-21).
Rows: south / east / north / west. Frames: fatal hit -> knees -> falling -> lying still.
Last frame is the final pose: hold it, do NOT loop.
Cell 512x512, magenta #FF00FF removed with despill, transparent PNG.
No weapon/armor/helmet/shield/boots/cape in the sheet, for slot combining; keep armor/weapon visible in code during death if worn.
Final poses: south on back diagonal face up; east horizontal head left; north face down, back/braid to camera; west horizontal head right.
East/west are three-quarter front as generated. Lying frames are wide (bbox x up to ~496), nothing cropped.

Files are base64 text in b64/*.b64 (connector uploads UTF-8 only). Run once:
python public/art/sprites/female-death-4dir/decode_sprites.py
16 transparent PNG: female-death-{south,east,north,west}-01..04-trimmed.png
manifest.json gives bbox in the original cell - restore uniform frame and pivot before wiring, no per-frame rescale.

## Prompt for DeepSeek
Thornvael: female death 4dir is in main, public/art/sprites/female-death-4dir/. Read this README first.
Decode b64, wire death animation by hero facing, hold frame 4, no loop. Muse owns visuals; what Muse
does is removed from the queue and marked done by Muse. Wait for male death - Ivaylo gives it separately.
Do not jump RDY7 -> RDY8 -> Q10 -> TP1 without Ivaylo ordering. When wiring: live build, real
screenshot/video of death in game, targeted tests, commit + green CI/Deploy pair with run IDs,
otherwise honest BLOCKED. In the wiring commit include decoded PNG and remove .b64 files.
