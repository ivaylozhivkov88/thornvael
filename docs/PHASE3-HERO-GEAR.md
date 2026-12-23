# Фаза 3 — част Б: геройски 16-dir екип (пакети 12–14) + Order of the Empty Helm

Дата: 2026-12-23 ~22:15 Sofia · Worktree `C:\Users\SD\AppData\Local\Temp\opencode\p3b-wt` · клон `feat/phase3b-hero-gear` (база `origin/main` @ `6fb140c8`).
Част А (16-dir актьори, 6 NPC, 24 имена) е на друг агент — нейните файлове не са пипани.

## 1. Какво е вързано

Нов additive слой `src/sprites/hero-gear16.ts` (чиста логика) + `src/sprites/hero-gear16-data.ts` (генерирана геометрия) + `tools/make-hero-gear16.py` (keying/рязане на производните листове). Старият `resolveHeroLayers`/`HERO16_SET_LIST`/`Dir16Atlas` формати са непокътнати; `resolveHeroGearLayers` връща `null`, когато няма paket съвпадение и render.ts пада към стария стек / 4-dir body анимация.

Листовете са 4×4 = 16 посоки (S..SSW по редове), **един sheet = един clip**, зареждат се като една webp текстура + 16 sub-texture клетки в `Dir16Atlas.load`. Placement се нормализира в 512-клетково пространство около feet pivot на листа (`offsetX = -pivotX * 512/cell * scale`, `offsetY = -pivotY * 512/cell * scale`), после важи общият render scale 0.1 → **без per-frame rescale**; един pivot за всички 16 посоки на даден sheet.

### Копие + щит (задача 144 + paket13-019)
- `spear` (kind по име: `spear/pike/lance/halberd/glaive/partisan/javelin/harpoon/trident`, с граници на думите — „Spiked“ не е pike) → `spear@carry` от **paket13-019** (поправените листове с едно копие; `paket12-144` НЕ се използва никъде — тест го пази).
- Мъжки 512-клетка (pivot 256,488), женски 400-клетка (pivot 200,381); броня+щит+копие са в листа, затова не изчезват при attack (същият sheet).
- В `items.json` няма копие/pike предмет → в реална игра се вижда чрез probe (временен rename на Rusty Sword → „Long Spear“); за бъдещ предмет е достатъчно име с „spear/pike/lance…“.

### Сфера focus като shield-slot offhand (paket12 136–140 + 147 + paket13-030)
- 5-те фокуса (`Novice Glass Focus`, `Chiseled Quartz Focus`, `Astral Sphere`, `Radiant Spell-Mirror`, `Eye of the Cosmos`) са във `fc-*` сетове с **само `cast`** лист (пакетирани като `cast`, НЕ block/shield-bash).
- `resolveHeroGearLayers`: при focus + `clip === 'cast'` → focus листът (вдигната сфера/огледало/око), независимо от оръжието; при всички други клипове focus **никога** не се рисува като shield overlay.
- `src/sim/shield-rule.ts`: `heroHasShield` вече връща `false` за focus предметите (Block/Shield Bash само с истински щит); тест в `tests/phase3b-hero-gear.test.ts`.
- Жезъл + сфера: `wand@carry` (147) вече съдържа сферата в лявата ръка (мъж/жена, 512); при cast се показва focus листът.

### Щитове 132–135 (block/shield-bash)
- 7-те щита: Wooden Buckler/Iron Shield (132), Tower Shield/Knight Shield (133), Mithril Gale Buckler/Steel Kite Shield (134), Aegis of the Citadel (135) → `sh-*` сетове с `block` и `shield-bash` листове.
- `clip === 'block'|'shield-bash'` → full-body листът на щита (+ нова каска отгоре, ако има).
- `clip === 'stand'` с меч (или празна ръка) → block листът служи и като carry база (меч+щит, 132–135); с брадва/боздуган остава старият стек + стар shield-16 overlay.

### Каски/шапки 120–131 (masked headwear piece sheets)
- 12 имена: Iron Helm, Steel Helm, Steel Basinet, Dread Crest Helm, Leather Cap, Scholar Hat, Wizard Hat, Apprentice Circlet, Sage Cowl, Archmage Diadem, Stalker Hood, Shadow Mask.
- От всеки paket12 лист (120–131 × мъж/жена) е изрязана маска само на главата (горни 27% от фигурата) → `public/sprites/hero16/paket/head-NNN-{sex}.webp` (4×4, само главата е непрозрачна). По-ниските листове (125–131, фигура 339 px вместо 359) се нормализират с `scale` 1.0257/1.0559 около feet pivot, за да паснат на тялото.
- Слагат се като overlay върху нови combo листове (напр. Heavy Arbalest + Wizard Hat) и заменят `helmet-16` piece в стария стек; при 4-dir body анимация `adaptHeroBodyLayers` сменя helmet overlay-а и маха focus shield overlay.

