# Q8 — реален браузър playtest Акт 1 (main 1–11)

Среда: Chrome headless 1280×720, production build (`dist` от `origin/main` `7cc34e5a`), preview `:5341`; само клавиатура/мишка (WASD + LMB клик върху враг), без телепорт и без конзолни команди за прескачане. Най-малка трудност първо.

## Сесия 1 — 29.12.2026 12:50–12:58 Sofia — Warrior Male Easy, Quest 1 (Thornwick Outskirts)

- **Старт:** New Game → ⚔ Warrior / ♂ Male / Easy → Skip на Act I intro → Warden Hale (2 бележки) → Field Decision „Pull the wounded watchman clear…“ → герой `Dain Ironclad` в Thornwick Outskirts, Lv 2, 120/120 HP, 31/31 Mana, Gold 260 (300 opening purse − 40 от избора), 2-ра единица `Henric Voss` (veteran spearman recruit).
- **Цел:** `Clear Thornwick Outskirts: Slay Briar Matron and take the Ford Ledger`.
- **Игранo (~5 мин):** движение с WASD към враговете, LMB атака върху целта; убити **17 врага** (briar-hound глутница), Gold 260→413, HP 120→86, Lv 2. 0 page/console errors. Скрийншот: `docs/screenshots/q8-play-q1-outskirts.png` (жив бой в Thornwick Outskirts).
- **Наблюдения:** бой, лут (злато), движение и HUD работят; няма блокер до момента. Автоматичният водач заседна на ~(70.5, 51–54) пред дърво/тъмна граница срещу briar-hound на 0.3–1.4 плочки (не стига до целта — ботът се лута около препятствие, не е доказана играва блокировка; за ръчна проверка при продължаване на куеста).
- **Къде спря:** куест 1 НЕ е завършен — Briar Matron и Ford Ledger още не са взети; следва продължаване на сесията от този билд (нов герой или Continue) с фокус върху Briar Matron и Ford Ledger, после куест 2 (Whispering Willows) и т.н.
- **Дневник:** нови блокери няма; отворените от 28.12 (16px рамка при Skip — не се възпроизвежда; Q13 Autosave failed toast и движение на изток след вълк) остават за Q13.

## Сесия 2 — 29.12.2026 20:15–20:21 Sofia — Quest 1 ЗАВЪРШЕН (Warrior Male Easy)

- **Ръчна проверка на „заседналия водач“:** не е блокер на играта. Quest 1 целта е unit 36 при (191, 85) (Briar Matron, bossMods `extra_strong`/`magic_resistant`, HP 28), а не глутницата при (70, 52) до дървото; пътят на изток е проходим. Водачът от сесия 1 просто беше избрал грешна цел (briar-hound зад препятствие).
- **Игранo (~75 s до целта, после бой):** WASD на изток до (191, 85), LMB атака; убит Briar Matron (+ pack), взети **Ford Ledger** и **Blood-Marked Coin**, +10 gold; Lv 2→4, HP 120/120 (пил е Healing Draught), Gold 751. В 0:01:16 целта се смени на `Clear The Whispering Willows & Marshes: Recover the Drowned Reliquary` → **Quest 1 DONE**. 0 page/console errors. Скрийншот: `docs/screenshots/q8-play-q1-cleared.png` (виждат се Lv 4, Gold 751, Ford Ledger в лут лога, новата цел и репликата на Fenwick Ferryman).
- **Наблюдения:** бой/лут/XP/carry работят; боса е паднал за ~15 s на Easy с Warrior Lv2 + наемник; няма блокер.
- **Къде спря:** Quest 2 (The Whispering Willows & Marshes — Recover the Drowned Reliquary) е следващ; играта продължава от същата сесия/билд.

## Сесия 3 — 31.12.2026 21:45–22:05 Sofia — Quest 3 (Ford Warden + River Seal) ЗАВЪРШЕН на Easy

- **Среда:** реален Chrome headless 1280×720, production build (`dist`, preview `:5341`, app код = `origin/main` `f0f0e4cd`/`15de4fb9`), официалният драйвер `tools/playtest-drive.mjs` (копие `q8-easy-shot.mjs` с избор **Easy** и `--main-story`): истински DOM бутони/кликове/клавиши, без инжектирани състояния. 0 stderr/console грешки.
- **Герой:** Warrior (Botrick), Easy, соло (Squad 1), Lv 4 към Quest 3, Body +5 на ниво (x3), Heavy Edge rank 3; след боя HP 155/295 по HUD (HP 76% в началото на боя).
- **Quest 3 (The Broad River Crossing):** цел `Slay the Ford Warden and take the River Seal @498,222`, unit 72 (mire wisp, Extra Strong + Magic Resistant, HP 29). Босът е убит в реален бой (LMB атака), след което River Seal е взет (лог ред „· River Seal“ долу вляво) → **objective done (take)**; toast `Zone cleared: The Broad River Crossing`; целта напредна към Quest 4 `Clear The Burned Granary & Ruined Farmsteads: Open the Granary Strongbox` (221 m).
- **Втори независим Easy пробег (bot-easy1, същият build):** Ford Warden убит, River Seal взет, `objective done (take)`, после Granary Strongbox отворен (`objective done (fetch)` — Quest 4), после продължи към m01-bluff (Quest 5, Thornmaw the Ironroot). Двата пробега потвърждават, че Quest 3 не е блокер на Easy.
- **Скрийншот:** `docs/screenshots/2026-12-31-q8-quest3-ford-warden.png` (нов обектив Quest 4, toast „Zone cleared: The Broad River Crossing“, River Seal в лут лога, Botrick Lv 4).
- **Къде спря:** Quest 3 DONE; Quest 4 (Granary Strongbox) също е минат в пробега; следва Quest 5 (Thornmaw the Ironroot, m01-bluff) в реален браузър.

