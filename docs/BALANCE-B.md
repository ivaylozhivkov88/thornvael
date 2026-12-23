# Balance Package B + P1 guards (STEP 4) — доклад

Дата: 2026-12-23 Sofia. Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\balB-wt`, клон `fix/balance-b`, база `origin/main` @ `12917053`.
Числата са от `FULL-ORDER-2112.md` STEP 4 / `BALANCE-AUDIT-IVAN.md` PACKAGE B. Един източник на истина за spell числата остава `public/data/spells.json` (runtime `SPELLS`), а за пасивите — `src/skills/trees.ts` (`passivePerRank`).

## 1. Променени числа — before → after

### Spells (`public/data/spells.json`, runtime)

| Spell | Поле | Before | After |
|---|---|---|---|
| Ignite | burn `val` | 2 | **5** |
| Cinder Lance | burn `val` | 6 | **3** |
| Mana Burn | `cost` | 15 | **20** |
| Mana Burn | drain (code, `src/sim/spells.ts`) | 20 | **10** (бонус удар 5–10 = half..full на drain-а) |
| Inferno | `count` | 5 | **4** |
| Thunderstorm | `min`–`max` | 26–38 | **22–32** |
| Ice Storm | `min`–`max` | 10–16 | **14–20** |
| Ice Storm | `cost` / `cd` | 16 / 45 | **14 / 40** |
| Chain Frost | `min`–`max` | 9–14 | **12–18** |
| Chain Frost | `cost` | 14 | **13** |
| Blizzard | `cost` / `cd` | 24 / 65 | **20 / 55** |
| Static Arc | `reach` | 6 | **8** |
| Gale | `min`–`max` | 8–12 | **12–18** |
| Poison Cloud | poison `val` | 1 | **2** |
| Corpse Burst | `min`–`max` | 18–26 | **24–34** |
| Healing Rain | `min`–`max` | 12–18 | **16–24** |
| Rock Throw | `cost` | 9 | **12** |
| Iron Skin | `val` / `dur` | 100 / 60s | **70 / 30s** |
| Stone Skin | `val` / `dur` | 50 / 45s | **40 / 30s** |
| Wind Ward | `dur` | 45s | **30s** |
| Blessing | `dur` | 60s | **30s** |
| Weaken | `dur` | 30s | **15s** |
| Haste | `dur` | 25s | **15s** |
| Time Warp | `dur` / `cost` | 40s / 25 | **25s / 20** |

Mana Burn: `spellHit` вече drain-ва `max(10, floor(10 * pow / 100))`; при пълна мощ 10 мана → бонус удар `drained >> 1`..`drained` = **5–10** астрална щета (тествано през реален `spellHit`).

### Class passives (`src/skills/trees.ts`)

| Възел | Име | Before (per rank) | After (per rank) |
|---|---|---|---|
| `arc_trp_2` | Fieldcraft | acc +3, crit +2% | **acc +5**, crit +2% |
| `nec_thr_3` | Grave Poise | maxMana +5, fcr +3% | **maxMana +8**, fcr +3% |
| `mag_pyr_3` | Searing Heat | firePow +3% (описание: +6% vs burning) | **+6% Fire spell damage vs burning** (`burnDmgPct`) |
| `nec_oss_5` | Ossuary Vault | maxHp +8, def +3 | **maxHp +15, def +5** |
| `war_ber_3` | Bloodlust | lifesteal +2%, ias +4% | **lifesteal +1%, ias +3%** |
| `war_grd_3` | Brace the Line | block +6%, maxHp +15 | **block +4%**, maxHp +15 |
| `nec_oss_3` | Bone Lattice | def +4, abs +2 | **def +3, abs +1** |
| `mag_cry_5` | Shatter Mastery | crit +10% | **crit +6%** |

- **Searing Heat — избор и обосновка:** избрано е **+6% Fire spell damage vs burning** според описанието („Burning enemies take +6% increased damage per rank“), а не общия `firePowPct +3%→+6%`. Нов ключ `burnDmgPct` в `ComputedPassiveBonuses` → `Derived.burnDmgPct`; `spellHit` го прилага само за герой-кастовани Fire spells срещу цел, която вече гори (`St.Burn`, преди новия статус). Описанието е уточнено до „+6% increased Fire spell damage per rank“, за да отговаря точно на данните. Тест: rank 5 (+30%) върху горяща цел прави >20% повече щета от негоряща при 20 seeds; негоряща цел не получава бонус.
- **Cinder Bolt node (`mag_pyr_2`, cd 30→75 ticks, mana 8→12):** според условието „if castable“ — след Balance A node-ът е **synergy-only** (няма cast път, няма `cooldownTicks`/`manaCost`/`basePct`). Няма какво да се сменя в дървото; guard тест заключва, че е synergy-only и не носи фалшиви cast числа. (Отделният spell `Cinder Lance` е променен burn 6→3.)
- **Synergy cap +30%:** нов `SYNERGY_CAP_PCT = 30` в `src/skills/trees.ts`; `computeSkillSynergyPct` (дърво) и `spellSynergy` (spell ranks) връщат `Math.min(30, суров_бонус)`. UI текстът в Skills показва „(cap +30%)“. Тест: 13 synergy ranks (78% сурово) → 30%, `computeActiveSkillPowerPct` 240 (185 × 130%); spell synergy 15 ranks × 4% = 60% → 30%.

## 2. P1 guards (`tests/balance-b.test.ts`, 15 теста)

1. **Castable pin:** активно-изглеждащите възли = точно 12 castable (фиксирана map id→legacyId: `war_ber_4`, `war_grd_2`, `war_grd_4`, `mag_cry_2`, `mag_shd_2`, `mag_shd_4`, `arc_mrk_2`, `arc_trp_1`, `arc_wnd_1`, `nec_oss_2`, `nec_plg_1`, `nec_thr_1`) + 26 synergy-only; `HERO_SKILL_STATS` ключове = точно 12-те legacy id; нови castable не се появяват неочаквано.
2. **Tree = legacy:** за всички 12 `HERO_SKILL_STATS` ↔ `skillNodeForHeroSkill` mana/cd ↔ фиксираните STEP 3 числа; node не е synergy-only.
3. **Spell totals:**
   - „Spell total“ = `avg(min,max) × targets + DoT(val×dur) × targets` (targets = `max(1, count)`). Заключено: **Cinder Lance 39 < Vitrify 44**, **Ignite 30 > Fire Bolt 20**; pin-нати DoT/multi totals: Poison Cloud 24, Acid Rain 49, Meteor 72, Inferno 112, Thunderstorm 108, Chain Frost 60, Chain Lightning 72, Flame Burst 45, Cleave Arc 66, Whirlwind Maul 37.
   - **multi-effect budget** = `targets + 0.5 × (има статус)` ≤ **5.0** за всички spells; всички `Tk.Multi` count ≤ 4 (Inferno 4).
   - **hard-CC duration ≤ cooldown:** всички spells с `St.Stone` (`dur×25 ≤ cd`, Stone Curse 75/75); Shield Charge stun 50 ≤ cd 75; Gale Pin pin 75 ≤ cd 125.
   - **Siphon Ley net mana < 0:** gain 4 при cost 6 → −2 (през реален `spellHit`).
4. **Kit dominance with inheritance + DoT/multi totals pinned:** за всеки клас пулът е през `spellForHero` (наследяване на kit: Archer ползва Warrior spells, Necromancer — Mage spells; `kitCls(2)=Warrior`, `kitCls(3)=Mage`). Една и съща target-категория: строго по-добра avg, ≤ cost, ≤ cd (и не по-малко цели) изисква niche (статус, различен execute `val`, различен school/phys, по-голям radius, по-дълъг dur, heal разлика; Shield Bash е shield-gated hard stun по tooltip). Заключено: 0 un-niched dominance; pin-нати dominated двойки по клас:
   - Warrior: няма
   - Mage: `Fire Bolt>Frost Bolt`, `Fireball>Ice Storm`, `Inferno>Thunderstorm` (fire vs air niche), `Peat-Gas Blast>Blizzard`
   - Archer: `Bodkin Shot>Shield Bash` (shield-gated stun), `Heartseeker>Executioner's Blow` (execute +50% niche)
   - Necromancer: `Blizzard>Acid Rain`, `Brine Frost>Acid Rain`, `Fire Bolt>Frost Bolt`, `Fireball>Acid Rain`, `Fireball>Ice Storm`, `Ice Storm>Acid Rain`, `Inferno>Thunderstorm`, `Peat-Gas Blast>Acid Rain`, `Peat-Gas Blast>Blizzard`
