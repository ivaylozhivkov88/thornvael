# Q111.1 — Фамилия с лъкове пуска лъкови бази/афикси (2026-12-17)

Статус: **BLOCKED за живото изиграване**; фамилните drop-ове съществуват
на sim ниво за уникатите.

- Механизъм (Q7): `drop_from` в `public/data/content/uniques.json`
  (38+ записа: briar-hound, quill-fiend, mire-wisp, sand-raider,
  witch-doctor, dune-lurker…) + target-farm избор в
  `src/sim/hero.ts` (~1900: unique-ите с `drop_from` = фамилията на
  чудовището се избират предпочитано в рамките на slot+tier).
  Няма отделна „bow фамилия" в `monsters.json` (45 фамилии; ranged:
  fetish-blowdart, storm-kite, quill-fiend…) — обикновените бази
  (вкл. лъкове) падат от общия gear пул по tier (Q7), не само от
  ranged фамилии.
- Тестове (днес): `loot-drops` + `loot-audit` — **14/14**.
- Жив farm на фамилия не е изигран (бойната верига Q100.1).
  Скрийншот не е приложен.
