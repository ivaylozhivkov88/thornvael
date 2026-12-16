# T-038 — Items/drop: одит и план (16.12, лек прозорец)

Източник: `TASKS.md` ред 243 (T-038), `public/data/content/uniques.json`, `public/data/items.json`, `src/sim/hero.ts`.

## Установени факти

- `public/data/content/uniques.json`: **38 униката** (`id,name,base,act,cls,mods,quirk,lore,drop_from`),
  разпределение по акт: act1 11, act2 9, act3 9, act4 9.
  - По клас: `warrior` 15, `any` 11, `mage` 8, `archer` 4, **`necromancer` 0** → уникати за Necromancer липсват;
  - wiki `uniques.json` показва 129 записа (отделно от суровите 38 — при старт да се провери как се генерират).
- `public/data/items.json`: 176 базови предмета (`name,kind,slot,cls,tier,w,need,needv,min,max`) — има `need/needv` (level/stat изисквания).
- `src/sim/hero.ts`:
  - quality йерархия за дроп: `evaluateQualityDrop` (~ред 1824), `unique` (1879), `set` (1923), `rare` (1945),
    `magic` (1967), `normal` (1976); `calculateEffectiveMFTable`; RB-07 quality floor (ред ~2001);
    super-uniques/act bosses гарантирани дропове (~1985); уникатният дроп избира wearable предмет (2118–2140).
  - `rollHeroItem`/`startState` в `src/sim/hero.ts`; level/stat изискванията на предметите (`need`, `needv`).

## Парчета (след 12:00)

1. **Рядкост истина:** една таблица/източник за quality шансовете (magic/rare/set/unique) и тест срещу нея.
2. **Уникати статове:** проверка на `mods`/`quirk` на 38-те униката (валидни stat имена, стойности) + тест.
3. **Tint рамка/glow:** проверка/довършване на визуалния tint по рядкост (wiki вече има CSS за всички класове; при играта — loot-drop/ft).
4. **Лек level requirement:** `need/needv` да е лек gate (проверка на числата и тест).
5. **Уникати/сет от началото не за твоя клас:** филтър по `cls` срещу класа на героя (вкл. липсващия `necromancer` —
   да се добавят уникати или да се уточни с Ивайло/Muse).
6. **Drop система оправяне:** възпроизвеждане на проблемите с дропа (ако има) преди промяна; тест на quality floor и гарантирани дропове.

## Правила

- Всяко парче: диагноза → минимална промяна → `typecheck` 0, `vitest` (targeted + пълен), `biome` 0 грешки → commit/push → STATUS.
- Нови уникати/арт без „да“ не се пишат; при липса на данни — питай/паркирай.
