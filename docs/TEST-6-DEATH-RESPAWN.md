# TEST-6 — Смърт и respawn, без загуба на прогрес (02.01.2027)

## Реален браузър (днес)

Реален Chrome (Playwright, headless, GPU `--use-angle=d3d11`), 1280x720, production dist на `1778aa36` (локален preview :5355), `mission=act1-world&campaign=town-thornwick&hero=warrior,m,easy`.

- Герой [68,21.5] в `m01-outskirts`: Gold 300, XP 0, Level 2, inv 2, HP 120/120.
- HP свалено на 1 и героят пратен към най-близката глутница (Briar Hound [82.5,21.5]): реален бой → смърт на стъпка 10 (`deaths = 1`, `lastKiller = "Briar Hound"`).
- **Respawn:** герой е автоматично в `town` на [9.5,10.5] (вратата на таверната), HP 120/120; показан е модал **„You Have Fallen“** — „Slain by: Briar Hound“, „Total Deaths: 1“, „Your gold and equipment remain intact.“, бутон **„Revive in Town“**.
- **Прогрес:** Gold 300 = 300, XP 0 = 0, Level 2 = 2, inv 2 = 2 (запазени 1:1); 0 console/page грешки.
- Снимка: `docs/screenshots/2027-01-02-test6-respawn.png`.

## Защо това покрива всички 17 зони

Акт 1 е един непрекъснат свят с един град (`towns[0]`) за всички зони; `respawnHero()` (в `src/sim/hero.ts`) при смърт винаги връща героя при `towns[0].door[0]` → [9.5,10.5], запазва злато/екип/инвентар и увеличава `deaths`. Няма зона-специфичен respawn код, който да се различава. `respawnHero` е покрит и от unit тестовете (`hero-death-revive.test.ts`: killer name, deaths++, respawn; `respawn-super-uniques.test.ts`: respawn на super-unique врагове).

## Автоматизирани проверки

`npx vitest run tests/save.test.ts tests/hero-death-revive.test.ts tests/respawn-super-uniques.test.ts tests/tp1-town-portal.test.ts tests/input.test.ts tests/rdy8-p0-save-continue.test.ts tests/q10-cycle-save.test.ts tests/savebackup.test.ts` → **8 файла / 54 теста зелени**.

**Статус: DONE DeepSeek 02.01.2027 15:35 Sofia** — реален Chrome: смърт в бой (Briar Hound) → respawn в Thornwick [9.5,10.5] с пълно HP, модал „You Have Fallen / Revive in Town“, запазени Gold/XP/Level/inv, 0 грешки; общ код за всички зони; 8 файла / 54 unit теста.
