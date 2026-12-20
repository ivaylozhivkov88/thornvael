# WIRE6 — cross-sex mapped оръжия: fit проверка и поименен списък

Дата: 2026-12-20 08:16–08:35 Sofia. Източник: `docs/MUSE-CORRECTIONS.md` 2026-12-19 12:13 (точка 6). База: `origin/main` @ `9de72082` (след WIRE5). Mapping-ът **не е променян**, арт **не е генериран/заменян**.

## Обхват и точен брой

- В `public/doll-test.html` (Q151 одобрен списък, `DATA.bodies[body][key].mappedFrom`) има **точно 17** cross-sex mapped записа — 10 женски арта върху мъжкото тяло + 7 мъжки арта върху женското. Всички 17 са в одобрения списък от 60 `handweapon` и сочат към `townart/doll-probe-limbs/batch-weapons/<пол-източник>/<stem>.png` с anchor координати за целевото тяло и `mappedFrom` = пола-източник.
- При проверка на файловете: за всяко от 17 съществува **само** файлът на пола-източник (probe-limbs и anchored `doll-anchored/<sex>/melee-<stem>--fit.png`); собственият арт за другия пол **липсва** и в двата пайплайна. Това е и точният списък за генериране от Ивайло.
- В реалния `src/doll-layers.json` (anchored игрална paperdoll) има още **1** cross-sex mapped оръжие: `weapon:Blood-Drinker's Crescent` в 4-те мъжки класови слоя (`warrior-m`, `mage-m`, `archer-m`, `necromancer-m`) сочи към `doll-anchored/f/melee-war_sickle--fit.png`, защото `doll-anchored/m/melee-war_sickle--fit.png` липсва (виж раздел 3).
- `Colossus of the Fallen Dynasty` **не е** cross-sex: `melee-claymore_v2--fit.png` съществува и в `doll-anchored/m/`, и в `doll-anchored/f/`, и двата слоя сочат към своя пол.

## 1. Поименен списък — няма собствен арт за другия пол (за Ивайло да генерира)

### 1a. Женски арт, ползван на мъжкото тяло (10) — липсва `batch-weapons/m/<stem>.png` и `doll-anchored/m/melee-<stem>--fit.png`

| # | item stem (`handweapon:<stem>`) | тяло | арт от | файл-източник (съществува) | липсващ собствен арт (мъжки) | fit в игра | скрийншот |
|---|---|---|---|---|---|---|---|
| 1 | `short_spear` | warrior-m | f | `public/townart/doll-probe-limbs/batch-weapons/f/short_spear.png` | `batch-weapons/m/short_spear.png` + `doll-anchored/m/melee-short_spear--fit.png` | OK — хват на дръжката, копието надолу-ляво, мащаб 0.917× | `wire6-cross-sex-fit-m.png`, `wire6-closeup-m.png` |
| 2 | `curved_dagger` | warrior-m | f | `.../f/curved_dagger.png` | `.../m/curved_dagger.png` + `melee-curved_dagger--fit.png` | OK — хват на дръжката, острие надолу | същите |
| 3 | `battle_hatchet` | warrior-m | f | `.../f/battle_hatchet.png` | `.../m/battle_hatchet.png` + `melee-battle_hatchet--fit.png` | OK — хват на дръжката, брадвата до бедрото | същите |
| 4 | `spiked_mace` | warrior-m | f | `.../f/spiked_mace.png` | `.../m/spiked_mace.png` + `melee-spiked_mace--fit.png` | OK — хват на дръжката, топката до коляното | същите |
| 5 | `war_sickle` | warrior-m | f | `.../f/war_sickle.png` | `.../m/war_sickle.png` + `melee-war_sickle--fit.png` | OK — хват на дръжката, сърп надолу | същите |
| 6 | `light_sword` | warrior-m | f | `.../f/light_sword.png` | `.../m/light_sword.png` + `melee-light_sword--fit.png` | OK — хват на дръжката, острие надолу | същите |
| 7 | `short_spear_2` | warrior-m | f | `.../f/short_spear_2.png` | `.../m/short_spear_2.png` + `melee-short_spear_2--fit.png` | OK — хват на горната част на дръжката, острие надолу | същите |
| 8 | `small_axe` | warrior-m | f | `.../f/small_axe.png` | `.../m/small_axe.png` + `melee-small_axe--fit.png` | OK — хват на дръжката, брадва надолу | същите |
| 9 | `light_hammer` | warrior-m | f | `.../f/light_hammer.png` | `.../m/light_hammer.png` + `melee-light_hammer--fit.png` | OK — хват на дръжката, чук надолу | същите |
| 10 | `war_club` | warrior-m | f | `.../f/war_club.png` | `.../m/war_club.png` + `melee-war_club--fit.png` | OK — хват на дръжката, боздуганът надолу | същите |

