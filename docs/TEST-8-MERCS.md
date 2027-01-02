# TEST-8 — Наемници: наемане на всички, смърт, възстановяване, заплата, екипировка (02.01.2027)

## Реален браузър (днес, 2 сесии)

Реален Chrome (Playwright, headless, GPU `--use-angle=d3d11`), 1280x720, production dist на `1778aa36` (локален preview :5355), `mission=act1-world&campaign=town-thornwick&hero=warrior,m,easy`, реален клик по картата на наемника и по бутона в таверната.

### Сесия A (приятелска двойка 0 + 2)

- Начално: Gold 300, 4-те наемника в таверната `hidden=1`, цени от картите: Henric Voss 60, Bram Tolliver 60, Odo Fenwick 80, Corvin Ash 140; показани bond икони (🤝/⚔).
- Клик **Henric Voss** → бутон `Hire 60` → клик: Gold `300 → 240`, unit 1 `hidden=0`, HP 60/60, бутон `Hired`.
- Клик **Odo Fenwick** → `Hire 80` → клик: Gold `240 → 160`, unit 3 `hidden=0`, HP 40/40, бутон `Hired`.
- **Смърт:** HP на Henric е свалено на 0 (симулация на падане в бой); картата му става `Raise the fallen: 36 gold · 🤝 Fenwick · ⚔ Tolliver, Ash`, бутонът в таверната `Raise the fallen 36` (`hidden=0, hp=0`).
- Клик **Raise the fallen**: Gold `160 → 124` (такса 36 = 60% от 60), Henric `hp=60/60`, бутон `Hired`; 0 console/page грешки.
- Снимки: `2027-01-02-test8-pair-a-hired.png`, `2027-01-02-test8-fallen.png`, `2027-01-02-test8-revived.png`.

### Сесия B (приятелска двойка 1 + 3)

- Fresh сесия: клик **Bram Tolliver** → `Hire 60` → Gold `300 → 240`, unit 2 `hidden=0` HP 60/60.
- Клик **Corvin Ash** → `Hire 140` → Gold `240 → 100`, unit 4 `hidden=0` HP 35/35.
- 0 грешки; снимка `2027-01-02-test8-pair-b-hired.png`.

И така **всичките 4 наемника** (Henric Voss, Bram Tolliver, Odo Fenwick, Corvin Ash) са наети поотделно с реален клик; приятелските двойки (0+2 и 1+3) работят, а rival комбинациите са проверени в Q33 (`docs/Q33-MERCENARY-BONDS-CHECK.md`) — отказ „Rivals Refuse“ и HUD 🤝/⚔.

## Автоматизирани проверки

`npx vitest run tests/merc-follow.test.ts tests/party-squad.test.ts tests/squad-bar.test.ts tests/t036-warlord-mercs.test.ts tests/q7-traitor-merc.test.ts tests/mercenary-bonds.test.ts` → **6 файла / 26 теста зелени** (следване, задържане, Warlord бонуси, Q33 bond +5%/−5%, rival отказ, max 2, HUD squad bar, traitor merc).

## Заплата и екипировка

- **Заплата:** в симулацията няма периодична заплата/wage механизъм (проверено с търсене в `src/**/*.ts`: няма `wage` логика; `town.ts` има само `hire`/`revive` такси и `rest`). Наемникът се плаща еднократно при наемане (60/60/80/140 g) и при revive (60% от цената). Ако Ивайло иска заплата, това е нова баланс промяна и чака негово решение.
- **Екипировка:** наемниците нямат собствен инвентар/paperdoll в играта (екипировката е само за героя — виж TEST-10); те ползват базовите си статове от `DEFS` (HP/damage/accuracy/defence, показани в таверната).

## Забележка

- `docs/ECONOMY-REPORT.md` пише revive 50% от цената, а `src/sim/town.ts` `reviveFee` е 60% (тук наблюдавано 36 g от 60 = 60%). Не е променян баланс; разминаването е само в текста на доклада.

**Статус: DONE DeepSeek 02.01.2027 15:03 Sofia** — 4/4 наемника наети в реален браузър (2 сесии, 0 грешки), смърт + revive в таверната (36 g, HP възстановено), 6 файла / 26 unit теста, 4 снимки.
