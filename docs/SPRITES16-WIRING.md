# 16-dir hero sprites — slot wiring (2026-12-21)

Свързване на 16-посочните hero сетове от `public/art/sprites/<set>-16/` в живата игра като слоеве по екипировка (слот).
Всички 12 сета са включени: **sword-16, axe-16, mace-16, bow-16, crossbow-16, staff-16, wand-16, armor-16, robe-16, helmet-16, shield-16, boots-16**.

## Какво е свързано (файлове)

- `src/sprites/hero16.ts` — чиста логика без Pixi/DOM:
  - 16 сектора по 22.5°, ред **S → SSE → SE → ESE → E → ENE → NE → NNE → N → NNW → NW → WNW → W → WSW → SW → SSW** (по часовниковата стрелка от юг, както е в README-тата на сетовете).
  - `dir16SectorForSimDir(dir)` = `(4 - dir) & 15` и `dir16SectorFromAngle(angle)` = `round((π/2 − angle)/(π/8)) mod 16` в екранни координати (**+y надолу**, 0 = изток). Проверено на живо: E гледа надясно, N е гръб, S е лице, W е ляв профил.
  - Регистър `HERO16_SET_LIST` / `HERO16_SETS` (12 сета) + `classifyHeroWeaponKind`, `classifyBodyArmorKind`, `resolveHeroLayers`.
  - Нормализация на манифестите (3 формата): `sword-16` (масив `{short, file, bbox_in_cell, trimmed_size}`), `axe-16` (обект по `short` с `bbox_in_cell`), `bow/armor/shield-16` (обект по `short` с `bbox`), `helmet/boots/robe/mace/crossbow/staff/wand-16` (`{sprites: {male|female: {short: {bbox_in_cell, trimmed_size, cell}}}}`). Валидира 16 сектора, bbox в 512, `trimmed_size` = bbox размер.
- `src/sprites/dir16-atlas.ts` — зарежда манифест + 16-те trimmed PNG-а на пол/сет (пълни сетове от `public/art/sprites/<set>-16/`, парчета от `public/sprites/hero16/`), кешира текстури и дава offset по bbox.
- `src/sprites/units.ts` — `UnitSprite.setHero16(layers)` / рисуване в `update()`: когато всички слоеве са заредени, 16-посочният стек заменя стария 4-слойен атлас; скрива/показва слоевете, мести сектора по посока, пази hit-flash и outline; `inspect().hero16` дава `{active, layers[{slot,set,sex,piece,loaded,sector}], sector, sectorName, frame, source}` за тестове/дебъг.
- `src/render.ts` — минимална промяна (Ивайло нареди връзването): `classifyHeroWeapon` делегира на `classifyHeroWeaponKind`; в draw цикъла `resolveHeroLayers({sex, weapon, armor, helmet, shield, boots})` се подава на `s.setHero16(...)`, а старият 96px helmet overlay (`setHelmet`) се изключва само когато `helmet-16` слоят поема каската. `drawHeroGearOverlays`: glint за sword/axe/mace, кристал за staff/wand.
- `tools/make-hero16-pieces.mjs` — офлайн генератор на производните overlay парчета (виж по-долу).
- `tests/sprites16-hero16.test.ts` — 14 guard теста (сектори, манифести, pivot, избор на сет по оръжие/пол, композиране по слот, `UnitSprite` интеграция с фалшив loader).
- Арт: декодирани PNG/GIF/JPG за 12-те сета (432 файла) + премахнати `b64/` (432 файла); `assets.json` редове за всички (арт + 160 производни парчета + 7 скрийншота); `public/chapter1-manifest.json` обновен от индекса.

## Оръжие → сет (по име/тип на предмета)

