# Q151 — Seamless Paperdoll (одит на всички комбинации, дизайн, имплементация, guard тестове)

Дата: 18.12.2026 · Задача: Q151 · Работно дърво: `D:\ROM 2 clone\game` (споделено с Ember; пипани са само файловете от §5).

## 1. Обхват и метод

- **146 екипируеми gear предмета** (`ITEMS`, `kind === 0`, слотове 0..4): 57 Weapon, 18 Shield, 25 Helm, 27 Armor, 19 Boots (пръстени/амулети нямат слой; слот за ръкавици в играта няма — `SLOT_COUNT = 7`).
- **8 тела**: `warrior / mage / archer / necromancer` × `m / f` през `dollSet(cls, female)` (archer ползва warrior таблицата без базовия `shield` слой; necromancer ползва mage таблицата; mage/archer/necromancer имат `baseFilter`/`layerFilter`).
- **1168 оценки item × тяло** (146 × 8) + 56 композитни рендера (8 тела × 7 тоалета) през sharp + 1168 unit build-а (`wornDoll`) в guard теста.
- Проверява се автоматично: наличие на mapping/ключ/слот префикс; z-order по `dollLayerOrder`; файл съществува и е непразен; magenta leak; правоъгълни ръбове/пачове (max straight alpha edge ≤ 8 px); painted content извън канава 597×800; мащаб по слот; grip (брой painted pixels в hand rect ≥ 50 за не-Dual-Z оръжия); Dual-Z arm/eraser/cutout; mapping ↔ иконка/семейство; runtime ред на слоевете и base cutout при лък/щит; ефект при смяна на предмет.
- Сурови данни от одита (untracked): `.planning/q151/audit-report.json`, `audit-rows.json`, `audit-items.json`, `ids.json`.

## 2. Числа (след поправките на Q151)

| Категория | Occ (item × тяло) | Item-и | Тежест | Статус |
|---|---:|---:|---|---|
| missing key / missing file / empty layer | 0 | 0 | — | 0 |
| magenta leak (всички реферирани PNG) | 0 | 0 | — | 0 |
| правоъгълни пачове (straight edge > 8 px) | 0 | 0 | — | 0 |
| content извън канава 597×800 | 0 | 0 | P1 | **поправен** (Scholar Hat, преди 8 occ) |
| **legacy hanging melee оръжия** (`doll-new` pct-box) | **336** | **42** | **P0** | отворен (липсва anchored арт) |
| **оръжие не е в ръката** (същите 42; не-Dual-Z, grip px < 50) | **336** | **42** | **P0** | отворен (същата причина) |
| legacy pct-box шлемове (визуално пасват) | 200 | 25 | P2 | отворен (tech-debt) |
| legacy pct-box offhand (focus/orb/mirror) | 48 | 6 | P2 | отворен (tech-debt) |
| boots: подметка до y=799 при ground 765 | 152 (19 × 8) | 19 | P2 | отворен (визуално ОК) |
| runtime: 1168 отделни item build-а + 48 outfit build-а (8×6) | 0 broken src / 0 unsorted | — | — | OK |
| композити 8 тела × 7 тоалета (sharp, 597×800) | 56 рендера: 0 magenta, 0 top-clip | — | — | OK |

Guard тест: **9 теста, 0 fails** (`tests/q151-seamless-paperdoll.test.ts`), вкл. замразен allowlist за P0 (42 имена / 4 ключа) — нов legacy mapping чупи теста, а поправка на P0 изисква смаляване на allowlist.

## 3. Персонален списък на проблемите

### P0 — отворен: 42 melee оръжия „висят“ до тялото (всички 8 тела, 336 item×тяло)

