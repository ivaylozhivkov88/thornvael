# PROP7 — Alchemy / potions цикъл одит (Prophecia урок 7)

Дата: 2026-12-20 (Sofia) · Само одит: без нова система, без нов UI/арт, без нови item-и.
Въпрос: има ли в играта цикъл билки → фласка → варене (алхимия), или само готови potions?

## Извод накратко

**Работещ път за играча: само готови potions (магазин/старт/loot) + auto-potion belt.**
Алхимията съществува **само като данни на диска** (20 рецепти + 20 изхода + суровини в `base-items.json` / `crafting-recipes.json`), които runtime-ът **не зарежда**; а готовата cube/transmute логика за potions (`src/sim/cube.ts`, `src/sim/items.ts`) няма UI, който да я вика. Билки/събиране/варещ NPC/котел/фласка **няма**.

## Поименен одит

| Какво | Статус | Доказателство |
|---|---|---|
| 20 алхимични рецепти (от 67 общо: forge 30, tailor 17, alchemy 20) | **само данни, не се зареждат** | `public/data/content/crafting-recipes.json` (20 записа `"station": "alchemy"`: 8 отвара — Redmarsh Saline Tonic, Alkali-Blood Restorative, Oakhaven Aqua Vitae, Threshold Ichor Phial, Viper-Antivenom Phial, Galvanic Ether Ampoule, Leyline Spark Elixir, Celestial Spire Distillate; 4 свитъка/велъм — Notarized Hex Vellum, Scroll of Iron Skin, Scroll of Fissure Ward, First-Watch Edict Scroll; 8 пръчки/боти — Tallied Bone Pointer … Pyre-Warden Pillar). Файлът **не е** в `EXTRA_CONTENT_KEYS` (`src/content-extras.ts:3-21`) и никъде в `src/` не се чете; споменат е само в `tools/build-wiki-data.mjs:2992` (бройка за wiki) и `tests/q15-item-pass.test.ts:49` (ползва се като списък „източник“, т.е. тестът приема рецептите за достъпни на хартия). |
| 20 изхода + 27 уникални входа на алхимията | **само в data pack, не са в `ITEMS`** | Всички 20 изхода и всички 27 входа съществуват само в `public/data/content/base-items.json` (150 item-а) и `public/data/content/consumable-effects.json` (38 ефекта). `base-items.json` **не се зарежда** от `src/` (само `tools/build-wiki-data.mjs:1090`, `tools/gen-item-icons.py`, `tests/art-wave3.test.ts`); `ITEMS` идва от `public/data/items.json` (176 item-а) + `SPECIAL_ITEMS`/`KEY_ITEMS`/sets/uniques (`src/sim/data.ts:205-206`, `src/sim/items.ts:745`). `consumable-effects.json` е в `EXTRA_CONTENT_KEYS`, но `loadExtraContent` само го слага в `extraContentCache` (`src/main.ts:6131-6141`) и никой не чете кеша → 0 ефекта в игра. |
| Билки / събиране на картата | **липсва** | 0 item-и/ресурси `herb|reagent|ingredient` в `ITEMS`; `zone-barks.ts:28` е само флейвър; „Marsh Herbalist & Master of Rot-Wards“ / „Keeper of Vials & Peat Distillates“ (`src/missionui.ts:942-990,1235`) е портрет/титла на quest NPC, не вари. |
| Варещ NPC / котел / станция alchemy | **липсва** | Widow Marta (`npc-marta-alchemist`, `public/data/content/npcs.json:22-39`, `role: "alchemist"`, `shop_theme: "Healing and mana draughts…"`) е само флейвър: в игра е вързана към School диалози (`src/townui.ts:1371,1590`), не продава отвари и не вари. `sq2-03-saelen-cauldron` (`src/data/act2/quests.json:427-458`) е quest цел (котел на вещица), не crafting. `town.ts` няма alchemy роля/станция (`Role = { Tavern, Shop, School }`, `src/sim/town.ts:26`). |
| Съществуващи potions (в `ITEMS`, достъпни) | **има** | `public/data/items.json`: 8 potion-а — Healing Draught (t1, 65 HP), Greater Healing Draught (t3, 180 HP), Mana Draught (t1, 50 mana), Greater Mana Draught (t3, 140 mana), Elixir of Body/Agility/Mind/Spirit (t4, +1 атрибут). |
| Магазин | **има** | `rollStock` винаги слага Healing Draught и Mana Draught на рафта **неограничени** (`src/sim/town.ts:1075-1078`, `isUnlimited` `:30`); остатъкът от рафта се точи от `ITEMS` по tier на града → Greater Draughts (t3) и Elixirs (t4) могат да излязат в по-висок tier град. |
| Loot / старт / belt | **има** | Старт: 3× Healing + 3× Mana Draught (`src/sim/hero.ts:713-715`). Бъчви/урни пускат Healing/Mana Draught (`src/sim/sim.ts:776,794`). Belt 4 слота + auto-potion праг (`src/hud-controller.ts:10-27,101-128`, `src/main.ts:5736-5747`, `src/heroui.ts:1509-1532`). |
| Готови potion-и от cube/transmute | **частично: код има, UI няма** | `SPECIAL_ITEMS` potions: Greater Healing Potion (`src/sim/items.ts:139`), Greater Mana Potion (`:165`), Rejuvenation Potion (`:217`), Full Rejuvenation Potion (`:244`) — не са в `ITEMS`/магазина. Рецепти: 3 еднакви potion-а → по-висока (`items.ts:523-543`), 3 Rejuv → Full Rejuv (`cube.ts:195`), 3 Healing + 3 Mana + gem → Rejuv/Full Rejuv (`cube.ts:201-240`). Sim командата `town op: 'transmute'` съществува (`town.ts:145,609,624-630`), но **никой UI в `src/` не я вика** (`canTransmute`/`transmuteCube` се ползват само в `tests/arpg-systems.test.ts`; `rg transmute` в `townui/heroui/main` = 0) → за играча е недостижимо. |

