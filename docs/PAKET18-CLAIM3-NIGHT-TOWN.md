# Paket 18 — Claim 3: магазин затворен нощем + хан отворен за сън (събуждане 06:00)

**Дата:** 24.12.2026 · клон `feat/paket18-night-town` (локални комити, БЕЗ push)
**База:** `origin/main` @ `21b45758` (claim 1 + claim 2 вече са в main)
**Статус:** ГОТОВО за ревю; единствен остатък — provenance за новите PNG в `assets.json` (основната сесия) и решение за цената на съня.

## 1. Часове (чисти helper-и)

Нов модул `src/sim/town-hours.ts` (без UI/стилове, без циклични зависимости):

| Константа / функция | Стойност / формула |
|---|---|
| `SHOP_OPEN_HOUR` / `SHOP_CLOSE_HOUR` | `7` / `19` (07:00–19:00, зора → залез) |
| `SHOP_OPEN_OFFSET` / `SHOP_CLOSE_OFFSET` | `1250` (07:00) / `16250` (19:00) тика от tick 0 = 06:00 |
| `isShopOpen(clockTick)` | `clockTick = sim.tick + sim.dayOffset`; отворено при `1250 <= pos < 16250`, `pos = ((floor(tick) % 30000) + 30000) % 30000` — точно на границата: 06:59 затворено, 07:00 отворено, 18:59 отворено, 19:00 затворено |
| `nextDawnOffset(tick, dayOffset)` | `now = modDay(tick + dayOffset)`; `now === 0 ? DAY_TICKS : DAY_TICKS - now` — 20:00 → 12 500 тика (10 h), 03:00 → 3 750 (3 h), 06:00 → 30 000 (следващ ден) |
| `SHOP_CLOSED_TEXT` | `The shop is closed. It opens at dawn (07:00).` |
| `TAVERN_REST_LABEL` / `TAVERN_REST_TOAST` | `Rest until dawn` / `You wake at dawn.` |

`DEFAULT_DAY_OFFSET = TICKS_PER_HOUR = 1250` (07:00) в `src/sim/daynight.ts` (paket18-020 §2.1).

## 2. Стартов час 07:00 — ДА, default е 07:00

- `src/main.ts`: `const dayOffset = params.has("time") ? dayTimeOffset(params.get("time")) : DEFAULT_DAY_OFFSET;`
  → нов boot без `?time=` е 07:00 (`clockText` показва `07:00`), магазинът работи веднага; `?time=` запазва приоритет и стария mapping (`?time=21` → 21:00, `?time=12` → 12:00, `night` → 22:48).
- `src/mission-runtime.ts`: `dayOffset: options?.dayOffset ?? doc.day ?? DEFAULT_DAY_OFFSET` — в реалната игра `main.ts` винаги подава `dayOffset` (07:00 по подразбиране), така че всички нови мисии/градове стартират 07:00. Авторските `doc.day` стойности в map файловете не са пипани (map data).
- `dayTimeOffset(null)` остава `0` (hook-ът не е променян; `paket18-day-clock` тестът е зелен).
- Обновени тестове заради новия стартов час (без отслабване, само подават `{ dayOffset: DEFAULT_DAY_OFFSET }`, където тестват дневния магазин): `tests/town.test.ts`, `tests/town-economy.test.ts`, `tests/tp1-town-portal.test.ts`, `tests/shop-enchant.test.ts`, `tests/q150-item-icons-shop-doll.test.ts`, `tests/q17-town-pass.test.ts`, `tests/phase4-5-regressions.test.ts`.

## 3. Магазин затворен нощем

- **Симулация** (`src/sim/town.ts`): `enter` за `Role.Shop` при `!isShopOpen(sim.tick + sim.dayOffset)` → `refuse(sim, Why.Closed)`; нов `Why.Closed = 14` с текст `The shop is closed. It opens at dawn (07:00).` във `WHY_TEXT` (`src/sim/hero.ts`). `st.inside` не се променя, стока не се зарежда; `buy/sell/deal/gamble/transmute` и без това изискват `inside === shop`, така че при затворен магазин не купуват.
- **UI** (`src/main.ts`): и двата входа към магазина проверяват `isShopOpen`:
  - `arrive()` при tap на сградата Shop през нощта → toast `SHOP_CLOSED_TEXT`, `return true` (без town panel, без спам на всяко тик);
  - `appendMerchantTradeButton` (бутонът „Trade“ при търговеца) → същият toast вместо отваряне.
  - През деня (07:00–19:00) магазинът се отваря както досега.