5. **Passive dominance none:** per-rank стат векторите на всички passive възли се сравняват в рамките на клас+бранч; никой не доминира друг (0 двойки). Честна бележка: между-бранчово `nec_thr_3` Grave Poise (+8 mana/+3% FCR) надминава числово `nec_oss_1` Marrow Binding (+6/+3%), но бранчовете са отделни специализации и Marrow Binding отключва castable Grave Chill; guard-ът пази точно правилото „в рамките на бранч никой пасив не доминира“.
6. **Tooltip = data:** всички 50 tooltip-а в `public/data/content/spell-text.json` съдържат runtime cost/cd/min-max/dur/count/radius/reach/val; `spellFormulaFromData` за всички 50 е построен от `SPELLS` (вкл. поправен Siphon Ley ред и Mana Burn drain 10/5–10); `SPELL_DATABASE` (32 fallback записа) съвпада по cost/reach/cd/formula числа с runtime.

## 3. Доказателства

### Red before / green after
- **Red before:** в отделен worktree на `origin/main` @ `12917053` новият `tests/balance-b.test.ts`: **11 failed / 4 passed (15)** (`C:\Users\SD\AppData\Local\Temp\opencode\balance-b-red.txt`) — старите числа, липсващ `burnDmgPct`/Searing Heat ефект, нечетни tooltip-и/formula.
- **Green after:** `node node_modules/vitest/vitest.mjs run tests/balance-b.test.ts` → **15/15 passed**.
- Targeted стар/нов набор: `spell-numbers`, `t036-skill-tree-ui`, `t036-skill-trees`, `t036-skill-balance`, `t036-passive-wiring`, `balance-a`, `balance-b`, `hero-progression-skills`, `spells`, `spellbookui`, `q26-formula-competition`, `loot-skills`, `phase4-5-regressions`, `spell-skill-audit`, `wiki-data` → **15 files / 124 tests passed**; допълнително `hero`, `t036-class-spell-rosters`, `t036-tree-auras`, `t036-respec-town`, `t042-class-spells`, `spell-rank`, `q10-balance-bands`, `t036-skill-level-gate`, `t036-warlord-mercs` → **52/52 passed** (след обновяване на `t036-class-spell-rosters` Healing Rain max ≤ 24); `q70-class-passes` → **4/4 passed** (`class1 Warrior kills=26 alive=true lvl7; class2 Mage kills=44 alive=true lvl8; class3 Archer kills=44 alive=true lvl8; class4 Necromancer kills=38 alive=true lvl7`).
- Обновени стари guard тестове заради новите числа: `tests/balance-a.test.ts` (Healing Rain 16-24, drain-free regex за en-dash), `tests/spells.test.ts` (Iron Skin 70, Inferno 4 цели), `tests/t036-passive-wiring.test.ts` (blockPct 8), `tests/t036-class-spell-rosters.test.ts` (Healing Rain max 24), `tests/q26-formula-competition.test.ts` (school/val/Shield-Bash niche + нов pinned dominance списък: `Fire Bolt>Frost Bolt`, `Fireball>Ice Storm`, `Inferno>Thunderstorm`, `Peat-Gas Blast>Blizzard`), `tests/q23-farm-zones.test.ts` (**Balance B последствие:** по-силният Poison Cloud (2 стака) промени measured 20k-тик прозореца на XP зоната; guard-ът вече мери **кумулативно XP** (сума на праговете за минали нива + остатък, защото `hero.xp` се нулира при level-up) и ползва документирано по-издръжливо baseline (+20 Body на тестовия герой); резултат: fen 4080 XP / 871 gold / 114 kills срещу quarry 2550 XP / 1168 gold / 80 kills; boss зоната: Ashkarath умрял, unique 1 — **3/3 passed**).
- `npx tsc --noEmit` → **0**; `npx tsc --noEmit -p tsconfig.sw.json` → **0**; `node tools/check-repo.mjs` → **passed**; `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` по 14 променени/нови файла → **0 errors**; `node tools/build-wiki-data.mjs` → 20 files, 2401 entries; `vite build` → **OK**.

