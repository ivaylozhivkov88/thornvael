# Thornvael — анализ на приложението (read-only, 2026-12-04)

Обхват: `D:\ROM 2 clone\game` (Vite + TypeScript + PixiJS v8, Vitest, Playwright, GitHub Pages).
Метод: само четене на файлове и `Get-ChildItem`/`Select-String`; без build, без тестове, без промени по кода.
Всички числа са приблизителни, освен където е казано друго. Пътищата са спрямо `game/`.

---

## 1. Какво е приложението

- **Жанр:** dark-fantasy real-time squad RPG в браузър; кампания в 4 акта + произволни skirmish/expedition/depths карти (`README.md:3`, `vite.config.ts:89-93`).
- **Основен цикъл:** град (hub) → избор на мисия от глобалната карта → мисия в реално време (squad с до 8 портрета в squad bar, D2-подобни атаки/умения; `src/ui/squad-bar.ts:8`) → победа/загуба → връщане в град/следващ възел (`src/campaign.ts:9-20`, `src/campaign-lifecycle.ts:17-49`).
- **Кампания:** 50 възела в `public/data/campaign.json` — 46 мисии и 4 града, по 11–12 мисии на акт (проверено с `ConvertFrom-Json` върху файла).
- **Управление:** desktop — WASD или classic mouse режим, дясно копче за движение/атака, Q за всички, Space пауза, I герой, M минимап (`index.html:14-25`, `src/input-controller.ts:14-28`); mobile — tap/drag box, pinch zoom, virtual stick, radial menu (`src/input.ts:2-16`, `src/virtualstick.ts`, `src/touchx.ts`).
- **Платформи:** desktop и mobile browser + PWA (standalone, landscape), офлайн чрез service worker (`vite.config.ts:95-133`, `src/sw.ts:1-20`).
- **Входни точки:** `index.html:222` → `src/main.ts`; `editor.html:43` → `src/editor/editor.ts`; `wiki.html:13` → `src/wiki/main.tsx`.
- **Състояние:** work in progress, версия `0.8.0` (`package.json:4`, `src/save.ts:20`).

---

## 2. Размер и структура

`src/` (само `.ts`/`.tsx`, LOC по редове; приблизително):

| Директория | Файлове | LOC | Роля |
|---|---:|---:|---|
| `src/` (root) | 94 | 43 516 | boot, render, UI панели, аудио, save, campaign |
| `src/sim/` | 40 (+6 в `sim/ai/`) | 19 173 (+1 363) | детерминирана симулация, бой, AI, предмети |
| `src/render/` | 7 | 2 244 | chunk cache, осветление, overlays, VRAM |
| `src/fx/` | 12 | 3 221 | pooled VFX подсистеми |
| `src/shell/` | 4 | 1 414 | главно меню, избор на герой, модали |
| `src/wiki/` | 14 | 2 489 | Preact wiki/кодекс |
| `src/sprites/` | 7 | 956 | атласи, договор за спрайтове, зареждане |
| `src/skills/` | 4 | 871 | дървета на уменията |
| `src/data/` | 2 | 1 245 | `hub-evolution.ts`, `text/index.ts` |
| `src/editor/` | 1 | 505 | map editor |
| `src/ui/`, `src/ui-extra/` | 1 + 3 | 600 + 861 | squad bar, settings, mobile help |
| `src/missions/` | 82 `.map.json` | — | вградени мисии (не TS) |

Общо: **189 TS/TSX файла, ~77 100 LOC**; отделно **10 312 реда CSS** и 215 реда `index.html`.

Най-големи source файлове:

| LOC | Файл | Роля |
|---:|---|---|
| 3 801 | `src/main.ts` | boot/router, sim setup, заповеди, HUD, аудио, save, frame loop |
| 3 160 | `src/voice-clips.ts` | auto-generated таблица с voice clip ID-та |
| 2 470 | `src/audio.ts` | Web Audio engine, bus-ове, музика, глас |
| 1 947 | `src/render.ts` | Pixi renderer, unit sprites, fog, VFX orchestration |
| 1 932 | `src/vfx.ts` | world VFX (particles, projectiles, overlays) |
| 1 916 | `src/missionui.ts` | диалози, журнал, mission menu |
| 1 806 | `src/codex.ts` | Codex/Bestiary, уникати, lore |
| 1 705 | `src/sim/hero.ts` | герой, инвентар, loot, XP |
| 1 536 | `src/heroui.ts` | hero sheet, paperdoll, екипировка |
| 1 524 | `src/sim/combat.ts` | бойна резолюция, `strike`, `think` |
| 4 999 | `src/style.css` | основен CSS (за сравнение) |

