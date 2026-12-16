# T-036 — Skills система: изпълнение

План: `docs/T-036-SKILLS-PLAN.md`.

## Парче 1 — пълни дървета на Archer и Necromancer (16.12 10:52)

- `src/skills/trees.ts`: `ARCHER_SKILL_TREE` и `NECROMANCER_SKILL_TREE` от 5 на **15 възела** всеки —
  по 5 на клон, както Warrior (15) и Mage (16):
  - **Archer**: Marksmanship (`arc_mrk_1`, `arc_mrk_2`, `arc_mrk_4` Steady Draw T3 passive, `arc_mrk_5` Piercing Longshot T4 active,
    `arc_mrk_3` T5), Trapper (`arc_trp_2` Fieldcraft T1 passive, `arc_trp_3` Snare Line T2 active, `arc_trp_1` T3,
    `arc_trp_4` Caltrop Volley T4 active, `arc_trp_5` Deadfall Cage T5 active), Windrunner (`arc_wnd_2` Light Step T1 passive,
    `arc_wnd_3` Windcut Bolt T2 active, `arc_wnd_4` Tailwind T3 passive, `arc_wnd_1` T4, `arc_wnd_5` Tempest Fusillade T5 active).
  - **Necromancer**: Ossuary (`nec_oss_1`, `nec_oss_2`, `nec_oss_3` Bone Lattice T3 passive, `nec_oss_4` Osseous Lance T4 active,
    `nec_oss_5` Ossuary Vault T5 passive), Plaguecraft (`nec_plg_2` Miasma Graft T1 passive, `nec_plg_3` Blight Bolt T2 active,
    `nec_plg_1` T3, `nec_plg_4` Rot Bloom T4 active, `nec_plg_5` Plague of Tithes T5 active), Threshold (`nec_thr_3` Grave Poise T1 passive,
    `nec_thr_4` Threshold Toll T2 active, `nec_thr_5` Cold Ledger T3 passive, `nec_thr_1` T4, `nec_thr_2` T5).
- Всички съществуващи 5 id-та на клас са запазени (save compatibility); новите пасивни ползват валидни ключове на
  `ComputedPassiveBonuses` (`acc`, `critPct`, `iasPct`, `maxHp`, `def`, `abs`, `maxMana`, `fcrPct`, `killMana`).
- Нов `tests/t036-skill-trees.test.ts` (2 теста: 15 възела / 3 клона × 5; оригиналните id-та, валидни requires,
  уникални id-та в `ALL_SKILL_NODES`, tier-ове 1–5).

### Проверка (парче 1)

- `npx vitest run tests/t036-skill-trees.test.ts tests/spell-skill-audit.test.ts tests/loot-skills.test.ts tests/class-skills.test.ts` — 20 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки.
- Пълен `npx vitest run` — 287 файла, **2212 passed / 1 skipped**, 0 failed.

## Парче 2 — level gate 1/6/12/18/24 по tier (16.12 10:58)

- `src/skills/engine.ts`: `SKILL_TIER_LEVEL_GATE = [1, 6, 12, 18, 24]`; `canAllocateSkill` връща
  `{ ok: false, reason: 'Requires hero level N.' }`, когато `state.level < gate[node.tier - 1]`
  (проверката е след cls/точки/maxRank и преди requires).
- `tests/loot-skills.test.ts`: тестът за prerequisites/synergy/respec вече е на level 12 (T3 Whirlwind изисква 12),
  availablePoints 11, respec цена 1200 (расте с нивото).
- Нов `tests/t036-skill-level-gate.test.ts` (3 теста: таблицата; всеки tier блокиран под gate с точен reason и
  разрешен на gate; всички възли са в tier 1..5).

### Проверка (парче 2)

- `npx vitest run tests/t036-skill-level-gate.test.ts tests/loot-skills.test.ts tests/hero-progression-skills.test.ts tests/t036-skill-trees.test.ts tests/spell-skill-audit.test.ts` — 28 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки.
- Пълен `npx vitest run` — виж `docs/DEEPSEEK-STATUS.md`.

## Парче 3 — spell rank max 5 + level gate 1/6/12/18/24 (16.12 11:03)

- `src/sim/hero.ts`: `MAX_SPELL_RANK = 5` (беше 10); `SPELL_RANK_LEVEL_GATE = [1, 6, 12, 18, 24]`;
  `spellRankLevelNeed(h, sid)` — кое ниво е нужно за следващия ранк (ранк 1 е научен, ранк 2 иска 6, 3→12, 4→18, 5→24);
  `op: 'rank'` проверява и нивото преди да отнеме точка.
