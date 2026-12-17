# Q118.1 — Втора трудност: не само повече HP, а нов план (2026-12-17)

Статус: **BLOCKED за живото изиграване**; калибрацията е на sim ниво.

- `DIFFICULTY_CALIBRATIONS` (`src/sim/balance.ts`): Nightmare =
  HP/dmg ×1.5, **+25% all resists**, unique ×1.5/set ×1.4;
  Hell = HP/dmg ×2.2, **+50% all resists**, **champion/boss
  elemental immunity**, unique ×2.2/set ×1.8. Резистите и имунитетът
  принуждават различен билд/план, не само по-дълги боеве.
- Тестове (днес): `q35-balance` + `campaign-balance` — **12/12**.
- Живо преминаване Normal→Nightmare с нов план не е изиграно
  (бойната верига Q100.1).