Файлове над 1 500 реда: `main.ts`, `voice-clips.ts`, `audio.ts`, `render.ts`, `vfx.ts`, `missionui.ts`, `codex.ts`, `sim/hero.ts`, `heroui.ts`, `sim/combat.ts`, `townui.ts` (1 515).

---

## 3. Архитектура

**Поток на данни (един кадър):**

1. **Input** — `GestureRecognizer` превръща pointer събития в `Intent` (`src/input.ts:1-16`); `InputController`, `VirtualStick`, `GamepadController`, `DoubleTap` добавят режими и жестове (`src/input-controller.ts`, `src/virtualstick.ts`, `src/gamepad.ts`, `src/touchx.ts`).
2. **Команди** — `main.ts` превежда intents в `Command` обекти и ги слага в `pending` (`src/main.ts:535`, типове в `src/sim/sim.ts:44-62`).
3. **Симулация** — `Sim.step(cmds)` на фиксиран tick; `advanceStep()` вика `sim.step` до 5 пъти на кадър (`src/main.ts:2938`, `3385-3390`; `src/sim/sim.ts:476`).
4. **Рендер** — `Renderer.draw(sim, prevX, prevY, alpha, view)` чете sim масивите и интерполира (`src/render.ts:1607`, `src/main.ts:3503`). Terrain chunks се пекат в 2D canvas и стават Pixi текстури (`src/render/chunk-cache.ts:70-140`, `src/terrain.ts`).
5. **UI** — `TownUi`, `HeroUi`, `MissionUi`, `SpellbookUi`, `PauseMenu`, `SquadBar`, `HudController` са DOM/Preact върху Pixi stage (`src/main.ts:1648-2049`).
6. **Персистънс** — IndexedDB (`src/savedb.ts:6-40`), localStorage за предпочитания/кодекс (`src/preferences.ts`, `src/codex.ts:23-25`), export/import на JSON save (`src/save.ts:127-143`).

**Граници на модулите:**

- `src/sim/` е чист: 0 импорта на `pixi.js`, 0 употреби на `document.`/`window.` (проверено с `Select-String` по всички `.ts` в `sim/`). RNG е seed-нат (`src/sim/rng.ts`).
- `src/render*`, `src/fx/`, `src/sprites/` четат sim и не пишат в него.
- `src/shell/`, `src/wiki/`, UI панелите са отделни entry-та или DOM слой.

**Къде `main.ts` нарушава границите (god-file):**

`src/main.ts` едновременно: рутира entry-та (`?menu`, `?mission`, `?load`, `?expedition`, `?randskirmish`, `?depths`, `?pinnacle`; `129-232`), строи `Sim` и `MissionGame` (`235-292`), държи selected/groups/quick slots, превежда spells/items в команди (`544-744`), пише директно в sim при spawn (`3755`), управлява камерата до renderer полета (`3400-3440`), пише HUD DOM на всеки 125 ms (`895-1000`, `3518-3522`), пуска аудио cues и музика (`2669-2800`), води campaign преходи и autosave (`2373-2390`, `2889-2930`), както и achievements/tutorial/debug панел. Няма unit тест, който да импортира `src/main.ts` (0 файла в `tests/`).

---

## 4. Игра / симулация

