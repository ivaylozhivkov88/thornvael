# Q154.1 — Опис на градските услуги днес (2026-12-17)

Метод: кодов одит на `src/townui.ts` + town командите в
`src/sim/town.ts` (без редакции). Клик броят е от кода, не е
мерен на живо (градският диалог не се достига под автоматизация —
Q105.1 опит от днес).

| Услуга | Екран | Вход от града | Кликове от откриване на NPC* |
|---|---|---|---|
| Магазин (buy/sell) | Shop sheet (`renderShop`) | разговор с Shop NPC → Role.Shop | 2 (talk + избор услуга) |
| Таверна: наемник/revive | Tavern sheet (`renderTavern`) | Tavern NPC → Role.Tavern | 2 |
| Bounty Board (Elite Hunts) | панел в таверната | в Tavern sheet-а | 3 (talk + услуга + борд) |
| Tavern rumors | ред в Tavern sheet | в Tavern sheet-а | 2 |
| School: обучение/книги | School sheet (`renderSchool`) | School NPC → Role.School | 2 |
| Respec | town команда `respec` (School път) | през School NPC | 3 (talk + School + respec) |
| Waypoint пътуване | WaypointTravelModal | печат/меню в campaign хуба | 2 (панел + дестинация) |
| Куестове/bounties (градски) | town questboard команди | през NPC диалог опции | 2–3 |

\* Без ходенето до NPC (движението е отделен разход; в автомацията
градската сцена е idle — виж Q105.1).

Няма bank услуга в townui рендерърите (само Shop/Tavern/School
sheet-ове). Групите от Q154.2 (Хора/Пазар/Задачи/Таверна/Пътища)
не съществуват като един hub екран днес — всяка услуга е отделен
sheet след разговор.

## Граница на задачата

Q154.2–Q154.6 (групиране на екрана) са UI работа върху
`townstyle.css`/town екрани — повърхност на DeepSeek в момента
(Q150/Q149b) и изискват одобрение по точка 6 на спешната
забележка; не ги пипам без координация.
