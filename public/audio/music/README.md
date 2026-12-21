# Music (6) — from Ivan, 2026-12-21

Drafts for Ivaylo's approval, not final music. Wiring only after
approval and after slices A-F.

- menu-theme.mp3 — 75s
- town-thornwick.mp3 — 72s
- town-ravenwatch.mp3 — 78s
- combat-act1.mp3 — 72s
- dungeon-ambient.mp3 — 80s
- victory-sting.mp3 — 5s

Durations, bytes and sha256 in manifest.json.
Stored as base64 text in b64/ because the upload connector is UTF-8
only. Decode before wiring, then remove the .b64 files in the same
commit:

    python3 decode.py

Register this folder in the repo manifest/check:repo so CI can go
green. CI was already red before this upload; this does not claim green.
