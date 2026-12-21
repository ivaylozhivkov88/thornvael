# Item icons (48) — from Ivan, 2026-12-21

Three 4x4 sheets (1600x1600, magenta #FF00FF) cut into 48 uniform
400x400 transparent PNGs: 16 weapons, 16 armor/gear, 16 consumables.
Names and sha256 in manifest.json.

Stored as base64 text in b64/ because the upload connector is UTF-8
only. Decode before wiring, then remove the .b64 files in the same
commit:

    python3 decode.py

Wiring: after slices A-F, with the rest of the new art. Register
this folder in the repo manifest/check:repo so CI stays green.