- **Tick rate:** `TICKS_PER_SECOND = 25` (`src/sim/sim.ts:39`), стъпка 40 ms; максимум 5 стъпки на кадър, иначе `acc = 0` (`src/main.ts:3385-3390`). Скорости ×1, ×1/2, ×1/4 (`src/main.ts:295`).
- **Детерминизъм:** mulberry32 PRNG с 32-битово състояние (`src/sim/rng.ts:1-20`); FNV-1a hash върху tick, RNG, всички unit масиви, explored, combat snapshot, hero (`src/sim/sim.ts:1244-1300`). `Math.random()` **не се използва в `sim/`** (214 употреби в `src/`, всички в render/VFX/audio/UI: `vfx.ts` 68, `aesthetic-vfx.ts` 53, `feel.ts` 50 и др.).
- **Бой:** `strike()` рисува зона на тялото, шанс за удар, броня и резистъпи; рекурсия до дълбочина 4 (`src/sim/combat.ts:724-790`). 50 spell дефиниции (`public/data/spells.json`), 187 item дефиниции (`public/data/items.json`), 41 monster family + 4 boss (`public/data/monsters.json`).
- **AI:** `MonsterAi`/`Bot` (`src/sim/bot.ts`), тактики и auto-cast (`src/sim/tactics.ts`), boss фази, elite director, shrine events, skirmish modes (`src/sim/ai/*.ts`, общо 1 363 LOC).
- **Мисии/скриптове:** декларативни triggers с до 3 условия и 4 действия, изпълнявани детерминирано (`src/sim/script.ts:1-45`); map формат v2 с RLE слоеве (`src/mapdoc.ts:27-36`).
- **Куестове:** два слоя — mission script triggers и „stepped quests“ с talk/fetch/kill/escort/choice (`src/sidequests.ts`, `src/sidequests-adapter.ts`, `src/quest-validate.ts`); side quests са UI-side и не пипат sim освен бонус (`src/sidequests.ts:1-3`).
- **Save формат:** `thornvael-save`, **версия 7**, носи цялата map документация, seed, snapshot, AI state, UI и campaign snapshot (`src/save.ts:15-53`). Миграции v1→v7 са последователни и хвърлят четима грешка при по-нова/повредена версия (`src/save.ts:147-180`). Round-trip тест за равни hash-ове съществува (`tests/save.test.ts:22-58`).

---

## 5. Рендер и производителност

- **Chunk cache:** 16 или 32 tile-а на chunk, bounded pool от 12 (mobile VRAM) или 24 слота, LRU + distance eviction; текстурите се преизползват и пребоядисват (`src/render/chunk-cache.ts:19-21`, `70-72`, `112-190`).
- **Атласи:** unit atlas по договор (16 посоки, stand/walk/attack/cast/hurt/die, max 2048 px) (`src/sprites/contract.ts:1-20`); атласите се зареждат лениво и се пазят в VRAM manager с бюджет 160/220 MB (`src/render/vram-manager.ts:33-35`, `src/sprites/units.ts:1-45`).
- **Осветление:** два нискорезолюционни canvas-а 384×216 (multiply + add), преизчисляване най-много на всеки 40 ms или при движение на камерата (`src/render/lighting-pass.ts:46-58`, `194-220`).
- **VFX:** `FxEngine` обединява 9 подсистеми (hit, death, footsteps, spell, cursor, loot, dynamic lighting, region grade, camera polish) (`src/fx/index.ts:6-18`, `68-84`); отделно `vfx.ts` (1 932 LOC), `aesthetic-vfx.ts` (weather/biome), `feel.ts`.
- **Fog:** буфер по tile, който се обновява при `sim.fogVersion` и се fade-ва/upsample-ва всеки кадър, докато анимира (`src/render.ts:1445-1500`).

**Топ 5 вероятни per-frame hot spots:**

1. **Пълен linear обход на всички unit-и в `draw()`** — resize/upgrade на спрайт, търсене в `atlasByArt`, tint, rotation, позиция за всеки unit, всеки кадър (`src/render.ts:1607`, `1710-1810`). При `?crowd`/`?battle` това е до 300 unit-а (`src/main.ts:134-136`).
2. **Fog върху цялата карта** — цикъл `w*h` (64×48 = 3 072) при всяка промяна на видимостта + upsample и `fogTex.source.update()` (GPU upload) всеки кадър, докато тече fade (`src/render.ts:1445-1500`). Видимостта се сменя на всеки 5 ticks (`src/sim/sim.ts:510`).
3. **Минимап** — цялата карта се пребоядисва в `ImageData` при промяна на fog, после се рисуват всички unit-и и shrine-ове; вика се на всеки 125 ms (`src/minimap.ts:42-70`, `src/main.ts:3517-3521`).
4. **DOM churn в `main.ts`** — `document.getElementById('quest-compass')` и `querySelector('#gothic-hud .hud-center')` + `getBoundingClientRect()` на всеки кадър (`src/main.ts:3447`, `3474-3477`); `updateStats()` прави десетки `getElementById`/style/text записи на всеки 125 ms (`src/main.ts:895-1000`, `3521`).
5. **Динамично осветление** — `gatherDynamicLights()` обхожда shrine-ове, всички town сгради и при biome `caldera` цялата видима решетка на стъпки от 2, на всеки 40 ms (`src/render/lighting-pass.ts:100-166`, `194-201`).

