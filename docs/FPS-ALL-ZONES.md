# FPS във всички 17 зони на Акт 1 (02.01.2027)

## Метод

- Реален Chrome (Playwright, `channel: 'chrome'`, headless, GPU `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`), viewport 1280x720, production dist на `1778aa36` (локален preview :5355; същият build като Deploy).
- `mission=act1-world&campaign=town-thornwick&hero=archer,f,easy`, изчакване на пълния арт (`art.ready >= art.total`), после за всяка зона: `__game.setCameraFollow(false); __game.centerOn(x, y)`, 1.1 s settle и 2.2 s `requestAnimationFrame` измерване (avg fps, p95 frame ms). Координатите са същите като BUG-HUNT-2 (`docs/BUG-HUNT-2.md`).
- 0 console/page грешки във всички зони.

## Резултати

| Зона | FPS (avg) | p95 frame | Пропа | Врагове | Топли светлини |
|---|---:|---:|---:|---:|---:|
| zone0-thornwick | 60.3 | 16.9 ms | 86 | 0 | 30 |
| zone1-outskirts | 60.2 | 17.0 ms | 44 | 0 | 1 |
| zone2-willows | 60.2 | 16.9 ms | 36 | 0 | 2 |
| zone3-ford | 60.3 | 16.9 ms | 30 | 0 | 5 |
| zone4-granary | 60.2 | 17.0 ms | 31 | 0 | 0 |
| zone5-bluff | 60.4 | 16.9 ms | 12 | 0 | 2 |
| zone6-warcamp | 60.2 | 17.0 ms | 17 | 0 | 2 |
| zone7-fen | 60.2 | 16.9 ms | 33 | 0 | 12 |
| zone8-ravenwatch | 60.3 | 17.0 ms | 69 | 0 | 3 |
| zone9-sanctum | 60.4 | 16.9 ms | 54 | 0 | 10 |
| zone10-passage | 60.2 | 16.9 ms | 23 | 0 | 9 |
| zone11-greywood | 60.4 | 17.0 ms | 79 | 1 | 9 |
| zone12-vanguard | 60.4 | 17.0 ms | 61 | 0 | 7 |
| zone13-alder | 60.5 | 16.9 ms | 80 | 0 | 6 |
| zone14-hunt | 60.5 | 16.8 ms | 87 | 0 | 2 |
| zone15-undervault | 60.2 | 17.0 ms | 25 | 0 | 4 |
| zone16-ashbrook | 60.2 | 16.9 ms | 69 | 0 | 4 |

## Заключение

**DONE DeepSeek 02.01.2027 14:55 Sofia** — всичките 17 зони държат **60.2–60.5 fps** (p95 16.8–17.0 ms) на desktop хардуер в реалния Chrome, 0 грешки. Това е лабораторно измерване на desktop GPU, не на истински телефон; мобилният тест е в `docs/MOBILE-TEST.md` (60.6 fps в бой на 390x844). Без промяна по арт/баланс/код. Скрийншоти на зоните: `docs/screenshots/2027-01-02-zone*.png`.
