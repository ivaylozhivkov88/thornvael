# TP1 — Town Portal (Вариант А, одобрен от Ивайло 20.12.2026 20:36)

Дата: 2026-12-23 (Sofia) · Клон: `feat/tp1-town-portal` (от `origin/main` @ `4e8ca537`) · Без push (batched push от основната сесия).

## Какво е направено (минимално, върху готовия код от `docs/PROP6-PORTAL-HOME-AUDIT.md`)

### 1. Източник на свитъка — градският магазин
- `src/sim/town.ts`, `rollStock`: след фиксираните Healing/Mana Draught на слот 0/1, слот **2** е фиксиран **Scroll of Town Portal** (`itemId('Scroll of Town Portal')` = `SPECIAL_ITEM_OFFSET + 0` = **500**). Случаен gear пул и tier разпределение не са пипани (тестът `tests/town-economy.test.ts` пропуска вече слотове 0–2).
- `isUnlimited`: свитъкът е **неограничен** на рафта (като отварите) и може да се купува в произволно количество; резолюцията минава през `getItemDef`, за да работи за SPECIAL id 500.
- Цена: **50 злато** — готовото `priceOf()` за не-gear консуматив (`50 * tier`), без промяна на икономиката; купува се през реалния shop UI (клик на `[data-slot="2"]` → tray → `Confirm deal`).
- Другите магазини/баланс не са пипани.

### 2. Клавиш и бутон
- `src/keybinds.ts`: нов rebindable action `townPortal` с default **`H`** (`KeyH`), свободен (T = skills, S = spellbook, C = stats, I = inventory, Q = quests, M = minimap, F/G/J/R/W/E заети). Показва се автоматично в options keybinds.
- `src/input-controller.ts`: `noMod && keybindManager.matches('townPortal', ...)` → `ctx.townPortalAction()`; работи и докато е отворен inventory sheet (`H` е добавен към разрешените live toggle клавиши).
- `index.html` + `src/main.ts` (`updateGothicHud`, `initGothicHud`): HUD бутон **`#btn-town-portal`** (`[H] Portal` / `[H] Return`), скрит освен когато е приложим:
  - в поле и героят носи свитък → „Portal“ (с брой, ако е >1);
  - в град с активен `townPortal` запис → „Return“.
  - Текущият град/поле се чете от `crec.progress.node` (в stitched свята `isTownNode` е флаг от началния URL и не се сменя при in-place warp).
- Клик върху свитък в инвентара / quick row: `useItemSlot()` прихваща `getItemDef(id)?.kind === Ik.Portal` и вика `townPortalAction()` вместо generic `hero op use`. В `src/sim/hero.ts` `Ik.Portal` вече само `refuse(Why.None)` (без VFX и без харчене), за да не може generic sim use да унищожи свитъка.
- Тостът в град вече не казва объркващото `[T]`, а реалния клавиш от keybinds: `Blue Town Portal opened! Press [H] to return to the wilderness.` (и в `main.ts` `?tpReturn=1`, и в `castTownPortal` след in-place warp).

### 3. Cast / Return
- `castTownPortal` / `returnThroughTownPortal` (`src/campaign-lifecycle.ts`) са преизползвани:
  - в **поле**: харчи 1 свитък, пази `crec.progress.townPortal = { zoneNodeId, map, x, y }` (`x,y` = floor tile на героя), праща в града на акта (в Акт 1 — in-place warp без reload).
  - в **град**: ако има активен `townPortal` → `returnThroughTownPortal` (нулира записа, връща точно на `(x+0.5, y+0.5)` в същия stitched свят, обновява URL node); без активен портал → тост `No active Town Portal to return through.` и **не** харчи евентуален свитък.
  - в **поле без свитък** → тост `A Scroll of Town Portal is required!`, без warp.
- Поправен реален бъг, открит на живо: в stitched свят `ctx.getCampaignId()` (page URL) остава началния възел, затова `zoneNodeId` вече е `crec.progress.node ?? getCampaignId()`. Преди поправката portal, хвърлен в `m01-blood-at-the-ford` след waypoint от град, пазеше `zoneNodeId: town-thornwick` и URL-ът след връщане не се сменяше.
- Guard-ът „в град“ чете вида на текущия node от `campaign` + `crec.progress.node`, не стария page флаг.

## Живо доказателство (Playwright, пълен Chrome `channel:'chrome'`, headless, preview :5293, 1280×720, 0 console/page errors)