Причина: в `src/doll.ts` `lookFor()` няма нито уникален ключ `weapon:<Name>`, нито anchored семейство за sword / axe / mace / dagger, затова пада към legacy generic ключовете в `public/townart/doll-new/` (процентна кутия + `rot: 180`/`0`), чиито спрайтове не са позиционирани в ръката. Визуално: ръката е празна, острието/брадвата/боздуганът/камата стърчат до бедрото (виж `docs/screenshots/q151-warrior-m-full.png`; solo кадри в `.planning/q151` одита). Grip pixels в hand rect: `weapon` 10, `weapon-axe` 10, `weapon-mace` 485 (широк, но пак извън ръката), `weapon-dagger` 0 — срещу anchored staves 111, wands 114–207.

| Ключ | Файл (doll-new) | Box | Item-и | Списък |
|---|---|---|---:|---|
| `weapon` | `weapon--abdication.png` | x26 y49.5 w11.36 h28 rot180 | 20 | Rusty Sword, Iron Sword, Steel Sword, Knight Sword, Thorn Blade, Two-Handed Claymore, Bastard Greatsword, Flamberge, Executioner Blade, Dreadnought Zweihander, Ember-Weaver's Focus, Boreal Frost-Weaver's Wand, Astral Sovereign's Spire, Zephyr-Bough of the Tempest, Colossus of the Fallen Dynasty, Glacial Shard of the First Frost, Caduceus of the Dawn-Bearer, Blood-Drinker's Crescent, Pyre-Branch of the Ash-Witch, Scepter of the Howling Void |
| `weapon-axe` | `weapon--battle-axe.png` | x26.5 y22 w23.84 h36 rot0 | 7 | Woodcutter Handaxe, Bearded Battleaxe, Tempered War Axe, Crescent Broadaxe, Berserker Decapitator, Redmarsh Reaver's Cleaver, Cleaver of the Bog Troll |
| `weapon-mace` | `weapon--rune-mace.png` | x31.5 y22 w11.16 h40 rot0 | 8 | Spiked Cudgel, Flanged Mace, Heavy Morningstar, Steel Warhammer, Obsidian Greatmaul, Crown-Forged Greatmaul, Hammer of the Earth-Breaker, Obsidian Doom-Maul |
| `weapon-dagger` | `weapon--redrock-misericorde.png` | x5.5 y49.5 w30 h22.39 rot180 | 7 | Adamantium Needle, Flint Stiletto, Steel Rondel, Duelist Poignard, Main-Gauche, Shadow Dirk, Whispering Dirk of the Fen-Strider |

Поправка (изисква **нов арт**, затова не е правена): anchored 597×800 melee слоеве в `public/townart/doll-anchored/{m,f}/` за 4 семейства (sword / axe / mace / dagger — включително двуоръжейни/дълги и къси варианти), grip в hand rect, при нужда Dual-Z arm/eraser/cutout; после нови ключове `weapon-sword` / `weapon-mace` … (или уникатни `weapon:<Name>`) и shrink на `LEGACY_HANGING_KEYS` / `LEGACY_HANGING_ITEM_COUNT` в guard теста. Дотогава 42-те имена са изрично frozen P0 в теста.

### P1 — поправен: Scholar Hat излизаше над канава (8 тела)

- Предмет: **Scholar Hat** (`helm:Conclave Grounding Hat`, файл `doll-new/helm--witchhat-rope.png`) — 8 occ: content box `(227, -33, 376, 94)` → върхът на шапката отрязан от горния ръб на канава (y = −33 px).
- Причина: процентна кутия `x:37.32 y:-4.14 w:25.67 h:16.27 rot:-3` във всички 8 таблици на `src/doll-layers.json`.
- Поправка: `x:40.55 y:0 w:19.2 h:12.2 rot:-2.5` (запазен център x≈301, долен ръб ~96 до eye line 98). Проверено: content box `[245..357, 0..96]`, 0 извън канава. Screenshot: `docs/screenshots/q151-warrior-m-scholar-hat.png`.
- Guard: тест „Scholar Hat / Wizard Hat / Diadem stay inside the canvas and on the head“ (Scholar Hat, Wizard Hat, Archmage Diadem, Leather Cap × 8 тела).

