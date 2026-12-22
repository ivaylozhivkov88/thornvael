# SLICE A — геройско тяло с 4-посочни анимации (10 сета) + LOOK ADDENDUM (7 точки)

Дата: 21–22.12.2026 · Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\slicea-wt`, клон `feat/slice-a-hero-body`, база `origin/main` @ `5b1d7e6a`.
Жива проверка: Vite dev `127.0.0.1:5260`, Playwright Chromium, `?mission=market&campaign=town-thornwick&hero=warrior,m,medium&playtest=1` (и `hero=mage,m,medium` за cast), 1280×720 и телефон 390×844. **0 console/page errors** във всички probe-и.

## 1. Какво влезе

### 1a. 4-посочни body анимации (10 сета: 5 анимации × 2 пола)

- Сетове: `male|female` × `walk`, `cast`, `hit-flinch`, `block-parry`, `death` в `public/art/sprites/<sex>-<anim>-4dir/` — по 16 trimmed PNG (4 посоки S/E/N/W × 4 кадъра, 512 клетка, без екипировка), 4 GIF превюта и contact sheet (21 файла на сет = 210).
- `src/sprites/hero16.ts`: `HeroBodyAnim`, `HERO_BODY_ANIMS`, `HERO_BODY_SET_LIST`/`HERO_BODY_SETS` (`slot:'body-anim'`, `anim`), `heroBodySet`, `heroBodyFrame`, `heroBodyAnimFor`, `resolveHeroBodyLayers`, `heroBodyWeaponSet`, `normalizeDir4BodyManifest`, `dir4BodyTrimmedFile`, `normalizeBodyWeaponManifest`, `groundY?` в `Dir4FrameMeta`.
- `src/sprites/dir16-atlas.ts`: зарежда `body-anim` сетовете и производните weapon парчета (`public/sprites/hero16/body-weapons/`); `preloadHeroBodySets(sex)` пуска в фонов режим 5-те атласа на героя, за да няма забава при първи hit/block/cast/death.
- `src/sprites/units.ts`: `setHeroBody(anim)`, `heroBodyAnim`; при body base слоят е `resolveHeroBodyLayers` (тяло + weapon + armor/robe + boots + helmet + shield последен), overlay-ите ползват 16-dir сектор 0/4/8/12 (E/S/W/N) и се изместват по bbox-център делтата на body кадъра спрямо кадър 1 от същия ред (bob/crouch/падане) — **без per-frame rescale**.
- `src/render.ts`: избор на body анимация (`heroBodyAnimFor`), подаване на `hasted` (run/haste = същият цикъл по-бързо, `heroBodyFrame('walk', …, haste)`), hero трупът остава видим за body death (не само когато старият атлас има `die`).
- `src/sprites/combat-animation.ts`: нов клип `'block'` (COUNTS 4, TICKS 2), `blockAt` от fx тип 11 (събитието, което `combat.ts heroBlocks` пуска след успешен блок); `sample()` дава `block` за 8 тика.
- `tools/make-hero-body-weapons.mjs` → `public/sprites/hero16/body-weapons/` (64 PNG + `body-weapons.json`, ~0.8 MB): 8 вида оръжие (sword, axe, mace, dagger, bow, crossbow, staff, wand) × 2 пола × 4 посоки. Консенсусно тяло от 8-те 16-dir weapon сета (съвпадение ±2 px и diff ≤34 в ≥4 други сета = тяло), остатъкът = оръжие; сорс артът не е променян.
- `src/main.ts`: при смърт на героя defeat екранът се отлага с 24 тика (~1.2 s), за да изиграе `death-4dir` и да задържи последния кадър (кадър 4, без loop); при `onClearOutcomeForFreeRoam` броячите се нулират.

### 1b. Block/Parry + Shield Bash — само с щит на героя

- `src/sim/shield-rule.ts` (нов): `SHIELD_BASH_SID = 32`, `heroHasShield(hero)` (проверява `eq[Slot.Shield]` + реален item деф), `unitCanUseShield(sim, i)` (герой → по екипировка; наемниците пазят своя кит).
- Гейтване: `src/sim/sim.ts` (cast order за sid 32), `src/sim/combat.ts` (AI/think cast), `src/sim/spells.ts` (autoCast), `src/main.ts` (`casters()`, `armSpell`, `castAt` + toast „Shield Bash requires an equipped shield“). `heroBlocks()` вече връща `false` без щит (block chance 0), така че fx 11 (и block позата) никога не се пуска без щит в реална игра.
- Същият слот `Slot.Shield` захранва портрета, sprite слоя (`shield-16`) и правилото — една истина.

### 1c. LOOK ADDENDUM (7 точки)

| # | Точка | Промяна | Файлове |
|---|---|---|---|
| 1 | По-голям герой и наемници | `KIND_LOOK`: Hero 1.85→2.75; Warrior 1.35→1.65; Archer 1.25→1.55; Mage 1.28→1.60 (същите модели, без промяна на пропорции) | `src/render.ts` |
| 2 | Тънък/чист контур или само ground ring | hero outline → `{thickness:1, color:0xf2c14e, alpha:0.55, quality:0.15}` (тънък златист контур, без дебелата 2px линия) | `src/sprites/units.ts`, `tests/spr4-outline.test.ts` |
| 3 | Име НАД HP бара с отстояние | `barY=-16`, име отдолу на `barY-7`, affix над името `nameBottom-19`; фонт 13→14; без застъпване | `src/nameplate.ts` |
| 4 | Без празни бели квадрати | **Причина:** постоянно включен D2-style пълноекранен automap overlay `#minimap` рисуваше крем house/wall символи върху света на всеки 125 ms. Сега `minimap.draw` се вика само когато `.large` е отворен (M / `[+/-]` бутон); CSS `#minimap:not(.large){display:none;background:none}` | `src/main.ts`, `src/gothic-hud.css` |
| 5 | Реални townsfolk NPC вместо сиви placeholder-и | Нов `src/render/town-art-pack.ts` зарежда `townsfolk-npcs` (16 рисувани NPC) + `market-props` + `ground-tiles`; NPC-тата в града се рисуват първо от `townsfolk-npcs` (избор по role/име/текст чрез `pickTownsfolk`), старият `townnpcs` атлас и `folk` остават само fallback | `src/render/town-art-pack.ts`, `src/render/atlas-overlays.ts` |
| 6 | По-богат терен и props в Thornwick Market | Павиран площад (4 варианта cobblestone, елипса ~21×15 плочки, fade на ръба, само проучени/проходими плочки, без вода/скала) + 17 market props (сергии, кладенец, кузня, наковалня, бъчви, каси с ябълки, чували, каруца със сено, дъска, фенер, фонтан, пейка, ограда, табела, казан, оръжейна стойка) около anchor-а на пазара (центроид на NPC-тата, fallback към сградите). Props са в ground слоя (под героя/NPC-тата), за да не закриват героя | `src/render/town-art-pack.ts`, `src/render/atlas-overlays.ts` |
| 7 | По-леко UI задръстване без махане на функции | `src/styles/look-addendum.css` (само ≥901px×501px **и** `(pointer: fine) and (hover: hover)` — телефонът и тъч устройствата пазят 44px touch цели, напр. Android таблет 1180×820): top bar 30px височина, по-малки бутони (11.5px), stats/hint с по-малък фонт и opacity, tracker max-width 420px; всички бутони и клавиши остават | `src/styles/look-addendum.css`, `src/main.ts` (import) |