Скрипт: `tools/tp1-live-probe.mjs` · доклад: `docs/tp1-live-report.json` · `ok: true`, `errors: []`.

Път: `?mission=market&campaign=town-thornwick&hero=warrior,m,medium` → реален canvas tap върху магазина (Thornwick Market Shop) → купуване на **Scroll of Town Portal** (слот 2, цена 50, злато 300→250, `scrolls: 1`) → `Waypoints` → `Blood at the Ford` → move до **tile (69, 23)** (`x=69.5, y=23.5`) → клавиш **`H`** → герой в **Thornwick tile (28, 22)** (`x=28.5, y=22.5`), URL `campaign=town-thornwick`, свитъкът похарчен (`scrolls: 0`), тост „Press [H] to return…“, HUD бутон „Return“ → клик върху **`#btn-town-portal`** → герой обратно точно на **`x=69.5, y=23.5` (tile 69,23)**, URL `campaign=m01-blood-at-the-ford`.

Скрийншоти (прегледани с read):
- `docs/screenshots/tp1-shop-scroll.png` — магазинът със Scroll of Town Portal на рафта и в tray (`-50`, Gold after 250);
- `docs/screenshots/tp1-shop-bought.png` — след покупката (свитъкът е в pack);
- `docs/screenshots/tp1-field-before.png` — поле, tile (69,23), HUD бутон `[H] Portal`;
- `docs/screenshots/tp1-town-after.png` — град след `H`, тост с `[H]`, HUD бутон `[H] Return`;
- `docs/screenshots/tp1-field-returned.png` — обратно в полето на същата точка (69,23), тост „Returning through the Town Portal…“.

## Тестове и проверки (реален изход)

- Нов targeted тест: `tests/tp1-town-portal.test.ts` — **3 passed**: shop има свитъка на слот 2, цена 50, unlimited, купуване през town команда; keybind `townPortal` = `H` + input-controller/HUD връзки; cast харчи свитък, пази точен `{zoneNodeId, map, x, y}` и праща в града; return връща точно на (60.5, 25.5); в град без портал — ясно съобщение без харчене; в поле без свитък — „A Scroll of Town Portal is required!“ без warp; в град със свитък guard-ът не го харчи.
- Targeted стари: `town-economy`, `town`, `q15-item-pass`, `q17-town-pass`, `q150-item-icons-shop-doll`, `shop-enchant`, `campaign-act1`, `campaign`, `q10-campaign-transitions`, `input`, `controls-digits-groups`, `camera-controls`, `arpg-act-systems`, `arpg-systems`, `phase4-5-regressions`, `audio` (16 файла / 176 passed) + `hud-level`, `hud-no-overlap`, `q152-mobile-hud`, `q31-audio`, `q170-audio-wiring`, `thornwick-town`, `prop5-shop-trainer`, `arpg-drag-tooltip-shop`, `playtest-shopper`, `audio-cues`, `audio-system`, `macro-campaign-wiring` (12 файла / 75 passed) + `q149b-no-scroll-screens`, `nightmare-hell` (задно с новия тест: 3 файла / 37 passed).
- `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` по променените → 0 errors.
- `npx vite build` → OK (production build, използван от preview пробата).

## Файлове
- Променени: `src/sim/town.ts`, `src/keybinds.ts`, `src/input-controller.ts`, `src/main.ts`, `src/campaign-lifecycle.ts`, `src/sim/hero.ts`, `index.html`, `tests/town-economy.test.ts` (пропуска слотове 0–2).
- Нови: `tests/tp1-town-portal.test.ts`, `tools/tp1-live-probe.mjs`, `docs/tp1-live-report.json`, `docs/screenshots/tp1-*.png` (5), `docs/TP1-TOWN-PORTAL.md`.

## BLOCKED / остава за интеграцията
- **Не са пипани `assets.json` / `public/chapter1-manifest.json`** (по указание, централно при интеграцията). Нови PNG-та за provenance/manifest: `docs/screenshots/tp1-shop-scroll.png`, `tp1-shop-bought.png`, `tp1-field-before.png`, `tp1-town-after.png`, `tp1-field-returned.png`.
- Не е пипан бонусът от одита „Thornwick Outskirts като (Town Hub)“ (`connected-world.ts`) — извън варианта за TP1.
- Cross-act пътят на `townPortal` (reload със `spawnX/spawnY`) не е жив тестван в тази проба (Акт 1 е stitched свят); кодът е оставен както е бил.
- Push не е правен — клонът `feat/tp1-town-portal` чака batched push.
