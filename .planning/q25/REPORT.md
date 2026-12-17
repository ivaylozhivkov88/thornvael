# Q25 — Champion модификатори: заплаха и четим отговор (2026-12-17)

Източник на истината за числата: runtime кодът (`CombatState` конструктор в
`src/sim/combat.ts`, `eliteOnHit`/`die`/`attack` там, аура мапингите в
`src/sim/auras.ts`, `applyDynamicSessionRespawn` в `src/sim/respawn.ts`).
Регистърът `BOSS_MOD_THREATS` в `src/monster-info.ts` показва заплахата и
отговора в inspect текста; nameplate-ът (`src/nameplate.ts`) вече показва
етикетите под името преди боя. Guard: `tests/q25-champion-mods.test.ts`.

## Модификаторите (runtime)

| Модификатор | Заплаха (runtime числа) | Четим отговор |
|---|---|---|
| extra_fast | атаки ×0.7 cd (−30%), скорост ×1.3, +3 acc/def, +10% HP | дистанция между замахванията; frost/slow |
| extra_strong | Might аура върху пака | фокус първо него / раздели пака |
| stone_skin | +25% HP, +4 def, +3 absorb; Defiance аура | елементна щета заобикаля броня/absorb — втори тип |
| lightning_enchanted | всеки удар по него връща 2–5 Air; Holy Shock аура | контрударът е малък и фиксиран — burst, Air res или дистанция |
| fire_enchanted | +4–6 щета, +50 Fire res, +15% HP; +3–7 fire splash на удар; смърт → 4–10 fire експлозия (1.8 тайла) | не-огнена щета; не стой върху трупа след убийството |
| cold_enchanted | +3–5 щета, +50 Water res, +15% HP; Holy Freeze аура | не-water щета; извън freeze пръстена |
| spectral_hit | +5 acc, +3–5 щета, +40 Astral res | физическо/елементно и двете минават |
| mana_burn | −10 мана на всеки негов удар | mana potions/leech; физическият билд почти не забелязва |
| magic_resistant | +30 ко всички елементи, +15% HP | физическа щета игнорира елементални съпротиви |
| blessed_aura | +4–6 щета, +2 def, регенерация; Blessed Aim аура | продължителна щета над регена; не „гризи“ |
| cursed | 50% шанс ударът му да наложи Weaken (−30% щета) за 100 тика | излез от контакт до изтичане |
| teleporting | веднъж под ⅓ HP: хил до точно под ⅓ + блик до 6 тайла | бликът е веднъж — burst отвъд третата или гони след него |
| thorns (аура) | връща 75% melee физическа щета на нападателя | ranged/spell щета; thorns отговаря само на melee |
| boss (ранг маркер) | +5–8 щета, +4 def/abs, +80% HP | пълният кит: съпротиви, potions, втори тип щета |

## Комбинации — проверени с реален strike път

- Всички 66 двойки и всички 220 тройки от дванадесетте D2R модификатора:
  жертвата винаги поема физическа щета (няма комбинация, която да затвори
  оръжието като отговор).
- Всички двойки при нормална трудност поемат и петте елемента — никоя
  комбинация не заключва цяло училище (таванът за враг е 95%, никога имунитет).
- Reflect комбинацията lightning_enchanted+thorns и в двете посоки:
  50 удара физическо + 100 тика step — без рекурсия, HP краен и ≥0.
- Имунитет: само Hell (diff 3), само champion/boss ранг, точно един елемент
  (детерминистичен по unit id) — pin-нато за uid 0–24; Nightmare няма имунитет;
  обикновен враг на Hell не е имунизиран на нито един елемент. Решението
  „имунитети само при champion-и“ е запазено и вече е тестово пазено тук.
- Determinism: моднати дуели 200 тика — еднакъв hash при повторение и след
  snapshot/restore.

## Честни пропуски (не са „покрити“, записани са)

1. **Wiki каталогът се разминава с runtime-а.** `BOSS_AFFIXES`/`CHAMPION_TYPES`
   в `src/sim/item-catalog.ts` се консумират само от wiki билдера
   (`tools/build-wiki-data.mjs`) и тестове — combat не ги прилага. Разминавания:
   lightning_enchanted „+75% Lightning Resist“ (runtime: няма резист бонус —
   само reflect 2–5), cold_enchanted „Frost Nova on death“ (runtime: няма
   смъртен ефект), mana_burn „+20% Magic Resist“ (runtime: няма), possessed
   „immune to curses“ и ghostly „50% physical resistance“ (runtime: няма;
   champion в играта е ранг тагът от respawn-а: +25% HP при присвояване в
   `applyDynamicSessionRespawn`). Поправката на wiki текста е отделна задача
   по wiki повърхността — тук е документирана runtime истината.
2. **EliteDirector пакове** (`fast/vampiric/shielded/teleporting/fire_aura`,
   по 1 случаен афикс на враг tier ≥3): в живата игра само `fire_aura` действа
   (stepDirectors удря героя за 2–8 fire в радиус 2 на всеки 25 тика —
   отговорът е fire съпротива/дистанция); `teleporting` мести само
   director-side копието (FX събитие, sim единицата не се мести);
   `damageMember`/`onEliteDealDamage`/`getSpeedPct` нямат нито един consumer
   в src (grep-проверено) — shielded/vampiric/fast са невидими и инертни.
   Връзването им иска strike-path интеграция — отделна задача извън обхвата
   на champion модификаторите тук.
3. **Визуално непроверено:** няма браузър сесия за скрийншот на нов build.
   Етикетите на nameplate-а са съществуващ път; новите редове заплаха/отговор
   са проверени в генерирания inspect текст през `monsterInfo()` (тестът
   минава през същата функция, която UI извиква), не с очи на екран.

## Промени

- `src/monster-info.ts`: `BOSS_MOD_THREATS` регистър (12 D2R модификатора +
  thorns + boss) и редове „Заплаха … Отговор: …“ в inspect текста;
  етикет `thorns`.
- `tests/q25-champion-mods.test.ts`: покритие на регистъра, inspect текст,
  двойки/тройки fairness през реалния strike път, reflect рекурсия,
  Hell имунитет champion-only, детерминизъм. Няма sim промяна (нула нов
  state, нула hash промяна).