## 2. Екранни снимки (всички в `docs/screenshots/`, регистрирани в `assets.json`)

Преди = чист `origin/main` `5b1d7e6a` (отделен worktree, същата позиция/URL/hero); след = този клон.

| Файл | Какво показва |
|---|---|
| `slicea-before-market-1280.png` / `slicea-after-market-1280.png` | Thornwick Market, hero в spawn `[28.5, 22.5]`, 1280×720: преди (крем квадрати, сиви NPC-та, сив терен, стар HUD) → след (чист площад с fountain/сергии/кузня, рисувани NPC-та, по-голям герой, тънък контур, име над HP бара, компактен top bar) |
| `slicea-before-market-phone.png` / `slicea-after-market-phone.png` | Същото на 390×844 |
| `slicea-walk-east.png`, `slicea-walk-south.png`, `slicea-walk-west.png`, `slicea-walk-north.png` | 4-посочен walk цикъл (`male-walk-4dir/male/e2`, `s3`, `w2`, `n2`), overlay `body-weapon-mace` зареден и видим, 2× crop |
| `slicea-cast.png` | Mage cast кадър 2 (`male-cast-4dir/male/e2`, ръце вдигнати), overlay `body-weapon-staff`; самият spell ефект е на отделен VFX слой |
| `slicea-hit-flinch.png` | Hit-flinch кадър 3 след реален HP loss (`male-hit-flinch-4dir/male/n3`), оръжието видимо; жълтият flash е в код (`flashSprite`) |
| `slicea-block-with-shield.png` | Block-parry кадър 2 (`male-block-parry-4dir/male/e2`) с екипиран Wooden Buckler: щитът е пред вдигнатия предмишница, текст „blocked“, helmet + shield overlay-и видими |
| `slicea-block-without-shield.png` | Без щит същият удар е поет като damage: hit-flinch поза, без block |
| `slicea-shield-equipped-town.png`, `slicea-gear-town.png` | Площадът с екипирани Wooden Buckler + Leather Cap |
| `slicea-gear-walk.png` | Walk кадър с helmet + shield overlay-и, следящи тялото (`male-walk-4dir/male/e2`) |
| `slicea-death.png` | Death кадър 4, задържан (герой лежи, оръжието видимо, без loop) |

