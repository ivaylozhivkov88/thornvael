# CB10 — Остатъчен playtest пас (CB9 остатъци, 18.12.2026)

Статус: **DONE/BLOCKED сплит** — commit `d9ba565a`, CI `50320477898`
success + Deploy `50320477815` success; преверификациите са направени живо на
свеж build (`main-DbihmHbd`); shop player-path и dungeon node са честно
BLOCKED под автоматизация (причини долу). Claim: CB10 `IN PROGRESS Ember
2026-12-18 16:38 Sofia` (в същия docs commit като Codex-upload записа).

## Находки (CB9 списък → преверификация)

| CB9 # | Проверка | Резултат |
|---|---|---|
| 4 Hero-select | Снимка на hero-select екрана (`cb10-hero-select.png`) | **Възпроизвежда се:** подзаглавието „Stand beside the … stone pillar“ минава зад главата/фигурата на героя. Собственик: shell hero-select UI. Не е пипано (UI оформление). |
| 7 Shop през навигация | Tap към центъра на магазина без teleport: центърът е извън камерата (`screen [-974,2]`, герой на `[67,22]`), `townTap` на клипната точка връща false и героят не тръгва за 40 s; клик върху minimap overlay (fullscreen canvas; изчисленият дял попада в HUD зона) не мести камерата; `shopOpenedViaMinimapPath: false` (`cb10-shop-walk.png`, `cb10-minimap.png`, `cb10-shop-minimap.png`) | **BLOCKED (автоматизация/камера):** продуктовият `townUi.enter` работи (CB8 през bridge след teleport; `cb8-town.png`), но player-path през камера извън обхвата не е достигнат. Същият лимит като CB1/CB2. Собственик при нужда от фикс: mission flow/камера. |
| 9 Dungeon node | Campaign данните нямат dungeon node: всички 46+ node-а са `kind: mission|town`, 0 с dungeon/crypt в id/title (`public/data/campaign.json` проверка) | **Неприложимо като отделен екран:** подземните мисии са обикновени mission node-ове (напр. Sunken Citadel m28). Влизането в тях е през същия mission път като останалите. |
| 10 Актови карти проби | `?mission=m12-128` (Акт II Redmarsh Outpost), `?mission=m24-192` (Акт III), `?mission=m36-256` (Акт IV Highcrest Citadel): и трите зареждат (`__game` жив, hero `[13,19]`), теренът е текстуриран, сгради/NPC на място, без черни wedges (`cb10-map-act2/3/4.png`) | Визуалната проба расте (Q27 3 сцени + CB9 2 + тези 3). Пълен проход на 90 карти не е извършен и не се твърди. |
| 8 Pause Controller/Magic | Controller подменюто се отваря, но панелът прелива viewport-а на 1280×800 (заглавието и левият ръб са изрязани, `cb10-pause-controller.png`); Magic & Spells Codex редът не е достигнат след връщане от Controller (scroll не уцелва панела) | **Нов реален layout дефект** (Controller панел > екран). Собственик: shell pause UI. Не е пипано (UI оформление без одобрение). |
| 21 CB1 верига | Не е преповерена в този срез (фокусът беше остатъците по-горе); CB8/CB9 живите проходи показват мисии/град/диалози работещи през кампанията | Остава отворена като CB1 BLOCKED остатък |

## Промени в кода

Няма продуктови промени в този срез — находките или вече са поправени
(CB9), или са за собствениците на UI/doll повърхностите, или са
автоматизационни лимити. Единствените файлове са доказателствата:
снимки `docs/screenshots/cb10-*.png` + assets записи + този доклад.

## Проверки

- Живо на свеж build (`main-DbihmHbd`, собствен preview): hero-select,
  town сцена след интро диалога, pause Controller, актови сцени
  Акт II/III/IV — всички с 0 page грешки и с `__game` жив.
- Shop: `townTap` към центъра на магазина извън камерата връща false
  във всички 40 опита (героят не помръдва); minimap кликът не мести
  камерата. Продуктовата страна (`townUi.enter`) е доказана в CB8.

## Честно остава

- Shop sheet през истински player път (камера извън обхвата под
  автоматизация) — иска човешки пас или owner фикс на камерата.
- Controller панел layout преливот + hero-select subtitle + Field
  Decision празното поле — записани за UI собствениците.
- Пълен визуален проход на 90 карти и реален телефон — извън този срез.
