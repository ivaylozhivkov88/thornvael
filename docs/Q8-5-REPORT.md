# Q8-5 — Thornmaw the Ironroot (m01-bluff): доклад с числа (БЕЗ промяна на баланс)

Дата: 02.01.2027 (Sofia) · DeepSeek · източник: `docs/Q8-PLAYTEST.md` Сесия 4–5, `docs/BUG-HUNT-1.md`; без нови промени по код/баланс/карта.

## Бос

- `Thornmaw the Ironroot` — `bramblefist-oakhulk`, ironbark, SU tier 5, модификатори `extra_strong` + `stone_skin` + `cursed`, свита 3 × `rootbound`, позиция (607, 486) в `m01-bluff`.
- HP: **591 Easy**, **788 Normal** (по лог/данни); бележка в `super-uniques.ts`: зоната се достига на Lv 5–6.

## Наблюдавани пробези (официален драйвер, реален Chrome, Easy, 0 смърти, 0 console грешки)

| Пробег | Герой | Влиза в Bluff | Време в зоната | Резултат |
|---|---|---|---|---|
| `bot-shot1` (31.12, 22 мин) | Botrick Lv 4 (Body +15, Heavy Edge 3, 4–5 предмета) | HP 65–66 % | 5.8 мин | босът `alive=true hp=591`, `objective done` липсва |
| `bot-easy1` (31.12, 40 мин) | Botrick Lv 4 | HP 65–66 % | 16.6 мин | босът `alive=true hp=591`, `objective done` липсва |
| `q85` отделен драйвер (WASD/LMB) | Lv 4 | — | до Ford Warden ~258 s | уби Ford Warden, падна до adds преди River Seal (2/120 HP) — не стигна Bluff |

- До 01.01 BUG-HUNT-1 zone sweep: на **Normal** Lv 4 ботът не ангажира/не убива SU tier 5 (HP 788) за 18.8 мин.
- Достъпност: BFS върху реалния blocked grid `act1-world` от Granary Strongbox (680,103) до Thornmaw (607,486) — проходим път 535 плочки, 0 препятствия. `m01-bluff` е 93 % rock (26 520 плочки), 7 791 dirt, 3 468 grass.

## Извод

На Easy Quest 5 не пада на Lv 4 с basic gear за 6–17 мин; на Normal също. Блокерът е баланс/ниво, не карта/логика. **Балансът НЕ е пипан.**

## Варианти за одобрение от Ивайло

1. Easy HP на Thornmaw 591 → ~350 (или по-мек `stone_skin` на Easy);
2. Lv 5–6 преди Bluff (повече XP от странични/предишни зони или XP бонус в m01-granary);
3. Ботът да игнорира SU, докато не е Lv 5+ (само драйвер, без промяна на играта).

CI/Deploy на docs commit: **53217294391 / 53217294460** зелени (02.01.2027).
