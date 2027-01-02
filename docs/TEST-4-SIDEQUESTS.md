# TEST-4 — Странични куестове в Акт 1 (списък минати/блокирани)

## Обхват

В Акт 1 има **13 странични куеста** (всички в `public/data/content/side-quests-3.json`, `act: 1`). Всичките 13 са **stepped** (имат `steps[]`), тоест влизат в `SteppedQuestAdapter` и в живия game loop. Няма legacy куест без стъпки в Акт 1 — 56-те legacy без `steps[]` са в Акт 3 (34) и Акт 4 (22), извън обхвата на TEST-4 (виж `docs/WIRE2-LEGACY-SIDEQUESTS.md`).

## Списък (13/13)

| # | Quest ID | Заглавие | Giver | Стъпки | Adapter/runtime | Реален браузър |
|---|---|---|---|---|---|---|
| 1 | `sq50-peat-spade-salvage` | Silt and Sorrow | `field-willow-deserter` (Corporal Vane) | 3 (talk → escort → talk) | PASS | **PASS** — RDY7 21.12.2026: оферта → приемане → escort → turn-in; Reward 90 g, 265 XP, Alder Flatbow; Gold 300→390; снимки `rdy7-vane-quest-offer.png`, `rdy7-vane-quest-complete.png` |
| 2 | `sq51-cellar-tally-books` | The Cellar Tally Books | `npc-garrick-captain` | 4 (talk → kill briar-hound → fetch Ring of the Scribe → talk) | PASS | не е игран в browser |
| 3 | `sq53-crosscut-blades` | The Greywood Mill Ledger | `field-greywood-sawyer` | 5 (+ choice 4a/4b) | PASS | не е игран в browser |
| 4 | `sq54-sleet-cairn-oil` | The Sleet Cairn Theodolite | `field-surveyor-hal` | 3 (talk → escort → talk) | PASS | не е игран в browser |
| 5 | `sq56-green-slag-cullets` | The Kiln Ember | `npc-marta-alchemist` | 4 (talk → kill cinder-shaman → fetch Ember Charm → talk) | PASS | не е игран в browser |
| 6 | `sq57-turnip-ditch-relics` | Turnip-Ditch Pay-Disks | `npc-hobb-smith` | 5 (+ choice 4a/4b) | PASS | не е игран в browser |
| 7 | `sq59-two-pence-short` | Two Pence Short | `field-border-peddler` | 6 (talk → kill 6 briar-hounds → choice → 4a/4b/4c) | PASS | не е игран в browser (в BUG-HUNT-1 е отбелязан като нормален `quest blocked: sq59-two-pence-short` — иска повече злато) |
| 8 | `sq60-iron-for-the-muster` | Iron for the Muster | `field-ravenwatch-runner` | 6 (talk → talk Hobb → choice → 4a/4b/4c) | PASS | не е игран в browser |
| 9 | `sq61-see-them-past-the-stakes` | See Them Past the Stakes | `npc-fenwick-ferryman` | 3 (talk → escort → talk) | PASS | не е игран в browser |
| 10 | `sq62-kiln-row-reliquary` | The Kiln-Row Reliquary | `field-cairn-pilgrim` | 5 (talk → kill cinderling → fetch Bone Ring → fetch Stone Charm → talk) | PASS | не е игран в browser |
| 11 | `sq63-peat-cut-hounds` | Hounds in the Peat-Cuts | `field-fen-peatcutter` | 3 (talk → kill 6 briar-hounds → talk) | PASS | не е игран в browser |
| 12 | `sq64-pilgrim-past-the-ford` | Past the Ford Stakes | `field-ford-herbalist` | 3 (talk → escort → talk) | PASS | не е игран в browser |
| 13 | `sq65-tithe-vault-seals` | The Tithe-Vault Seals | `field-foreman-durn` | 4 (talk → choice → 3a/3b) | PASS | не е игран в browser |

**Блокирани по данни:** 0 от 13 (всички имат валидни стъпки, giver, награди; Q11 проверява и двата choice клона, journal guidance на всяка стъпка, escort fail + re-arm, save/load по средата и post-state).

## Какво е проверено автоматизирано

- `npx vitest run tests/sidequests-runtime.test.ts tests/sidequests-adapter.test.ts tests/q11-adapter-pass.test.ts` → **3 файла / 22 теста зелени**.
- `tests/q11-adapter-pass.test.ts` кара **всичките 47 stepped куеста** (вкл. 13-те Act 1) през точния път на `main.ts`: `SteppedQuestAdapter.talk/choose/onFoeKilled/resolvePendingCollects/onEscortSafe`, с проверка на наградите (gold/XP/item), текста в journal на всяка стъпка, двата choice клона, escort fail и save/load round-trip.
- `tests/sidequests-runtime.test.ts` и `tests/sidequests-adapter.test.ts` покриват state machine, talk/offer/accept, kill/fetch/choice/escort, награди и mark-ове.

## Честно оставащо (за реален browser pass)

- В реален браузър е минат **1 от 13** (`sq50-peat-spade-salvage`, RDY7, 21.12.2026) — с реални кликове и скрийншоти.
- Останалите **12** са логически/адаптерно минати (Q11), но не са игрови проход в реален браузър днес; не са блокирани от данни или баланс — само чакат browser playtest (изискват убиване на конкретни врагове/fetch в съответните зони).
- Няма промяна по код/баланс в тази проверка.

**Статус: IN PROGRESS DeepSeek 02.01.2027 14:40 Sofia** — 13/13 adapter/runtime PASS, 0 blocked by data, 1/13 real-browser PASS (sq50); 12 остават за browser pass.