- Кръчмата (`Role.Tavern`) не е засегната — отваря се и нощем.

## 4. Хан — „Rest until dawn“ (сън до 06:00)

- **Команда** `TownCommand` op `'rest'` (роля `Role.Tavern`, значи работи само когато героят е вътре в кръчмата; извън нея се игнорира).
- В `townCommand` (`src/sim/town.ts`): `delta = nextDawnOffset(sim.tick - 1, sim.dayOffset)` (компенсира `sim.now()`, който вдига `tick++` за командата и го връща след нея, за да чете часовникът точно 06:00 веднага след командата); `sim.dayOffset = ((dayOffset + delta) % DAY_TICKS + DAY_TICKS) % DAY_TICKS`. **Не се въртят междинни тикове** — `sim.tick` не мърда, само `dayOffset`.
- **Възстановяване:** всички живи юнити от отбора на героя (герой + жив наемник, `team === 0 && hidden === 0 && hp > 0`) → `hp = hpMax`, `mana = manaMax`.
- **Без цена:** злато не се пипа (`gold` непроменен), няма нова икономика/цени — цената за сън **чака отделно решение на Ивайло** (пакет 18-020 §6.1 я оставя `[потвърди след одит]`).
- `sim.dayOffset` вече не е `readonly` (`src/sim/sim.ts`); `Tfx.Rested = 24` (`src/sim/town.ts`); `main.ts` на `Tfx.Rested` пуска toast `TAVERN_REST_TOAST` и `updateStats()`.
- **UI** (`src/townui.ts`, без пипане на CSS): в `renderTavern`, когато `!isShopOpen(sim.tick + sim.dayOffset)` (извън 07:00–19:00, т.е. вечер/нощ/ранна зора), до бутоните на наемниците се добавя бутон `Rest until dawn` (`data-testid="tavern-rest"`, existing `button()` клас). През деня (07:00–19:00) бутонът е скрит. След сън tavern UI се рендерира отново; при 06:00 бутонът още е наличен (извън 07:00–19:00), което позволява и повторен сън (следващ ден) — описано честно.
- Save схема: НЕ е пипана (`Snapshot` не пази `dayOffset`, както и преди; възстановяването при зареждане идва от `main.ts` default/`?time=`). Наемникът е покрит от цикъла в командата; отделен тест за наемник не е писан (няма свободен наемник в базовия market setup без hire).

## 5. Тестове (реален изход)

