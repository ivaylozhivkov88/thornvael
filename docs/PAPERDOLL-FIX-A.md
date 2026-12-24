# Paperdoll фикс — вариант A: стартова туника + ботуши (2026-12-24)

По искане на Ивайло: новият герой да не е гол (база `public/townart/doll-new/*-base.png` е голо тяло), а да започва със **стартова туника/риза и ботуши**, екипирани в `startState()`. Само стартова екипировка — без нов арт, без UI стилове, без промяна на базата.

## 1. Избрани предмети

Проверени в `public/data/items.json` (само 3 tier 1 armor/boots предмета) и в `src/doll-layers.json` (слоеве за всичките 8 тела `warrior/mage/archer/necromancer` × `m/f`):

| Слот | Предмет (id) | Tier | Клас маска | Слой в `doll-layers.json` | Файлове |
|---|---|---|---|---|---|
| Armor | **Padded Jerkin** | 1 | `both` (всички класове) | `armor:Padded Jerkin` за всичките 8 тела | `doll-anchored/{m,f}/armor--leather-heavy.png` (+ `--leg-shoes-peasant.png` за Sandals, `--cutout.png`) — всички съществуват |
| Boots | **Sandals** | 1 | `both` (всички класове) | `boots:Sandals` за всичките 8 тела | `doll-anchored/{m,f}/shoes-peasant--fit.png` — съществуват |

- Изборът е **един и същ за всички класове**: `Padded Jerkin` (лека кожена туника, `abs: 2`, need Body 4) и `Sandals` (`w: 1`, need Agility 3). Всички стартови атрибути на 4-те класа покриват изискванията (Body ≥ 4, Agility ≥ 3).
- Алтернативата `Cloth Robe` (tier 1, `cls: mage`, `mana: 6`, слой `armor:Cloth Robe` във всичките 8 тела) също има пълно покритие, но е само за mage/necromancer; оставена е като възможна бъдеща класова разлика, не е използвана.
- `lookFor` (без промяна в `src/doll.ts`) връща точно `armor:Padded Jerkin` и `boots:Sandals` за всички 8 тела; `dollSet(archer/*)` маха само `shield` слоя, armor/boots остават.
- Двата предмета са обикновени base предмети (не unique/set/quest), влизат в loot pool-а нормално (без промяна по тях).

## 2. Промени

- `src/sim/hero.ts`:
  - нови експорти `START_ARMOR = "Padded Jerkin"`, `START_BOOTS = "Sandals"`;
  - `startState()` вече слага `h.eq[Slot.Weapon]`, `h.eq[Slot.Armor] = itemId(START_ARMOR)`, `h.eq[Slot.Boots] = itemId(START_BOOTS)`; оръжието/отварите/0 злато и всичко останало (вкл. `Why.Closed`) са непроменени. Коментарът е обновен („weapon + starter tunic + boots“).
  - `recalc`/`weightOf` работят без промяна (Padded Jerkin дава `abs` на покритите части, Sandals тежи 1).
- `tests/hero.test.ts`: обновени 3 очаквания за стартовия kit (3 екипирани слота: оръжие + armor + boots; `Slot.Armor` вече не е -1; отказан `Plate Armor` оставя стартовата туника).
- `tests/paperdoll-starter-gear.test.ts` (нов): за всички 4 класа × 2 пола:
  - стартовите предмети са tier 1 gear, допустими за всеки клас (`wearMaskForCls`);
  - нов герой (`createHero` в реална `market` мисия) има екипирани оръжие + Padded Jerkin + Sandals, `Helm/Shield/Ring/Amulet = -1`, 0 злато, 3+3 отвари; `derive` отразява `abs` и е finite; `weightOf` включва двата предмета;
  - `lookFor` връща `armor:Padded Jerkin` и `boots:Sandals` за всяко от 8-те тела и всички файлове съществуват в `public/townart/`.
