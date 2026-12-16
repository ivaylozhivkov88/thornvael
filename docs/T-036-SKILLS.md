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
