# Thornvael — врагове Act 2, walk анимации (чернова)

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
- `enemies-act2-walk-frame1.webp` — contact, преден крайник напред. Проверен визуално.
- `enemies-act2-walk-frame2.webp` — passing/down.
- `enemies-act2-walk-frame3.webp` — opposite contact. Проверен визуално: 16/16, ред верен, надясно, magenta, без текст.
- `enemies-act2-walk-frame4.webp` — passing/up.
- Mire Wisp и Lantern Eel са bob/drift цикъл, Maggot Swarm undulation.

## Огледало
Всички кадри са само надясно (RIGHT). За наляво се оглежда хоризонтално при вкарване (flip), отделен лист не е правен. Внимание: асиметрични детайли (скимитар при Sand Raider, тръба при Fetish Blowdart, жезъл при Witch Doctor, фенер при Lantern Eel) ще сменят ръката при огледало — чака решение дали това е приемливо или трябват отделни LEFT листове.

## Липсва / чака решение
- Консистентността на дизайните между кадрите не е гарантирана; някои силуети докосват ръба на клетката (опашка Dune Lurker, пламъци Mire Wisp, крака Silt Colossus) — възможен лек crop при 400x400 slice.
- Мащабът не е напълно еднакъв (Basalt Brute/Silt Colossus по-високи, Maggot Swarm по-нисък).
- Не е нарязано на спрайтове, не е тествано в играта, мащаб спрямо живата игра не е проверен (резен A).
