# T-036 — Skills система: одит и план за изпълнение (16.12, лек прозорец)

Източник: `TASKS.md` ред 241 (T-036), `src/skills/{trees,engine,types}.ts`, `public/data/content/skill-trees.json`.

## Какво има сега

- `src/skills/trees.ts`:
  - `WARRIOR_SKILL_TREE` — **15 възела** (3 клона: Berserker/Guardian/Warlord, 5 възела всеки);
  - `MAGE_SKILL_TREE` — **16 възела** (Pyromancer/Cryomancer/Shadowcaller);
  - `ARCHER_SKILL_TREE` — само **5 възела** (само първи клон; клонове в types: Marksmanship/Trapper/Windrunner);
  - `NECROMANCER_SKILL_TREE` — само **5 възела** (само първи клон; клонове в types: Ossuary/Plaguecraft/Threshold).
- `src/skills/types.ts`: `SkillNodeDef { id, name, cls, branch, type, tier 1..5, maxRank, requires, synergies, desc, ... }`.
- `src/skills/engine.ts`: `createSkillTreeState` (availablePoints = level-1-spent), `canAllocateSkill` (cls, points, maxRank, requires — **без level gate по tier**), `allocateSkill` (loadout 6 слота), respec и пасивни бонуси.
- `public/data/content/skill-trees.json`: 96 записа (4 класа × 3 дървета × 8 възела, tier 1–4, max_rank 2–5) — runtime content с `effect {stat, value, per_rank}`.
- Wiki `skills.json`: 96 записа, `img` fallback `itemicons/sh-material.png` (48 skill икони липсват — арт, не се пипа без „да“).

## Парчета за T-036 (след 12:00, извън пиковите прозорци)

1. **Archer/Necromancer пълни дървета** в `src/skills/trees.ts`: сега те имат по 5 възела, верижно през 3-те клона
   (archer: `arc_mrk_1` T1, `arc_mrk_2` T2, `arc_trp_1` T3, `arc_wnd_1` T4, `arc_mrk_3` T5; necro: `nec_oss_1` T1,
   `nec_oss_2` T2, `nec_plg_1` T3, `nec_thr_1` T4, `nec_thr_2` T5). Warrior има 15 възела по схемата на клоните
   (Berserker 6: T1,T1,T2,T3,T4,T5; Guardian 5: T1,T1,T2,T3,T4; Warlord 4: T1–T4), Mage 16. Целта е Archer и
   Necromancer да станат по 15 възела (по 5 на клон: Marksmanship/Trapper/Windrunner; Ossuary/Plaguecraft/Threshold),
   със същите tier/requires/synergies конвенции, като съществуващите 5 id-та се запазват; тест за брой (15+15),
   валидни requires, уникални id-та, maxRank ≤ 5, всички 3 клона покрити.
2. **Level gate 1/6/12/18/24** по tier в `canAllocateSkill` (T1→1, T2→6, T3→12, T4→18, T5→24) + тест.
3. **Spell rank max 5 / споделени точки / tier gates** — еднакъв модел за класовите магии (archer/necromancer spells-new
   и common school spells), проверка на `max_rank` в `skill-trees.json`.
4. **Healing общо слабо, останалите по клас**; **аури в дървото**; **Warlord наемници**; **пасивни скилове**.
5. **Respec евтин в град** (цена в злато, в град; тест за цена/стъпки).
6. **Имунитет само шампиони** (без обикновени врагове) + тест.
7. **UI бъг** — възпроизвеждане и поправка (първо диагноза).
8. Баланс: „едно за сметка на друго“ (промяна на числа срещу друга сила), с тестове на числата.

## Правила

- Всяко парче: диагноза (ако е бъг) → минимална промяна → `typecheck` 0, `vitest` (целенасочен + пълен), `biome` 0 грешки
  → commit/push → `docs/DEEPSEEK-STATUS.md`.
- Никакви забранени оригинални заглавия в текстове/отчети (check:repo).
