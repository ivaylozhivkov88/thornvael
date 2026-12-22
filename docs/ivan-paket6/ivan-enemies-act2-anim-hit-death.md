# Thornvael — врагове Act 2, hit/death анимации (чернова)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Мащаб: от standing листа `thornvael-enemies-act2/enemies-act2-sheet1.webp` (1600x1600, клетка 400x400); анимационните листове са същия формат 1600x1600, клетка 400x400, еднакъв мащаб/pivot/baseline по задание, приблизително постигнато — не пикселно точно, иска ръчно подравняване при slice.
- Формат: 4x4, magenta #FF00FF, без текст/рамка/сянка/земя, цяла фигура, надясно (RIGHT). Чернови за одобрение, нищо не е публикувано и нищо не е вкарано в играта.
- Имена по клетки (редът от ivan-enemies-act2.md):

| | Клетка 1 | Клетка 2 | Клетка 3 | Клетка 4 |
|---|---|---|---|---|
| Ред 1 | Dune Lurker | Sand Raider | Dune Scarab | Claw Viper |
| Ред 2 | Dune Beast | Maggot Swarm | Basalt Brute | Pale Burrower |
| Ред 3 | Salt Crab | Fetish Blowdart | Witch Doctor | Spore Matron |
| Ред 4 | Mire Wisp | Flintback | Lantern Eel | Silt Colossus |

## Направено
- `enemies-act2-hit.webp` — отдръпване от удар, малък impact flash, без gore. Проверен визуално.
- `enemies-act2-death.webp` — срутени на baseline, настрани/по гръб. Проверен визуално: 16/16, ред верен; Mire Wisp faded, Maggot Swarm разпръснат, Basalt Brute разпаднат на камъни, Silt Colossus на купчина, Scarab/Crab по гръб.

## Липсва / чака решение
- Някои паднали в death гледат наляво; мащабът варира (Lantern Eel по-малък в death, Fetish Blowdart дребен в hit).
- Само по един hit и един death кадър; corpse/decay кадър не е възложен.
- Не е нарязано, не е тествано в играта.