- `src/spellbookui.ts`: бутонът за ранк е disabled при ниво под гейта и показва `needs hero level N`.
- `src/main.ts`: `playtestRankSpell` връща `{ok:false, reason:"level"}`; диагностичният `canRank` включва нивото.
- `tests/spell-rank.test.ts`: очаквания за max rank 5 (5 похарчени точки) + нов тест за гейтовете 1/6/12/18/24.

### Проверка (парче 3)

- `npx vitest run tests/spell-rank.test.ts` — 4 passed.
- `npm run typecheck` 0; `biome lint` 0 грешки.
- Пълен `npx vitest run` — виж `docs/DEEPSEEK-STATUS.md`.

## Парче 4a — Healing общо слабо; всички останали магии по клас (16.12 11:35)

- `public/data/spells.json`: поле `cls` на 32-те common магии — `common (0)` само `Healing` (7) и `Healing Rain` (8);
  nerf: Healing min 30/max 45 → **20/28**; Healing Rain 14/22 → **12/18**.
  Warrior (1, 13 общо): +Rock Throw, Stone Curse, Stone Skin, Quake, Blessing, Iron Skin.
  Mage (2, 21): +Fire Bolt, Fireball, Flame Burst, Ignite, Frost Bolt, Ice Storm, Chain Frost, Lightning, Chain Lightning,
  Meditation, Meteor, Inferno, Blizzard, Thunderstorm, Time Warp.
  Archer (4, 7): +Haste, Gale, Wind Ward, Poison Cloud. Necromancer (8, 7): +Weaken, Resurrect, Corpse Burst, Acid Rain, Mana Burn.
- `src/wiki/data/spells.json` — регенерирано с `npm run wiki:data` (staleness guard).
- Нов `tests/t036-class-spell-rosters.test.ts` (4 теста: common само 2-те heal-а; слаби числа; всеки нон-хейл в точно 1 клас;
  `spellForHero` по клас — archer наследява warrior kit, necro наследява mage kit).

### Проверка (парче 4a)

- `npx vitest run tests/t036-class-spell-rosters.test.ts tests/class-skills.test.ts tests/phase4-5-regressions.test.ts tests/hero.test.ts tests/spell-skill-audit.test.ts tests/sim-phase-a.test.ts tests/ford-playability.test.ts` — 62 passed (7 файла).
- `npm run typecheck` 0; `biome` 0.

## Парче 4b — пасивни скилове реално вързани в sim (16.12 12:02)

- `src/skills/types.ts`: `passiveBase` (еднократен бонус при ≥1 ранг); `src/skills/engine.ts` `computePassiveBonuses` добавя базата;
  `src/skills/trees.ts` `mag_shd_5` Shade Pact `passiveBase: { killMana: 4 }` (4 + 3/ранг).
- `src/sim/hero.ts`: `Derived` + `derive` носят `blockPct`, `chillDurPct`, `killMana`, `cheatDeathHpPct`.
- `src/sim/combat.ts`: `heroBlocks` добавя `blockPct` към шанса за блок (таван 95, иска щит);
  `strike` — при летален удар срещу героя `cheatDeathHpPct > 0` и `skillCd['cheat-death'] <= 0` → оцелява на
  `15% + cheatDeathHpPct` HP, слага CD 3600 tick-а; `die` — при убийство от героя възстановява `killMana` мана (emit 10).
- `src/sim/spells.ts`: `addStatus` — `St.Slow` върху враг се удължава с геройския `chillDurPct` (`ticks * (100+chill)/100`).
- Нов `tests/t036-passive-wiring.test.ts` (2 теста: `computePassiveBonuses` за 4-те бонуса; `derive()` ги връща).

### Проверка (парче 4b)

- `npx vitest run tests/t036-passive-wiring.test.ts tests/loot-skills.test.ts tests/t036-class-spell-rosters.test.ts tests/t036-skill-trees.test.ts tests/t036-skill-level-gate.test.ts` — 20 passed.
- `npm run typecheck` 0; `biome` 0; пълен `vitest` — виж `docs/DEEPSEEK-STATUS.md`.

## Парче 4c — аури в дървото (16.12 12:14)

- `src/skills/types.ts`: `aura?: AuraId` на `SkillNodeDef`.
- `src/skills/trees.ts`: по един възел на клас, който проектира Vanguard аура при ≥1 ранг:
  - Warrior `war_wrl_2` Commander's Presence → `blessed_aim`
  - Mage `mag_cry_1` Permafrost → `holy_freeze`
  - Archer `arc_wnd_4` Tailwind → `vigor`
  - Necromancer `nec_thr_5` Cold Ledger → `meditation`
- `src/sim/auras.ts`: `heroTreeAura(sim)` чете научените `classSkills`; `getUnitActiveAuras` и `unitHasAura` ползват
  явния `hero.activeAura` (ако е зададен), иначе аурата от дървото. Аурите вече важат за наемника/съюзниците през
  съществуващата `nearTeamAura` система.