**Течове/неограничени структури:** няма очевиден неограничен cache — chunk pool е bounded, VRAM manager evict-ва, `seenLootKeys` се prune-ва всеки кадър (`src/render/world-overlays.ts:248-253`), audio on-demand буферите са с таван 48 (`src/audio.ts:51`), `setInterval`-ите за музика се чистят (`src/audio.ts:1189-1191`, `2674-2690`). Остават: `this.sprites`/`deathAt`/`kickAt` растат с `sim.count` и не се свиват (bounded от 300), а `main.ts` закача ~35 глобални listener-а без teardown (`src/main.ts`), което е безопасно само защото всяка мисия е нов page load.

---

## 6. Тестове и CI

- **Vitest:** 188 файла `tests/*.test.ts` + 2 playthrough файла; ~1 248 `it/test(` случая и 6 495 `expect` (regex брой; HANDOFF съобщава 1 305 passing). 50 файла вдигат реален `Sim`, 49 зареждат map/knowledge файлове — голяма част са integration, не pure unit (`tests/setup.ts` инсталира глобалните data таблици). Конфигурация: `tests/**/*.test.ts` (`vite.config.ts:121`).
- **Playwright:** 17 спецификации в `e2e/`, 56 `test()` случая; smoke конфигурация за `tests/pwa-smoke.spec.ts` (5 случая, Chromium + WebKit) (`playwright.config.ts:1-25`, `playwright.smoke.config.ts:1-40`). HANDOFF отчита пълния suite като 75/75 (`HANDOFF.md:208`).
- **CI (`validate` job):** `npm ci` → `check:repo` → `typecheck` (tsc + sw tsconfig) → `validate` → `check:atlases` → Biome lint/check → `npm test -- --maxWorkers=1` → `build` (`SITE_BASE=/thornvael/`) (`.github/workflows/ci.yml:15-45`).
- **`playwright-smoke` job:** build → Playwright Chromium и WebKit, `--reporter=list` (`.github/workflows/ci.yml:47-70`). **Deploy:** същите проверки + unit тестове → build → `upload-pages-artifact` → e2e job → `deploy-pages` (`.github/workflows/deploy.yml:14-70`).
- **Роли на скриптовете:** `check:repo` пази забранени формати, binaries >3 MB, provenance в `assets.json`, трети имена (`tools/check-repo.mjs:1-40`); `check:atlases` декодира PNG и валидира метаданни по същия TS договор (`tools/check-atlases.mjs:1-40`); `validate` проверява карти, куестове, диалози, wiki и act data (`tools/validate-all.mjs:1-45`).
- **Известни flaky/провалящи се:** Chromium `pwa-smoke.spec.ts:199` (статус 1 вместо 0, Act 1 E2E) — `HANDOFF.md:83`; `big-pass-journey` offline reload пада на dev server, защото иска built SW — `HANDOFF.md:97`; локален WebKit понякога хвърля access-control при offline fetch на JSON, затова CI го skip-ва с `process.env.CI` guard — `HANDOFF.md:209`.

---

## 7. Данни и ассети