## Сесия 4 — 31.12.2026 22:00–22:35 Sofia — Quest 4 (Granary Strongbox) ЗАВЪРШЕН на Easy

- **Среда:** същите два Easy пробега на официалния драйвер (`bot-shot1` 22 мин и `bot-easy1` 40 мин), production build (preview `:5341`), реален Chrome 1280×720, 0 console/stderr грешки, 0 смърти, 32 убийства, Botrick Lv 4.
- **Quest 4 (Clear The Burned Granary & Ruined Farmsteads):** цел `Open the Granary Strongbox @680,103` (fetch). И двата пробега: `objective item picked` → `objective done (fetch)` (35 s в bot-easy1, 58 s в bot-shot1); toast `Zone cleared: The Burned Granary & Ruined Farmsteads`; лут ред `Granary Strongbox`; целта напредна към Quest 5 `Clear The High Bluff Ridge: Slay Thornmaw the Ironroot` (390 m).
- **Скрийншот:** `docs/screenshots/2026-12-31-q8-quest4-granary.png` (Granary Strongbox в лут лога, toast за изчистена зона, нов обектив Quest 5, Botrick Lv 4).
- **Quest 5 (m01-bluff, Thornmaw the Ironroot, SU tier 5, mods extra_strong + stone_skin + cursed, retinue 3 rootbound, HP 591–788):** и двата пробега стигнаха боса и се биха дълго (573 s / 1838 s в зоната) без да го убият на Lv 4 с basic gear (0 смърти); пробегът свърши по време. Нужен е по-висок Lv (5–6 според бележката в `super-uniques.ts`) или по-дълъг пробег / по-добро оръжие — за Q8-5.
- **Къде спря:** Quest 1–4 DONE на Easy; Quest 5 отворен (босът е на ~HP 591–788, не е убит в този пробег); следва Q8-5 с повече време/ниво.

## Сесия 5 — 01.01.2027 00:10–00:30 Sofia — Quest 5 (Thornmaw the Ironroot, m01-bluff): НЕ е убит на Easy в двата пробега

- **Числа (официален драйвер, Easy, реален Chrome, 0 смърти, 0 console грешки):** Botrick Lv 4 (Body +15, Heavy Edge 3, 4–5 купени предмета) влиза в m01-bluff с HP 65–66 %. Thornmaw the Ironroot: `bramblefist-oakhulk`, ironbark, SU tier 5, mods `extra_strong` + `stone_skin` + `cursed`, retinue 3 rootbound; HP по лог **591** на Easy (в `super-uniques.ts` бележка: зоната се достига на Lv 5–6). В `bot-shot1` (22 мин) зоната е 5.8 мин, в `bot-easy1` (40 мин) — 16.6 мин; босът остава `alive=true hp=591`, `objective done` липсва. Двата пробега стигат до m01-bluff и водят бой/движение, но не убиват боса в рамките на пробега.
- **Отделен q85 драйвер (WASD/LMB, Easy):** стигна Ford Warden за ~258 s, уби го, но героят падна до adds преди да вземе River Seal (2/120 HP → смърт) — не стигна до Bluff; не е доказателство за невъзможност на Quest 5.
- **Проверка на картата:** BFS върху реалния blocked grid на act1-world: от Granary Strongbox (680,103) до Thornmaw (607,486) има проходим път (535 плочки, 0 препятствия) — босът е достижим; m01-bluff е 93 % rock (26 520 плочки), 7791 dirt, 3468 grass.
- **Извод/предложение (БЕЗ промяна на баланс):** на Easy Quest 5 не пада на Lv 4 с basic gear за 6–17 мин; или трябва Lv 5–6 преди Bluff (повече XP от странични/предишни зони), или по-нисък `hpMult`/по-мек `stone_skin` за Easy, или ботът да игнорира SU докато не е Lv 5+. За одобрение от Ивайло: намаляване на Easy HP на Thornmaw (напр. 591 → ~350) или XP бонус в m01-granary; без промяна досега.
- **Къде спря:** Q8-4 DONE; Q8-5 отворен (числа и предложение горе); следва Q8-6..Q8-11 (след одобрение на баланса или с по-високо ниво).