## 3. Проверки (реален изход)

- `node node_modules/typescript/bin/tsc --noEmit` → **0**; `tsc --noEmit -p tsconfig.sw.json` → **0**.
- `npx --yes @biomejs/biome@2.6.8 lint` по променените файлове → **0 errors** (само pre-existing warnings в `main.ts` и др.); новият `tests/slice-a-hero-body.test.ts`, `town-art-pack.ts`, `shield-rule.ts` → чисти.
- `node tools/check-repo.mjs` → `Repo check passed (12321 files)`.
- `node tools/validate-all.mjs` → `validate-all: OK (103 quests, 339 dialogues, all maps/wiki/act2/act3/act4 valid)`.
- `node tools/check-atlases.mjs` → `Atlas contract, PNG pixels and provenance passed.`
- Нови guard тестове `tests/slice-a-hero-body.test.ts` (14): всичките 10 сета на диск (4×4 trimmed PNG), нормализация/валидация на body manifest, 64 weapon overlay-а, layer stack в 5-те анимации, robe/armor/boots/helmet/shield + skip shield за bow/crossbow, `heroBodyAnimFor`, `heroBodyFrame` (walk loop + haste, cast/block/death, death frame 4 held), shield rule (`heroHasShield`, `unitCanUseShield`, cast order без щит отказан / с щит приет, autoCast, block клип от fx 11 за 8 тика), `pickTownsfolk`/`MARKET_PROP_LAYOUT`/`plazaTileFor`/`townMarketAnchor`/`cellPlacement` срещу реалните манифести.
- Targeted: `slice-a-hero-body`, `sprites16-hero16`, `combat-animation`, `nameplate`, `spr4-outline`, `unit-animation`, `hero-gear-visuals`, `thornwick-town`, `town-npcs` → **9 файла / 69 теста passed**; допълнително `holdings-ui`, `q152-mobile-hud`, `d2-ui-layout`, `atmosphere-ux`, `boss-encounters`, `q28-art-wiring`, `questlog`, `camera-controls`, `q10-minimap-goals`, `unit-shadows` → **10 файла / 64 теста passed**; `offline.test.ts` → **7 passed**.
- Живи probe-и (Playwright, 0 грешки): walk 4 посоки (e2/s3/w2/n2), hit-flinch (`n3`), death (`n1`→`n4`, задържан на `n4` след 0.9 s и 1.6 s), cast (`e2`), block с щит (`e2`), block без щит (hit-flinch, не block), Shield Bash без щит → `{ok:false}`, с щит → работи; NPC/пропс/настилка видими; без крем квадрати.
- Пълен локален `vitest run --maxWorkers=1` → **399 файла / 2986 passed, 1 skipped** (520 s).
- `assets.json`: **+375** реда (`license:"own"`, source Ivan/Muse 21.12.2026; 210 body set файла + 85 look pack файла + 64 weapon overlay-а + 16 screenshot-а) → общо **9381**; `npm run manifest` → `public/chapter1-manifest.json` (7129 файла, от git index); `b64/` папките на 15-те декодирани сета са премахнати (295 файла).
- E2E поправки след първия Deploy (4 падащи теста от стари очаквания, 83 passed): `e2e/hud-layout.spec.ts` вече очаква `#minimap` скрит по подразбиране и го отваря през `#btn-minimap-toggle` (после пълноекранните automap проверки); `src/styles/look-addendum.css` е ограничен до `(pointer: fine) and (hover: hover)`, за да пази 44px touch целта на `#btn-install` при тъч viewport 1180×820 (иначе `android-install.spec.ts` падаше). Локално `hud-layout.spec.ts` + `android-install.spec.ts` → **5/5 passed** (1.3 min).

