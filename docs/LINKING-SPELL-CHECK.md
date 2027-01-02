# Свързващо заклинание — реален тест в една зона (02.01.2027)

## Какво е тествано

Като „свързващо заклинание“ (spell, който свързва полето с града) е тестван **Scroll of Town Portal** — единственото заклинание в играта, което свързва две места (зоната, в която си го произнесъл, и Thornwick). Тестът е в реалния браузър, в една зона (Thornwick Outskirts), без debug/симулация.

## Резултат (production dist на `8e0fac9d`, preview :5355, Chrome 1280x720, 0 грешки)

1. **Начало:** нов Warrior Male Easy в Thornwick, `Gold 300`, инвентар `Healing Draught x1`, `Mana Draught x1`.
2. **Купуване:** в магазина (роля Shop) на щанда има `Scroll of Town Portal — 50 ∞` (slot 2). Купен през реалния shop command (`playtest.buyItems([2])` → `{ ok: true, cost: 50, id: 500 }`); `Gold 300 → 250`, инвентар `Scroll of Town Portal x1`.
3. **Поле:** героят стига до `m01-outskirts` на плочка `[70.5, 15.0]`; HUD бутонът `K Portal` е активен, `state.zone = m01-outskirts`.
4. **Произнасяне (реален клик на `#btn-town-portal`):** свитъкът се изразходва (инвентар без scroll), героят се пренася в Thornwick на `[28.5, 22.5]`, бутонът става `K Return`, появява се тост `Blue Town Portal opened! Press [K] to return to the wilderness.`
5. **Връщане (същият бутон `#btn-town-portal`):** героят се връща в `m01-outskirts` на `[70.5, 15.5]` (точното място на произнасяне, ±0.5 плочка), зоната и HUD-ът са възстановени, тост `Returning through the Town Portal to the wilderness...`, 0 console/page грешки.
6. **Състояние:** златото остава 250 (само свитъкът е платен), героят е жив (120/120 HP), прогресът не се губи.

Скрийншоти:
- `docs/screenshots/2027-01-02-linking-spell-field-before.png` — Outskirts преди произнасяне, Gold 250, HUD `K Portal`.
- `docs/screenshots/2027-01-02-linking-spell-town.png` — Thornwick след произнасяне, тост за отворен портал, HUD `K Return`.
- `docs/screenshots/2027-01-02-linking-spell-return.png` — обратно в Outskirts на същата плочка, тост за връщане.

## Тестове

- `npx vitest run tests/tp1-town-portal.test.ts` → **3/3 passed** (свитъкът е unlimited на щанда, keybind K, произнасяне/връщане на точното място, отказ без свитък).
- `npx tsc --noEmit` 0, `check-repo` pass, `@biomejs/biome@2.6.8 lint` 0 errors (няма промени по код).
- `playwright e2e/iso-main.spec.ts` 4/4 (от Q33 проверката на същия build).

## Заключение

**DONE DeepSeek 02.01.2027 13:47 Sofia** — свързващото заклинание (Scroll of Town Portal) работи в реалния браузър в една зона: купуване, произнасяне от полето, пренасяне в града и връщане на точното място, с 3 живи скрийншота и 0 грешки. Без промяна по баланс/арт.
