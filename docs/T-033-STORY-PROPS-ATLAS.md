# T-033 — Act I story props atlas

Packs the 11 approved Act I story props (T-030, approved by Ivan 12.12) from `gemini-delivery/props-story/` into one shipped atlas with provenance.

## Atlas

- `public/props-story/props-story.png` + `public/props-story/props-story.json` — 468×352, 11 frames, deterministic shelf pack (4 px padding, max width 512, anchor `0.5 / 0.9`), built by `node tools/pack-story-props.mjs`.
- Approved 11: `cairn`, `bone-totem`, `vault`, `ledger`, `granary`, `kiln`, `weir`, `tithe-vault`, `boundary-obelisk`, `portcullis`, `well`.
- **T-041 follow-up:** the same atlas now also carries `strongbox`, `beacon`, `lantern`, `mill` (15 frames total, 488×468, 180 569 bytes); the 11-frame commit was `393cab8`.
- Not included (not in T-033/T-041): `cave-mouth`, `dungeon-door`, `signpost`.

## Provenance

- `assets.json` got two new rows (`public/props-story/props-story.png`, `public/props-story/props-story.json`) inserted right after the `props-wave2` entry; the rest of the file is byte-for-byte untouched (`git diff` = +12 lines only).

## Verification

- `node tools/pack-story-props.mjs` — 11 frames, 468×352, 148 925 bytes; all frames inside atlas bounds.
- `npm run check:atlases` — "Atlas contract, PNG pixels and provenance passed."
- `npm run typecheck` — 0 errors.
- `npx vitest run` — 262 files, 2126 passed, 1 skipped, 0 failed.
- `npm run validate` — OK (103 quests, 334 dialogues, all maps/wiki/act2/act3 valid).
