# GS2 — Seeded regression playtest

Един фиксиран playtest сценарий с фиксиран seed, който се пуска след всяка функция/поправка.
Пази регресии като замразения герой в Thornwick Market, без да чака човешки playtest.

## Сценарии

| Сценарий | Къде | Какво проверява |
|---|---|---|
| `act1-thornwick-outskirts-arrival` (seed `20261219`, 2400 тика) | `tests/gs2-seeded-regression.test.ts` | Реалният `act1-world` mission runtime: герой излиза от Thornwick, влиза в `m01-outskirts` (zone wake-up), стига до първата ловна точка, влиза в бой и убива поне един враг; без замръзване, stuck, NaN, извън картата или смърт. Пуска се два пъти подред и изисква еднакъв `simHash` (детерминизъм). |
| `live-thornwick-arrival` (seed `20261219`) | `e2e/gs2-seeded-regression.spec.ts` | Живият preview build в Thornwick: hero snapshot е наличен, часовникът върви (`sim.tick` расте), `paused() === false`, реална `moveTo` поръчка наистина мести героя, 0 page errors. Точно guard за A1FIX регресията. |

## Как се пуска

```bash
npm run playtest:regression                # seeded sim playtest + записва latest.json / DIFF.md
npm run playtest:regression -- --accept    # приема новата разлика за baseline (съзнателна промяна)
npx playwright test e2e/gs2-seeded-regression.spec.ts --reporter=list   # живият browser сценарий (иска npm run build)
```

## Файлове и работен процес

- `baseline.json` — приетият последен seeded snapshot (commit-нат).
- `latest.json` — резултатът от последния run (commit-нат; при идентичен код е същият като baseline).
- `DIFF.md` — човекочетим diff `latest` срещу `baseline` + таблица на инвариантите.
- `live-baseline.json`, `live-latest.json`, `live-DIFF.md` — същото за живия browser сценарий.

Правило след поправка:

1. Пусни `npm run playtest:regression` (и live e2e сценария, ако пипаш UI/boot/town).
2. Ако `DIFF.md` показва промени: прегледай полетата. Ако промяната е умишлена (баланс/съдържание), пусни `-- --accept` и commit-ни обновените `baseline.json` и `latest.json` заедно с `DIFF.md`.
3. Ако някой инвариант е `FAIL` (герой замръзнал, не влиза в зона, не се движи, мъртъв, NaN, non-determinism), тестът/CI пада — това е регресия, не се приема с `--accept`.

Hard инварианти (падат теста): `heroAlive`, `finiteState`, `heroMoved`, `notFrozen`, `enteredOutskirts`, `combatHappened`, `noPathStuck`, `tickAdvanced`; за live: `loaded`, `tickAdvanced`, `notPaused`, `heroMoved`, `noPageErrors`.

## Ограничения (честно)

- Sim сценарият е детерминиран, но не пипа DOM/Pixi; живият browser сценарий е отделен и мери само стабилните проверки (не точни координати/тикове), за да не флапва под бавен headless renderer.
- Не покрива целия Акт I (само първия град → първата зона → първия бой); пълният playtest остава ръчен/бот.
