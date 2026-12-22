# Thornvael — врагове Act 2, special анимации (чернова)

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
- `enemies-act2-special-cast.webp` — casting/charge-up пози. Проверен визуално: 16/16, ред верен.
- `enemies-act2-projectiles.webp` — само проектил/ефект в клетка или празна magenta клетка. Проверен визуално: 8 проектилни и 8 празни клетки на правилните позиции.

## Кои имат специална атака
Dune Lurker (ambush burst от пясък), Pale Burrower (burrow), Fetish Blowdart (dart), Witch Doctor (hex), Spore Matron (spore cloud), Mire Wisp (flare/orb), Lantern Eel (electric), Claw Viper (вероятно venom spit).

## Кои НЯМАТ специална атака — изрично
- Само brute force, в special-cast имат само roar/charge-up placeholder поза: Dune Beast, Maggot Swarm, Basalt Brute, Salt Crab, Flintback, Silt Colossus.
- Без ясна специална: Dune Scarab, Sand Raider — също само charge-up/roar.
- Без проектил (празна magenta клетка в projectiles): Sand Raider, Dune Scarab, Dune Beast, Maggot Swarm, Basalt Brute, Salt Crab, Flintback, Silt Colossus.
- Проектили: sand burst (Dune Lurker), venom spit (Claw Viper), dirt clods (Pale Burrower), dart (Fetish Blowdart), hex bolt (Witch Doctor), spore puff (Spore Matron), wisp orb (Mire Wisp), electric orb (Lantern Eel).

## Липсва / чака решение
- Решение на екипа: потвърждават ли се специалните атаки по-горе от данните, или списъкът е чернова; Claw Viper venom е предположение.
- В special-cast пясъчните ефекти при Dune Lurker/Dune Beast запълват клетката с не-magenta фон — трудно chroma-key рязане.
- Projectiles: dart прилича на стрела, hex bolt на лилав винт, wisp orb частично изрязан в левия ръб, sand burst не е центриран.
- Не е нарязано, не е тествано в играта.
