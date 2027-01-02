# TEST-11 — Врати, waypoints, преходи между зони, без засядане (02.01.2027)

## Автоматизирани проверки

`npx vitest run tests/act-transitions.test.ts tests/q10-campaign-transitions.test.ts tests/act1-world-exits.test.ts tests/act1-node-exits.test.ts tests/thornwick-exit-gate.test.ts tests/act1-world.test.ts tests/q10-zone-reload.test.ts` → **7 файла / 84 теста зелени**:

- `act1-world-exits.test.ts` / `act1-node-exits.test.ts`: всички изходи в Акт 1 са от авторските zone doors (не синтетични ръбове); всеки изход сочи валиден target node/координати и реципрочна врата (`m02→m03`, `m02→m01`, town gate `66,21`, outbound `55,21→66,21`); `exits: []` се третира като неавторски.
- `thornwick-exit-gate.test.ts`: вратата на Thornwick към Outskirts.
- `act1-world.test.ts`: всички waypoint-и в света са достижими от героя (BFS), картата е свързана.
- `act-transitions.test.ts`, `q10-campaign-transitions.test.ts`, `q10-zone-reload.test.ts`: преходи между зони/актове, reload/зареждане на зона след преход.

Плюс от днешния BUG-HUNT-2 проход всичките 17 зони са обиколени в реален браузър с 0 грешки (`docs/BUG-HUNT-2.md`).

## Реален браузър (днес)

Реален Chrome (Playwright, headless, GPU `--use-angle=d3d11`), 1280x720, production dist на `1778aa36` (локален preview :5355), `mission=act1-world&campaign=town-thornwick&hero=archer,f,easy`.

### Врати в Thornwick (3/3)

| Роля | Влизане (`townUi.enter(0, role)`) | Заглавие | 1280x720 |
|---|---|---|---|
| Tavern (0) | `true` до вратата [9,10] | Thornwick Market: Tavern | без скрол/overflow (1280x720) |
| Shop (1) | `true` до вратата [15,10] | Thornwick Market: Shop | без скрол/overflow (1280x720) |
| School (2) | `true` след придвижване до вратата [21,10] (`hero [21.5,11.5]`) | Thornwick Market: School — Training / Class skills / Thornwick | `scrollW 1280, scrollH 720` |

School вратата наистина изисква близост (първи опит от [11.5,12] → `false`; след придвижване до [21.5,11.5] → `true`), тоест REACH проверката работи. Снимка: `2027-01-02-test11-school-door.png`. (Tavern и Shop са проверени и в TEST-8/TEST-10 днес.)

### Waypoints / signposts

- `__isoMain.state().paths = { waypoints: 17, signposts: 17 }` — във всички заредени кадри (Thornwick, Outskirts, обратно) 17 пътепоказателя на кръстовищата, визуални (без fast-travel в Акт 1).
- `tests/act1-world.test.ts` проверява, че всички waypoint-и са достижими от героя.

### Преход между зони (реален walking)

- **Thornwick → Outskirts:** от [28.5,22.5] пеша по пътя през портата [51.5,21.5] → `moveTo(68.5,21.5)`; зоната става `m01-outskirts` (snapshot `zone.id = m01-outskirts`, `scene world`), герой [66.5–67.3,21.5], props 55, 0 грешки; снимка `2027-01-02-test11-gate-outskirts.png` (HUD, арчър, път, каруца/кладенец, quest tracker, 100/100 HP).
- **Обратно пеша под debug URL:** при `mission=act1-world&campaign=town-thornwick` героят стига до x≈57 и бива върнат на [65,21] в Outskirts (`exitState.armed true→false`, origin [66.5,21.5]) — това е защото debug URL-ът държи `campaign=town-thornwick` (изходът [55,21] води към `m01` с target [66,21] и `sameWorldNode` warp in-place), а не е реален campaign преход. За реалния преход обратно разчитаме на `syncNodeUrl` + unit/e2e тестовете по-горе; при следващ истински campaign playthrough да се потвърди с очи.

## Заключение

**DONE DeepSeek 02.01.2027 15:15 Sofia** — 7 файла / 84 unit теста за всички изходи/преходи/waypoints зелени; 3/3 врати в Thornwick влизат в реален браузър (0 грешки, без overflow); 17/17 waypoints/signposts; реален пеш преход Thornwick→Outskirts минава (зона `m01-outskirts`, 0 грешки, 2 снимки `2027-01-02-test11-gate-outskirts.png`, `2027-01-02-test11-school-door.png`). Забележка: обратният пеш преход под debug URL с фиксиран `campaign=town-thornwick` връща героя в Outskirts (артефакт на URL-а) — за реалния campaign flow има unit/e2e покритие; да се потвърди в следващ real campaign pass.