- **Карти:** 82 `.map.json` в `src/missions/` (вградени, биват code-split-нати по актове във `vite.config.ts:12-60`); произволни карти се генерират в `src/map-generator.ts`, `src/skirmish-generator.ts`, `src/sim/procgen.ts`.
- **Кампания/куестове/предмети:** `public/data/campaign.json`; `public/data/content/*.json` — над 100 файла (quests, dialogues, uniques, affixes, mercs, lore, achievements...); базови таблици `public/data/{items,spells,monsters}.json`, фетчнати при boot (`src/loaddata.ts:1-14`).
- **Атлас pipeline:** Python tools (`tools/pack-atlas.py`, `render-unit.py`, `gen-*.py`) → `public/sprites/` (162 файла, ~102 MB), `public/itemicons/` (693 файла, ~9 MB), `public/townart/` (440 файла, ~63 MB); договорът се проверява от `check:atlases`.
- **Валидация:** `validate-all.mjs`, `check-lore.mjs`, `check-atlases.mjs`, `check-repo.mjs`; `assets.json` (1 MB) е provenance манифест за всеки binary.
- **Локализация:** **само английски** — всички видими текстове са в `src/strings.ts` (`// All user-visible text lives here (string tables; English first)`, ред 1) и в `public/data/content/ui-strings.json`; в `src/` няма нито един кирилски символ (0 файла). Български има само в документацията/`HANDOFF.md`. Дали BG локализация е цел — **не е ясно от кода**.
- **Аудио:** 2 263 файла, ~108 MB в `public/audio/`; генерирани от `tools/audio-gen-*.py`, `generate-all-voices.py`; runtime engine `src/audio.ts` + `src/audio-adaptive.ts` + `src/audiologic.ts`; video/voice clip ID-та в `src/data/voice-clips.json` и `src/voice-clips.ts`.

---

## 8. Качество на кода

- **TypeScript:** `strict: true`, `noEmit`, ES2022, bundler resolution (`tsconfig.json:1-20`); **липсва** `noUncheckedIndexedAccess`/`exactOptionalPropertyTypes`. Отделен `tsconfig.sw.json` за service worker-а.
- **Biome:** recommended preset, 2 spaces, 120 cols, single quotes (`biome.json:1-40`); `noExplicitAny: warn` (ред 60), `noNonNullAssertion: off` (ред 63). `any` присъства 12 пъти като `: any` + 4 `as any`, концентрирани в `src/codex.ts` (10) и по 1 в `townui.ts`, `sim/movement.ts`; non-null `!.` — 62.
- **TODO/FIXME/HACK:** 0 в `src/` (единствените „TODO“ са променлива `todo` в `src/offline.ts:58` и placeholder `TODO-family` в пример на `src/quest-validate.ts:13`). Няма `@ts-ignore`, `@ts-expect-error` или `biome-ignore`.
- **Дублирани helper-и:** `el()` в 4 UI файла + `shell/dom.ts`; `button()` в 3; `clamp01` в `settings-binder.ts` и `settings-panel.ts`; `detectLowEndDevice` в `atmosphere.ts` и `fx/config.ts`; `getBeltPotions` в `hud-controller.ts` и `main.ts`; `hash2` в `map.ts`/`map-generator.ts`; `mulberry32` в `dialogue.ts`/`map-generator.ts`; `showVictoryScreen`/`showDefeatScreen` в `main.ts` и `victory-screen.ts`.
- **Dead code кандидати:** не са открити очевидно мъртви модули — всички проверени `sim/*` модули имат поне един импорт; `voice-clips.ts` е генериран и се ползва от audio-catalog. Съмнителни са само дублираните helpers по-горе.
- **Големи файлове:** 15 над 1 200 реда, 11 над 1 500 (виж §2); `main.ts` е 3 801 и без тестове.

---

## 9. Рискове

