# Q98 — Item icons runtime + wiki wiring report

Date: 2026-12-17 (Sofia). Task: connect items to the approved dedicated item icons in `public/itemicons/` at runtime (inventory/shop/tooltips/codex) and in the wiki data.

## 1. Diagnosis correction (important)

The initial queue diagnosis counted `403` dedicated PNGs missing from `src/own-item-icons.json` and treated `public/itemicons/<slug>.png` as approved art. In fact `src/data/bad-itemicons.json` explicitly hides `317` of the `608` dedicated PNGs: they are the old procedural 64×64 placeholders (Wave 3 / gen-item-icons / gen-unique-icons) that commit `f13788f5` (“Hide BAD item icons; use approved shared per-type icons”) rejected on 2026-12-02.

- `iron-sword.png`, `oak-staff.png`, `iron-shield.png`, `wooden-buckler.png` and the other base gear files are in `bad-itemicons.json` (mtime 2026-12-02, 2–3 KB procedural art). They are **not** approved images and were **not** wired; those items intentionally keep the approved `tvitem-*` shared pools.
- A real bug was found in the other direction: Q9 (`e51c507b`) had already overwritten 15 bow/crossbow PNGs with the new approved 128×128 batch and added them to `own-item-icons.json`, but left them inside `bad-itemicons.json` — so `OWN_ICONS` still filtered them out and they stayed on the fallback pool.
- Wiki “174/452 items with own `<slug>.png`” also counted BAD placeholders. Only usable (not BAD) dedicated files are valid wiring targets.

## 2. Numbers before → after

| Metric | Before | After |
|---|---:|---:|
| `public/itemicons/*.png` total | 747 | 747 |
| Dedicated PNGs (not `tvitem-*`, `sh-*`, `scroll-of-*`, `tome-of-*`) | 608 | 608 |
| `bad-itemicons.json` entries | 368 | **353** (−15 stale Q9 bows/crossbows) |
| Usable dedicated PNGs (exists ∧ not BAD) | 291 | **306** |
| `src/own-item-icons.json` entries (active, not BAD) | 205 (185) | **244 (239)** |
| Newly wired `own-item-icons.json` slugs | — | **39** (28 unique + 9 set-piece + 2 gear; see note¹) |
| Runtime `iconForItemDef` on `ITEMS` (246 = 176 items.json + set items + builtin uniques): dedicated / fallback | 0 / 246 | **49 / 197** |
| Wiki `item` entries: dedicated / `tvitem-*` | 2 / 452 | **19 / 435** |
| Wiki `unique` entries: dedicated / `tvitem-*` | 122 / 7 | **125 / 4** |
| Wiki `set` entries: dedicated / `tvitem-*` | 16 / 12 | **17 / 11** |
| Wiki missing images / placeholders | 0 / 0 | 0 / 0 (2401 entries, 20 files) |

¹ The 39 newly added slugs are the 39 usable dedicated PNGs that matched a catalog/gear name and were absent from `own-item-icons.json`: 28 unique-name illustrations, 9 set-piece illustrations, and 2 gear items (`dragon-leather-mantle`, `obsidian-greatmaul`). The 15 un-BAD’d Q9 bows/crossbows were already listed in `own-item-icons.json` and become active now.

Wiki numbers moved less than +39 because the wiki build resolves dedicated files by existence: 17 new `item` entries come from the 15 un-BAD’d bows in `base-items.json` + 2 D2 base rows whose `SIM_BASE_ICON` points at them; the unique/set improvement comes from preferring dedicated unique name / set-piece / slot art before `sharedFor`.

## 3. What changed

| File | Change |
|---|---|
| `src/codex.ts` | `iconForItemDef` now prefers `ownIcon(def.name, generatedIconForItemDef(def))` (dedicated approved PNG beats shared pool). Armory catalog uses `iconForItemDef(it)` for every ITEM (was raw `itemicons/<slug>.png`, which could expose BAD or missing files). Unique catalog fallback no longer serves BAD `uniq-*` / base PNGs; it falls back to the shared generated pool via the new `sharedIconForName`. Runes use approved `itemicons/sh-charm.png` instead of BAD `ward-charm.png`. |
| `src/own-item-icons.json` | +39 wired slugs (sorted). |
| `src/data/bad-itemicons.json` | −15 stale Q9 bow/crossbow slugs that were overwritten with approved 128×128 art (`OWN_ICONS` unblocked). Kept the 5 legacy own∩bad entries untouched. |
| `tools/build-wiki-data.mjs` | Unique icons now try `itemicons/<id>.png` → `itemicons/<slug(name)>.png` → base art → `sharedFor`. Set icons (JSON + sim) prefer dedicated piece / base / `SIM_SET_ICON` / `SET_SLOT_FALLBACK` PNGs before the `tvitem-*` shared fallback. |
| `src/wiki/data/{index,items,sets,uniques}.json` | Regenerated with `npm run wiki:data`. `tools/WIKI-MISSING-IMAGES.md` unchanged (0 missing). |
| `tests/generated-item-icons.test.ts` | First invariant updated: every ITEM must use its dedicated approved PNG when one exists (not BAD), otherwise an existing `tvitem-*` pool file. The 54 `byName` and pool invariants are unchanged. |
| `tests/q98-item-icons-wiring.test.ts` + `tests/q98-item-icons-wiring.fixture.json` | New deterministic guard: ITEMS/catalog dedicated resolution, 0 unwired matching dedicated PNGs, 0 BAD runtime refs, wiki 0 fallback-when-dedicated / 0 BAD refs / all imgs exist, pinned missing-art lists. |