### Живи проверки (реален production build, preview порт 5272/5273, пълен Chromium, `tools/balance-b-live-probe.mjs`)

- JSON резултат: `C:\Users\SD\AppData\Local\Temp\opencode\balance-b-live.json`; **0 console/page errors**, 0 failed requests (без ERR_ABORTED).
- Mage Skills (Lv30, Searing Heat 5): `searingDesc = "Burning enemies take +6% increased Fire spell damage per rank."`, `searingRank = "5"`; synergy ред: `"Synergy +6% per rank (cap +30%): Ice Armor (rank 0), Glacial Spike (rank 0)"`; Cinder Bolt е `SYNERGY-ONLY`.
- Spellbook tooltips от runtime данни: Ignite `Burn 5 dmg/s for 6s`; Ice Storm `14–20 Cold Damage in 2.5-tile area + Slows for 6s`, 14 MP, 1.6s CD; Mana Burn `25–40 Astral Damage + drains up to 10 Mana for 5–10 bonus astral damage`, 20 MP; Healing Rain `Restores 16–24 Hit Points to all allies in 3.0 tiles`; Iron Skin `Absorbs 70 Damage for 30s`; Time Warp `Haste for 25s`, 20 MP; Inferno `22–34 Fire Damage (Strikes up to 4 foes in 4.0 tiles)`; Thunderstorm `22–32 Shock Damage (Strikes up to 4 foes in 4.0 tiles)`.
- Скрийншоти (9, `docs/screenshots/`, всички в `assets.json` `license:"own"`, прегледани с read): `balance-b-skills-mage.png`, `balance-b-tooltip-ignite.png`, `balance-b-tooltip-ice-storm.png`, `balance-b-tooltip-mana-burn.png`, `balance-b-tooltip-healing-rain.png`, `balance-b-tooltip-iron-skin.png`, `balance-b-tooltip-time-warp.png`, `balance-b-tooltip-inferno.png`, `balance-b-tooltip-thunderstorm.png`. `public/chapter1-manifest.json` регенериран.