## Жив път (Playwright, vite dev :5182 от worktree, 1280×720, 0 console/page errors)

URL: `?mission=market&campaign=town-thornwick&hero=warrior,m,medium` (Thornwick Market, герой старт tile `[28.5,22.5]`).
- Затворен briefing на Reeve Marlow (`Continue [Space / Click]`), герой извървян до вратата на магазина `[15.5,11.5]` през `__game.queue({type:'move'})`, клик върху сградата на магазина tile `[16,9]` → отваря се `Thornwick Market: Shop`.
- На рафта „Shelf · Buy“: **Healing Draught 25 ∞**, **Mana Draught 30 ∞** (неограничени), а в „Your pack · Sell“ — 12× Healing Draught, 15× Mana Draught (стартови + от продажба). Другите рафтове: оръжия/брони/свитъци по tier.
- Скрийншот: `docs/screenshots/prop7-alchemy-path.png` (прегледан с read; в `assets.json` с `license: own`, source, note).
- **Няма работещ път за играча до алхимия/варене** — скрийншотът е на единствения реален potion път (магазин).

## Препоръка за Ивайло (без нова система без „да“)

- **Вариант A (най-евтин, ~30–60 мин, готова логика):** да се върже готовият `transmute` към инвентара/магазина (3 еднакви potion-а → по-висока; 3 Rejuv → Full Rejuv; 3 Healing + 3 Mana + gem → Rejuv/Full Rejuv). Кодът е написан и тестван в sim-а; липсва само UI бутон/панел. Дава реален potion цикъл без нови item-и. (Същият „готов, но без UI“ модел като PROP6 cube sink.)
- **Вариант B (среден, ~1–2 ч, само данни + малък UI):** да се регистрират `base-items.json` + `crafting-recipes.json` в runtime и 20-те alchemy рецепти да се покажат като „Brew“ панел (напр. при Widow Marta/в магазина), но първо трябва източник за суровините (bog-moss-poultice, tallow-ration-hardbread, bitter-gall-draught, copper-filings-phial, void-glass-shard и т.н. — сега също са само в data pack) — иначе рецептите са недостижими.
- **Вариант C (нова система, няколко часа, иска изрично „да“):** билки като drop/gather възли + фласка/котел UI + варене. Не се прави без одобрение от Ивайло.
- **Препоръка:** първо A (минимално, reuse на готовия sim код), после B ако Ивайло иска пълния набор от 20 рецепти; C само след изрично „да“.

## Codex остатъци

- Проверени локални Codex комити в `D:\ROM 2 clone\game`: `e9834db4` (PROP1-integrate-content-gear-and-restore-chronicle-slots) и `c7f858e3` (PROP1-fit-magic-implements-and-transparent-grip).
- Файлове: `e9834db4` — `src/carryover.ts`, `src/doll-layers.json`, `src/doll.ts`, `src/sim/affixes.ts`, `src/sim/sim.ts`, тестове + `tools/prop1-*.mjs`, `docs/PROP1-STATUS.md`, `docs/CODEX-STATUS.md`, PNG-та; `c7f858e3` — `src/doll-layers.json`, `src/doll.ts`, тест, `tools/prop1-*.py/.mjs`, PNG-та. **Няма alchemy/potion файлове.**
- `git show <sha> | rg -i -c "alchemy|potion|brew|herb|flask|cauldron|elixir|reagent|distill"` → **0 попадения и в двата комита**.
- Заключение: **няма недовършена Codex работа по PROP7**; двата комита са изцяло gear/paperdoll/chronicle слотове. (`c7f858e3` е отказан за качване; `e9834db4` чака преглед/upload №9 — извън тази задача; не са пипани.)