1. **Тегло на build/deploy.** `dist/` е ~293 MB / 4 175 файла; PWA precache-ът е отчитан като 3 717 файла / 292 MB (`HANDOFF.md:208`). Това е бавен CI, бавен първи install на телефон и близо до практичните лимити на GitHub Pages. Доказателство: `dist/` измерване + `vite.config.ts:100-140`.
2. **Съвместимост на saves.** Формат v7 носи цялата карта и двоични snapshot-и; migration веригата е ръчна и тествана само за v1 (`tests/save.test.ts:61`), а campaign snapshot-ът има собствена валидация (`src/save.ts:147-180`, `src/save.ts:58-90`). Промяна в `MapDoc`/`Snapshot` без нов тест може да счупи стари saves.
3. **`main.ts` като single point of coupling.** 3 801 реда, 0 unit теста, директни записи в sim и renderer (`src/main.ts:3503`, `3755`); всяка промяна по flow/HUD може да засегне несвързани режими.
4. **Мобилна производителност.** 300-unit бенчмаркове, linear draw loop, full-map fog и DOM churn; quality governor-ът реагира едва след 3 s над 36 ms (`src/main.ts:3530-3552`), т.е. първите секунди на слаб телефон минават на високо качество.
5. **Data validation gaps.** Липсата на проверка на `achievement-triggers-2.json` вече причини 44 паднали e2e (`HANDOFF.md:163-168`); `validate-all.mjs` не покрива този формат.
6. **E2E нестабилност.** `pwa-smoke:199`, `big-pass-journey` offline reload и WebKit offline fetch са документирано нестабилни (`HANDOFF.md:83`, `97`, `209`); CI WebKit е с намален timeout и skip-ове.
7. **UI/CSS регресии.** 10 312 реда CSS в поне 4 големи файла (`style.css` 4 999, `townstyle.css` 2 682, `gothic-hud.css`, `wiki.css` 1 236); HANDOFF описва познат failing town-fidelity тест и многократни layout поправки (`HANDOFF.md:97`).
8. **Локализация/съдържание.** Всичко видимо е английско и разпръснато между `strings.ts` и JSON; ако се поиска BG, няма i18n слой и обемът е голям (0 кирилски файла в `src/`).

---

## 10. Препоръки (подредени по стойност/усилие)

| # | Действие | Файлове | Task prefix |
|---:|---|---|---|
| 1 | Раздели `main.ts` на `src/app/` модули: boot/router, mission session, orders/spells, HUD, persistence; без промяна на поведение. | `src/main.ts`, нови `src/app/*.ts` | `APP-SPLIT` |
| 2 | Ограничи fog цикъла до видимия правоъгълник и избягвай `fogTex.update()` когато няма промяна; мери с `?crowd`. | `src/render.ts:1445-1500` | `PERF-FOG` |
| 3 | Кеширай HUD елементите и намали `updateStats()` на 250–500 ms или по dirty flag; махни per-frame `querySelector`/`getBoundingClientRect` за компаса. | `src/main.ts:895-1000`, `3447-3480`, `3518-3522` | `PERF-DOM` |
| 4 | Намали PWA precache-а (292 MB): провери кои glob-ове реално са нужни, остави тежките актове/аудио lazy. | `vite.config.ts:100-140`, `src/sw.ts` | `PWA-SIZE` |
| 5 | Изнеси чистите helper-и от `main.ts` (`validSlot`, spell targeting, default quick slots) и ги покрий с unit тестове. | `src/main.ts`, нов `tests/main-helpers.test.ts` | `TEST-MAIN` |
| 6 | Добави fixture-и за миграции v2–v6 и тест за отказ на невалиден campaign snapshot. | `tests/save.test.ts`, `src/save.ts` | `SAVE-MATRIX` |
| 7 | Разшири `validate-all.mjs` да валидира shape-а на `achievement-triggers*.json` (точно причината за 44 e2e failures). | `tools/validate-all.mjs` | `DATA-VALIDATE` |
| 8 | Изнеси unit-sprite sync цикъла от `render.ts` в `src/render/unit-pass.ts`, за да се профилира изолирано. | `src/render.ts:1607-1900`, нов `src/render/unit-pass.ts` | `RENDER-SPLIT` |
| 9 | Стабилизирай двата известни flaky e2e сценария (pwa-smoke:199 и offline reload) чрез built SW и детерминистичен retry. | `tests/pwa-smoke.spec.ts`, `e2e/big-pass-journey.spec.ts`, `.github/workflows/ci.yml` | `E2E-STABLE` |
| 10 | Консолидирай CSS tokens/spacing в един файл и махни дублираните правила между `style.css`/`townstyle.css`. | `src/style.css`, `src/townstyle.css`, `src/gothic-hud.css` | `CSS-TOKENS` |

Бележка: не се предлага голям rewrite. Всички точки са малки, проверими стъпки; №1 и №8 могат да вървят паралелно с останалите, защото не пипат `src/sim/`.