## 4. Честни бележки / BLOCKED

- **BLOCKED няма** за нито една от 7-те точки на look addendum-а и нито една от 10-те body анимации — всичко е доставено, заредено и проверено на живо.
- **Екипировка по подразбиране:** новият герой стартира само с оръжие (Spiked Cudgel id 92) — затова в базовите кадри тялото е без броня (моделите не са променяни). Armor/robe, boots, helmet, shield overlay-ите се показват при реално екипиране (виж `slicea-gear-walk.png`, `slicea-block-with-shield.png`). Chain Mail в магазина иска Body 9 и Lv1 герой не може да го облече (отказано от реалното equip правило), затова живият кадър с броня не е направен; armor/robe/boots слоевете са покрити от unit/logic тестовете и съществуващите derived pieces.
- **Bow/crossbow weapon парчета:** в производните 4-dir overlay-и остават дребни фрагменти от ръце (консенсусното извличане не е перфектно при тях) — визуално приемливо, отбелязано за бъдеще.
- **NPC извън площада:** извън осветения радиус на площада рисуваните NPC-та изглеждат по-тъмни (нормално осветление/мъгла), не са сиви placeholder-и.
- `nature-props` и `town-buildings` са декодирани и регистрирани, но не са включени в рендера на тази slice (пазарът ползва `townsfolk-npcs`, `market-props`, `ground-tiles`); съществуващите дървета/сгради вече са рисувани.
- Block позата (`block-parry-4dir`) се задейства от fx 11, който в реална игра се пуска само след успешен `heroBlocks()` (изисква щит); unit тестовете гарантират, че без щит block chance е 0 и Shield Bash не може да се поръча/autocast-не.
- Death-4dir отлага defeat екрана с 24 тика; ако героят е убит в битка, `finish("lose")` се извиква след това забавяне.

## 5. CI / Deploy

- `29d89481` feat комит: CI `50935524462` success, но Deploy `50935524478` failure в e2e (4 стари очаквания: `#minimap` видим по подразбиране и `#btn-install` ≥44px при 1180×820) → не се брои.
- `fd355f33` fix комит (e2e очаквания + тъч guard): **CI `50941378624` success + Deploy `50941378342` success** на един и същ HEAD (22.12 ~03:32 Sofia) — зелената двойка за Slice A.
- Docs follow-up (само `docs/`, без код) е отделен комит след зелената двойка; точните run ID-та и финалните pill числа са и на върха на `docs/DEEPSEEK-STATUS.md`.