### 1b. Мъжки арт, ползван на женското тяло (7) — липсва `batch-weapons/f/<stem>.png` и `doll-anchored/f/melee-<stem>--fit.png`

| # | item stem (`handweapon:<stem>`) | тяло | арт от | файл-източник (съществува) | липсващ собствен арт (женски) | fit в игра | скрийншот |
|---|---|---|---|---|---|---|---|
| 11 | `double_axe` | warrior-f | m | `public/townart/doll-probe-limbs/batch-weapons/m/double_axe.png` | `batch-weapons/f/double_axe.png` + `doll-anchored/f/melee-double_axe--fit.png` | OK — хват на дръжката, двойната брадва до бедрото | `wire6-cross-sex-fit-f.png`, `wire6-closeup-f.png` |
| 12 | `war_pick` | warrior-f | m | `.../m/war_pick.png` | `.../f/war_pick.png` + `melee-war_pick--fit.png` | OK — хват на дръжката, кирката насочена надолу-десно | същите |
| 13 | `halberd` | warrior-f | m | `.../m/halberd.png` | `.../f/halberd.png` + `melee-halberd--fit.png` | OK — хват на дръжката; забележка: артът е компактен (виж §3) | същите |
| 14 | `flanged_mace` | warrior-f | m | `.../m/flanged_mace.png` | `.../f/flanged_mace.png` + `melee-flanged_mace--fit.png` | OK — хват на дръжката под главата, леко по-дребен мащаб | същите |
| 15 | `knight_sword` | warrior-f | m | `.../m/knight_sword.png` | `.../f/knight_sword.png` + `melee-knight_sword--fit.png` | OK — хват на дръжката, острие надолу-десно | същите |
| 16 | `heavy_hammer` | warrior-f | m | `.../m/heavy_hammer.png` | `.../f/heavy_hammer.png` + `melee-heavy_hammer--fit.png` | OK — хват на дръжката, чукът до лявото бедро | същите |
| 17 | `tomahawk` | warrior-f | m | `.../m/tomahawk.png` | `.../f/tomahawk.png` + `melee-tomahawk--fit.png` | OK — хват на дръжката, брадва надолу-ляво | същите |

> За генериране от Ивайло: **10 мъжки** (`short_spear`, `curved_dagger`, `battle_hatchet`, `spiked_mace`, `war_sickle`, `light_sword`, `short_spear_2`, `small_axe`, `light_hammer`, `war_club`) и **7 женски** (`double_axe`, `war_pick`, `halberd`, `flanged_mace`, `knight_sword`, `heavy_hammer`, `tomahawk`). Плюс ако се генерира anchored арт за мъж: `melee-war_sickle--fit.png` за `Blood-Drinker's Crescent` (§3).

## 2. Fit проверка на живо (Playwright)