### P2 — отворен (козметичен / архитектурен tech-debt)

1. **25 helm item-а на legacy pct-box слоеве** (7 ключа, `doll/` и `doll-new/`): визуално пасват (проверено: Wizard Hat + Cloth Robe → `q151-mage-f-robe.png`; Scholar Hat вече в канава), но не са full-canvas anchored и остават в старата pct-box архитектура.
   - `helm:Thorn-Thicket Cap` (1): Leather Cap · `helm` sallet (17): Iron Helm, Steel Helm, Steel Basinet, Dread Crest Helm, Iron Warden's Visor, Shadow-Stalker's Cowl, Alder Vanguard's Sallet, Redmarsh Reaver's Visage, Boreal Frost-Weaver's Circlet, Crown-Forged Great-Helm, Astral Sovereign's Diadem, Sovereign's Gilded Crest, Cowl of the Pale Stalker, Crown of the Primordial Ages, Hood of the Raven Scout, Visor of the Ashen Vanguard, Diadem of the Tempest Eye · `helm:Conclave Grounding Hat` (1): Scholar Hat · `helm:Hedge-Tutor's Hat` (1): Wizard Hat · `helm:High Assayer's Diadem` (2): Apprentice Circlet, Archmage Diadem · `helm:Midge-Veil Hood` (2): Sage Cowl, Stalker Hood · `helm:Inquisition Sight-Veil` (1): Shadow Mask.
   - Поправка: по желание конвертиране към full-canvas `doll-anchored/{m,f}` (нов арт или пре-композит на съществуващия).
