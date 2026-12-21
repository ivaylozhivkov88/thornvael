# Monster voices (16) — drafts from Ivan, 2026-12-21

Procedurally synthesized 1-2s creature voices, one per Act 1 enemy:
briar-hound, thorn-boar, gnoll, imp, skeleton, zombie, cinderling,
spore-matron, claw-viper, gloom-stag, fallen-shaman, quill-fiend,
rootbound, pale-burrower, mire-wisp, hollow-knight.
File names voice_<monster>.mp3, sha256 in manifest.json.

DRAFTS for Ivaylo approval — not final sound. Wiring only after
slices A-F and his approval, same as boss roars/SFX.

Stored as base64 text in b64/ because the upload connector is UTF-8
only. Decode before wiring, then remove the .b64 files in the same
commit:

    python3 decode.py