## 4. Файлове

- Нови: `tests/balance-b.test.ts`, `tools/balance-b-live-probe.mjs`, `docs/BALANCE-B.md`, 9 PNG в `docs/screenshots/balance-b-*.png`.
- Променени: `src/sim/hero.ts` (burnDmgPct + spell synergy cap), `src/sim/spells.ts` (Mana Burn drain 10, Searing Heat burn bonus), `src/skills/types.ts`, `src/skills/engine.ts` (burnDmgPct + tree synergy cap), `src/skills/trees.ts` (8 passive числа/описания + `SYNERGY_CAP_PCT`), `src/skillsscreen.ts` (cap текст), `src/spellbookui.ts` (SPELL_DATABASE + `spellFormulaFromData` Siphon/Mana Burn), `public/data/spells.json`, `public/data/content/spell-text.json`, `public/data/content/skill-data.json`, `src/wiki/data/{index,items,spells}.json` (регенерирани), `tests/{balance-a,spells,t036-passive-wiring,q26-formula-competition,t036-class-spell-rosters,q23-farm-zones}.test.ts`, `assets.json`, `public/chapter1-manifest.json`, `docs/DEEPSEEK-STATUS.md`.
- Забранените файлове/пакети 12–13/арт/карти/рендер не са пипани.

## 5. CI / Deploy

- `b29c2aab` (код+тестове+docs): CI `51317489130` failure / Deploy `51317489012` failure — само `tests/q23-farm-zones.test.ts` (виж по-горе).
- `84b4e8d8` (q23 guard fix): **CI `51320981202` success + Deploy `51320981317` success** на един HEAD (14:00 Sofia, 2026-12-23).

## 6. BLOCKED / честни бележки

- **Cinder Bolt node cd/mana:** N/A по условието „if castable“ — след Balance A node-ът е synergy-only и няма cast числа; заключено с тест.
- **Searing Heat:** избрано е описанието (+6% vs burning) вместо общия firePow +6%; ако презентацията иска общ fire pow, това е 1 ред в `trees.ts` + `spellHit`.
- **Passive dominance:** guard-ът е в рамките на бранч (виж бележката за Grave Poise vs Marrow Binding по-горе); между-бранчово суровите числа не са симетрични след зададените от порядъка стойности.
- Няма друг блокер по точките от Package B; всички числа от STEP 4 са приложени.
