# Balance Package A (STEP 3) — доклад

Дата: 2026-12-23 Sofia. Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\balA-wt`, клон `fix/balance-a`, база `origin/main` @ `08a5a737` (rebase преди push върху актуалния `origin/main`).
Един commit: `fix(balance-a): ...` (виж `docs/DEEPSEEK-STATUS.md` / HEAD).

## Обобщение по точки 1–6

### 1. 26/38 активни skill възела не са кастващи се → честно `synergy-only` + refund

Решение: **не** се добавят 26 нови cast пътя в `executeHeroSkill` (това е отделен голям обхват и рискува баланса); вместо това 26-те възела без `legacyId` са маркирани с `synergyOnly: true` и са честни в данни + UI:

- **Castable (12)** — реално изпълними в `executeHeroSkill`:
  - Warrior: `war_ber_4` Whirlwind, `war_grd_2` Shield Charge, `war_grd_4` Iron Bulwark
  - Mage: `mag_cry_2` Frost Nova, `mag_shd_2` Phase Blink (`teleport`), `mag_shd_4` Chain Arc (`chain_lightning`)
  - Archer: `arc_mrk_2` Barbed Volley, `arc_trp_1` Weir Snares, `arc_wnd_1` Gale Pin
  - Necromancer: `nec_oss_2` Grave Chill, `nec_plg_1` Quicklime Cloud, `nec_thr_1` Bone Splinter
- **Synergy-only (26)** — не са кастващи се, не влизат в loadout, нямат фалшиви `basePct`/`manaCost`/`cooldownTicks`, не им се изчислява cast power; дават реалния си +6%/ранг synergy бонус към castable възли (вече наистина се прилага и в `executeHeroSkill` върху damage/shield):

| Клас | Synergy-only възли | Хранят castable |
|---|---|---|
| Warrior | `war_ber_2` Cleaving Arc, `war_ber_5` Executioner's Blow, `war_ber_6` Ironheart Reckoning | Whirlwind (`war_ber_4`) |
| Warrior | `war_wrl_1` Battle Cry | Shield Charge (`war_grd_2`) |
| Warrior | `war_wrl_3` War Banner, `war_wrl_4` Rallying Roar | Iron Bulwark (`war_grd_4`) |
| Mage | `mag_cry_3` Ice Armor, `mag_cry_4` Glacial Spike | Frost Nova (`mag_cry_2`) |
| Mage | `mag_shd_3` Soul Siphon, `mag_pyr_2` Cinder Bolt, `mag_pyr_4` Fireball Volley, `mag_pyr_5` Meteor Shower, `mag_pyr_6` Caldera Conduit | Chain Arc (`mag_shd_4`) |
| Archer | `arc_mrk_5` Piercing Longshot, `arc_mrk_3` Heartseeker Volley | Barbed Volley (`arc_mrk_2`) |
| Archer | `arc_trp_3` Snare Line, `arc_trp_4` Caltrop Volley, `arc_trp_5` Deadfall Cage | Weir Snares (`arc_trp_1`) |
| Archer | `arc_wnd_3` Windcut Bolt, `arc_wnd_5` Tempest Fusillade, `arc_mrk_3` Heartseeker Volley | Gale Pin (`arc_wnd_1`) |
| Necromancer | `nec_oss_4` Osseous Lance | Grave Chill (`nec_oss_2`) |
| Necromancer | `nec_plg_3` Blight Bolt, `nec_plg_4` Rot Bloom, `nec_plg_5` Plague of Tithes | Quicklime Cloud (`nec_plg_1`) |
| Necromancer | `nec_thr_4` Threshold Toll, `nec_thr_2` Rite of Ash | Bone Splinter (`nec_thr_1`) |

- **Без мъртви избори:** всеки synergy-only възел е включен в `synergies` списъка на поне един castable възел (тестът `tests/balance-a.test.ts` го проверява). Всички T5 apex-и са synergy-only и хранят castable възел.
- **UI:** Skills екранът (`src/skillsscreen.ts`) показва badge `Synergy-only` (вместо `Active`), бележка `Synergy-only — not castable`, honest desc `Synergy-only (not castable): each rank adds +6% power to ...`; `heroui.ts` tooltip-ът също казва `[Synergy-only: not castable, boosts linked castable skills; refund in Skills]`.
- **Refund на точки:** нов `refundSkillNode()` в `src/skills/engine.ts` + `heroCommand` op `class_refund`; в Skills екрана за всеки synergy-only възел с ранг > 0 има бутон `Refund N pt(s)` (връща точките без злато/ресhu). Castable/passive възли не могат да се refund-ват през него. Стари сейвове с рангове в synergy-only възли остават валидни и играчът може да ги refund-не.
- **Synergy наистина работи:** `executeHeroSkill` вече умножава damage/shield на castable skill по `computeSkillSynergyPct` на linked node (вкл. рангове в synergy-only възли). Тест: Whirlwind с 5 ранга Cleaving Arc прави повече щета от Whirlwind без тях.

### 2. Числата в дървото = legacy за 12-те кастващи се (един източник на истина)

Нов `src/sim/hero-skill-stats.ts` (`HERO_SKILL_STATS`) е единственият източник; чете се от `executeHeroSkill` (`src/sim/hero.ts`), `src/skills/trees.ts` и `SKILL_META` (`src/main.ts`). Няма дублирани literals.

Before → after (tree `manaCost`/`cooldownTicks`; legacy вече е същото):

| Skill | Node | Before tree (mana/cd) | After = legacy |
|---|---|---|---|
| Whirlwind | `war_ber_4` | 18 / 150 | **15 / 50** (2.00s) |
| Shield Charge | `war_grd_2` | 14 / 175 | **12 / 75** (3.00s) |
| Iron Bulwark | `war_grd_4` | 22 / 350 | **20 / 150** (6.00s) |
| Frost Nova | `mag_cry_2` | 16 / 150 | **20 / 75** (3.00s) |
| Phase Blink | `mag_shd_2` | 16 / 175 | **25 / 100** (4.00s) |
| Chain Arc | `mag_shd_4` | 24 / 125 | **22 / 50** (2.00s) |
| Barbed Volley | `arc_mrk_2` | 13 / 90 | **13 / 75** (3.00s) |
| Weir Snares | `arc_trp_1` | 16 / 125 | **16 / 100** (4.00s) |
| Gale Pin | `arc_wnd_1` | 20 / 150 | **20 / 125** (5.00s) |
| Grave Chill | `nec_oss_2` | 14 / 100 | **14 / 80** (3.20s) |
| Quicklime Cloud | `nec_plg_1` | 18 / 130 | **18 / 110** (4.40s) |
| Bone Splinter | `nec_thr_1` | 22 / 155 | **22 / 100** (4.00s) |

### 3. Siphon Ley / Meditation

- **Siphon Ley:** избран е вариант **gain 8 → 4 при pow 100** (cost остава 6). В `src/sim/spells.ts`: `gain = Math.max(2, Math.floor((4 * pow) / 100))`. При pow 100: +4 мана при цена 6 → нетно **−2** (вече не печата мана). Tooltip текст: `restoring 4 Mana at full power`.
- **Meditation:** `public/data/spells.json` cd **250 → 500** ticks (20s). Понеже `CombatState.cd` беше `Uint8Array` (max 255), вдигнат е на `Uint16Array` (`src/sim/combat.ts`, `src/sprites/combat-animation.ts`), `parseSpells` clamp 255 → 65535 (`src/sim/data.ts`), тестовите граници обновени. Без това 500 се режеше на 255.

### 4. Stone Curse / Shield Charge

- **Stone Curse:** `dur 5 → 3` s, `cd 40 → 75` ticks (`public/data/spells.json`); tooltip/formula от данни.
- **Boss/unique resistance:** добавена в `addStatus` (`src/sim/spells.ts`) — за единици с `bossMods.length > 0` (босове/елити/шампиони), super-unique (`getSuperUniqueForUnit`) или акт-босовете `morvessa/gorrathul/vesperion/ashkarath` продължителността на `St.Stone` (petrify/stun) се **наполовина** (`Math.max(1, Math.floor(ticks / 2))`). Stone Curse на нормален враг = 75 ticks (3s), на бос/уника = 37 ticks (~1.5s). Важно: НЕ се ползва `cb.tier >= 3` (това е палитра/тиър на обикновени чудовища, не бос ранг — при първата версия чупеше Q23 farm guard-а).
- **Shield Charge:** избран е **stun 3s → 2s (50 ticks)**, cd остава **75 ticks (3.00s)**. Обосновка: точка 2 фиксира Shield Charge cd точно на 3.00s = 75 ticks, затова вариантът „cd 125 ticks“ би нарушил единния източник на истина; вместо това stun-ът пада от 3s на 2s (вече не е perma-lock на 3s cd). Бос/уника получава 25 ticks stun през същата резистентност.

### 5. Tooltip числата = данни

- `Healing` 20–28 и `Healing Rain` 12–18 вече идват от runtime `SPELLS` (spells.json), не от hardcoded текст.
- `src/spellbookui.ts`: нов `spellFormulaFromData(sid)` строи formula от `SPELLS[sid]` (min/max/dur/radius/status/val); `renderRightPage` взима cost/reach/cd/formula от живите данни (cd секунди вече /25 ticks, не /20). Старите hardcoded `30 – 45`, `14 – 22`, `5s`, `cd 250` са поправени и в `SPELL_DATABASE`.
- `public/data/content/spell-text.json` tooltip-ите за засегнатите умения са обновени: Healing `20-28`, Healing Rain `12-18`, Stone Curse `3s / CD: 75`, Meditation `CD: 500`, Siphon Ley `restoring 4 Mana`.

### 6. `spells-new.json` — решение: wiki/codex, НЕ runtime

- `public/data/content/spells-new.json` остава само wiki/codex flavor (ползва се от `tools/build-wiki-data.mjs`); runtime никога не го чете (`src/sim/data.ts` чете само `spells.json`).
- Добавен е явен маркер `public/data/content/spells-new.meta.json`: `{ status: "wiki/codex-only", runtime: false, sourceOfTruth: false, ... }`.
- `tests/spell-numbers.test.ts` вече НЕ сравнява `spells-new.json` като balance източник; сравнява само runtime `spells.json` ↔ `skill-data.json`, и пази тест, че `spells-new` е маркиран wiki/codex и не се чете от runtime loader-а.

## Red CI на `08a5a737` (Muse correction 06:32) — причина и минимална поправка

- **Причина (от лога на CI `51246726024` / Deploy `51246725978`):** `validate` и `build` падат на `npm run check:repo` с 11 грешки: `docs/user-feedback-2026-12-23/media_*.{png,jpg}: no provenance entry in assets.json` — файловете са добавени в `4504780f` без записи в `assets.json`.
- **Поправка:** 11 записа в `assets.json` (`license:"own"`, source „User feedback screenshots 2026-12-23 (Ivaylo, commit 4504780f)“, note). Нищо в арт/UI/map не е пипано.
- Допълнително: `tests/d2-ui-layout.test.ts` очакваше стар single-line `simulationPaused({ hidden, userPause, savesOpen: saveUi.open })`, но `386eaaf6` го смени на `isSimPaused()` с `savesOpen: saveUi.open || isAnyModalOpen()`; тестът е обновен към новия договор (иначе `npm test` в CI би паднал след check:repo). Същото и за `tests/hud-level.test.ts`: `af2ad02e` смени `heroHudLevel` да показва `skillPoints` (unspent) вместо сбора на legacy ранговете — тестът е обновен към новия договор.
- **Втори CI цикъл:** `npm test` падна на `tests/wiki-data.test.ts` (stale `src/wiki/data/*.json` след промените в spells.json/spell-text.json) → пуснат `node tools/build-wiki-data.mjs` (20 файла) и добавени; `tests/q23-farm-zones.test.ts` падна заради твърде широкия `cb.tier >= 3` в boss resistance (половин stun на обикновени tier-3 чудовища) → поправено `isBossOrUnique` да ползва само `bossMods`/super-unique/акт-босове; `tests/hud-level.test.ts` — виж по-горе. След това `q23-farm-zones` 3/3 + `balance-a` 12/12 зелени локално.
- След поправката: `node tools/check-repo.mjs` → `Repo check passed (16162 files).`

## Доказателства

### Тестове

- **Red before:** в отделен worktree на `origin/main` @ `08a5a737` новият `tests/balance-a.test.ts` пада: `Error: Cannot find module '../src/sim/hero-skill-stats'` (липсват source of truth, synergyOnly, refund, новите числа).
- **Green after:** `node node_modules/vitest/vitest.mjs run tests/balance-a.test.ts` → **12/12 passed**.
- Targeted стар/нов набор (20 файла): `balance-a`, `t036-skill-trees`, `q149-skills-by-class`, `q10-skill-metadata`, `t036-skill-balance`, `q16-skill-pass`, `q26-formula-competition`, `spell-numbers`, `spells`, `spellbookui`, `hero-progression-skills`, `phase4-5-regressions`, `t036-class-spell-rosters`, `spell-skill-audit`, `loot-skills`, `t036-tree-auras`, `t036-passive-wiring`, `t036-respec-town`, `combat-animation`, `q149b-no-scroll-screens` → **20 files / 154 tests passed**.
- Допълнително: `d2-ui-layout`, `q170-audio-wiring`, `t036-skill-tree-ui`, `slice-a-hero-body`, `spr3-hit-flash`, `unit-animation`, `q70-class-passes` → всички passed.
- `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0; `node tools/validate-all.mjs` → `OK (103 quests, 339 dialogues, all maps/wiki/act2/act3/act4 valid)`; `node tools/check-atlases.mjs` → passed; `node tools/make-manifest.mjs` → 7129 files; `vite build` (outDir на D: поради запълнен C:) → OK.

### Живи проверки (реален production build, preview порт 5271, пълен Chromium, `tools/balance-a-live-probe.mjs`)

- Skills екран (Warrior): 15 възела в branch view; **3 Castable**, **6 Synergy-only** badge/бележка, **2 Refund бутона** (`Refund 2 pts`, `Refund 1 pt`); sample Castable `war_ber_4` = `Castable`; `war_ber_5` = `Synergy-only — not castable`; desc = `Synergy-only (not castable): each rank adds +6% power to Whirlwind.`
- Refund на `war_ber_2` (2 ранга): points **10 → 12**, `war_ber_2` изчезва, `war_ber_4` остава 1, остава 1 refund бутон.
- Tooltips от данни: Healing `Restores 20–28 Hit Points to friendly target`; Healing Rain `Restores 12–18 Hit Points to all allies in 3.0 tiles`; Stone Curse `... for 3s (Complete Stun)`, cooldown `3.0s`; Meditation cooldown `20.0s`.
- **0 console/page errors**, 0 failed requests (без ERR_ABORTED).
- Скрийншоти (`docs/screenshots/`): `balance-a-skills-warrior.png`, `balance-a-skills-refund.png`, `balance-a-tooltip-healing.png`, `balance-a-tooltip-healing-rain.png`; provenance в `assets.json` (`license:"own"`).

## Файлове

- Нов: `src/sim/hero-skill-stats.ts`, `public/data/content/spells-new.meta.json`, `tests/balance-a.test.ts`, `tools/balance-a-live-probe.mjs`, `docs/BALANCE-A.md`, 4 PNG в `docs/screenshots/`.
- Променен: `src/sim/hero.ts`, `src/sim/spells.ts`, `src/sim/combat.ts`, `src/sim/data.ts`, `src/sim/spelldata.ts`, `src/sprites/combat-animation.ts`, `src/skills/types.ts`, `src/skills/trees.ts`, `src/skills/engine.ts`, `src/skillsscreen.ts`, `src/heroui.ts`, `src/spellbookui.ts`, `src/main.ts`, `public/data/spells.json`, `public/data/content/spell-text.json`, `assets.json`, `public/chapter1-manifest.json`, `src/wiki/data/{index,items,spells}.json` (регенерирани с `node tools/build-wiki-data.mjs`), `tests/*` (горе изброените + `hud-level`, `d2-ui-layout`), `docs/DEEPSEEK-STATUS.md`.

## BLOCKED / честно

- Няма блокери по точки 1–6.
- **Зелен CI+Deploy чифт още няма:** CI `51252862990` на `e31d9705` е **success** (validate + smoke), но Deploy `51252862966` е **failure** в `e2e` (84 passed / 3 failed) — `e2e/squad-controls.spec.ts` редове 173, 252, 376. Причината е чужда: `1087a399` (Antigravity P0 #4) махна guard-а в `src/input-controller.ts`, който пазеше `Digit1-4` за control groups в mouse режим, така че клавиш `1` пие potion вместо group recall. Локален rerun на същите тестове на `e31d9705` възпроизвежда точно същите падания (виж `docs/DEEPSEEK-STATUS.md` 06:55 запис). Не е поправяно от DeepSeek според Muse 07:35 (чужда причина — само доказателство и запис).
- Пълният `npm test` не е пуснат локално наведнъж; CI `validate` го пусна и е зелен на `e31d9705` (403/406 преди поправките → след поправките validate success). `q23-farm-zones`, `hud-level`, `wiki-data`, `balance-a` са зелени локално.
- `git worktree`/`vite build` използваха D: за изхода, защото C: беше с ~0.17 GB свободни; worktree на C: остава само с source файловете.
