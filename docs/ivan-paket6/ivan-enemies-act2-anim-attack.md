# Thornvael — врагове Act 2, attack анимации (чернова)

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
- `enemies-act2-attack-windup.webp` — замах назад, оръжие/нокът/челюст вдигнати. Проверен визуално: 16/16, ред верен.
- `enemies-act2-attack-impact.webp` — удар надясно при пълно разгъване. Проверен визуално: 16/16, ред верен, magenta, без текст. Fetish Blowdart духва тръбата, Witch Doctor каства hex, Spore Matron пръска спори, Mire Wisp flare, Lantern Eel хапе с фенер.

## Липсва / чака решение
- Дизайн дрейф в impact: Maggot Swarm е станал големи червеи с усти, Pale Burrower е червей с огромна паст вместо къртичеподобно — не съвпада 1:1 със standing/walk. Fetish Blowdart тръбата прилича на тромпет. Lantern Eel носи буквален фенер.
- Fetish Blowdart е по-малък от останалите във windup; pivot/baseline приблизителни.
- Recovery кадър след impact не е възложен и не е правен.
- Не е нарязано, не е тествано в играта.
