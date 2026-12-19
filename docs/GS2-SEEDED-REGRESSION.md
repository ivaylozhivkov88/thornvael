# GS2 — Seeded regression playtest (handoff / предавателна карта)

- Задача / claim: `GS2` в `docs/AGENT-QUEUE.md`, DeepSeek, 2026-12-19 10:08 Sofia
- Код commit: `c438f47a` (feat(gs2): seeded regression playtest)
- Източник: `docs/MUSE-CORRECTIONS.md` 2026-12-18 20:24 + 20:26 (идея №2 от Claude Code Game Studios, без чужд шаблон)

## Какво е внедрено

1. **Seeded sim playtest** — `tests/gs2-seeded-regression.test.ts`:
   - фиксиран сценарий `act1-thornwick-outskirts-arrival`, seed `20261219`, 2400 тика (96 s при 25 Hz);
   - реалният `act1-world` mission runtime (`createMission` + `createHero` + `g.ai.commands`): герой върви из Thornwick по фиксиран маршрут, излиза през източната врата, влиза в `m01-outskirts` (zone wake-up), стига до ловната точка, после влиза в бой с най-близкия враг по детерминиран ред;
   - пуска се **два пъти** в един тест и изисква еднакъв `simHash` (детерминизъм) и еднакви hero/zones;
   - snapshot: hero x/y/hp/maxHp/level/xp/gold/packStacks, zone, zonesVisited, heroTilesMoved, maxFrozenTicks, maxPathStuck, kills, aliveFoes, checkpoints, simHash, invariants;
   - hard инварианти (падат теста): `heroAlive`, `finiteState`, `heroMoved`, `notFrozen`, `enteredOutskirts`, `combatHappened`, `noPathStuck`, `tickAdvanced`.
2. **Baseline + diff запис** — `docs/playtest-regression/`:
   - `baseline.json` (приет snapshot), `latest.json` (последен run), `DIFF.md` (diff по поле + таблица инварианти);
   - при идентичен код `DIFF.md` казва `IDENTICAL`; при промяна във фиксирания сценарий diff-ът се записва поименно (поле | baseline | latest), без тестът да пада за софт промени;
   - `node tools/run-gs2-regression.mjs --accept` (или `npm run playtest:regression -- --accept`) приема новата разлика за baseline;
   - `npm run playtest:regression` пуска сценария и обновява latest/DIFF.
3. **Live seeded browser сценарий** — `e2e/gs2-seeded-regression.spec.ts`:
   - фиксиран URL със seed: `/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&session=20261219&playtest=1&quality=low`;
   - проверява: hero snapshot зареден, `sim.tick` расте, `paused() === false` (точно guard за A1FIX регресията „замразен герой в Thornwick Market“), реална `moveTo` поръчка мести героя с ≥1 плочка, 0 page errors;
   - записва `live-latest.json` / `live-DIFF.md` и ги diff-ва срещу `live-baseline.json`.
4. **Документация** — `docs/playtest-regression/README.md` (как се пуска, работен процес след поправка, ограничения).

## Доказателство (локално на `c438f47a`)

- `node tools/run-gs2-regression.mjs` → 1/1 pass, ~1.8 s; два последователни run-а дават `simHash = 3551819045`; `DIFF.md` = `IDENTICAL`.
- Baseline числа: hero (188.43, 74.97), zone `m01-outskirts`, zonesVisited `town, m01-outskirts`, heroTilesMoved 184.14, maxFrozenTicks 0, maxPathStuck 0, kills 4, aliveFoes 7, level 2, xp 210, gold 363, всички 8 инварианта `pass`.
- `node node_modules/@playwright/test/cli.js test -c playwright.config.ts e2e/gs2-seeded-regression.spec.ts --reporter=list` → 1 passed (~12–16 s на нов build); повторен run дава `live-DIFF.md` = `IDENTICAL`, `live-latest.json`: всички 5 check-а `pass`, heroStart `[14.5, 14.5]`.
- `node node_modules/typescript/bin/tsc --noEmit` → 0 грешки; `node tools/check-repo.mjs` → `Repo check passed (8672 files)`; `node tools/validate-all.mjs` → OK; biome 2.6.8 lint на новите 3 TS/MJS файла → `Checked 3 files... No fixes applied`.
- CI/Deploy: CI `50464351762` success + Deploy `50464351769` success на `c438f47a`.

## Предавателна карта

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| Фиксиран сценарий + фиксиран seed | built | `tests/gs2-seeded-regression.test.ts` (seed `20261219`, 2400 тика) и live e2e URL със `session=20261219` |
| Разликата спрямо предишния пробег се записва | built | `DIFF.md` + `latest.json` срещу `baseline.json`; live `live-DIFF.md` + `live-latest.json` срещу `live-baseline.json` |
| Автоматично хващане на замразен герой (Thornwick) | built | live e2e `notPaused` + `tickAdvanced` + `heroMoved`; sim `notFrozen` + `heroMoved` + `noPathStuck` |
| Повторяемост / детерминизъм | built | два run-а в теста с еднакъв `simHash`; два живи run-а → `IDENTICAL` |
| Пуснат след поправка (работен процес) | built | `npm run playtest:regression`; `--accept` за умишлена промяна; описан в README |
| CI + Deploy на един HEAD | built | `c438f47a` — CI `50464351762` success, Deploy `50464351769` success |
| Inject-fault проверка (изкуствено замразяване) | not assessed | не е инжектиран fault в текущия build; guard-ът е проверен на реален минаващ build, не срещу счупен |
| Пълен Акт I / всички класове / реални quest-и | missing | сценарият е първи град → първа зона → първи бой; пълният playtest остава ръчен/бот |

Not yet played by a person: не — живият сценарий е автоматизиран Playwright preview; човек не е играл новия build.

## Честни остатъци

- Сценарият покрива само началото на Акт I (Thornwick → m01-outskirts → първи бой); не е пълен playtest и не пипа всички класове/трудности.
- Sim частта е детерминирана и бърза, но не рендерира Pixi/DOM; живата част е отделен Playwright тест и сравнява само стабилните булеви проверки (не точни координати/тикове), за да не флапва под бавен headless renderer.
- При умишлена промяна на баланс/съдържание, която мени snapshot-а, е нужен `--accept`, за да се обнови baseline; иначе diff-ът се записва в `DIFF.md`/`latest.json` и остава за преглед.
- Не е правена inject-fault проверка (изкуствено счупена пауза); live guard-ът е потвърден на реален зелен build.

## Една конкретна следваща корекция

Добави още един checkpoint в сценария за влизане в конкретна сграда/диалог в Thornwick (напр. сервизен NPC / quest talk), за да покрива и градските услуги, а не само движение + бой.
