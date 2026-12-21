# 16-dir hero sprites — slot wiring (2026-12-21)

Свързване на 16-посочните hero сетове от `public/art/sprites/<set>-16/` в живата игра като слоеве по екипировка (слот), плюс attack-пози при удар.

Включени **32 сета** (всички налични в `origin/main` към 21.12 12:18; 16 носещи/слотове + 8 16-dir attack-пози + 8 4-посочни attack-анимации):
- Оръжия (носещи, 8): `sword-16, dagger-16, axe-16, mace-16, bow-16, crossbow-16, staff-16, wand-16`
- Тяло (5 алтернативи на един слот): `armor-16, robe-16, lava-armor-16, roman-armor-16, veil-robe-16`
- Други слотове (3): `helmet-16, shield-16, boots-16`
- Attack-пози 16-dir (8): `sword-attack-16, axe-attack-16, mace-attack-16, dagger-attack-16, bow-attack-16, crossbow-attack-16, staff-attack-16, wand-attack-16`
- Attack-анимации 4 посоки × 4 кадъра (8 от 8): `sword-attack-4dir, axe-attack-4dir, mace-attack-4dir, dagger-attack-4dir, bow-attack-4dir, crossbow-attack-4dir, staff-attack-4dir, wand-attack-4dir`

## Файлове/модули

- `src/sprites/hero16.ts` — чиста логика без Pixi/DOM:
  - 16 сектора по 22.5°, ред **S → SSE → SE → ESE → E → ENE → NE → NNE → N → NNW → NW → WNW → W → WSW → SW → SSW** (по часовниковата стрелка от юг); `dir16SectorForSimDir(dir) = (4 - dir) & 15`, `dir16SectorFromAngle(angle) = round((π/2 − angle)/(π/8)) mod 16` (екранни координати, +y надолу, 0 = изток). Живо: E гледа надясно, N е гръб, S е лице, W е ляв профил.
  - Регистър `HERO16_SET_LIST` / `HERO16_SETS` (32 сета), `classifyHeroWeaponKind`, `classifyHeroAttackKind`, `classifyBodyArmorKind`, `hero16WeaponSet`, `hero16AttackSet`, `hero16Attack4Set`, `resolveHeroLayers`.
  - 4-посочни attack-анимации: `DIR4_SECTORS = [s,e,n,w]` (по 90°), `DIR4_FRAMES = 1..4` (windup/raise/strike/follow-through), `dir4SectorForDir16Sector`/`dir4SectorForSimDir`, `dir4FrameForAttackAge(age) = 1..4` по 2 тика на кадър, `dir4FrameIndex`, `dir4TrimmedFile`, `normalizeDir4AttackManifest`.
  - Нормализация на 3-те форми манифести: `sword-16` (масив `{short, file, bbox_in_cell, trimmed_size}`), `axe-16` (обект по `short`, `bbox_in_cell`), `bow/armor/shield-16` (обект по `short`, `bbox`), `mace/crossbow/staff/wand/helmet/boots/robe/lava-armor/roman-armor/veil-robe/axe-attack-16` (`{sprites:{male|female:{short:{bbox_in_cell, trimmed_size, cell}}}}`), attack-сетовете `sword/mace/dagger/bow/crossbow/staff/wand-attack-16` (масив `{male, female}` като `sword-16`), `dagger-16` (`{sprites:{female|male:[{short, file, trimmed_file, bbox_in_cell, trimmed_size}]}}` — `short ?? direction`). 4-посочните сетове имат отделен манифест `{set, cell:512, rows, columns, sprites:{female|male:[{direction, short, frame, phase, trimmed_file, bbox_in_cell, trimmed_size}]}}` → `normalizeDir4AttackManifest` (16 кадъра в ред S1..S4, E1..E4, N1..N4, W1..W4). Валидира bbox в 512, `trimmed_size` = bbox размер.
