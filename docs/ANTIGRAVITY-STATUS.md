# ANTIGRAVITY — статус

Обновено: 2026-12-22 13:53 Sofia. Агент: Antigravity (`Gemini Helium Low`).

| Задача | Състояние | Commit | Бележка |
|---|---|---|---|
| VEL2 | **DONE** | `e04da6ab` | `docs/VEL2-SPRITE-BUDGET.md`; зелен CI+Deploy чифт на `d48d2f2c` (`51017155654` / `51017155515`) и на `eebc70c8` (`51029272150` / `51029272134`). |
| VEL3 | IN PROGRESS (частично) | `81bf37c1` + `1f14991f` | Проверен `hero-warrior` на 4 живи скрийншота (0 console/page errors); `ashkarath`, `gnoll`, `briar-hound` остават `НЕПРОВЕРЕНО` (`sim.x.length = 747` в Act 1, но `unitArt` не върна ключ за единиците извън кадър/мъгла). |
| VEL4 | DRAFT READY (чака одобрение от Ивайло) | в този commit | `docs/VEL4-SHOW-WITH-PROOF.md` — избран реален бос кадър `docs/screenshots/paket6-c-boss-malakor-fight.png` (`a456949d` / `5eabefc0`), 3–5 реда BG/EN чернова с честно AI разкриване; БЕЗ линк и БЕЗ playable твърдение. |
| AT1 | **REPORT READY** | в този commit | `docs/AT1-ACT1-4-PLAYTEST.md` — Act 1–4 (`campaign.json`: 46 мисии + 4 града; `act1`–`act4-world.map.json` валидни) + Playwright smoke върху `dist/`: `hasCanvas: true`, `0 console.error`, `0 pageerror` за всички 4 акта. |
| AT2 | **REPORT READY** | в този commit | `docs/AT2-BALANCE-AUDIT.md` — `gorrathul` (Act 2: 720 HP, 22–34) > `vesperion` (Act 3: 580 HP, 20–30); 44 семейства A–E растат монотонно (avg HP 54.9→140.4); 46/46 мисии в `campaign.json` без gold/XP ключове. |
| AT3 | **REPORT READY** | в този commit | `docs/AT3-SAVE-LOAD-TEST.md` — 9/9 vitest файла, 93/93 passed (0 failed, 0 skipped, 4.64s); `SAVE_VERSION = 8` (v1→v8 миграции, checksum, damaged campaign recovery). |
| AT4 | **REPORT READY** | в този commit | `docs/AT4-UI-OVERLAP-AUDIT.md` — Playwright `1280×720` (Town & Outskirts): `0 console.error`, `0 pageerror`, `1280×720` без overflow; `LIFE`/`MANA` `bottom=722` (+2 px), `belt-slot-1` × `dialogue-queue-count` (`51 px²`) + `VEL3` NPC/banner/toast припокривания. |
| AT5 | **REPORT READY** | в този commit | `docs/AT5-SPELLS-SKILLS-AUDIT.md` — 50 `spells.json` + 37 `spells-new.json` (1 overlap: `Heartseeker`) + 77 `spell-text.json` + 40 `skill-data.json` + 96 `skill-trees.json`; Vitest 21/21 файла, 139/139 passed (3.61s). |
| AT6 | **REPORT READY** | в този commit | `docs/AT6-ITEMS-LOOT-AUDIT.md` — 26/26 vitest файла, 166/166 passed (0 failed, 0 skipped, 11.73s); `items.json` (176) + 4 `uniques*.json` (134) с 0 дублирани ID-та и 0 липсващи имена; 4 `unsourced` tome-а. |
| AT7 | **REPORT READY** | в този commit | `docs/AT7-AUDIO-MANIFEST-AUDIT.md` — `assets.json` 10 177/10 177 (0 dup, 0 missing); 8 audio манифеста (592 записа, 0 dup, 473 `.b64`, 119 missing); 2 399 `.b64` (1 016 audio / 121.78 MiB, 1 383 art / 557.88 MiB). |
| AT8 | **REPORT READY** | в този commit | `docs/AT8-SIM-DETERMINISM-TEST.md` — 11/11 vitest файла, 73/73 passed (0 failed, 0 skipped, 3.75s); `same seed` hash, restore continuation, и 300-unit `<0.5ms` step зелени. |
| AT9 | **REPORT READY** | в този commit | `docs/AT9-QUESTS-AUDIT.md` — 28/28 vitest файла, 209/209 passed (0 failed, 0 skipped, 3.10s); 103 side quests (0 dup IDs, 0 missing title/reward; 56 без `steps`, 25 без `objectives`; 4 в `side-quests-3` липсват в `quest-specs.json`). |
| AT10 | **REPORT READY** | в този commit | `docs/AT10-ECONOMY-AUDIT.md` — 10/10 vitest файла, 83/83 passed (0 failed, 0 skipped, 4.92s); Q55 100h farm `quarry=404640`, `fen=285120`, gamble EV=`218.0` (161 rolls, net resale loss=`5148`); без infinite-gold или missing-reward дефекти. |
| AT11 | **REPORT READY** | в този commit | `docs/AT11-MERCENARIES-AUDIT.md` — 4/4 vitest файла, 17/17 passed (0 failed, 0 skipped, 3.25s); `merc-follow`, `party-squad`, `squad-bar`, `t036-warlord-mercs` зелени. |
| AT12 | **REPORT READY** | в този commit | `docs/AT12-FACTIONS-AUDIT.md` — 2/2 vitest файла, 7/7 passed (0 failed, 0 skipped, 896ms); `h3-save-reputation` (2/2) и `playtest-report` (5/5), без отделни `*faction*.test.ts`. |
| AT13 | **REPORT READY** | в този commit | `docs/AT13-MAPS-ROADS-AUDIT.md` — 27/27 vitest файла, 289/289 passed (0 failed, 0 skipped, 41.13s); Q13 navigation `arrived=30 diedEnRoute=0 moved=90 maps=90`. |
| AT14 | **REPORT READY** | в този commit | `docs/AT14-ACCESSIBILITY-AUDIT.md` — 3/3 vitest файла, 56/57 passed (1 skipped, 0 failed, 19.67s); `prefers-reduced-motion` 12/7, `reducedFlash` 18/4, `aria-label` 87/29, `focus-visible` 11/4. |
| AT15 | **REPORT READY** | в този commit | `docs/AT15-PERFORMANCE-AUDIT.md` — 2/2 vitest файла, 10/10 passed (0 failed, 0 skipped, 2.54s); battle `stepMs=0.365` (186 units); top chunk `heroui-guaVmb6z.js` (`931,233` bytes). |
| AT16 | **REPORT READY** | в този commit | `docs/AT16-LOCALIZATION-AUDIT.md` — 4/4 vitest файла, 15/15 passed (0 failed, 0 skipped, 928ms); `0` находки за „семе/семена“ в `public/data/`. |

Не е пипано: модел на герой, UI стилове, paperdoll, map data. Без `git add -A`.
