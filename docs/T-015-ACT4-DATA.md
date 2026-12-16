# T-015 — Акт IV съдържание (данни по модела на Акт III)

Вход: `src/data/act4/` (преди: само `towns.json` и `zones.json`).
Изход: куестове, босове, уникати, зони по модела на `src/data/act3/`.

## Парче 1 — зони, босове, уникати (`09b2901b`)

- `src/data/act4/zones.json`: 6 зони (34–40 ниво) — Heartland March, Shattered Beacons, Twofold Assault, Gauntlet of Iron & Outer Rampart, Threshold Vault (бос `arch-warden-korrath`), Obsidian Caldera (бос `ember-overlord-vorak`); всички сочат `town-ironcamp`.
- `src/data/act4/bosses.json`: 3 боса по модела на Акт III (id, name, zone, level, hp, damage, phases[hpPct/name/mechanics]) — `arch-mage-malrik` (m39), `arch-warden-korrath` (m45), `ember-overlord-vorak` (m46); 3 фази с механики.
- `src/data/act4/uniques.json`: 40 униката (10 оръжия, 8 брони, 6 щита, 6 шлема, 4 ботуши, 4 пръстена, 2 амулета), tier 4–5, act 4, stats по модела на Акт III, lore за всеки.
- `tools/validate-all.mjs` валидира и `src/data/act4/{zones,towns,bosses,uniques,quests}.json`.
- `tests/act4-data.test.ts` — 3 теста.

## Парче 2 — куестове (`e9e44065`)

- `src/data/act4/quests.json`: 34 куеста по модела на Акт III — 11 главни (`mq4-*`, m36–m46), 11 странични (`sq4-*`, `sq-m36..sq-m46`), 12 договора (`ct4-*`); 4 стъпки всеки (136 стъпки) с talk/collect/kill тригери, награди и first-person журнали без raw id/шаблони.
- `tests/act4-quests-ledger.test.ts` — 3 теста (34 куеста, 136 стъпки, забранени шаблони, първа/последна стъпка).

## Проверка

- `npx vitest run tests/act4-data.test.ts tests/act4-quests-ledger.test.ts` — 6 passed.
- `npm run validate` — OK (act2/act3/act4 valid).