| Сет | Предмети (примери) | Правило |
|---|---|---|
| `sword-16` | Rusty/Iron/Steel/Knight Sword, Thorn Blade, Claymore/Bastard/Executioner/Zweihander, Colossus Voulge, Main-Gauche/Dagger типове | всичко останало (вкл. polearms без axe думи) |
| `axe-16` | Woodcutter Handaxe, Bearded Battleaxe, Tempered War Axe, Crescent Broadaxe, Berserker Decapitator, Cleaver of the Bog Troll, Hand Axe, Berserker Axe | име с `axe/hatchet/cleaver/halberd/decapitator` |
| `mace-16` | Spiked Cudgel, Flanged Mace, Heavy Morningstar, Steel Warhammer, Obsidian Greatmaul, Spiked Flail, Heavy Mace | име с `mace/hammer/cudgel/maul/morningstar/flail` |
| `bow-16` | Ash Shortbow, Recurve Bow, Composite War Bow, Windpiercer Greatbow, Short/Hydra Bow | име с `bow/arrow/windpiercer` (без crossbow) |
| `crossbow-16` | Heavy Arbalest, Latchet Crossbow, Gastraphetes, Repeater | име с `crossbow/arbalest/latchet/gastraphetes/repeater` |
| `staff-16` | Oak/Ash/Rune/Star/Thorn Staff, Oak Short Staff, Archon Staff + всеки друг mage-bound предмет (`cls === 2`, не dagger) | име с `staff` или fallback за магьоснически оръжия |
| `wand-16` | Willow/Yew/Amber Focus/Crystal Siphon/Astral Archon Wand, Bone Wand | име с `wand/siphon/focus` |

Тяло (`Slot.Armor`): `robe-16` при `cls === 2` (магьоснически роби/мантии: Cloth/Mage/Star/Weaver Robe, Mystic Velvet Mantle, Mantle of the Storm-Caller, Shroud of the Glacial Hermit) или име с `robe/vestment/raiment/shroud/gown/dress`; иначе `armor-16` (Padded Jerkin, Chain Mail, Plate Armor, Wyrmscale Cuirass, Dragon Leather Mantle…). **Робата замества бронята** — двете са алтернативи на един слот „тяло“ и никога не се рисуват заедно.
Каска → `helmet-16`; щит/offhand → `shield-16`; ботуши → `boots-16`.

## 16 сектора и pivot

- Кадърът е оригиналната 512×512 клетка; trimmed PNG-ът се рисува на `(bbox.x0 − pivotX, bbox.y0 − groundY)`.
- **Pivot X = 256** (център на клетката): фигурите са генерирани центрирани — alpha centroid на краката е 239–272, на тялото 250–262 при всички 64 кадъра; bbox центърът мърда до ±50px заради оръжието/щита и би карал тялото да подскача при завъртане.
- **Pivot Y = ground line = bbox y1 на кадъра** (стъпалата са на земята; при overlay парчетата `groundY` е y1 на изходния кадър от пълния сет, така че парчето пасва на общата земна линия).
- Мащаб в 64px hero-клетката: `DIR16_DISPLAY_SCALE = 0.1` (фигура ~460px → ~46px, колкото стария 96px hero), земно отместване `DIR16_GROUND_OFFSET = 3.6` (старите стъпала седят на 5.4/96 клетка под anchor 0.85). Секторът идва от `smoothDir` (0..15) в draw цикъла — последната ненулева посока / последна посока при покой.

## Комбиниране по слот (едновременно: оръжие + броня/роба + каска + щит + ботуши)

Всеки сет е пълнотелесна фигура в една и съща поза/клетка. Затова героят се композира като **един пълен базов сет + производни overlay парчета за останалите екипирани слотове**:

- **База (пълно тяло, `piece: false`)** по приоритет: оръжие → тяло (броня/роба) → ботуши → каска → щит.
- **Overlay парчета (`piece: true`)**, рисувани след базата в ред: тяло (броня/роба), ботуши, каска, **щит последен** (в W/WSW/SW секторите щитът е пред тялото).
- Парчетата се генерират от `tools/make-hero16-pieces.mjs` в `public/sprites/hero16/<sex>-<slot>-<sector>.png` + `pieces.json` (bbox в клетката, `groundY`, `trimmed_size`); изходният арт в `public/art/sprites/` не се пипа:
  - `armor` — кираса + колан + тасети (кожа/ръце/глава/краката се махат по цвят);
  - `robe` — дългата роба (ръкави + пола; ръце/глава/стъпала остават от базата);
  - `helmet` — каска + глава над шията (редове 0..70 на trimmed кадъра);
  - `shield` — kite щитът (дърво + стоманен ръб), без тялото зад/около него;
  - `boots` — кожените ботуши по долните крака.