- `tools/paperdoll-a-live.mjs` (нов): live probe + скрийншоти срещу preview.
- Скрийншоти: `docs/screenshots/paperdoll-a-shop-warrior.png`, `paperdoll-a-shop-mage.png`, `paperdoll-a-inventory-warrior.png`, `paperdoll-a-inventory-mage.png` (+ `docs/paperdoll-a-live-report.json`).
- **НЕ са пипани**: `public/townart/doll-new/*-base.png` (базата), `src/doll.ts`, арт файлове, `assets.json`, `public/chapter1-manifest.json`, CSS/UI стилове, `src/sim/path.ts`, `src/terrain.ts`, map data, save схема, `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/ivan-paket18/`, `public/art/paket18/`.

## 3. Проверки (реален изход)

- `npx tsc --noEmit` → exit 0; `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error src/sim/hero.ts tests/hero.test.ts tests/paperdoll-starter-gear.test.ts` → `Checked 3 files`, exit 0.
- `npx vite build` → exit 0 (`precache 178 entries`).
- Vitest targeted (нов + hero/save/rdy8/q151/shop-equip/armour/town-economy/paket18-night-town/tp1-town-portal): 102 теста, всички зелени след обновяването на `hero.test.ts`.
- Пълен `npx vitest run`: **429 test files (427 passed, 2 timeout при паралелен build/probe), 3233 tests (3230 passed, 1 skipped)**; двата timeout-а (`tests/q151-seamless-paperdoll.test.ts`, `tests/sprites.test.ts`) минаха отделно: **33/33 passed** (2 files).
- `npx playwright test e2e/q149b-no-scroll.spec.ts e2e/town-fidelity.spec.ts --reporter=line` с `PW_CHANNEL=chrome PW_PORT=5302` → **17 passed (5.1m)**, exit 0. (Тестовете пишат `docs/playtest-regression/*`; върнати са чрез `git checkout --`.)
- `node tools/check-repo.mjs` → **FAIL само** за 4-те нови PNG: `no provenance entry in assets.json` (очаквано — provenance добавя основната сесия; `assets.json` не е пипан).

## 4. Живи доказателства

`PW_URL=http://localhost:5303/thornvael/ node tools/paperdoll-a-live.mjs` срещу реален build (`vite preview`, порт 5303, спрян след това), Chrome headless, 1280×720:

- warrior,m: `eq = [5, -1, -1, 19, 25, -1, -1]` → `["Spiked Cudgel", null, null, "Padded Jerkin", "Sandals", null, null]`; shop и inventory: по 1 armor (`data-layer="3"`) и 1 boots (`data-layer="4"`) слой (`armor--leather-heavy--leg-shoes-peasant.png`, `shoes-peasant--fit.png`).
- mage,f: `eq = [5, -1, -1, 19, 25, -1, -1]` → `["Oak Staff", null, null, "Padded Jerkin", "Sandals", null, null]`; shop и inventory: armor + boots слоеве във `doll-anchored/f/`.
- 0 console/page errors; probe exit 0; валидацията в probe-а мина (имена на предметите + наличие на слоеве).
- Прегледани с очи: на `paperdoll-a-shop-warrior.png` (дясната колона на магазина), `paperdoll-a-inventory-warrior.png` и `paperdoll-a-inventory-mage.png` героят е облечен в кожена туника (Padded Jerkin) и ботуши (Sandals), не е гол; в инвентара се виждат и armor/boots иконките в equipment слота.

## 5. BLOCKED / остава

- **Provenance за 4-те нови PNG** в `assets.json` — не е пипан по указание; `check-repo` пада само заради това. Основната сесия да добави записите.
- RB-09 (76 остарели armor пътя за други предмети) не е пипан — извън обхвата на вариант A.
- Стари save-ове без armor/boots: схемата не е променяна; зареждат както досега (стар герой остава с каквото има в save-а; нов герой получава стартовите предмети). `save.test.ts`/`rdy8-p0-save-continue.test.ts` зелени.
- Базовият арт (`doll-new/*-base.png`) остава гол — вариант B не е част от тази задача.
