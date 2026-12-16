# T-037 — Levels/stats: одит и план (16.12, лек прозорец)

Източник: `TASKS.md` ред 242 (T-037), `src/sim/hero.ts`, `src/characters.ts`.

## Установени факти

- `src/sim/hero.ts`:
  - `BASE_ATTR` има само 2 реда: Warrior `[8,6,3,4]` и Mage `[4,5,9,6]` (Body, Agility, Mind, Spirit) —
    **Archer и Necromancer нямат собствен стартов профил** (нужно е по T-037 „собствени стартове Archer/Necromancer“).
  - `START_WEAPONS` има 4 реда (Archer: Ash Shortbow/Flint Stiletto; Necromancer: Oak Staff/Willow Wand) — това е налично.
  - Level up дава `statPoints += 5`; точките се харчат по 1 (ред ~1588); `attr` е `number[]` (Body/Agility/Mind/Spirit).
  - `SKILL_MAX = 10`, `SPELL_RANK_POW` за ранк на магия (за T-036 spell rank max 5).
  - `FOE_PCT = [75, 100, 150, 220]` за Easy/Medium/Hard/Hell; `src/sim/balance.ts` дава Nightmare/Hell множители.
- `src/characters.ts`: `level` се кешира в списъка; NG+ вдига трудността (`ascendCharacterToNewGamePlus`), пази level/gear/spells/gold.
- Няма намерен твърд таван 99 в `src` (търсене за `MAX_LEVEL`/`99` не откри капа) — при старт да се провери къде е level cap и да се сложи **99 на Hell** по T-037.

## Парчета (след 12:00)

1. Собствени стартови статове и оръжия за Archer и Necromancer в `BASE_ATTR` (+ тест).
2. Таван на нивото: 99 на Hell (и съответните по-ниски тавани/скалиране по трудност, ако има) + тест.
3. Скалиране трудност/предмети/магии да е съгласувано с `balance.ts` и `FOE_PCT`.
4. Ниво не е порта (проверка, че прогресът е по актове/мисии, не по level gate).
5. Всяка точка е еднаква (Body HP/damage, Agility — проверка на формулите и тест).
6. Баланс: всяко парче с числа и тест; `typecheck` 0, `vitest` пълен зелен, `biome` 0 грешки.