- Сървър: `vite dev` от worktree на `origin/main` @ `9de72082`, порт **5188**, страница `http://127.0.0.1:5188/thornvael/doll-test.html` (одобреният `public/doll-test.html`, не само статичен JSON).
- За всяко от 17: избрано съответното тяло (`мъж` за 10-те, `жена` за 7-те), двойно клик върху item-а в таб „ръка+оръжие“ и заснет `.doll` елемент (597×800). DOM src проверен за всяко: зарежда `townart/doll-probe-limbs/batch-weapons/<пол-източник>/<stem>.png`, `naturalWidth>0`, `complete=true`; 0 page/console/HTTP/requestfailed грешки.
- **Резултат: 17/17 fit OK.** При всичките хватът (маркерът на китката) е върху дръжката, оръжието е цяло, без отрязани/празни слоеве, без завъртане/огледално объркване; мащабът е пропорционално ~0.917× спрямо арта на пола-източник (anchor трансформацията на ръката).
- Скрийншоти (tracked, всички прегледани с Read):
  - `docs/screenshots/wire6-cross-sex-fit-m.png` — contact sheet 10 мъжки (пълно тяло + оръжие);
  - `docs/screenshots/wire6-cross-sex-fit-f.png` — contact sheet 7 женски;
  - `docs/screenshots/wire6-closeup-m.png` — близък план хват/дръжка (мъжки);
  - `docs/screenshots/wire6-closeup-f.png` — близък план хват/дръжка (женски).

## 3. Забележки / view-специфични разлики (не са счупени)

- **`halberd` на женско тяло:** оръжието изглежда компактно (≈144×187 px на 597×800 платно) — това е пропорцията на самия арт (`463×599`), не грешка в mapping-а; при мъжкото тяло същият арт е ≈157×204 px. Не е блокер; при желание от Ивайло — собствен женски halberd арт.
- **`short_spear_2` на мъжко тяло:** хватът е в горната част на дръжката, острието сочи надолу — същата ориентация като при женското тяло (native), не е обърнато.
- **`flanged_mace` на женско тяло:** леко по-дребен визуален размер (както е рисуван), хватът е точно на дръжката под главата.
- **`Blood-Drinker's Crescent` (мъж, реална anchored paperdoll):** в `src/doll-layers.json` 4-те мъжки класови слоя сочат към `doll-anchored/f/melee-war_sickle--fit.png` (женски anchored арт); `doll-anchored/m/melee-war_sickle--fit.png` липсва. WIRE3 вече го е снимал в живия инвентар (`docs/screenshots/wire3-migrated-m.png`) — стои коректно в ръката; mapping-ът остава, а собственият мъжки anchored арт е за Ивайло.
- `Colossus of the Fallen Dynasty`: **не е** cross-sex (`melee-claymore_v2--fit.png` има и за мъж, и за жена).
- Женската база в `doll-test` показва лека светла зона на свободната ръка (част от базовия арт, не е свързано с оръжията).

## 4. Guard тест

`tests/wire6-cross-sex-fit.test.ts` (3 теста):
1. `public/doll-test.html` има точно 17-те `mappedFrom` записа на очакваното тяло/пол и всички са в одобрения списък от 60 `handweapon`;
2. за всяко: файлът сочи към пола-източник, файлът съществува, **собственият арт за другия пол липсва** (probe-limbs + anchored), anchor кутията е в платното, scale>0, rot=0;
3. `src/doll-layers.json`: единствените cross-sex anchored записи са `weapon:Blood-Drinker's Crescent` в 4 мъжки слоя към `doll-anchored/f/melee-war_sickle--fit.png` (файлът съществува, мъжкият липсва); `Colossus of the Fallen Dynasty` не е cross-sex.

## 5. Промени

- Само: `docs/WIRE6-CROSS-SEX-FIT.md`, `tests/wire6-cross-sex-fit.test.ts`, 4 нови PNG в `docs/screenshots/`, записи в `assets.json` + `public/chapter1-manifest.json`, `docs/AGENT-QUEUE.md` (WIRE6), `docs/DEEPSEEK-STATUS.md`.
- Без промени по `public/doll-test.html`, `src/doll-layers.json`, `src/doll.ts`, одобрен арт, UI/paperdoll/render.