- Нов: `tests/paket18-night-town.test.ts` — 6 теста: `isShopOpen` на 06:59/07:00/12:00/18:59/19:00/20:00/23:00/00:00/05:59 + wrap през дни + точни граници; `nextDawnOffset` от 20:00/03:00/06:00/05:59/21:00 + произволен (tick, dayOffset); default boot 07:00 (`DEFAULT_DAY_OFFSET=1250`, `?time=` приоритет, 21:00 boot); sim отказва shop enter/buy нощем и пуска tavern; tavern rest от 21:00 → 06:00 без междинни тикове, HP/MP 100%, злато непроменено, от 03:00 → 06:00, от 06:00 → следващ ден, rest извън кръчмата се игнорира; текстове.
- Целенасочен набор (31 файла, 246 теста): **31 passed / 246 passed (246)** — `paket18-night-town`, `town-economy`, `town`, `tp1-town-portal`, `paket18-day-clock`, `paket18-night-lighting`, `phase5-npc-routines`, `movement`, `shop-enchant`, `q150-item-icons-shop-doll`, `q17-town-pass`, `t036-respec-town`, `campaign-holdings-integration`, `chapter1`, `veterancy-bounties-runewords`, `twin-furies`, `blackwater-reach`, `ashen-tier`, `bracken-glade`, `crossroads-of-ash`, `tidebreak-cove`, `inward-march`, `kids-paradise-opening`, `phase4-5-regressions`, `arpg-drag-tooltip-shop`, `identify-all`, `hub-evolution`, `prop5-shop-trainer`, `shop-equip-paperdoll`, `save`, `campaign`, `campaign-lifecycle`.
- `npx tsc --noEmit` → **0**; `npx tsc -p tsconfig.sw.json --noEmit` → **0**.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` по 17 променени/нови файла → **0** (No fixes applied).
- `npx vite build` → **OK** (exit 0).
- E2E локално: `PW_CHANNEL=chrome PW_PORT=5301 npx playwright test e2e/q149b-no-scroll.spec.ts e2e/squad-controls.spec.ts --reporter=line` → **18 passed (3.2m)** (shop/tavern q149b тестовете минават при новия default 07:00 boot).
- `node tools/check-repo.mjs` → **FAIL само** за 5-те нови PNG в `docs/screenshots/paket18-c3-*.png` без provenance в `assets.json` (очаквано; `assets.json`/`public/chapter1-manifest.json` НЕ са пипани — основната сесия добавя provenance).

## 6. Живи доказателства (реален build, Playwright Chrome headless, 1280×720, 0 console/page errors)

Probe: `tools/paket18-night-town-live.mjs` → report `docs/screenshots/paket18-c3-probe.json` (VALIDATION OK, exit 0). Preview на порт 5300, спрян накрая. Boot: `?mission=market&campaign=town-thornwick&hero=warrior,m,medium&playtest=1&time=…`.

| Скрийншот | Какво се вижда |
|---|---|
| `docs/screenshots/paket18-c3-shop-closed-night.png` | `?time=21`, clock **21:00**, нощен град; tap на магазина → toast **„The shop is closed. It opens at dawn (07:00).“**, shop UI НЕ се отваря (`townUi.open=false`), Tavern `Rest` бутон няма |
| `docs/screenshots/paket18-c3-shop-open-day.png` | `?time=12`, clock **12:00**; магазинът се отваря нормално (Thornwick Market: Shop, щанд, злато 300) |
| `docs/screenshots/paket18-c3-tavern-rest-night.png` | `?time=21`, кръчмата се отваря нощем; вдясно бутон **„Rest until dawn“** (HP 30/120, MP 0/31 преди съня) |
| `docs/screenshots/paket18-c3-after-rest-0600.png` | след клик на „Rest until dawn“ (кръчмата още отворена): bridge `clock=06:00, phase=dawn, daylight=140`, `dayOffset=29981`, HP 120/120, MP 31/31, gold 300 (непроменен), toast „You wake at dawn.“ |
| `docs/screenshots/paket18-c3-after-rest-0600-town.png` | кръчмата затворена: HUD с clock **06:00**, зора над Thornwick, HP/MP пълни, toast „You wake at dawn.“ |

Probe JSON обобщение: всички 5 записа с `errors=[]`, `closedToast`/`toast` съвпадат, `gold` 300 преди и след съня.

## 7. Променени файлове

- `src/sim/town-hours.ts` (нов) — часове, `isShopOpen`, `nextDawnOffset`, текстове.
- `src/sim/daynight.ts` — `DEFAULT_DAY_OFFSET = 1250`.
- `src/sim/town.ts` — `enter` Shop проверка (`Why.Closed`), `'rest'` op/роля Tavern, възстановяване HP/MP, `Tfx.Rested`.
- `src/sim/hero.ts` — `Why.Closed = 14` + `WHY_TEXT[14]`.
- `src/sim/sim.ts` — `dayOffset` вече е mutable.
- `src/mission-runtime.ts` — default `dayOffset` fallback `DEFAULT_DAY_OFFSET`.
- `src/main.ts` — default 07:00 + `?time=` приоритет, closed guard в `arrive`/`appendMerchantTradeButton`, `Tfx.Rested` toast + `updateStats`.
- `src/townui.ts` — бутон `Rest until dawn` (`tavern-rest`) извън 07:00–19:00.
- `tests/paket18-night-town.test.ts` (нов) + обновени 7 стари теста (dayOffset 07:00).
- `tools/paket18-night-town-live.mjs` (нов), `docs/screenshots/paket18-c3-*.png` (5), `docs/screenshots/paket18-c3-probe.json`.
- `docs/PAKET18-CLAIM3-NIGHT-TOWN.md` (този документ).

## 8. BLOCKED / остава

- **Цена за сън:** НЕ е пипана (без злато) — чака отделно решение на Ивайло (020 §6.1: Act 1/2/3/4 цени, първи сън безплатен и т.н.).
- **Provenance:** `assets.json` запис за 5-те нови PNG — основната сесия (не е пипан, `check-repo` пада само за тях).
- **Извън обхвата на claim 3 (не е пипано):** нощни слухове по фази, fence нощен магазин +15%, училище/ковач/алхимик часове, save `dayOffset`/`dayCount` в `Snapshot`, `hash()` с `dayOffset`, предупреждение 15 мин преди затваряне, затваряне на отворен shop UI (не се затваря насила — при отворен през деня UI работи; при затваряне играчът излиза нормално).
