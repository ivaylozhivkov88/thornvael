# Thornvael — NPC extra лист (арт чернова, пакет 6, задача 23)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Файл: `npc-extra.webp`, 1600x1600, 4x4, клетка 400x400, magenta фон, без текст и рамки, цяла фигура, еднакъв мащаб, децата естествено по-ниски.
- Статус: чернова за одобрение, нищо не е публикувано. Новите 16 са архетипи-чернови, не съществуващи NPC от данните, без имена.

## Направено

Нови 16 разнообразни townsfolk: деца, старци, стражи и други, проверено визуално, всички в зададения ред, ходяща/стояща поза.

## Walk бележка

Позите са ходящи/стоящи и подходящи като база за walk цикъл, но това е един лист с една поза на фигура, не frame 1/frame 2 двойка като задача 21. За анимация ще трябват втори кадър и idle за същите 16, с риск от дрейф на външния вид и смяна на реквизитната ръка, както при задача 21.

## Липсва / честно

- Фонът е близко до #FF00FF, проба ъгъл около (252,1,245), не точен цвят; keying иска толеранс.
- Няма имена, ролите са архетипи; не е нарязан, мащабът в играта не е проверен.

## Чака решение

Ивайло да реши: да се правят ли walk frame 2 и idle за тези 16, и да получат ли имена/роли в градовете.

## Роли по клетки

| Клетка | Роля |
|---|---|
| R1C1 | Little girl with basket of flowers |
| R1C2 | Little boy with wooden sword |
| R1C3 | Very old man with cane |
| R1C4 | Very old woman with shawl and basket |
| R2C1 | Young male guard, sword and shield |
| R2C2 | Older bearded guard captain with cloak |
| R2C3 | Female archer guard with bow |
| R2C4 | Gate guard with lantern |
| R3C1 | Teenage apprentice boy carrying crates |
| R3C2 | Teenage girl carrying water buckets |
| R3C3 | Pregnant woman |
| R3C4 | One-legged veteran on crutch |
| R4C1 | Short miner with pickaxe |
| R4C2 | Tall thin lamplighter with pole |
| R4C3 | Hooded monk with staff |
| R4C4 | Town crier with bell |