- `src/sprites/dir16-atlas.ts` — зарежда манифест + 16 trimmed PNG-а на пол/сет (пълни сетове от `public/art/sprites/<set>-16/`, парчета от `public/sprites/hero16/`), кешира текстури, дава offset по bbox. За `weapon-attack-4dir` зарежда 16 кадъра на пол в ред S1..S4/E1..E4/N1..N4/W1..W4 (`framesPerDir = 4`).
- `src/sprites/units.ts` — `UnitSprite.setHero16(layers)` / рисуване в `update()`: когато всички слоеве са заредени, 16-посочният стек заменя стария 4-слойен атлас; крие/показва слоевете, мести сектора по посока, пази hit-flash и outline; за `weapon-attack-4dir` избира реда по 16-секторния сектор (`dir4SectorForDir16Sector`) и кадъра по `pose.age` (`1+floor(age/2)` → 1..4), `inspect().hero16` = `{active, layers[{slot,set,sex,piece,loaded,sector}], sector, sectorName, frame, source}` (frame напр. `sword-attack-4dir/male/e3`).
- `src/render.ts` — минимална промяна: `classifyHeroWeapon` делегира на `classifyHeroWeaponKind`; draw цикълът вика `resolveHeroLayers({sex, weapon, attack, armor, helmet, shield, boots})` → `s.setHero16(...)`. `attack = pose.clip === 'attack'` (melee) или `pose.clip === 'cast'` за bow/crossbow/staff/wand. Старият 96px helmet overlay се изключва при `helmet-16` слой и при attack-поза (16-dir или 4-dir); glint за sword/axe/mace, кристал за staff/wand.
- `tools/make-hero16-pieces.mjs` — офлайн генератор на производните overlay парчета (8 слота × 2 пола × 16 = 256 PNG + `pieces.json`), изходният арт не се пипа.
- `tests/sprites16-hero16.test.ts` — 15 guard теста.
- Арт: 24 сета × 36 = 864 файла (16 носещи/слота + 8 attack-16) + 8 attack-4dir сета × 44 = 352 файла = 1216 decoded файла (1024 PNG + 128 gif + 64 jpg); `b64/` транспортът е махнат за всичките 32 сета; `assets.json` редове за всички арт файлове, 256 производни парчета и 14 скрийншота (общо 9003 реда); `public/chapter1-manifest.json` обновен от индекса.

## Оръжие → сет (носещ) и attack-поза