- Нов `tests/t036-tree-auras.test.ts` (3 теста: валидни аури по клас; проектира при ранг; explicit `activeAura` override).

### Проверка (парче 4c)

- `npx vitest run tests/t036-tree-auras.test.ts tests/auras.test.ts tests/t036-passive-wiring.test.ts tests/t036-skill-trees.test.ts` — 27 passed.
- `npm run typecheck` 0; `biome` 0.

## Парче 4d — Warlord наемници (16.12 12:15)

- `src/sim/mercs.ts`: `warlordMercBonuses(hero)` — `war_wrl_2` Commander's Presence дава на наемника +2 Accuracy и +3% crit
  на ранг (0 за други класове/без ранг).
- `src/sim/combat.ts`: `strike` прилага тези бонуси към всеки team-0 source извън героя (наемник/съюзник) — към
  hit chance и crit roll.
- Нов `tests/t036-warlord-mercs.test.ts` (2 теста: скалиране по ранг; само warrior).

### Проверка (парче 4d)

- `npx vitest run tests/t036-warlord-mercs.test.ts tests/combat-recursion.test.ts tests/t036-tree-auras.test.ts tests/t036-passive-wiring.test.ts tests/party-squad.test.ts` — 16 passed.
- `npm run typecheck` 0; `biome` 0.

## Парче 5 — respec в град (16.12 12:17)

- `src/sim/town.ts`: `TownOp` + `'respec'` (в `Role.School`), `case 'respec'` — изисква поне един научен class skill,
  взима `respecSkills` цената (`100 * level * min(8, 1+count)`), нулира `classSkills`, връща всички точки (`skillPoints`),
  вдига `hero.skillRespecs`; без злато/извън School/без умения — отказ без промяна.
- `src/sim/hero.ts`: `HeroState.skillRespecs?` (влиза в `hashHero` при >0).
- Нов `tests/t036-respec-town.test.ts` (2 теста: успешен respec + скалираща цена; отказ без умения/извън School).

### Проверка (парче 5)

- `npx vitest run tests/t036-respec-town.test.ts tests/phase4-5-regressions.test.ts tests/loot-skills.test.ts` — 25 passed.
- `npm run typecheck` 0; `biome` 0.

## Парче 6 — имунитет само шампиони (16.12 12:18)

- `src/sim/combat.ts`: `isChampionOrBoss` вече е `getMonsterRank(sim, t)` в `champion | boss | superUnique`, не
  `bossMods.length > 0 || tier >= 3` (елити и нормални врагове вече не получават Hell elemental immunity).
- Нов `tests/t036-champion-immunity.test.ts` (champion immune на своя елемент в Hell; elite и normal tier 4 — не).

### Проверка (парче 6)

- `npx vitest run tests/t036-champion-immunity.test.ts tests/nightmare-hell.test.ts tests/combat-recursion.test.ts` — 27 passed.
- `npm run typecheck` 0; `biome` 0.

## Парче 7 — UI бъг в skill tree (16.12 12:19)

- Диагноза: `src/heroui.ts` skill tree drawer избираше `treeCls = h.cls === 1 ? 'mage' : 'warrior'` — Archer (2) и
  Necromancer (3) виждаха Warrior дървото и заглавие „Warrior/Mage Skill Tree“.
- `src/skills/engine.ts`: нов `skillClassForHero(cls)` (0 warrior, 1 mage, 2 archer, 3 necromancer).
- `src/heroui.ts`: ползва `skillClassForHero(h.cls)` и показва правилното заглавие (Warrior/Mage/Archer/Necromancer).
- Нов `tests/t036-skill-tree-ui.test.ts` (2 теста: мапинг на 4-те класа; клоните на всяко дърво са собствени).

### Проверка (парче 7)

- `npx vitest run tests/t036-skill-tree-ui.test.ts tests/mobile-touch-paperdoll.test.ts tests/t036-champion-immunity.test.ts tests/t036-respec-town.test.ts` — 11 passed.
- `npm run typecheck` 0; `biome` 0.

## Парче 8 — баланс „едно за сметка на друго“ (16.12 12:20)

- Нов `tests/t036-skill-balance.test.ts` (3 теста): всеки active има цена (мана/стамина) + cooldown + basePct; всеки passive
  има реален ефект (aura / passivePerRank / passiveBase); всеки клас има active + passive; per-rank `*Pct` стойности ≤ 10;
  споделените heal-ове (Healing/Healing Rain) остават ≤ 28 и класовите магии са 32 срещу 2 common.
- Числови промени: 4a вече направи trade-off-а (слаби общи heal-ове ↔ класови магии), 4b-4d дадоха ефектите на пасивните.

### Проверка (парче 8)

- `npx vitest run tests/t036-skill-balance.test.ts` — 3 passed.