- **Смяна на оръжие** (меч↔брадва↔боздуган↔лък↔арбалет↔жезъл↔пръчка) сменя само оръжейния слой; броня/роба, каска, щит и ботуши остават в стека и в данните (`eq`).
- **Лък/арбалет + щит:** двете са в лявата ръка, а играта вече забранява комбинацията (`isTwoHandedRanged` сваля offhand-а). Ако все пак има остарял запис с двете, визуално печели лъкът/арбалетът и щитът не се рисува.
- **Жезъл/пръчка/боздуган + щит:** легални са (едноръчни) и се рисуват заедно (щитът е overlay върху жезъла/пръчката/боздугана).
- **Непокрито оръжие** (вид без сет): `resolveHeroLayers` връща `[]` → остава старият атлас (4-слойно тяло + стар helmet overlay), за да не изчезне предметът в ръката. Днес всички 7 вида оръжия имат сет.
- **Портрет/папирдол:** `src/doll.ts`/`paperdoll` и SVG портретът не са пипани — те продължават да показват всички слотове едновременно (проверено: след смяна меч→брадва слоеве 0,1,2,3,4 остават, `data-item` само на слой 0 се сменя).
- Старият 96px `HelmetSprite` overlay се изключва, когато `helmet-16` слоят е активен (иначе щеше да рисува втора каска); в legacy режим (непокрито оръжие) продължава да работи както преди.

## Жив build + скрийншоти (Playwright, viewport 1280×720, 0 console/page errors)

Dev сървър на порт 5250 (`/thornvael/?hero=warrior,m,medium` / `warrior,f,medium` / `mage,f,medium`), реални кадри:

- `docs/screenshots/sprites16-sword-m.png` — мъж: меч + броня + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-axe-f.png` — жена: брадва + броня + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-bow-f.png` — жена: лък + броня + каска + ботуши (без щит), E.
- `docs/screenshots/sprites16-robe-f.png` — жена: брадва + роба + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-staff-f.png` — магьосница: жезъл + роба + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-switch.png` — папирдол след смяна меч→брадва: броня, каска, щит и ботуши остават екипирани заедно с брадвата.
- `docs/screenshots/sprites16-directions.png` — контакт лист от живи близки кадри (dpr 2): S/E/N/W за 4 комбинации (мъж меч+всичко, жена брадва+всичко, жена лък+броня/каска/ботуши, мъж брадва+роба+всичко).

Проверени на живо и `inspect().hero16`: `sword/axe/mace/bow/crossbow/staff/wand` + всички слотове, `eq` непроменен при смяна на оръжие, `robe` заменя `armor`, `staff/wand/mace + shield` рисуват щита, `bow/crossbow + shield` пропускат щита, 0 грешки.

## Тестове / проверки

- `tests/sprites16-hero16.test.ts`: 14/14 passed (сектори за всички 16 посоки и ъгли, 3-те формата манифести за 12 сета × 2 пола, pivot/ground нормализация за 192 пълни кадъра, overlay парчета за 5-те не-оръжейни слота, класификация на оръжия/роби, композиране по слот и приоритет на базата, bow/crossbow+shield, `UnitSprite` стек и подмяна само на оръжейния изглед).
- Targeted стари тестове: `sprites`, `hero-gear-visuals`, `phase10-visual-audio-fidelity`, `unit-animation`, `equipment-palette`, `hero-presentation`, `doll`, `q151-*`, `arch-decomposition`, `wire4-check-doll` — 102/102 passed (12 файла).
- `npx tsc --noEmit` — 0 грешки; `node tools/check-repo.mjs` — passed; `node tools/make-manifest.mjs` — `chapter1-manifest.json` от индекса.

## Известни арт забележки (Ивайло решава за прегенериране; артът не е пипан)

- Междинни посоки са почти дубликати от генерацията (SSE≈S, NNE≈N гръб, SSW почти фронтално) при всички сетове.
- `shield-16` **WNW** е излязъл като източно-гледащ профил (описано в README-то на сета); в W/WSW/SW щитът е пред тялото, в E/ENE/NE зад гърба.
- `crossbow-16` кадрите са малко по-високи от останалите (~476px срещу ~446–465), земната линия е обща.
- Overlay парчетата са маски по регион/цвят върху същите PNG-и: на 512px имат дребни несъвършенства по краищата (напр. тънки контури/акценти), които при реалния размер в игра (~85px герой, ×0.185) не се забелязват; ако Ivan прегенерира арт, `node tools/make-hero16-pieces.mjs` преизчислява парчетата.
- В `wand-16`/`staff-16`/`mace-16` оръжието е в дясната ръка (както е описано в README-тата), в `bow-16`/`crossbow-16` — в лявата; `shield-16` е в лявата (затова bow/crossbow + shield не се комбинира визуално).
