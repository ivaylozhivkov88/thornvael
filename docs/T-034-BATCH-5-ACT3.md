# T-034 — Act III batch 5 (daily pieces)

Implements the 12.12 decisions from `QUESTS.md` (row 5) in daily pieces: manifest theme, arrival truth/lie, Vane baron m33, Vesperion second boss before m35, 6 scenes attached to missions, 26 template quests cleaned, 14 playable side quests, m30 "feed our own", m34 banner, harbor quay manifest finale; Disco dialogue + THE LEDGER.

## Piece 1 — THE LEDGER lines for all twelve Act III missions (16.12 06:08)

- `public/data/content/missions.json`: `m24-pledge-at-oakhaven` … `m35-burning-harbor` each gained an authored `ledger_line` placed before `codex_note` (oakhaven pledge in pine sap and salt spray; cinder wards; renegade war-golem; infirmary stretchers entered as profit; sunken citadel; hourglass beaten by a minute; Highgate grain; riverlocks; Elder Juggernaut; reliquary keep; two banners; Harborwatch pier "dawn owed").
- New `tests/act3-ledger.test.ts` (3 tests): exact 12 Act III mission ids; every mission has a >40-char ledger line without raw ids, ordered before `codex_note`; intro scenes name at least two speakers.
- `TASKS.md` row "В ход" updated: T-013 done (pieces 1–4), T-034 piece 1 in progress.

### Verification (piece 1)

- `npx vitest run tests/act3-ledger.test.ts` — 3 passed (full run below).
- `npm run typecheck` 0; `npx vitest run` 262 files, **2147 passed / 1 skipped**, 0 failed; `biome lint` 0 errors; `wiki:data` + `manifest` regenerated.
