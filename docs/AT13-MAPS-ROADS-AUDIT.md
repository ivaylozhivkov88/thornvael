# AT13 — Maps, roads, world links & spawn points audit/tests

- **Дата**: 2026-12-22 Sofia
- **Агент**: Antigravity (`Gemini Helium Low`)
- **Worktree**: `d:\ROM 2 clone\_wt-vel2`
- **Обхват**: read-only одит/тестове върху съществуващите Vitest тестове в `tests/` по шаблони `*map*`, `*world*`, `*path*`, `*nav*`, `*spawn*`, `*door*`, `*road*`, `*waypoint*`.
- **Не е пипано**: hero model, UI styles, paperdoll, map data, `src/`, `public/`, `Q10`/`RDY8`/`TP1`.

## Обобщени резултати от Vitest

Команда: `npx vitest run <27 files>`

- **Test Files**: `27 passed (27)`
- **Tests**: `289 passed (289)`
- **Failed**: `0`
- **Skipped**: `0`
- **Start at**: `19:32:43`
- **Duration**: `41.13s` (tests 48%, import 31%, transform 12%, setup 9%, worker 1%)
- **Stdout от `tests/q13-map-pass.test.ts`**: `Q13 navigation: arrived=30 diedEnRoute=0 moved=90 maps=90`

## Списък на изпълнените тестови файлове (27/27)

| # | Файл | Тестове | Резултат | Време |
|---|---|---|---|---|
| 1 | `tests/act-worlds.test.ts` | 4 | passed | 605ms |
| 2 | `tests/act1-maps-reachable.test.ts` | 1 | passed | 419ms |
| 3 | `tests/act1-single-map.test.ts` | 5 | passed | 15ms |
| 4 | `tests/act1-world-exits.test.ts` | 7 | passed | 40ms |
| 5 | `tests/act1-world.test.ts` | 11 | passed | 2172ms |
| 6 | `tests/act2-large-maps.test.ts` | 14 | passed | 1057ms |
| 7 | `tests/act3-large-maps.test.ts` | 14 | passed | 1275ms |
| 8 | `tests/act4-large-maps.test.ts` | 13 | passed | 1166ms |
| 9 | `tests/chokepoint-navigation.test.ts` | 3 | passed | 196ms |
| 10 | `tests/crossroads-of-ash.test.ts` | 3 | passed | 441ms |
| 11 | `tests/macro-map1.test.ts` | 2 | passed | 333ms |
| 12 | `tests/macro-map2.test.ts` | 2 | passed | 319ms |
| 13 | `tests/macro-map3.test.ts` | 2 | passed | 273ms |
| 14 | `tests/macro-map4.test.ts` | 2 | passed | 354ms |
| 15 | `tests/map-generator.test.ts` | 6 | passed | 508ms |
| 16 | `tests/map.test.ts` | 3 | passed | 86ms |
| 17 | `tests/one-map-per-act.test.ts` | 5 | passed | 629ms |
| 18 | `tests/q10-all-map-reachability.test.ts` | 48 | passed | 794ms |
| 19 | `tests/q10-minimap-goals.test.ts` | 1 | passed | 337ms |
| 20 | `tests/q10-p0-thornmaw-nav.test.ts` | 6 | passed | 99ms |
| 21 | `tests/q13-map-pass.test.ts` | 7 | passed | 37696ms |
| 22 | `tests/q148-map-art-wiring.test.ts` | 3 | passed | 37ms |
| 23 | `tests/rdy7-vane-path.test.ts` | 4 | passed | 15ms |
| 24 | `tests/respawn-super-uniques.test.ts` | 4 | passed | 314ms |
| 25 | `tests/skirmish-maps.test.ts` | 13 | passed | 411ms |
| 26 | `tests/world-decor.test.ts` | 2 | passed | 316ms |
| 27 | `tests/world-zones.test.ts` | 104 | passed | 815ms |

## Ключови проверки, покрити от тестовете

- **Валидност и достижимост (`q13-map-pass.test.ts`, `q10-all-map-reachability.test.ts`, `act1-maps-reachable.test.ts`)**: `validate()` е чист за всяка вградена карта; всички активни единици, exit цели/плочки, градски NPC-та и интерактивни обекти са достижими от spawn точката на героя (`90` карти в Q13 навигационния пас: `arrived=30 diedEnRoute=0 moved=90 maps=90`).
- **Свързаност на актовете и изходи (`act-worlds.test.ts`, `one-map-per-act.test.ts`, `act1-world-exits.test.ts`, `act1-single-map.test.ts`, `act2/3/4-large-maps.test.ts`, `macro-map1..4.test.ts`)**: по една stitched world карта на акт, валидни изходи, детерминистични стъпки без импорт на per-mission файлове.
- **Навигация и chokepoint-и (`chokepoint-navigation.test.ts`, `q10-p0-thornmaw-nav.test.ts`, `rdy7-vane-path.test.ts`, `q10-minimap-goals.test.ts`)**: зелени.
- **Spawn / Respawn / Декор / Зони (`respawn-super-uniques.test.ts`, `world-decor.test.ts`, `world-zones.test.ts`, `skirmish-maps.test.ts`, `crossroads-of-ash.test.ts`, `map-generator.test.ts`, `map.test.ts`, `q148-map-art-wiring.test.ts`)**: зелени.

## Неуспешни / пропуснати тестове

- **Failed**: `0`
- **Skipped**: `0`

## Бележка

`Not yet played by a person` — това е автоматизиран Vitest одит/пробег на съществуващите тестове за карти, пътища, world links и spawn points; без промени по игралния код.
