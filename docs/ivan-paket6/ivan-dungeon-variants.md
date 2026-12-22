# Thornvael пакет 6, задача 35 — Dungeon variants (арт чернови)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за преглед и одобрение. Нищо не е публикувано и нищо не е вкарано в играта/репото.

## Честна бележка (проверено / непроверено)

- Проверено визуално: и четирите листа са отворени и прегледани. Всеки е 4x4 grid с 16 елемента, без текст и без рамки, елементът е центриран в клетката си, изгледът е 3/4 или фронтален.
- Фонът е плътно magenta на вид, но генераторът не е дал точен #FF00FF: измерените ъглови пиксели са около (254,0,204) за Act 1, (250,3,179) за Act 2, (253,1,222) за Act 3 и (253,1,211) за Act 4. При изрязване/кеиране ще трябва толеранс, не точен цвят.
- Листовете са чернови и не са нарязани на отделни спрайтове.
- Отворена / затворена / заключена врата са отделни клетки (състояния), не анимация и не кадри от анимация.
- Мащаб и pivot не са проверени спрямо героя, тайловете или живия екран.
- Капаните са само визуални чернови; като механика (щета, задействане, обхват, данни) не са сверявани с данните на играта.

## Направено

| Файл | Размер | Тема |
|---|---|---|
| `dungeon-act1.webp` | 1600×1600 | стар камък / тръни / корени |
| `dungeon-act2.webp` | 1600×1600 | пясъчник / блато / кал / тръстика |
| `dungeon-act3.webp` | 1600×1600 | цитадела / бряг / мокър камък / миди / вериги |
| `dungeon-act4.webp` | 1600×1600 | обсидиан / лава пукнатини / пепел / желязо |

Служебни json/дубли от тези четири генерации не останаха в папката (файловете са преименувани към точните имена по-горе).

## Имена по клетки (еднаква структура за четирите листа)

Ред 1 — стени:
- R1C1: straight wall segment
- R1C2: corner wall
- R1C3: cracked wall
- R1C4: wall with torch sconce

Ред 2 — врати:
- R2C1: wooden door closed
- R2C2: wooden door open
- R2C3: iron door locked with padlock
- R2C4: secret stone door ajar

Ред 3 — капани:
- R3C1: spike trap floor
- R3C2: poison dart trap wall
- R3C3: fire trap grate
- R3C4: pit trap with planks

Ред 4 — механизми:
- R4C1: lever up
- R4C2: lever down
- R4C3: pressure plate
- R4C4: chain winch

### По листове

- `dungeon-act1.webp` (стар камък/тръни/корени): R1C1 straight wall segment; R1C2 corner wall; R1C3 cracked wall; R1C4 wall with torch sconce; R2C1 wooden door closed; R2C2 wooden door open; R2C3 iron door locked with padlock; R2C4 secret stone door ajar; R3C1 spike trap floor; R3C2 poison dart trap wall; R3C3 fire trap grate; R3C4 pit trap with planks; R4C1 lever up; R4C2 lever down; R4C3 pressure plate; R4C4 chain winch.
- `dungeon-act2.webp` (пясъчник/блато/кал/тръстика): R1C1 straight wall segment; R1C2 corner wall; R1C3 cracked wall; R1C4 wall with torch sconce; R2C1 wooden door closed; R2C2 wooden door open; R2C3 iron door locked with padlock; R2C4 secret stone door ajar; R3C1 spike trap floor; R3C2 poison dart trap wall; R3C3 fire trap grate; R3C4 pit trap with planks; R4C1 lever up; R4C2 lever down; R4C3 pressure plate; R4C4 chain winch.
- `dungeon-act3.webp` (цитадела/бряг/мокър камък/миди/вериги): R1C1 straight wall segment; R1C2 corner wall; R1C3 cracked wall; R1C4 wall with torch sconce; R2C1 wooden door closed; R2C2 wooden door open; R2C3 iron door locked with padlock; R2C4 secret stone door ajar; R3C1 spike trap floor; R3C2 poison dart trap wall; R3C3 fire trap grate; R3C4 pit trap with planks; R4C1 lever up; R4C2 lever down; R4C3 pressure plate; R4C4 chain winch.
- `dungeon-act4.webp` (обсидиан/лава пукнатини/пепел/желязо): R1C1 straight wall segment; R1C2 corner wall; R1C3 cracked wall; R1C4 wall with torch sconce; R2C1 wooden door closed; R2C2 wooden door open; R2C3 iron door locked with padlock; R2C4 secret stone door ajar; R3C1 spike trap floor; R3C2 poison dart trap wall; R3C3 fire trap grate; R3C4 pit trap with planks; R4C1 lever up; R4C2 lever down; R4C3 pressure plate; R4C4 chain winch.

Визуални забележки от прегледа: в Act 3 лостът нагоре и лостът надолу (R4C1/R4C2) са и двата диагонални, но различими по посока; капанът със стрелички там изглежда по-скоро като шипове/стрелички от панел. В Act 4 секретната врата (R2C4) има светеща лава пролука и декоративен релеф.

## Липсва

- Нарязване на отделните клетки в спрайтове — не е правено.
- Проверка на мащаб/pivot спрямо герой и тайлове — не е правена.
- Сверяване на капаните като механика с данните — не е правено.
- Точна #FF00FF подложка — генераторът даде близко magenta (виж измерванията горе); при нужда от точен цвят трябва допълнителна обработка или прегенерация.

## Чака решение

- Одобрение на стила и темите по актове, или кои клетки да се прегенерират.
- Дали листовете да се режат и с какъв размер на клетка/pivot, след като мащабът се установи.
- Дали вратите/лостовете остават отделни състояния, или по-късно ще се иска анимация между тях.