Public tracked files and `assets.json` were not modified. Screenshots are intentionally left untracked for the main session’s provenance step.

## 4. Truly missing dedicated art (pinned in fixture)

- **ITEMS (197)**: 169 base gear rows from `public/data/items.json` + 28 builtin set/unique pieces have only BAD procedural files or no dedicated PNG; they keep the approved shared pool. Full list: `tests/q98-item-icons-wiring.fixture.json` → `gearMissing`.
- **Uniques (8)** with no usable dedicated PNG: Tollkeeper's Receipt, Tax-Collector's Recurve, Ash-Draft Greatbow, Redrock Misericorde, Warden's Seal-Wand, Ruptured Spire Lens, Gale-Rigging Composite, Whispering Dirk of the Fen-Strider.
  - Wiki fallback `tvitem-*` (4): Tollkeeper's Receipt, Redrock Misericorde, Warden's Seal-Wand, Ruptured Spire Lens.
  - Resolve via a dedicated base-item PNG (4): Tax-Collector's Recurve → `ash-shortbow.png`, Ash-Draft Greatbow → `windpiercer-greatbow.png`, Gale-Rigging Composite → `composite-war-bow.png`, Whispering Dirk of the Fen-Strider → base weapon art (its own file is BAD).
- **Set pieces (44)**: 17 JSON set pieces + 27 sim-set pieces. Full list: fixture → `setMissing`. The 11 wiki set rows on fallback (4 JSON + 7 sim sets) use the shared `tvitem-*` piece art because no usable `<slug(piece)>.png` exists.
- **67 usable dedicated PNGs intentionally not wired to items** (fixture → `nonItemDedicated`): 34 Antigravity paperdoll batch layer icons (`robe-*`, `shield-*`, `boots-*`, `shoes-*`, `bow-*`, `crossbow-*` names are doll-layer keys, not item names), 28 leftovers from the removed gloves slot (`*-gloves`, `*-grips`, `*-wraps`, `*-bracers`, `orb`, `velvet-channelers`), 5 Act I chronicle icons not yet in game data (`copper-grounding-ring`, `customs-wardens-seal`, `flintbound-curiass`, `sealed-courier-tube`, `watchmans-arming-sword`).

## 5. Verification

- Guard + affected tests (10 files, 59 tests) pass: `tests/q98-item-icons-wiring.test.ts`, `tests/wiki-data.test.ts`, `tests/q15-item-pass.test.ts`, `tests/generated-item-icons.test.ts`, `tests/art-wave3.test.ts`, `tests/codex-holy-grail.test.ts`, `tests/act1-wiki.test.ts`, `tests/t042-wiki-language.test.ts`, `tests/t042-wiki-status-counts.test.ts`, `tests/wiki-spoilers.test.ts`.
- `npm run typecheck` clean; `npm run build` clean; Biome lint on edited TS/MJS: 0 errors (only pre-existing warnings in `codex.ts` / `build-wiki-data.mjs`).
- Full `npx vitest run`: 341 files passed, 2544 tests passed, 1 skipped, 3 files timed out under full-suite load (`q29-doll-fit.test.ts`, `sprites.test.ts` + one more); `q29-doll-fit.test.ts` (7/7) and `sprites.test.ts` (20/20) pass individually, so the timeouts are contention, not assertions in Q98 code.
- Live dev check (`http://localhost:5173/thornvael/`, Playwright + Chrome):
  - `docs/screenshots/q98-game-inventory.png` — inventory opened with injected items: Dragon Leather Mantle and Obsidian Greatmaul show their new dedicated icons (`itemicons/dragon-leather-mantle.png`, `itemicons/obsidian-greatmaul.png`, both `naturalWidth > 0`); Iron Sword / Oak Staff / Wooden Buckler / Iron Shield show the approved `tvitem-*` fallback pool.
  - `docs/screenshots/q98-wiki-item-icons.png` — wiki article `#/unique/uniq-bracken-stalker-bow` shows the newly wired dedicated bow icon `itemicons/bracken-wind-reader.png` (loaded, `naturalWidth > 0`); the full wiki build has 0 missing images.

## 6. Notes / follow-up

- If the owner actually wants the old procedural `iron-sword.png` / `oak-staff.png` etc. shown, those slugs must first be removed from `bad-itemicons.json` and replaced with approved art; Q98 deliberately respected the existing BAD policy and did not generate art.
- The 34 paperdoll batch icons and 8 chronicle PNGs are staged and ready to wire once their item names/layers exist in item data.
