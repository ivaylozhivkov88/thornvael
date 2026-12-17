# E8 — EliteDirector афикси: маркиране по coordinator решение (2026-12-17)

Решение (главна сесия, 2026-12-17): консервативен път на истината — БЕЗ ново
геймплей окабеляване и БЕЗ измислени числа. Всеки афикс без runtime consumer
се маркира изрично като catalog-only; UI/inspect не обещава ефект, който няма.

## Свежа инвентаризация (grep, този ход)

- `damageMember` / `onEliteDealDamage` / `getSpeedPct`: само дефиниции в
  `src/sim/ai/elite-director.ts`; нула consumer-а в src (sim.ts, combat.ts,
  mission-runtime.ts, bot.ts — проверени поименно в guard теста).
- `ELITE_AFFIXES` се споменава само вътре в elite-director.ts; UI (nameplate,
  monsterInfo) изобщо не показва director афикси — нямаше обещание за махане
  на екрана, но каталогът вече изрично казва истината за всеки афикс.
- `fire_aura`: director емитира събитие, `sim.ts` stepDirectors удря героя
  (2–8 fire, радиус 2 тайла, на всеки 25 тика) — реален consumer, остава active.
- `teleporting`: събитието се консумира като FX (`emit(9)`), sim единицата не
  се мести — FX-only, остава така с коректно описание.

## Промени

- `src/sim/item-catalog.ts`: нов `ELITE_AFFIX_CATALOG` — пет записа със статус
  (`active` fire_aura; `fx-only` teleporting; `catalog-only` fast/vampiric/
  shielded) и runtime-истински описания с числата от кода (2–8 fire; ward 50%
  HP на лидера в `damageMember` никога не се вика; 20% vampiric heal никога не
  се вика; +35% `getSpeedPct` никога не се вика). Никое ново число не е
  измислено — всички са от съществуващите director константи.
- `src/sim/ai/elite-director.ts`: E8 бележки върху трите метода без consumer
  (docstring-ите вече не твърдят ефект в живата игра).
- `tests/e8-elite-affixes.test.ts`: покритие на каталога за всеки ролнат
  афикс; пинати статуси; честност на описанията; call-graph pin (live файловете
  не трябва да започнат да викат мъртвите аксесори без каталогът да се пипне
  в същия change); поведенчески доказателства — fire_aura емитира събитие с
  amount 8 до героя, teleporting мести само director копието, аксесорите
  работят при директно викане (маркирани неизползвани, не счупени),
  детерминизъм + snapshot/restore hash.

## Непипано по решение

Няма ново окабеляване в strike/director пътя, няма sim промяна, няма
hash/state промяна. Ако някой по-късно върже shield/vampiric/speed, guard
тестът ще падне и новият статус трябва да влезе в каталога в същия commit —
това е целта на пина.
