# Q120.1 — Seed/modifier се избира преди run и се вижда (2026-12-17)

Статус: **BLOCKED — функцията за играча не съществува още**.

- Жива проверка днес: Missions панелът показва само „Mission: Blood
  at the Ford" и „Town: Thornwick Market" — няма seed поле и няма
  modifier избор (`docs/screenshots/q120-1.png`).
- Код: „modifier" в src означава boss/champion модификатори в sim
  (`bossMods`, monster-info регистър), не run-модификатори за играча.
  Seed-ът на мисията е фиксиран в кода; player-facing seed/modifier
  избор е P2 по плана (ред 977: „После P2 и преиграване: … fresh
  seed/modifier, доверие в build/save").
- Sim детерминизмът е зелен (map-generator/procgen/sim тестове:
  същият seed → същият hash), но изборът от играча не съществува,
  затова сценарият не може да се изиграе.
