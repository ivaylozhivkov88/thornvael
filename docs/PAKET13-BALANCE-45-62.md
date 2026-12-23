# Пакет 13 — баланс партида задачи 45–46, 50–53, 57–60 (23.12.2026)

Източник: `docs/ivan-paket13/paket13-045.md` … `paket13-060.md` (read-only). Worktree `p13bal-wt`, клон `feat/paket13-balance`, база `origin/main` @ `16b48ae3`.
Спеки 47–49 (Act 4 Ashkarath текстове/данни), 54–56 (Save v9/NG+/рецепти), 61 (UI), 62 (store) **не са в обхвата** на тази партида и не са пипани.

## Направено и зелено

### 45 — Rarity скала Б (канон 23.12.2026) — ПРИЛОЖЕНО
- Нов единствен източник: `src/sim/rarity-scale-b.ts` (`RARITY_SCALE_B`, `RARITY_SCALE_B_PCT`, `scaleBQualityOdds`, `rollScaleBQuality`, `upgradeToActBossGuarantee`, `rollGoldColumnAmount`, `effectiveMfScaleB`).
- Скала А (делители 400/160/100/34, `QUALITY_BASE_DIVISORS/FACTORS/BIAS`, `calculateQualityDivisor/Chance`, `rollQualitySuccess`, `calculateEffectiveMF`) е **махната от пътя на дропа**; guard тестовете (`loot`, `t038-items`, `q57-loot-codex`) са обновени към скала Б.
- Таблица (дял от gear хвърляния, референтни условия MF 0 / Normal / tier parity):

| Ранг | Common | Magic | Rare | Set | Unique |
|---|---:|---:|---:|---:|---:|
| Normal | 77.65% | 18% | 3.5% | 0.60% | 0.25% |
| Boss (повторен kill) | 0% | 30% | 42% | 16% | 12% |
| Act бос, първи kill | — | — | — | гаранция unique ИЛИ set 100% (12:16) | ← |

- **MF рекалибриран за скала Б** (DeepSeek, §6.2): `effectiveMfScaleB` с тавани unique 100 / set 120 / rare 150 / magic 200; множител върху теглото, никога не свива rare-tier (boss common=0 → вдигането се поема от magic). Трудност: `uniqueDropMult/setDropMult` от `balance.ts` (Normal 1/1, Nightmare 1.5/1.4, Hell 2.2/1.8) вдигат теглата на unique/set. Разлика `monsterTier − itemTier`: 0 (tier не мести скалата).
- Междинни рангове champion/elite/superUnique: **BLOCKED** — няма точки в скалата; кодът честно ползва normal реда (без измислена интерполация) докато Ивайло/DeepSeek дадат числа (§6.1).
- Актуализиран `tools/drop-model.mjs` → `node tools/drop-calculator.mjs` → `public/wiki/drop-calculator.html` (45 врага, 172 unique; q57 зелен).
- Before → after (1000 убийства normal враг, стандартен шаблон, сценарий 0.23): Common 175.3 → 142.9; Magic 5.3 → 33.1; Rare 1.8 → 6.4; Set 1.1 → 1.1; Unique 0.46 → 0.46. (Реалната промяна в кода е още: без изтичане на set/unique като база.)

### 46 — Loot P0 затваряне — ПРИЛОЖЕНО (частично, виж BLOCKED)
- `setItems` в `src/sim/items.ts` вече приема три **регистъра по произход**: `{ base: items.json (176), set: ALL_SET_ITEMS (27), unique: UNIQUE_ARTIFACTS (43) }`. Произходът (`base|set|unique`) се слага при зареждане (`itemOrigin(id)`), не се чете от поле `rarity` (items.json няма такова поле — потвърдено).
- Дублирано име/id в два регистъра → изключение при зареждане (валидация преди мутация, тествано).
- **Базов gear пул** = само `origin === 'base'`: 118 бази по tier **19/25/26/24/24** (`baseGearPoolIds`); set/unique никога не влизат в него → P0 затворен за всички tier-ове, вкл. tier 5 (преди: 9.5/16.7/42.2/42.9/52.0% set+unique в gear базата).
- Ред на хвърлянията в `evaluateQualityHierarchy` (`src/sim/hero.ts`): скала Б качество (1 хвърляне от 10 000) → unique/set само от собствения регистър (същи slot + tier, act gate, whitelist по клас; `drop_from` таргетинг запазен) → **fallback надолу** при липса: unique → rare, set → rare, **същият slot+tier**, никога към другия регистър/tier; рядкост под set никога не докосва set/unique пул.
- **Act бос първи kill**: `dropLoot` пази `sim.bossFirstKills`; гаранцията `unique ИЛИ set` се прилага само на първи kill pick 0 (вдигане по 12:16 = 42.86% unique / 57.14% set). Повторен kill → boss реда 0/30/42/16/12. Ако и двата регистъра са празни за slot/tier → `guaranteeFailed: true` + `sim.lootGuaranteeFailures++` (не се маскира с rare).
- Телеметрия: `sim.lootRarityFallbacks['unique->rare'|'set->rare']`, `sim.lootGuaranteeFailures`; `sim.lootDiagnostics()` ги връща.
- **Gold колона количества по tier** (`rollGoldColumnAmount`): база 5/10/20/40/80 × 50–150% (5% стъпки); ползва се за гарантирания champion gold pile.
- **BLOCKED по 46:** фамилните loot таблици от пакет 8 ги няма в репото (външен източник) → не са свързани: избор на слот/колона по семейство, материална колона 60/40 potion/gem (само 100% potion реда е представим), gold колона като 5% канал от drop-овете, отделен learn канал. Фрагментите (задача 57) не съществуват в кода → материалната добавка на бос 2×III + 1×IV не се дропва (без измислен заместител).

