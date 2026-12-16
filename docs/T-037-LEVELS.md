# T-037 — Levels & stats: изпълнение (16.12 12:22)

- **Стартови профили:** `BASE_ATTR` в `src/sim/hero.ts` вече е 4 реда — Warrior `[8,6,3,4]`, Mage `[4,5,9,6]`,
  Archer `[6,9,4,5]`, Necromancer `[5,5,7,7]`; `startState` индексира по клас (`BASE_ATTR[cls]`).
  Оръжията за Archer/Necromancer вече бяха налични в `START_WEAPONS`.
- **Таван на нивото:** `LEVEL_CAP = [50, 60, 75, 99]` (Easy/Medium/Hard/Hell) и `levelCapForDiff(diff)`; `addHeroXp`
  спира на `levelCapForDiff(h.diff)` вместо твърдо 50 — само Hell стига до 99.
- **Скалиране/без level gate/равни точки:** проверени с `tests/t037-levels.test.ts` (7 теста):
  `FOE_PCT` [75,100,150,220] и `balance.ts` калибрациите растат монотонно; `campaign.json` няма level gate ключове;
  +4 точки във всяка атрибутна ос дава съответно Body +40 HP и +2/+2 dmg, Agility +2 acc/def, Mind +28 mana/+12 pow,
  Spirit +2 всички резисти и +1 regen (една и съща цена 1 точка).
- **Проверка:** `npx vitest run tests/t037-levels.test.ts tests/act1-xp.test.ts tests/campaign-balance.test.ts tests/hero.test.ts` — 49 passed; `typecheck` 0; `biome` 0.
