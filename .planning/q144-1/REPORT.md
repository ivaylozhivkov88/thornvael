# Q144.1 — Seed/modifier променя run без нов арт (2026-12-17)

Статус: **BLOCKED — player-facing ядрото не съществува**.

- Същата находка като Q120.1 (проверена на живо днес): Missions
  панелът няма seed поле и няма modifier избор; „modifier" в кода
  са boss/champion модове в sim, не run-модификатори за играча.
  Seed/modifier за играча е P2 по плана (ред 977).
- Hardcore/solo/speedrun режимите (Q144.3–6) също нямат UI —
  само sim record хелпъри (`skirmish-modes.ts`, guards
  gameplay-modes 8/8 по-рано днес); create екранът няма mode toggle
  (Q121.1 кадър днес).
- Sim детерминизмът на seed-а е зелен (map-generator/procgen),
  но изборът от играча не съществува, затова сценарият не може да
  се изиграе.
