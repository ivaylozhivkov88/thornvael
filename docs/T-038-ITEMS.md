# T-038 — Items & drop: изпълнение (16.12 12:28)

- **Рядкост истина:** `QUALITY_BASE_DIVISORS` / `QUALITY_FACTORS` / `QUALITY_BIAS` / `RANK_DROPS` в `src/sim/hero.ts`
  са единственият източник; `tests/t038-items.test.ts` ги проверява (400/160/100/34, фактори 40/20/10/5, boss bias,
  `calculateQualityChance` 1-in-N, `rollQualitySuccess` само при 0).
- **Уникати статове:** 38-те в `uniques.json` — валидни `mods` stat имена/числа, `quirk`, `lore`, `drop_from`.
  Поправен пропуск: `uniques-2.json`/`uniques-3.json` (91 униката) ползват схема `stats` (dmg, crit_pct, armor,
  accuracy, res, attr…), която `buildUniqueFromJson` преди игнорираше — сега се мапва към `ItemDef` полетата
  (`min/max`, `crit`, `acc`, `ias`, `fcr`, `def/abs`, `res`, `attr`, `hp`, `mana`, `pow`, `lifesteal`).
  Пример: Fen-Poacher's Yew става 12–14 dmg, +10 acc, +6 crit.
- **Tint рамка/glow:** проверено — wiki `rarity` CSS класовете (T-042 парче 5) покриват всички рядкости; без нови асети.
- **Лек level requirement:** `need/needv` е атрибутен гейт (не ниво) — max `needv` по tier: 5/9/12/15/18; тест.
- **Уникати/сет от началото не за твоя клас:** `evaluateQualityHierarchy` вече приема `heroCls` и филтрира
  `ALL_UNIQUE_ARTIFACTS` и `COMBINED_SET_ITEMS` по kit-маска (`kitCls`: archer=warrior, necro=mage); act-boss
  гарантираният high-tier unique също е филтриран. Без нови уникати (Necromancer уникати — за уточнение).
- **Drop система:** гаранциите и 6-drop таванът са проверени; `typecheck` 0, `biome` 0, targeted 35 passed.
