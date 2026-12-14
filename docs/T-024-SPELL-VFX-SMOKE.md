# T-024 — Визуален smoke доклад: render pass за магиите

- **Комит на кода:** `c625e13` (main; T-024 кодът е `1952f33` + `47e3154`)
- **Сборка:** `SITE_BASE=/ npm run build` (нов build 15.12.2026), сервиран с `python -m http.server 4185 --directory dist`
- **Среда:** Playwright Chromium, viewport 1280×720, URL `/?mission=act1-world&campaign=m01-blood-at-the-ford&hero=mage,m,medium&playtest=1`
- **Метод:** герой-маг (ниво 2) се приближава до Briar Hound и хвърля магиите през `window.__playtest.castSpell(id)`; кадрите се снимат около героя (440×340 px). Диалоговият прозорец и зоналната карта се затварят с Escape преди всяко хвърляне.
- **Скрийншоти (извън repo, защото `assets.json` е само за собственика — нов binary файл в repo иска provenance ред):**
  - `D:\downloads\t024-smoke\t024-smoke-fire.jpg`
  - `D:\downloads\t024-smoke\t024-smoke-frost.jpg`
  - `D:\downloads\t024-smoke\t024-smoke-healing.jpg`
  - (`C:\Users\SD\AppData\Local\Temp\opencode\t024-qual\` пази всички кадри от серията)

## Резултат

| Магия | id | Тип | Видимо в бой | Снимка |
|---|---|---|---|---|
| Fire Bolt | 0 | щета (огън) | да — оранжев кръг с искри и пепел около героя/целта | `t024-smoke-fire.jpg` |
| Frost Bolt | 4 | щета (мраз) | да — бели/сини ледени шипове и циан пръстен около героя; потвърдено и статус „Slowed!“ | `t024-smoke-frost.jpg` |
| Healing | 7 | лечение (сам) | да — златисто-зелена вълна и златен пръстен с шипове около героя; `+26` | `t024-smoke-healing.jpg` |

## Технически числа

- Мрежови заявки към атласите: `200` за `vfx/spells.json`, `vfx/static.json`, `vfx/spells.png`, `vfx/static.png`.
- `SpellVfxLayer.play()` е извикан при всяко хвърляне с клип от 8 кадъра: `fireball_explosion`, `ice_shard`, `healing_wave` (атлас зареден, 144 текстурни ключа, слой прикачен към сцената).
- Console errors: `0`; pageerror: `0`; HTTP ≥ 400: `0`.
- **Забележка за качеството:** тежките магии са зад гейта `quality > 0` в `render.ts` (`runFx`). В headless SwiftShader авто-качеството пада на 0 (Low) и магиите не се рисуват; за снимките качеството е вдигнато на 1 чрез бутона Quality. На реален GPU стартовият tier е 2.
- Кадрите са снимани ~0.7–0.8 s след хвърлянето (headless screenshot ~700 ms), т.е. уловени са статичните аури (живот 1100 ms), а не отделните 55 ms кадри на клипа; смяната на 8-те кадъра е покрита от unit тестовете (`tests/spell-vfx-atlas.test.ts`, `tests/unit-animation.test.ts`).

## Проверки

- `npx tsc --noEmit` — exit 0
- `npm run check:atlases` — exit 0 („Atlas contract, PNG pixels and provenance passed.“)
- `npx vitest run --maxWorkers=2` — 259 файла passed, 2103 passed | 1 skipped
- `node tools/check-repo.mjs` — tracked нарушения 0; exit 1 само от untracked файлове на собственика (`.planning/cutscenes/*`, `assets/sprites/**`, `public/townart/doll/*`)