### Оръжие + броня/роба комбо 141–150
| Сет | Лист(ове) | Задействане |
|---|---|---|
| `sword-shield` | 141 carry (512) | точно „Warden's Arming Blade“ (извън runtime items.json — готов за бъдещ предмет) |
| `axe-shield` | 142 carry | точно „Quarry-Splitting Axe“ (извън runtime items.json) |
| `mace-shield` | 143 carry | точно „Foundry Sledge Mace“ (извън runtime items.json) |
| `spear` | paket13-019 carry | kind spear (виж горе) |
| `bow` | 145 carry (512) | kind bow → Ash Shortbow (+колчан, роба) |
| `staff` | 146 carry (512) | kind staff → Oak Staff (+роба) |
| `wand` | 147 carry (512) | kind wand → Willow Wand (+сфера+роба) |
| `dagger` | 148 carry (512) | kind dagger → Flint Stiletto (двойка ками + leather) |
| `claymore` | 149 carry; `claymore@attack/hit/death/special` | Two-Handed Claymore/Greatsword/Two-Handed…; attack/hit: мъж от paket13-032, **жена от paket14-009** (поправен дву-ръчен хват); death/special от 032; pivot death 390, стоящи 491 |
| `crossbow` | 150 carry; `crossbow@attack/hit/death/special` | Heavy Arbalest/arbalest/prod/…; всички клипове от paket13-033 |

- `hurt`→`hit`, `die`→`death`, `cast` (crossbow)→`attack`, `cast` (staff/wand/bow/spear)→`carry`, `attack`→`attack` (ако няма → `carry`), `walk` → `null` (4-dir walk body анимацията остава).
- `Render`: `resolveHeroGearLayers` се вика преди body anim; при `null` → `adaptHeroBodyLayers(resolveHeroBodyLayers(...))` или `resolveHeroLayers`.
- Минимална добавка в debug bridge (`src/main.ts`): `itemDef(id)` (read-only) за live probe; `sim.getItemDef` вече съществуваше.

## 2. Числа / файлове
- **34 сета** в `GEAR16_SHEETS` (10 оръжейни/комбо + 7 щита + 5 фокуса + 12 каски), **~110 sheet записа** (мъж+жена × клип), **42 нови производни webp** в `public/sprites/hero16/paket/` (18 keyed paket13/14 клипа + 24 masked headwear листа).
- Нови файлове: `src/sprites/hero-gear16.ts`, `src/sprites/hero-gear16-data.ts`, `tools/make-hero-gear16.py`, `tools/phase3b-hero-gear-live-probe.mjs`, `tests/phase3b-hero-gear.test.ts`, `docs/PHASE3-HERO-GEAR.md`.
- Пипнати: `src/sprites/hero16.ts` (+`Dir16SheetDef`, `sheet?` в `Dir16SetDef`), `src/sprites/dir16-atlas.ts` (+sheet branch), `src/render.ts` (gear override, ~30 реда), `src/sim/shield-rule.ts` (focus не е щит), `src/main.ts` (+1 ред debug bridge).
- **За централна интеграция (НЕ са пипани тук):** `assets.json` и `public/chapter1-manifest.json` — трябват provenance редове за 42-те webp (`public/sprites/hero16/paket/*.webp`), `public/art/faction-emblems/order-of-the-empty-helm.png`, `public/wiki/icons/faction-fac-empty-helm.png` и 9-те `docs/screenshots/phase3b-*.png`.

## 3. Order of the Empty Helm / Husk Knight
- Механична замяна на **display текста** (не на вътрешните id-та): `Hollow Knight(s)` → `Husk Knight(s)` в `public/data/monsters.json`, `public/data/content/{monster-codex,achievement-triggers,kill-achievements,mission-radio-extra,side-quests-2,side-quests-3,side-quests-4,tavern-rumors}.json`, `public/data/text/{bestiary-52,achievements-60}.json`, `src/codex.ts`, `src/strings.ts`, `src/sim/super-uniques.ts`, `src/data/act2/bosses.json`, `src/townui.ts`, `tools/build-wiki-data.mjs`, `.planning/gemini/wiki-overrides.json`.
- Вътрешен id `hollow-knight`, map family, sprite/voice файлове, `nameKey`/`loreKey` и сейвове **остават** (пълният id/файл rename е голям и рисков — остатък за отделна задача; в `public/data`/`src/wiki/data` няма останал display „Hollow Knight“).
- Нова фракция в `public/data/content/factions.json`: `fac-empty-helm`, **Order of the Empty Helm** (desc, 5 ранга, 5 rep_lines); wiki data регенериран (`npm run wiki:data`: 20 файла, 2402 записа) → вижда се в `wiki.html#/lore/fac-empty-helm` с емблема.
- Емблема: от `public/art/paket15/paket15-008-chernovi.webp` клетка R4C4 (празен шлем + счупен меч), magenta keyed → `public/art/faction-emblems/order-of-the-empty-helm.png` (400×400 RGBA) и `public/wiki/icons/faction-fac-empty-helm.png` (96×96 RGBA, като другите faction икони).
- `tests/codex.test.ts` и `tests/wiki-smoke.spec.ts` — обновени очаквания за display името.

