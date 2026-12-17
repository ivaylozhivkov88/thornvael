# Q113 — Една канонична система умения (2026-12-17)

## DONE на живо

- **Q113.1** Един списък: Grimoire of Thornvael с 5 sphere таба
  (Pyromancy/Cryomancy/Aeromancy/Geomancy/Mysticism) и един skill
  dossier панел — игран на живо **3/3** (меню → Start → T).
  `docs/screenshots/q113-1.png`. Дублиращият `class-skill-data.json`
  е изтрит в Q6; каноничният източник е `skill-data.json`.

## BLOCKED (паркирани в опашката)

- Q113.2 UI числа = бойни числа: и двата читат от един източник
  (`src/skills/trees.ts` + `skill-data.json`, guards
  class-skills/q16/t036 15/15 днес); живо бойно потвърждение — бойната
  верига Q100.1.
- Q113.3/4/5/7 Respec на живо: цената (`respecCost` по ниво × мултиплиер
  до 8) и редът „Town respec: X gold" съществуват в
  `src/skills/engine.ts` + `skillsscreen.ts:277` и в town командата
  `respec` (`src/sim/town.ts`), но ClassSkills екранът не се отваря
  под автоматизация (T Skills отваря Grimoire; btn-spells-hud toggle
  не рендира в idle сцената) — проверено днес на живо.
- Q113.6 Wiki = runtime: codex данните се преизчисляват от runtime
  експорти (Q57/Q85, чист HEAD зелен); живо виждане блокирано.
- Q113.8 Билд след save/load: skill състоянието минава през командата
  `class_skill` и save пътя (Q37/Q67 guards); живото запазване през
  меню не е изиграно в тази сесия.
