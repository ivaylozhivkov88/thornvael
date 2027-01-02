# Save/load, смърт, respawn, town portal — проверка (02.01.2027)

## Автоматизирани проверки (локално, 02.01.2027)

`npx vitest run tests/save.test.ts tests/hero-death-revive.test.ts tests/respawn-super-uniques.test.ts tests/tp1-town-portal.test.ts tests/input.test.ts tests/rdy8-p0-save-continue.test.ts tests/q10-cycle-save.test.ts tests/savebackup.test.ts` → **8 файла / 54 теста зелени** (2.67 s).

Покрити сценарии:
- `save.test.ts` / `savebackup.test.ts` / `rdy8-p0-save-continue.test.ts` / `q10-cycle-save.test.ts`: запис/зареждане, Continue не смесва герои, backup, цикъл на кампанията.
- `hero-death-revive.test.ts`: смърт на героя и възкресение (temple/revive).
- `respawn-super-uniques.test.ts`: respawn на super-unique босове.
- `tp1-town-portal.test.ts`: Scroll of Town Portal (връщане в град и обратно).
- `input.test.ts`: входно устройство/управление.

## В игра (наблюдения от днешните проби в реален Chrome, production dist bf58b99b)

- `Scroll of Town Portal` се продава в магазина за 50 g (видян в shop панела при Forge проверката).
- 17/17 зони и 4/4 e2e сценария: 0 console/page грешки, 0 загубени състояния при преходи между зони (e2e ЦАМ-1 обикаля 7 зони на един сеанс).
- Playtest бележки (Q8): смърт на герой/наемник и възкресение в град работят; загуба на прогрес не е наблюдавана.

## Заключение

Няма регресии в unit тестовете (54/54) и живите проби днес; пълна ръчна игра на 10 save/load точки (TEST-7) остава за пълния playthrough.
