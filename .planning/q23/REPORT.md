# Q23 — Farm зони с характер: измервания и дизайн

## Подход

Без нови системи: три съществуващи skirmish карти получават измерена роля
(регистър `src/farm-zones.ts`, тагове в skirmish select екрана в `src/shell.ts`).
Изборът е между шест кандидата (трите 66-foe 1v1 карти и трите 179-foe boss карти),
измерени с един и същ бот (Q18 път: attack orders + draughts + class skills,
документирани ускорители) за фиксиран 20 000-tick прозорец на seed 31337.

## Измервания (20 000 тика = 1000 game-секунди при 20 tick/s)

| Карта | XP | Злато | Килове | Предмети | Unique-и | Бос мъртъв |
|---|---|---|---|---|---|---|
| skirmish-fen-attrition (Blackmire Basin) | **884** | 792 | 95 | 0 | 0 | — |
| skirmish-quarry-passes (Split-Stone Passes) | 659 | **1124** | 82 | 1 | 0 | — |
| skirmish-citadel-crown (Throne of Cinders) | 459 | 603 | 79 | 1 | **1** | **да (Ashkarath)** |
| skirmish-night-bastion | 44 | 817 | — | 1 | 0 | — |
| skirmish-four-corners | 794 | 1068 | — | 0 | 0 | не в прозореца |
| skirmish-wardstone-ring | 384 | 593 | — | 0 | 0 | не в прозореца |

На минута игрово време: fen-attrition ≈ 53 XP/min срещу quarry ≈ 40 XP/min;
quarry ≈ 67 gold/min срещу fen ≈ 48 gold/min.

## Дизайннатите зони

- **XP — Blackmire Basin** (`skirmish-fen-attrition`, таг „Farm · XP“):
  най-високият XP темп (884 срещу 659 на currency зоната при същия прозорец).
  При къси прозорци (8000 тика) двете карти са равни (144 XP) — предимството на
  Blackmire идва от по-късните вълни на директора, измерено честно тук.
- **Валута — Split-Stone Passes** (`skirmish-quarry-passes`, таг „Farm · Gold“):
  най-високото злато (1124 срещу 792 на XP зоната).
- **Boss loot — Throne of Cinders** (`skirmish-citadel-crown`, таг „Farm · Boss loot“):
  Ashkarath умира в прозореца и drop-ва unique (lootDiagnostics uniques ≥ 1) —
  единствената кандидат карта, при която босът пада за 20k тика при този бот.

## Обещание срещу реалност

Преди Q23 нямаше player-facing обещания за тези карти в codex/map-locations
(проверено с grep) — т.е. нямаше разминаване за поправяне. Новият таг в select
екрана е обещанието; `tests/q23-farm-zones.test.ts` го пази с числа: XP зоната
трябва да бие currency зоната по XP, currency — по злато, а бос зоната трябва
да дава бос труп + unique в прозореца. Ако баланс се промени и някое твърдение
спре да е вярно, тестът пада.

## Цикъл

Farm цикълът е director вълните на skirmish картите (respawn през прозореца;
килове 95/82 при 20k тика надвишават авторените 66 единици) — няма нужда от
ръчно рестартване между цикли.
