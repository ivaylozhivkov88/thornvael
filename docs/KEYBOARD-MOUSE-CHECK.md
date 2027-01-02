# Клавиатура и мишка — проверка (02.01.2027)

## Какво е проверено

- **e2e `e2e/iso-main.spec.ts` (реален Chrome, 4/4 зелени):**
  - Тест 2 "classic mouse mode": реален ляв клик избира героя; Shift + десен клик дава move ордер и героят се движи >0.8 плочки за 2.2 s (0 грешки).
  - Тест 1: view math round-trip с реални координати; `#btn-controls` превключва WASD/Mouse.
- **Input unit тестове:** `tests/input.test.ts` + `tests/controls-digits-groups.test.ts` + `tests/camera-controls.test.ts` → **3 файла / 19 теста зелени** (жестове, picking, digit keys, WASD посоки/кламп).
- **Реален browser probe (production dist `1778aa36`, локален preview :5355, Chrome 1280x720, 0 console/page грешки):**
  - **WASD движение (реални клавиши):** KeyS задържан 800 ms → героят тръгва юг (0.66 плочки при ниска стартова честота на кадрите); след `keyup` на KeyS героят **спира веднага** — 10 проби по 200 ms показват 0.00 плочки допълнително движение (преди поправката имаше остатъчен move ордер до 2.5 плочки). Няма залепнал клавиш.
  - **Mouse mode:** след превключване на `Mouse`, реален ляв клик върху героя + Shift+десен клик на земята → героят се движи **3.62 плочки** и след отпускане спира (drift 0.00 за 0.9 s); HUD показва „Movement Orders“.
  - **Атака:** в Thornwick Outskirts, Mouse mode, реален ляв клик върху враг → бой с глутницата, героят получава щети (120→111 HP), 0 грешки.
  - **Pickup:** след боя златото пада до 8 g и се вдига автоматично при приближаване: `Gold 300 → 308`, тост „8 gold“ долу вляво (виж `2027-01-02-test13-attack-pickup.png`).

## Поправка

- **`1778aa36` `fix(input): stop hero on release...`** в `src/input-controller.ts`: при `keyup` на move клавиш, ако няма други задържани move клавиши и режимът е WASD, героят се спира веднага (`sim.stop(sim.hero.id)`). Преди това всеки tick на WASD издаваше move ордер на 2.5 плочки напред и след отпускане героят довършваше пътя — усещаше се като залепнал клавиш.

## Скрийншоти

- `docs/screenshots/2027-01-02-test13-mouse-move.png` — Mouse mode, реален Shift+RMB move ордер, героят е стигнал до сградата, Gold 300.
- `docs/screenshots/2027-01-02-test13-attack-pickup.png` — Mouse mode бой в Outskirts: глутница край героя, HP 111/120, `Gold 308` и тост „8 gold“ (pickup).

## Заключение

**DONE DeepSeek 02.01.2027 14:10 Sofia** — движение с WASD (спира веднага при отпускане, без залепнали клавиши), класически mouse move/attack, pickup и HUD работят в реален браузър; 19 unit теста + e2e 4/4; без промяна по баланс/арт.
