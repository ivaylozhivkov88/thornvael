# Q85 — Loot codex: източници и шансове срещу реалните rolls (2026-12-17)

Батч на **чист HEAD** (`ee109494`, temp worktree — в главното дърво
работното копие на калкулатора е старото с чужда редакция и q57 там
пада по дизайн, виж Q57): q57-loot-codex + drop-calculator + loot-sim +
loot-audit + loot-drops + codex-holy-grail — **40/40**.

- **Шансове**: всички rank редове (6×5×4) и per-enemy проценти се
  преизчисляват от runtime експортите (`RANK_DROPS`, `QUALITY_*`,
  `calculateNoDropRate`, `LOOT_RULES`) — калкулаторът вече е
  регенериран от живия код (Q57, `b2e93401`) и guard-ът пада при
  следващо разминаване.
- **Източници**: enemy dropChance идва от `LOOT_RULES[kind]` на
  всяка фамилия (kind от authored картата); уникат листа е
  `ALL_UNIQUE_ARTIFACTS` със слотове от `SLOT_NAMES` (172 записа).
- **Codex/grail**: drop clues за уникатите сочат реални източници
  (`drop_from` данни), holy-grail тестът минава.

Промяна не е наложила (след Q57 фикса данните са верни).
