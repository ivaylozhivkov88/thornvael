# RDY1 — Act 1 жив playtest път: ново начало → първа победа

Дата: 2026-12-19 ~13:30 Sofia. Агент: Ember (claim 12:29).
Build: `main-BcXm77RG` (пресен `vite build` от HEAD в момент на пробега).
Метод: Playwright през истинските менюта и DOM бутони (като играч):
Single Player → Create New Hero („RDY1Probe“, Dain/Warrior) → BEGIN CAMPAIGN →
skip intro → dismiss briefing избори → ходене на север (W) → road event
(„Sift the cinders“ → Close) → бой с Briar Hounds → първа кръв и loot.
0 page грешки през целия пробег.

## Наблюдавано

- Меню и създаване на герой: работи през собствените бутони на играта.
- Градски spawn (Thornwick Outskirts): герой + спътник Greywood Timberwolf, мисията „Slay Briar Matron“ закачена, герой Lv2.
- Северният път от spawn-a извежда до road event и Briar Hound глутницата без телепорти/инжекции.
- Бой: герой и спътник влизат в melee; achievement toast „Cold Iron Receipt — Slay your first hostile creature on the Border Fords“ се показва; броячът Foes пада 723 → 719, златото расте 260 → 331 (loot се взима с преминаване).
- Loot: „Mana Draught“ и „12 gold“ подписи при трупа; по-късно „Alder Vanguard's Sallet“ като именован drop.
- Seed: фиксирани са име/клас/път; числов sim seed не е изложен на пробваните `__game` пътеки (честно: „seeded“ тук = повторлив сценарий, не твърд seed параметър в URL).

Поправки на счупено: не се наложиха — пътят минава както е. (Първоначалното
„няма kill“ в лога беше грешка на измерването ми: HP сондата четеше индексите
на градските единици, не на хъндсовете; кадрите и броячите показват победата.)

## Предавателна карта — RDY1

- Задача / claim: RDY1, Ember, 2026-12-19 12:29 Sofia
- Commit: виж DONE реда в регистъра (този доклад + скрийншоти), CI/Deploy — на същия HEAD след push

| Критерий | Статус | Доказателство |
|---|---|---|
| Меню → нов герой → кампания | built | `docs/screenshots/rdy1-menu.png` |
| Градски spawn и мисия | built | `docs/screenshots/rdy1-town.png` |
| Бой и първа победа (achievement) | built | `docs/screenshots/rdy1-combat-start.png` |
| Loot пада и се прибира | built | `rdy1-combat-start.png` + `docs/screenshots/rdy1-combat-mid.png` (злато 260→331) |
| Магазин път (Marta) | not assessed | отделен ред RDY7 (резервиран за Codex Sol) |
| Реален телефон | not assessed | само headless Chromium |

Not yet played by a person: не — никой човек не е играл този build; пробегът е автоматизиран Playwright.

## Честни остатъци

Пълното изчистване на зоната и босът не са обхванати (целта беше първа победа);
числов seed параметър за кампанията не е намерен в `__game` — повторливостта е
на сценарий, не на seed стойност.