### 53 — Warrior stamina — ПРИЛОЖЕНО
- `HERO_SKILL_STATS` (`src/sim/hero-skill-stats.ts`): добавено `stamina`; Warrior castable (legacy) цени в stamina: **Whirlwind 55, Shield Charge 35, Iron Bulwark 50** (бяхa мана 15/12/20 → `mana: 0`); `trees.ts` Warrior active node-овете вече носят `staminaCost` вместо `manaCost`.
- `src/sim/hero.ts`: `spendStamina(h, cost)` от **същия пул** като тичането (`staminaMax = 225 + 10×Body`, старт Body 8 → **305**); отказ при недостиг (0 похарчено, cooldown не тръгва, никога отрицателно); може да се плати под 1/4 прага за тичане; `staminaPause = 25` ticks (1 s) без регенерация след плащане (паузата тече и в `staminaTick`, и в `heroTick`); `hashHero` включва `staminaPause`.
- Стар сейв без `hero.stamina` → пълен пул; `hero.running` drain непроменен; Mage/Archer/Necro уменията остават на мана.
- Условните цени за скритите две (Rallying Roar 90 / Ironheart Reckoning 100 + CD 500/375) НЕ са приложени — те са synergy-only до вълна 3 (задача 52, не е направена); старите им мана цени 28/26 вече не съществуват в дървото.
- Цените за Cleaving Arc 30 / Battle Cry 40 / War Banner 60 / Executioner's Blow 65 — в спека 53, но тези node-ове са `synergyOnly` до вълни 1–2 → не са пипани (ще влязат с вълните).

### 50–52, 57–60 — НЕ са направени в тази партида (честен статус, без частични промени)
- **50–52 (умения вълни 1–3 + скритите 8):** 9 нови T1–T2 + 8 T3–T4 + Rite of Ash изискват нови cast пътища в `executeHeroSkill`, нови ефекти и числа, а 6 от 9-те вълна 1 са **BLOCKED по спека §3** (Cinder Bolt burn, Ice Armor Defense число, Soul Siphon 35% split, Snare Line slow/dur, Windcut slow, Blight poison, Threshold Toll геометрия — липсват числа в данните). Не е пипано; castable остава 12/38 + 26 synergy-only (guard-овете `balance-a`/`balance-b` остават валидни).
- **57 (фрагмент валутата):** в кода няма фрагменти/валута; пълната система (6 школи × 4 фрагмента, цени, източници, страница) не е започната — извън бюджета на сесията; Physical/Astral иконки (пакет 13 арт) не са пипани.
- **58 (томове без източник):** не е направено (чака сверка срещу реалиите/източниците, не е пипано).
- **59 (куест награди Act 2–4):** не е направено; текстовете са на Antigravity — не са пипани.
- **60 (икономика sink/асортимент, бонус главни мисии, симулация):** не е направено; живият доход не е измерен (BLOCKED).

## Тестове (реален изход)
- Нови: `tests/paket13-rarity-b.test.ts` (9 теста), `tests/paket13-loot-p0.test.ts` (11 теста, вкл. tier 5 самостоятелен статистически тест 10 000 хвърляния), `tests/paket13-stamina.test.ts` (8 теста) → **28/28 passed**.
- Обновени guard-ове: `loot`, `loot-sim`, `loot-audit`, `loot-drops`, `q57-loot-codex`, `t038-items`, `balance-a`, `balance-b`, `q26-formula-competition` → зелени (общо 21 файла / 192 теста в разширената партида + 8 файла / 53 теста + 5 файла / 53 теста).
- `npx tsc --noEmit` 0; `npx tsc --noEmit -p tsconfig.sw.json` 0; `node tools/check-repo.mjs` passed (16353 files); `npx vite build` OK; `npx biome check` по променените — 0 diagnostics.

## Файлове
Нови: `src/sim/rarity-scale-b.ts`, `tests/paket13-rarity-b.test.ts`, `tests/paket13-loot-p0.test.ts`, `tests/paket13-stamina.test.ts`, `docs/PAKET13-BALANCE-45-62.md`.
Променени: `src/sim/items.ts`, `src/sim/data.ts`, `src/sim/hero.ts`, `src/sim/sim.ts`, `src/sim/hero-skill-stats.ts`, `src/skills/trees.ts`, `src/main.ts`, `tools/drop-model.mjs`, `public/wiki/drop-calculator.html`, `tests/{loot,loot-audit,loot-drops,q57-loot-codex,t038-items,balance-a,balance-b,q26-formula-competition}.test.ts`, `docs/DEEPSEEK-STATUS.md`.