## 4. Доказателства
- `npx vitest run tests/phase3b-hero-gear.test.ts` → **17/17 passed**.
- Targeted стари: `sprites16-hero16`, `slice-a-hero-body`, `phase10-visual-audio-fidelity`, `helmets`, `sprites`, `hero-gear-visuals`, `q149-skills-by-class`, `q151-doll-test-approved`, `q151-seamless-paperdoll`, `codex`, `wiki-spoilers`, `wiki-data`, `art-catalog`, `doll` → зелени (**147 passed** в 14 файла; `sprites.test.ts` 20/20 отделно, 41s).
- `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0; `npx biome lint` по променените → 0; `node tools/check-atlases.mjs` → passed; `npx vite build --outDir D:/opencode/p3b-dist` → OK.
- **Живо** (`tools/phase3b-hero-gear-live-probe.mjs`, production build, preview 5292, Chrome channel headless, 1280×720): **0 console/page errors, 0 aborted**.
  - `phase3b-spear-shield.png` / `phase3b-zoom-spear-shield.png` — мъж, копие+щит+плоча, `spear@carry` active, 1 слой.
  - `phase3b-helm-shield.png` / `phase3b-zoom-helm-shield.png` — Iron Helm + Wooden Buckler + меч: `sh-wooden-buckler@block` + `head-120@piece`, 2 слоя.
  - `phase3b-claymore-attack.png` / `phase3b-zoom-claymore-attack.png` — Two-Handed Claymore + Gothic Full Plate, жив attack кадър `claymore@attack/male/s` (16-dir attack лист с крайници; бронята е в листа).
  - `phase3b-focus-orb.png` / `phase3b-zoom-focus-orb.png` — женски магьосник, Willow Wand + Astral Sphere + Cloth Robe: `wand@carry` (сфера в лявата ръка), без shield overlay.
  - `phase3b-empty-helm-faction.png` — wiki страницата на Order of the Empty Helm с емблемата (img 96×96 loaded).
- Забележка: worktree е с sparse-checkout (без `public/audio` и старите `docs/screenshots`), затова `tests/offline.test.ts` и `check-repo` не са показателни локално — `public/audio` е вързан като junction само за билда; CI върху пълния checkout ще ги провери.

## 5. BLOCKED / невързано (честно)
- **Ботуши/ръкавици/колан/сетове 151–160**: листовете са full-body фигури в бельо с ботуши/ръкавици/колан, не overlay-и; чист overlay не се получава без маскиране по слот → старите `boots-16` overlay-и остават. `paket13-034` boots overlay-и не са пипани.
- **Walk/cast 16-dir за комбо оръжията**: за тях няма доставени walk/hit/death листове (само стоящи 145–150); при walk/hurt/die за bow/staff/wand/dagger/spear се ползва старата 4-dir body анимация (броня/оръжие през старите overlay-и). Claymore и crossbow имат пълни attack/hit/death/special 16-dir.
- **`special` клип** е в регистъра и тестовете, но `CombatAnimation.Clip` няма такъв клип за героя (само за босове) — не се показва на живо.
- **Focus cast на живо** не е заснет (изисква cast към враг); unit тестът покрива `fc-*@cast`, а stand показва сферата от 147.
- **Предмети 141–144** (Warden's Arming Blade, Quarry-Splitting Axe, Foundry Sledge Mace, копие) ги няма в runtime `public/data/items.json` (само в base-items/wiki) — сетовете са регистрирани и тествани, но в нормална игра се появяват само ако тези имена влязат в items.json; копието е показано на живо с временен rename в probe.
- **Пълен id/файл rename** `hollow-knight` → `husk-knight` (map семейства, спрайтове, звуци, сейвове) не е правен; направен е само display текстът + новата фракция.
- `public/sprites/hero16/paket/` и двата емблема PNG чакат `assets.json`/`chapter1-manifest.json` ред при интеграцията.
