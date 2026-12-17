# Q121.1 — Hardcore режим: смъртта е край и се обяснява преди старт (2026-12-17)

Статус: **BLOCKED — няма player-facing режим избор**.

- Kod: hardcore record хелпърите съществуват на sim ниво
  (`src/sim/ai/skirmish-modes.ts`: `createHardcoreRecord`,
  permanent lockout след смърт; guard `gameplay-modes` 8/8 днес).
- UI: Create-your-hero екранът има само Class/Sex/Difficulty —
  няма hardcore toggle и няма обяснение преди старт (кадър от
  Q118.8 живата сесия, `docs/screenshots/q121-1.png`). Solo/speedrun
  режимите също нямат UI (grep в src: само sim record-ът).
- Планът слага режимите в P2 (ред 977). Сценарият не може да се
  изиграе, докато няма toggle + обяснение.