2. **6 offhand item-а на legacy pct-box** (`doll-new`): `offhand-mage-focus` (Novice Glass Focus, Chiseled Quartz Focus, Eye of the Cosmos), `offhand-mage-orb` (Astral Sphere), `offhand-mage-mirror` (Radiant Spell-Mirror, Mirror of the Astral Veil). Стоят при свободната ръка и изглеждат на място (`q151-mage-f-robe.png`), но не са full-canvas anchored. Поправка: anchored offhand арт по избор.
3. **Boots с подметка до дъното на канава**: всичките 19 boot item-а са anchored full-canvas, но content-ът стига до y=799, докато `anchors.feet.bottom` е 765 → подметката е ~18–34 px под голата стъпка (при `boots-plate-gold` и `shoes-*` по-малко). Визуално не се вижда голо стъпало; P2 за пре-мерене на boot арта спрямо ground линията.
4. **Класов tint върху anchored оръжия**: `SETS['archer-*'].layerFilter = hue-rotate(70deg)…` (и mage/necro) пребоядисва и оръжието — при `q151-archer-f-bow.png` Windpiercer Greatbow излиза розов, кожата зелена. Това е съществуващата цветова схема на класа, не е mapping дефект; P2 ако решим да изключим оръжията от `layerFilter`.
5. **Неизползвани legacy ключове в `doll-layers.json`** (не са достъпни през `ITEMS` — 146-те item-а не ги реферират; виждат се само в `check-doll-fit`): 8 boots ключа (Bren's Only Dry Boot, Cliff-Runner Striders, Coal-Walker's Sabatons, Fen-Wader Striders, Reef-Walker Boots, Sedge-Walker Treads, Silt-Plodder Boots, Spurs of Tactical Withdrawal), 8 shield униката (Boardwalk Pavise, Breakwater Kite Shield, Cinder-Crown Bulwark, Garrick's Sluice-Lid, Iron Wheel of Wagon Four, Portcullis of the First Checkpoint, Ravenwatch Bailey Pavise, Splinter of the Bailey), 37 weapon униката (`weapon:Abbey Witness Staff` …), 10 `armor:` legacy robe ключа, 64 gloves half ключа. Предложение: чистене или remap към anchored при бъдещ mapping.

### Проверени и отхвърлени false positives (важно за `check:doll`)

`node tools/check-doll-fit.mjs` репортва 586 failed / 2064, но е писан за стария percent-box pipeline и по-голямата част не са реални дефекти:

1. **Rule 4 (296)**: закрепва grip pivot `(ox, oy)` за ръката, а при full-canvas Dual-Z слоевете pivot е центърът на канавата (50 %, 50 %) → всички anchored оръжия (63 ключа) не могат да минат. Истинската проверка е grip pixels в hand rect ( anchored staves/wands/spears минават с 111–207 px).
2. **Rule 5 (88)**: `doll-anchors.json` `handL/handR` са именувани от **зрителска** гледна точка (`handL` x=231 е лявата на екрана), а `gripHand` и layer имената (`_left_arm_eraser`, `gloves-l/r`) са от **гледна точка на героя** → mage-f/necromorph-f щит/offhand са маркирани „not on free side“, а визуално щитът/орбът са на свободната ръка (проверено на живо: `q151-mage-f-robe.png`).
3. **Rule 3 (112)**: `gloves` слот не съществува в играта (`SLOT_COUNT = 7`, слотове 0..6); 112-те glove half слоя са legacy и не са екипируеми.
4. **Rule 2/7 (64/90)**: boots side rule ползва `sideOf('boots:Name') = null`; отделно мерят ground 765 срещу anchor-ите (виж P2 т.3).
5. **Rule 1/6 за armor (20)**: само 10-те непрепратени legacy `doll/armor--…--torso.png` ключа на mage-f, които не са в `ITEMS`.

Забележка: пускането на `check-doll-fit.mjs` презаписва tracked `doll-fit-manual.json`, `doll-fit-report.json`, `doll-fit-report.md` — върнати са с `git checkout --` (не са пипани от Q151).

## 4. Схема / дизайн как всичко да пасва seamless

### 4.1 Канонична координатна система

- Всички одобрени нови слоеве са **597×800 RGBA PNG** в `public/townart/doll-anchored/{m,f}/` с `x:0, y:0, w:100, h:100, rot:0`; базовите тела `doll-new/warrior-{m,f}-base.png` (не се пипат).
- Процентни кутии (`x/y/w/h/rot/ox/oy`) се толерират само за legacy helm/offhand (P2) и закотвените cutout-и.
- Всички бъдещи арт слоеве (вкл. P0 melee) да се рисуват директно върху 597×800 с anchor точките по-долу — без ръчно местене на проценти.

### 4.2 Anchor точки (от `src/doll-anchors.json`; „viewer“ имена)

| Точка | warrior-m | warrior-f | mage-m | mage-f |
|---|---|---|---|---|
| head.top / eyeY | 49 / 98 | 50 / 98 | 48 / 96 | 50 / 109 |
| head.centerX ± width/2 | 304.5 ± 44 | 303 ± 43 | 299 ± 43.5 | 298 ± 52.5 |
| handL (viewer left) | x231.5 y447 (213..250, 428..467) | x210 y435.5 (192..228, 417..455) | x214.5 y456.5 | x239 y445.5 |
| handR (viewer right) | x379.5 y437 (361..398, 418..457) | x386 y431.5 (368..404, 413..451) | x378.5 y451.5 | x381 y441.5 |
| torso.centerX | 309.8 | ~303 | ~299 | ~298 |
| feet.bottom / ground | 764 / 765 | 764 / 765 | 764 / 765 | 764 / 765 |

- Grip check: anchored не-Dual-Z оръжие трябва да има ≥ 50 painted pixels в hand rect (±3 px, wristY−4..tipY+4); всички anchored staves/wands/spears минават, legacy melee не.
- **Конвенция**: за да няма объркване занапред — `handL/handR` в anchors да се преименуват на `handScreenLeft/Right` (или да се обърне четенето) и `check-doll-fit` да ползва character-side `gripHand`. (Не е пипано в Q151, за да не се чупят външни консуматори на anchors JSON.)

### 4.3 Z-order (единствен източник: `LAYER_ORDER` в `src/doll.ts`)

| Z | Слот | Бележка |
|---:|---|---|
| 5 | `arm_eraser` | (не се рисува като слой — base се сменя с cutout) |
| 10 | `boots` (`boots-l/r`) | под armor |
| 15 | `weapon_arm` (`armFile`) | ръка+оръжие под ръкава на armor; при щит/offhand става **41** (над щита) |
| 20 | `armor` (`robe-*` alias) | броня/роба |
| 30 | `gloves` (свободна ръка) | под shield/offhand |
| 40 | `shield` / `offhand-mage` | `shield-*`, `offhand-mage-*` |
| 50 | `helm` | над armor и shield/offhand |
| 60 | `weapon` (`weapon-*`, `weapon:<Name>`) | над helm |
| 65 | `gloves-<gripHand>` | ръкавицата на хващащата ръка е най-горе |

Правила: без per-layer `z`; непознат ключ → грешка в `check:doll` (runtime пада на 65, за да се види); `back`/`front` забранени (всичко се рисува над base). Guard тестът проверява реда за всяко item × тяло и при пълните тоалети (boots < armor < shield/offhand < helm < weapon; bow arm > shield когато има щит).

### 4.4 Мащабни правила (проверявани в guard теста)

| Слот | Правило |
|---|---|
| Weapon (общо) | височина на painted content **140–660 px** (17.5–82.5 % от 800), ширина ≤ 340 px |
| Bow / crossbow (Dual-Z) | `armFile` + `eraserFile` задължителни; лък 300–464 px, арбалет 180–240 px (q29b); front ≤ 300 px широк, долен ръб ≤ 640 |
| Shield | височина 90–560 px; не покрива главата |
| Helm | височина 30–210 px, ширина 55–210 px, `top ≥ 0`, център ±30 % от `head.width` |
| Armor | височина 300–660 px (робите стигат до глезените, късите mantles 350+) |
| Boots | content `y0 ≥ 400`, `y1 ≥ 740` (стига до стъпалото), в канава |
| Grip | ≥ 50 painted px в hand rect за не-Dual-Z оръжия |

### 4.5 Cutout / eraser политика

- `eraserFile` (напр. `_left_arm_eraser.png`, `_right_arm_eraser.png`) **не се рисува** като слой: `buildDoll` сменя base с `_left_arm_cutout.png` / `_right_arm_cutout.png` / `_both_arm_cutout.png` (Dual-Z), така фонът/бронята/робата прозират чисто, без тъмен blob.
- `armFile` (лък/арбалет) се рисува на z=15 под armor (ръкавът закрива рамото), а при щит/offhand на z=41 (хващащата ръка остава над щита); `front` на z=60.
- Щитове: `eraserFile: _left_arm_eraser.png`; без правоъгълни изрязвания (max straight edge ≤ 8 px, 0 magenta, 0 дупки в щита — q29).
- Нови слоеве: без правоъгълни пачове, без magenta; ръбът на арматурата/робата да следва тялото, не правоъгълна кутия.

### 4.6 Mapping item → слой (`src/doll.ts` `lookFor`)

1. Уникатен ключ `slot:Name` (напр. `armor:Plate Armor`, `weapon:Ash Shortbow`, `boots:Steel Greaves`, `offhand-mage:…`).
2. Boots: `boots-l:Name` + `boots-r:Name` (двойка halve слоеве) или `boots:Name` (anchored full-canvas).
3. Helm aliases (Q150): Leather Cap → Thorn-Thicket Cap, Scholar Hat → Conclave Grounding Hat, Wizard Hat → Hedge-Tutor's Hat, Apprentice Circlet/Archmage Diadem → High Assayer's Diadem, Sage Cowl/Stalker Hood → Midge-Veil Hood, Shadow Mask → Inquisition Sight-Veil.
4. Shield slot: `offhand-mage:Name` → kind по име: shield `buckler/kite/targe/tower|pavise|bulwark|bastion/heater|knight/round|iron shield|aegis|galley/spiked|barbarian/bone|necro`; offhand `orb|sphere/tome|notes|codex|grimoire/mirror|astrolabe/focus|prism|lens|eye|scales`.
5. Weapon: `weaponKind(name)` с word-boundary за spear/pike/lance/halberd/glaive („Spiked Cudgel“ остава mace), bow/arbalest/windpiercer, axe/cleaver/decapitator, mace/cudgel/morningstar/hammer/maul/club/flail, dagger/stiletto/rondel/poignard/gauche/dirk/needle/knife → `weapon-<family>` ако съществува.
6. Fallback към базовия слот ключ (`armor`, `helm`, `weapon`, …) — **това е дупката за melee оръжията (P0)**; за armor/boots/shield вече сочи към anchored full-canvas.
7. Филтри: `materialFilter(name)` (leather/cloth/chain) върху armor/helm/boots; `tierFilter(tier)` за не-boots слоеве; класов `layerFilter`/`baseFilter`.
8. Иконки: `iconForItemDef(def)` трябва да съществува и да не е placeholder; за weapon family ключ `weapon-<fam>` — `weaponKind(name)` да съвпада; один и същ източник на истина за item → иконка/слой.

### 4.7 Жив ефект при смяна на предмет („щракаш и се сменя портрета“)

- `dollSwapEffect(box, prevEq, eq, duration = 340)` в `src/doll.ts` (export). Портретът се rebuild-ва при всеки render, затова ефектът анимира свежите слоеве in-place — без допълнителен re-render.
- Само **променените слотове** (`prevEq[s] !== eq[s]`) се анимират: `[data-layer="s"]` получава WAAPI keyframes: `opacity .15→1`, `translateY(10px → −2px → 0)`, `scale(1.07 → .985 → 1)`, `brightness(2.2 → 1.18 → 1)`, duration 340 ms, `cubic-bezier(.2,.8,.2,1)`, stagger 55 ms/слот (+35 ms/слой), `fill: backwards`.
- Плюс златист **flash/sweep overlay** `.doll-swap-flash` (radial + linear gradient, `mix-blend-mode: screen`, `pointer-events: none`, opacity `0→.95→0`, 1.35× duration, сам се маха на `finish`), добавен в портрета.
- Всичко е inline style + WAAPI → **не пипа `src/styles/*`** (Q149b/Q152 CSS остава непокътнат). `prefers-reduced-motion: reduce` → no-op; липса на `element.animate` → no-op; непроменен `eq` / първо рисуване / смяна на герой → нищо (без излишен flash).
- Wire: `src/heroui.ts` `renderPortrait` пази `dollSig { hero, sig, eq }` и при промяна вика `dollSwapEffect(art, prevDoll.eq, eqNow)`; `src/townui.ts` прави същото за shop try-on портрета с `eqEff` (trySlot → tryOn), т.е. ефектът играе и при клик „пробвай“ в магазина, и при equip/unequip в инвентара.
- Доказано на живо (Playwright, vite preview порт 4183): mid-swap `{ flash: true, swapClass: true, animations: 11 }`; след 0.9 s `{ flash: false, animations: 0 }`. Кадри: `q151-swap-before.png` → `q151-swap-effect-frame.png` → `q151-swap-after.png`.
- Guard: unit тест за ефекта (само променените слотове, 3 keyframes, flash с `pointer-events:none`, no-op при липса на промяна) + статична проверка, че heroui/townui викат `dollSwapEffect`.

### 4.8 Липсващ арт (опашка за артиста)

- **P0**: anchored melee оръжия за 4 семейства × `{m,f}`: sword (вкл. двуоръжейни), axe, mace/maul, dagger — ~42 item имена от таблицата в §3; full-canvas 597×800, grip в hand rect; за двуоръжейни/диагонални — по избор Dual-Z arm+front.
- **P2**: anchored helm/offhand слоеве за 25-те helm item-а и 6-те focus/orb/mirror item-а (заместване на legacy pct-box); boot арт с подметка на ground 765.

## 5. Имплементация (файлове)

| Файл | Промяна |
|---|---|
| `src/doll.ts` | + `dollSwapEffect()` (WAAPI pop/flash на променените `[data-layer]` слоеве + `.doll-swap-flash` overlay; reduced-motion/no-API no-op) |
| `src/heroui.ts` | import `dollSwapEffect`; поле `dollSig`; извикване в `renderPortrait` при промяна на `h.eq` |
| `src/townui.ts` | import `dollSwapEffect`; поле `dollSig`; извикване в try-on портрета ( `eqEff` ) |
| `src/doll-layers.json` | Scholar Hat (`helm:Conclave Grounding Hat`) box във всички 8 таблици: `x 37.32→40.55, y −4.14→0, w 25.67→19.2, h 16.27→12.2, rot −3→−2.5` |
| `tests/q151-seamless-paperdoll.test.ts` | нов guard: 9 теста (mapping/slot/z, clean PNG, scale/grip/Dual-Z, frozen P0 allowlist, anchored boots/armor/shield, Scholar Hat, runtime 1168 item + 6 тоалета × 8 тела, icon↔family, live ефект + wiring) |
| `docs/Q151-SEAMLESS-PAPERDOLL.md` | този документ |

Не са пипани: базовите модели/части, `src/styles/*`, `assets.json`, `docs/AGENT-QUEUE.md`, `docs/DEEPSEEK-STATUS.md`, `HANDOFF.md`, `DECISIONS.md`, `tools/HANDNOTE.md`, `public/doll-test.html`, Ember-ови файлове.

## 6. Верификация

- `npx vitest run tests/q151-seamless-paperdoll.test.ts` — 3 поредни пуска: **9 passed** (≈5 s).
- Засегнати: `doll`, `q29-doll-fit`, `q29b-bows-scale-connection`, `q150-item-icons-shop-doll`, `d2-ui-layout`, `q149b-no-scroll-screens`, `q152-mobile-hud`, `q151-seamless-paperdoll` → **8 files / 78 tests passed**; + `mobile-touch-paperdoll`, `shop-equip-paperdoll` → **3 files / 26 tests passed**.
- `npx tsc --noEmit` → exit 0; `npx biome lint src/doll.ts src/heroui.ts src/townui.ts tests/q151-seamless-paperdoll.test.ts` → exit 0; `npm run build` → OK (vite build + sw).
- Живи снимки на новия build (vite preview :4183, Playwright chromium): 9 портрета + 1 sheet + 3 кадъра на ефекта; midSwap `{flash:true, swapClass:true, animations:11}`, settled `{flash:false, animations:0}`.
- `docs/screenshots/q151-*.png` (untracked): `q151-warrior-m-full.png`, `q151-warrior-f-full.png`, `q151-warrior-m-scholar-hat.png`, `q151-mage-m-robe.png`, `q151-mage-f-robe.png`, `q151-archer-m-bow.png`, `q151-archer-f-bow.png`, `q151-necro-m-robe.png`, `q151-necro-f-robe.png`, `q151-warrior-m-sheet.png`, `q151-swap-before.png`, `q151-swap-effect-frame.png`, `q151-swap-after.png`.

## 7. Какво остава / точка за продължаване

1. **P0 (арт + mapping)**: anchored melee оръжия (sword/axe/mace/dagger) за `{m,f}`; после `lookFor` да ги ползва и да се намали `LEGACY_HANGING_KEYS` / `LEGACY_HANGING_ITEM_COUNT` в `tests/q151-seamless-paperdoll.test.ts` (42 → 0). Дотогава guard-ът пази срещу нови legacy mapping-и.
2. **P2**: anchored helm/offhand слоеве; boot подметка на ground 765; опция оръжията да не се tint-ват от класовия `layerFilter`; чистене на неизползваните legacy ключове (8 boots, 8 shields, 37 weapons, 10 armors, 64 gloves).
3. **Хигиена**: унифициране на `handL/handR` именуването (viewer vs character) и обновяване на `tools/check-doll-fit.mjs` за full-canvas Dual-Z слоеве (иначе `npm run check:doll` продължава да дава хиляди false positives).

## 8. 19.12.2026 — пълен преглед на одобрените предмети и комбинации в `doll-test`

- **Обхват:** 8 щита × 14 брони (6 ръчно намествани `armor--*` + 8 роби) × 10 каски × 8 ботуши × 60 ръка+оръжия × 2 тела (мъж/жена) = **537 600 комбинации**. Всички са валидирани програмно в `tests/q151-doll-test-approved.test.ts`; на живо (Playwright, vite 5174) са снимани 200 соло + 512 композита (14×8 щита×брони×2 + 60 оръжия×2 в тоалет + 168 fan), **0 счупени/празни слоя, 0 console/404 грешки**.
- **Премахнати legacy/fallback неща от `public/doll-test.html`:** старият `weapon` списък (49), `gloves-l/r` (16), legacy `handweapon` извън одобрения списък (9 м / 8 ж), `offhand` (0), `anchored` toggle, маскиран базов модел + `occluder`, `weaponFront` z-toggle. Тялото вече е точно 100 ключа на пол (8+14+10+8+60) — без стари предмети.
- **Mapping/anchors/cutouts поправки:**
  - Всички anchored слоеве сочат към одобрения `public/townart/doll-anchored/{m,f}/**` вместо старите probe-limbs копия (10 остарели щита, `bow-bone-necro`, `crossbow-dark-rune` и ерейзерите бяха различни от одобрения арт).
  - 17 оръжия с арт само за един пол (10 женски на мъж, 7 мъжки на жена) са mapping-нати с anchor трансформация на ръката (`mappedFrom`) — вече всички 60 работят и на двете тела; 0 празни ръце (преди 17).
  - Scholar Hat (`helm--witchhat-rope`) синхронизиран с Q151 поправката (`x 40.55 y 0 w 19.2 h 12.2 rot -2.5`) — вече не излиза над канава.
  - 4-те жезъла използват Q82 мащаба (м 79%, ж 66%); копия/жезли/копия-оръжия са full-canvas като в играта.
  - Щит/лък → базов `_left_arm_cutout.png`, арбалет → `_right_arm_cutout.png`, арбалет+щит → `_both_arm_cutout.png`; при щит броните/робите ползват `*--cutout.png` (224/224 комбинации); 0 eraser слоеве.
  - Детерминиран z-order (boots 30 < weapon_arm 40/65 с щит < armor 50 < shield 60 < helm 70 < weapon 80) — независим от реда на екипиране; лък+щит вече е разрешена комбинация (arm над щита, като Q29).
- **Guard/проверки:** нов `tests/q151-doll-test-approved.test.ts` (4 теста, ~5 s, вкл. пълната 537 600 комбинаторика и 227 layer файла); 9 свързани файла / 80 теста passed; `npx tsc --noEmit` 0; `npm run build` OK; `node tools/check-repo.mjs` passed.
- **Арт/доказателства:** 36 нови grid икони за щитове/лъкове/арбалети (`public/townart/doll-probe-limbs/batch-{shields,bows,crossbows}-anchored/icons/{m,f}/**`) с provenance в `assets.json`; 12 живи скрийншота `docs/screenshots/q151-dolltest-*.png` (страница, 4 ключови тоалета, 6 contact sheet-а за всички групи).
- **`check:doll`:** 1366/2064 pass, 698 failing — всички са pre-existing legacy pct-box записи/false positives (0 в новия anchored pipeline; преди 698/отчет 682), не са нови грешки.
