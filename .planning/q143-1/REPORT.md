# Q143.1 — Втора трудност променя правила, не само HP (2026-12-17)

Статус: **BLOCKED за живото изиграване**; правилата са в sim
калибрацията.

- `DIFFICULTY_CALIBRATIONS` (`src/sim/balance.ts`): Nightmare =
  HP/dmg ×1.5 + **25% all resists** + unique/set drop мултиплиери;
  Hell = ×2.2 + **50% all resists** + **champion/boss elemental
  immunity** + ×2.2/×1.8 drops. Това сменя билд плана (resist
  стек, имунитет отговор), не само HP числата.
- Guards (днес): `q35-balance` + `campaign-balance` 12/12.
- Жив кадър на избора на трудност с обяснение: create екранът
  (Easy 75% HP/3 флакона, Hard 130%/1) — `docs/screenshots/q143-1.png`
  (от Q118.8 живата сесия). Живо NG изиграване не е изпълнено
  (финалът не се достига под автоматизация).
