# Spell icons (50) — from Ivan, 2026-12-21

50 runtime spells from public/data/spells.json order (Ivan, HEAD 9d1896a). Four 4x4 sheets; sheet 4 has 2 icons, 14 empty magenta cells skipped.
Sheets 1600x1600 magenta #FF00FF, cut into uniform 400x400
transparent PNGs. Names, sheet/cell, bbox and sha256 in manifest.json.
Visually contact-checked after cutting (dark background, no magenta halo).

Stored as base64 text in b64/ because the upload connector is UTF-8
only. Decode before wiring, then remove the .b64 files in the same
commit:

    python3 decode.py

Wiring: after slices A-F, with the rest of the new art. Register
this folder in the repo manifest/check:repo so CI can go green.
CI was already red before this upload; this does not claim green.