| Вид | Носещ сет | Attack-поза | Правило/примери |
|---|---|---|---|
| sword | `sword-16` | `sword-attack-16` | име по подразбиране; двуоръчни/дълги мечове, Thorn Blade, Colossus Voulge |
| dagger | `dagger-16` (дясна ръка) | `dagger-attack-16` / `dagger-attack-4dir` (приоритет 4dir) | име с `dagger/dirk/stiletto/main-gauche/misericord/shiv/knife/kris` (Shadow Dirk, Flint Stiletto, Main-Gauche) |
| axe | `axe-16` | `axe-attack-16` | име с `axe/hatchet/cleaver/halberd/decapitator` |
| mace | `mace-16` | `mace-attack-16` | име с `mace/hammer/cudgel/maul/morningstar/flail` (Spiked Cudgel, Flanged Mace, Steel Warhammer) |
| bow | `bow-16` | `bow-attack-16` | име с `bow/arrow/windpiercer` + уникатни лъкове (wind-reader, poacher's yew, recurve, composite, zephyr-bough) |
| crossbow | `crossbow-16` | `crossbow-attack-16` | име с `crossbow/arbalest/latchet/gastraphetes/repeater` или думата `prod` |
| staff | `staff-16` | `staff-attack-16` | име с `staff` или всеки друг mage-bound предмет (`cls === 2`, не dagger) |
| wand | `wand-16` | `wand-attack-16` | име с `wand/siphon/focus` |

- Мачва се и `name`, и `trueName` (неидентифицирани дропове), както `isTwoHandedRanged` в `items.ts`.
- **Attack мапинг (16-dir static):** `hero16AttackSet` връща `slot === 'weapon-attack' && kind === attackKind`; добавям нов attack сет = 1 запис в `HERO16_SET_LIST` (+ decode/`assets.json`/`b64`), без промени в кода. Липсващ attack сет за вида → при attack clip остава нормалният носещ стек. Кам(ите) вече имат собствен носещ сет `dagger-16` (`classifyHeroWeaponKind` → `'dagger'`), а attack-позите са `dagger-attack-16` / `dagger-attack-4dir`; `classifyHeroAttackKind` съвпада с носещия вид.
- **Attack-анимации 4 посоки × 4 кадъра (`weapon-attack-4dir`, приоритет):** за видовете с наличен `*-attack-4dir` (`sword, axe, mace, dagger, bow, crossbow, staff, wand`) `resolveHeroLayers` връща него вместо статичния `*-attack-16`; `hero16Attack4Set` проверява `slot === 'weapon-attack-4dir'`. По време на attack клипа `UnitSprite` играе кадри 1→2→3→4 (всеки 2 тика от `pose.age`), редът е по посоката (4 сектора по 90°: S/E/N/W от 16-секторния сектор). Фазите на колоните са различни по оръжие (sword/axe/mace/dagger: windup/raise/strike/followthrough; bow: raise/half-draw/full-draw/release; crossbow: raise/aim/fire/lower; staff: gather/raise/cast/followthrough; wand: windup/raise/flick/followthrough), но винаги се играят по индекс 1→4; `phase` се пази само като метаданни от манифеста. След attack клипа стекът се връща към 16-dir носещия сет + всички слотове. Ако бъдещ вид няма 4-dir сет → fallback към статичния `*-attack-16` (също със слотовете отгоре).
- **Слотове по време на атака (поправено):** attack кадърът (4-dir или 16-dir fallback) е пълнотелесният **базов** слой, а над него се рисуват overlay парчетата на всички екипирани слотове в същия ред като при носещия стек — тяло (armor/robe/lava-armor/roman-armor/veil-robe), ботуши, каска, щит. Бронята/робата/каската/щитът/ботушите **не изчезват по време на удара**; след attack клипа стекът се връща към 16-dir носещия сет със същите парчета. За bow/crossbow (дву-ръчна атака) щитът е изключен и по време на attack (физически невъзможен в кадъра), а броня/каска/ботуши остават. Парчетата са от носещата поза (същата 512 клетка, pivotX 256, ground = bbox y1 на attack кадъра); за да пасне каската на по-ниската attack глава, в attack стек `helmet` overlay се рисува с +36 cell px вертикално отместване (3.6 display px). Честно: парчетата не са пиксел-в-пиксел по завъртяните ръце/крака в swing кадрите (различна поза от носещата), но екипировката е видима и чете като облечен герой; при бъдещ арт-пас може да се изрежат attack-специфични парчета.

## Тяло (Slot.Armor) → 5 алтернативи

| Сет | Кога |
|---|---|
| `lava-armor-16` | не-роба с tier >= 5 (Gothic Full Plate, Wyrmscale Cuirass, Crown-Forged Full Plate) или име с `lava/magma/volcan/ember/cinder/pyre/flame/fire/molten/forge/fissure/ashen` (Vok's Fissure-Plate, Cinder-Wing Mantle) |
| `roman-armor-16` | не-роба с име `roman/legion/centurion/praetor/imperial/aurelian/eagle/laurel/gladiator/vanguard` (напр. Alder Vanguard's Brigandine — set бронята на Alder Vanguard) |
| `veil-robe-16` | роба (`cls === 2` или име `robe/vestment/raiment/shroud/gown/dress/cassock/habit/winding sheet/veil`) с tier >= 4 или рядкост `rare/set/unique` (Star Robe, Mystic Velvet Mantle, Boreal Frost-Weaver's Robe, уникатни касock/shroud) |
| `robe-16` | останалите роби (Cloth/Mage/Weaver Robe, Woven Vestment) |
| `armor-16` | всичко останало (Plate Armor, Chain Mail, Padded Jerkin, Iron Warden/Redmarsh Hauberk, Dragon Leather Mantle, Studded Leather, Brigandine) |

Броня и роба са алтернативи на един слот — никога не се рисуват заедно. `roman-armor` е с приоритет пред `lava-armor` при съвпадение; `veil-robe` е само за роби. Класификацията ползва `name`, `cls`, `tier`, `rarity` от `ItemDef`.

## 16 сектора и pivot

- Кадърът е оригиналната 512×512 клетка; trimmed PNG-ът се рисува на `(bbox.x0 − pivotX, bbox.y0 − groundY)`.
- **Pivot X = 256** (център на клетката; alpha centroid на краката 239–272, на тялото 250–262 при всички кадри; bbox центърът мърда с оръжието/щита).
- **Pivot Y = ground line = bbox y1** на кадъра (при overlay парчетата `groundY` е y1 на изходния кадър от пълния сет).
- Мащаб в 64px hero-клетката: `DIR16_DISPLAY_SCALE = 0.1`; земно отместване `DIR16_GROUND_OFFSET = 3.6`. Височини: 41.0–48.3 cell px (≈85px герой на екран с container 1.85).

## Композиране по слот (носена поза)

Всеки сет е пълнотелесна фигура в една поза/клетка. Героят = **един пълен базов сет** (`piece: false`) + производни overlay парчета (`piece: true`) за останалите екипирани слотове:

- **База** по приоритет: оръжие → тяло (която и да е от 5-те) → ботуши → каска → щит.
- **Overlay ред:** тяло (броня/роба), ботуши, каска, **щит последен** (в W/WSW/SW секторите щитът е пред тялото).
- Парчетата в `public/sprites/hero16/<sex>-<slot>-<sector>.png` + `pieces.json` (bbox в клетката, `groundY`, `trimmed_size`):
  - `armor` — кираса + колан + тасети; `robe` — дълга роба (ръкави+пола);
  - `helmet` — каска + глава над шията (редове 0..70);
  - `shield` — kite щит (дърво+стоманен ръб), без тялото зад него;
  - `boots` — ботуши по долните крака;
  - `lava-armor`, `roman-armor`, `veil-robe` — диференциална маска спрямо `helmet-16` кадъра на същия пол/сектор (дрехата/бронята, различна от базовото тяло; при `veil-robe` качулката е включена, лицето остава видимо).
- **Смяна на оръжие** сменя само оръжейния слой; броня/роба, каска, щит и ботуши остават в стека и в `eq`.
- **Лък/арбалет + щит:** играта вече забранява комбинацията (`isTwoHandedRanged`); при остарял запис визуално печели лъкът/арбалетът, щитът не се рисува. Жезъл/пръчка/боздуган + щит са легални и се рисуват заедно.
- **Непокрито оръжие:** `resolveHeroLayers` връща `[]` → остава старият атлас. Днес всички 7 носещи вида имат сет.
- **Портрет/папирдол:** `src/doll.ts`/paperdoll и SVG портретът не са пипани — показват всички слотове едновременно; след смяна меч→брадва слоеве 0–4 остават, сменя се само слот 0.

## Жив build + скрийншоти (Playwright, 1280×720, 0 console/page errors)

Dev сървър на порт 5250 (`/thornvael/?hero=warrior,m,medium` / `warrior,f,medium` / `mage,f,medium`):

- `docs/screenshots/sprites16-sword-m.png` — мъж: меч + броня + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-axe-f.png` — жена: брадва + броня + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-bow-f.png` — жена: лък + броня + каска + ботуши (без щит), E.
- `docs/screenshots/sprites16-robe-f.png` — жена: брадва + роба + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-staff-f.png` — магьосница: жезъл + роба + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-lava-armor.png` — мъж: меч + `lava-armor-16` (Gothic Full Plate, tier 5) + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-roman-armor.png` — мъж: меч + `roman-armor-16` (Alder Vanguard's Brigandine) + каска + щит + ботуши, S.
- `docs/screenshots/sprites16-veil-robe.png` — магьосница: жезъл + `veil-robe-16` (Star Robe, tier 5, качулка) + щит + ботуши, S.
- `docs/screenshots/sprites16-switch.png` — папирдол след смяна меч→брадва (слоеве 0–4 остават).
- `docs/screenshots/sprites16-directions.png` — контакт лист живи близки кадри (dpr 2): S/E/N/W за 4 комбинации.
- `docs/screenshots/sprites16-attack-poses.png` — контакт лист замразени живи attack кадри (dpr 2, герой срещу Gnoll): sword, axe, mace, dagger, bow, crossbow, staff и wand attack-16 (един attack-base, слотовете скрити по време на удара).
- `docs/screenshots/sprites16-attack4dir.png` — контакт лист живи замразени кадри от 4-посочната 4-кадрова анимация на меч (dpr 2, Steel Sword срещу Gnoll): frame 1 windup → 2 raise → 3 strike → 4 follow-through; на живо проверени и `axe-attack-4dir`, `mace-attack-4dir`, `dagger-attack-4dir`, `bow-attack-4dir`, `crossbow-attack-4dir`, `staff-attack-4dir`, `wand-attack-4dir`.
- `docs/screenshots/sprites16-attack-armored.png` — жив Playwright кадър (dpr 2, герой срещу Gnoll): мъж с меч + armor-16 + helmet-16 + shield-16 + boots-16 по време на атака (sword-attack-4dir frame e3 strike); всички слотове са отгоре върху attack позата (каската +36 cell px).
- `docs/screenshots/sprites16-dagger.png` — 2 панела живи Playwright кадри (dpr 2): мъж със Shadow Dirk `dagger-16` + armor-16 + helmet-16 + shield-16 + boots-16 в носеща поза (S) и по време на атака `dagger-attack-4dir` e3 strike със слотовете отгоре.

На живо проверени: `inspect().hero16` за всички 32 сета (вкл. `dagger-16` носеща поза и `dagger-attack-4dir` с 5 слоя); `sword/axe/mace/bow/crossbow/staff/wand` + слотове; `eq` непроменен при смяна на оръжие; `robe`/`veil-robe`/`lava-armor`/`roman-armor` заменят `armor`; attack клипове зареждат `*-attack-16` (всичките 8 вида) и се връщат към носещия стек; 0 console/page errors.

## Тестове / проверки

- `tests/sprites16-hero16.test.ts`: 18/18 passed (сектори и ъгли, 3-те форми манифести за 16-dir сетовете (вкл. `dagger-16` `sprites`-масив) + 4-dir attack манифести за 8 сета × 2 пола, pivot/ground за 1024 пълни кадъра, 256 overlay парчета, класификация на оръжия/attack/тяло, композиране по слот, bow/crossbow+shield, attack смяна и връщане + 4-dir приоритет/fallback, `UnitSprite` стек, 4-dir frame 1..4 прогресия със слотовете отгоре и връщане към носещия стек; `dagger` → `dagger-16` носещ сет).
- Targeted стари тестове: `sprites`, `hero-gear-visuals`, `phase10-visual-audio-fidelity`, `unit-animation`, `equipment-palette`, `hero-presentation`, `doll`, `q151-*`, `arch-decomposition`, `wire4-check-doll` — 106/106 passed (12 файла).
- `tsc --noEmit` — 0 грешки; `node tools/check-repo.mjs` — passed; `node tools/make-manifest.mjs` — `chapter1-manifest.json` от индекса.

## Известни арт забележки (Ивайло решава; артът не е пипан)

- Междинни посоки почти дубликати (SSE≈S, NNE≈N гръб, SSW почти фронтално) при всички сетове.
- `shield-16` **WNW** е източно-гледащ профил (описано в README-то); в W/WSW/SW щитът е пред тялото, в E/ENE/NE зад гърба.
- `crossbow-16` кадрите са малко по-високи (~476px срещу ~446–465), земната линия е обща; `bow-attack-16` е ~48 cell px висок (най-високият кадър).
- Overlay парчетата са маски върху същите PNG-и: на 512px имат дребни крайни несъвършенства, невидими при реалния размер в игра (~85px герой, ×0.185); ако Ivan прегенерира арт → `node tools/make-hero16-pieces.mjs`.
- **4-dir attack анимациите:** всичките 8 сета са в main и свързани; всичките 32 сета са включени (вкл. носещ `dagger-16`). Арт забележка: east/west strike tips почти до ръба (bbox x 3/510), south/north кадри 3–4 по-тесни (lunge), височини 34.3–49.1 cell px (4dir).

- Парчетата по време на атака са от носещата поза и не са пиксел-в-пиксел по завъртяните ръце/крака в swing кадрите; каската е с +36 cell px отместване, за да пасне на attack главата; щитът при bow/crossbow е изключен (дву-ръчна атака); екипировката остава видима.

## Финална проверка (21.12.2026 13:05 Sofia)

- Всичките 32 сета са в `main` и свързани: 16 носещи/слота (вкл. `dagger-16`), 8 `*-attack-16` и 8 `*-attack-4dir`; 1216 decoded файла (1024 PNG + 128 gif + 64 jpg), `.b64` махнати за всичките (0 остават), `assets.json` общо 9003 реда.
- Зелен чифт на `734047d4`: **CI 50779593397 success + Deploy 50779593209 success**; `a4375210` държи слотовете (armor/robe/helmet/shield/boots) върху attack позата по време на удар, вкл. при кама.
- Живи скрийншоти: `sprites16-attack-armored.png`, `sprites16-dagger.png`, `sprites16-attack4dir.png`, `sprites16-attack-poses.png`, `sprites16-directions.png` + сет снимките.
