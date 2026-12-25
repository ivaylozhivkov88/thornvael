# Paket 20 — Claim 6 Final Integration Report (Tasks 38–42, 45–49)

- **Date:** 2026-12-25
- **Agent:** Antigravity (Gemini quota only — no Claude/GPT)
- **HEAD verified:** `22748cef` (green pair: CI `51784395227` ✅, Deploy `51784395214` ✅)
- **Status:** Report compiled; game is **NOT** declared "player-ready" until Paket 21–23 wiring, remaining blockers, and the full Act I–IV playtest pass complete.

## Tasks 38–42 (Block D — Critics & Visual Pass)
- **38 — Style Reference (`paket20-038.md`):** Proposal on file (7–7.5-head painterly style, muted dark blue-black + gold UI). Heroine original mismatch noted (top-band+shorts vs text).
- **39 — Screenshots & Self-Assessment (`paket20-039.md`):** Original 21.12 screenshots (6.8/10) are superseded by fresh live captures from Claims 1, 3, 4, 5 (including `22748cef` Act 2 Redmarsh Outpost `final_step_238.png`).
- **40 — Impartial Critics (`paket20-040.md`):** Earlier defects already fixed on `main`: hero scale vs NPCs (`c2c13b5e`), mana orb moved beside life orb (`10faf3da`), `#quest-compass` shrunk to badge (`10faf3da`), `Foes` counter removed (`31b698ed`), `Quality High` respected (`31b698ed`), no-scroll stats/skills (`31b698ed`), `Trade` button & bow-range stop (`31b698ed`), merc `fallbackUnitTex` fixed (`16b48ae3`).
- **41–42 — Visual Iteration & Before/After:** Mockup proposals await Ivaylo approval only for palette/UI changes not already implemented. Live Act 2 screenshot verified clean (0 magenta halos, 0 blue fallback pawns, clean baseline).

## Tasks 45–49 (Block E — QA & Final Manifest)
- **45 — Baseline Audit (`paket20-045.md`):** Runtime `baselineShiftY` active across Claims 1, 3, 4, 5 (`hero-anim.json`, `boss-anim.json`, `enemy-anim.json`, `npc-anim.json`). All 14 Claim 5 sheets measure `nativeBottom: 239` (`+0 px` spread, `minMargin >= 8`).
- **46 — Cycle Closure 8→1 (`paket20-046.md`):** Per Ivaylo's 25.12 decision, minor jumps are accepted; only `Ashkarath` (6 jumps) & `Vesperion` (5 jumps) remain **BLOCKED for Ivan**.
- **47 — Margin / Scale Audit (`paket20-047.md`):** Verified 0 empty cells, 0 overflow, `#FF00FF` keyed cleanly.
- **48 — Contact Sheets & Live Motion:** Claims 0/1/3/4/5 live captures on file (`final_step_238.png`, `step_92.png`, `step_102_shot_3.png`, `step_104_shot_2.png`, `step_106_shot_2.png`, `step_155_shot_1..4.png`, `step_183_shot_1..4.png`).
- **49 — Final Manifest (`paket20-049.md`):** 251/251 SHA-256 verified by `tools/paket20-verify-originals.mjs`.

## Open Blockers Carried Forward
1. **Claim 2 (`020–024`):** Hero layers await re-registration to Claim 1 body (Ivaylo decision).
2. **Claim 3 (`008/009`):** `Ashkarath` & `Vesperion` closure-jump direction regen awaits Ivan.
3. **Claim 6 (`044` merc idle) — WIRED:** All 4 mercenary idle sheets (`bram-tolliver`, `sella-marrow`, `odo-fenwick`, `marta-quill`) keyed (`#FF00FF`, lossless alpha) into `public/art/paket20/merc-*-idle.webp`, wired into `public/art/paket20/merc-anim.json`, `src/sprites/paket20-enemy.ts`, and `src/sprites/paket12-anim.ts` (`loadPaket20MercClips`).
4. **Claim 5 (`032–036`) — PROPS/ITEMS STAGED, `036` TERRAIN MISMATCH DOCUMENTED:**
   - Keyed (`#FF00FF`, lossless alpha, `< 3 MiB` each) and staged into `public/art/paket20/`: `redmarsh-props.webp` (`032`), `ironheart-road-props.webp` (`033`), `ironheart-props.webp` (`034`), and `act2-items.webp` (`035`), with provenance in `assets.json`.
   - `Redmarsh Scale Hauberk` (`uniq2-caravan-scale` in `src/data/act2/uniques.json`) icon extracted from `035` cell 11 (dark overlapping scale armor with leather trim) into `public/itemicons/redmarsh-scale-hauberk.png` and registered in `src/own-item-icons.json` + `assets.json`.
   - **`paket20-036-act2-terrain.webp` (NOT WIRED — 45° diamond mismatch):** Flat tiles in `036` (cells 1–8 salt flats / rust-red salt pans, 13–16 Bracken Basin) are 45°-rotated diamond squares (1:1 diagonal), whereas `src/terrain.ts` (`public/terrain/terrain.json`) renders an orthogonal **32×32 axis-aligned tile grid** with cardinal edge feathering. Cells 9–12 (red granite walls) are angled 3/4 blocks incompatible with orthogonal tile seams. Do **NOT** warp or distort `036` onto `src/terrain.ts`; keep unstaged in `D:\downloads\_paket20-orig\` unless regenerated on an orthogonal 32×32 grid.
5. **Paket 21–23:** Staged in `D:\downloads\_paket2{1,2,3}-orig` (**282/282 SHA-256 MATCH**). Tier 2 & Tier 3 designs are **NOT** wired into the game until Ivaylo says `"да"` from contact sheets.
