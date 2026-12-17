# CB6 — Име на героя в HUD (CB4-Q1 имплементация, 2026-12-18)

Статус: **DONE** — въведеното име на героя се показва водещо
на HUD табелката над LIFE лентата; класът остава само като
fallback за герои без въведено име. Основание: решения на
Ивайло 2026-12-17 22:39 (`docs/MUSE-CORRECTIONS.md` края +
`DECISIONS.md`); т.2 (само английски) и т.3 (без боен лог)
са политики и не са пипани.

## Промени (само в обхвата на claim-а)

- `src/hero-presentation.ts`: нов чист helper `heroHudName`
  (въведено име, тримнато; иначе име на клас по `cls`
  0 Warrior / 1 Mage / 2 Archer / 3 Necromancer).
- `src/hud-controller.ts` и `src/main.ts`: двата HUD writer-а
  на `#hud-hero-name` ползват `heroHudName` вместо
  дублирания клас ternary.
- `src/main.ts` `startHero/begin`: печат на
  `activeChar.name` в `sim.hero.name` след `createHero`
  (полето съществува в `HeroState`; bare-link стартове без
  активен герой падат на клас fallback).
- `tests/hud-level.test.ts`: CB4-Q1 блок — име води за
  четирите класа, тримване, fallback по клас при
  липсващо/празно име. Typecheck чист; hud-level +
  hero-presentation + mobile-touch 16/16.

## Живо доказателство (свеж build, Playwright)

Чист worktree на claim commit-а + тези редакции, собствен
preview: Single Player → Create New Hero → име `CB6Hero`
→ Next → BEGIN CAMPAIGN → Skip → мисия; реалното писане
в HUD става чак след напредване на интро диалога
(Next кликове; преди това табелката стои на статичното
„Hero“, както и `Lvl` — тикът е гейтнат от диалога).
Измерено живо: `#hud-hero-name` текст = `CB6Hero`;
скрийншот `docs/screenshots/cb6-hud-name.png` (табелка
над LIFE, малка и дискретна; squad панелът горе вляво
също показва `CB6Hero`, защото вече чете `sim.hero.name`).
Клас като вторичен текст не е добавен: табелката е малка,
а дизайнът го допуска избираемо („ако дизайнът го
позволява без претрупване“) — нивото се вижда отделно
на портрета.

## Живо / runtime / непроверено

- Живо: въведено име в HUD в мисия на свеж build (горе).
- Runtime: typecheck + 16/16 теста; fallback логиката е
  покрита само от unit тестове.
- Непроверено: bare-link старт без герой (`?hero=…`) —
  сцената остава idle под автоматизация (CB1), HUD
  writer-ите там не се задействат визуално; равенството
  „Hero“ в теста беше статичният HTML текст, не fallback
  пътят. Реален телефон с докосване — не е тестван.
