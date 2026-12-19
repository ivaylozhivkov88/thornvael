# VFX1 — thornvael-vfx пилот: shadow bolt / energy wave

- Задача / claim: `VFX1`, DeepSeek, 2026-12-19 12:12 Sofia (worktree `vfx1-wt` от `origin/main`)
- Motion brief: от ръката на героя (origin) по оста към целта (target) тръгва тъмна виолетова маса с ярко ядро на върха; стартов burst при ръката; две външни гънки (задна 0.82× скорост, предна 1.14×, различна фаза/честота) се вият отстрани и са разкъсани с пролуки; при impact (380 ms) ядрото колабира в целта, гънките се подвиват назад около целта (fold-back), тъмната маса се разпада по шумов праг (erosion) с охлаждане, земята реагира от контактната точка с пръстен/пукнатини/прах, локален flash ≤2 кадъра; release фаза до 700 ms. Окото води яркото ядро по оста, после flash-ът на целта и земният пръстен.
- Точки: origin = ръка на героя (`hero-hand`: tile center + 10 px по оста, −14 px нагоре); target = център на врага (`enemy-center`: tile center −12 px); impact = target (380 ms); ground contact = краката на целта (`target-feet`: tile center +16 px).
- Концепт: **липсва файл в repo-то** (`docs/skills/thornvael-vfx/` съдържа само SKILL.md, references/, templates/ — 0 изображения). Не е теглен/генериран нов арт. Overlay 50% срещу концепт е honest `not assessed`; направен е 50% диагностичен blend на два живи кадъра (travel + impact) от същата камера/seed — `docs/screenshots/vfx1-overlay-50.png`.
- Слоеве (z-order, роли в `SHADOW_BOLT_EFFECT.layers`, 8 ≤ maxLayers 8):
  - `ground` normal — елипсов пръстен (разширява се 12→58 px), светлинно петно по плочките, 4 пукнатини, прахови puff-ове; започва при impact (380–700 ms).
  - `back` normal — задна външна гънка (0.82×, фаза `age*0.009`) + тъмна маса (сегменти клетки по оста с 3 структурни дупки + шумови holes).
  - `core` additive — почти бяло ядро на върха по оста (малък радиус 4–6 px, тънка следа) + колапс в целта.
  - `pigment` normal — защитена тъмна маса (`0x1b0630/0x2a0c4a/0x360f5e`, след release `0x180a26`), erosion праг 0→0.85 по шум, БЕЗ равномерно fade.
  - `highlight` additive/screen — само по външния ръб на гънките (малки точки/дъги 1.5–2.2 px), не върху тъмния център.
  - `fragments` additive — 14 искри (8 на Medium, 5 при reducedMotion) със закъснение/drag/гравитация.
  - `front` normal — предна външна гънка (1.14×, фаза `age*0.013 + 1.9`), различна скорост/фаза и пролуки.
  - `flash` additive — локален (радиус 20 px, таван alpha 0.72, 30 ms = ≤2 кадъра при 60 fps, втори offset импулс 17–30 ms при радиус 10) + широк pressure front (тънък пръстен 16→52 px, ниска alpha, не бял екран).
- Разминати часовници: маса/гънки/ядро тръгват на 0 ms с различни честоти; launch burst 0–140 ms; искри/прах/фрагменти/пукнатини с различно закъснение след impact; прахът има 6 puff-а с 2 под-клетки и собствен erosion праг.
- Ground реакция: от контактната точка на краката на целта навън — пръстен, светлина, пукнатини, 6 прахови puff-а (5–9 по SKILL), staggered старт, erosion вместо fade.
- Flash: 1–2 кадъра @60 fps (30 ms), интензитет ≤0.72, локален радиус 20 px; настройка за намаляване: `VfxSystem.setReducedFlash(true)` (маха flash-а), `setReducedMotion(true)` (маха flash + намалява частици/прах/ground), quality Low = изключен (fallback към съществуващите spell VFX), Medium = намален (0.5× flash, 4 праха, 8 искри, 10 маса клетки), High = пълен. `render.ts` синхронизира `reducedMotion` към `VfxSystem` (1 ред).
- Seed: `1` (`SHADOW_BOLT_EFFECT.seed`); същият seed + origin/target = идентична последователност (mulberry32 + hash01, guard тест).
- Бюджет: 8 слоя / max 120 частици (6 прахови puff-а × 2 под-клетки + 14 искри + launch 5 = 31) / flash ≤2 кадъра, alpha ≤0.72; пул 3 едновременни каст-а, op pool 360 обекта без алокации на кадър в update; процедурни Graphics форми (без нов арт). Телефон/профил: **непроверено** (headless SwiftShader).

## Свързване в живата игра

- `src/fx/thornvael-vfx.ts` — данни (`SHADOW_BOLT_EFFECT` по `templates/effect-def.json`) + чист runtime `ShadowBoltRuntime` (seed, пул, erosion, слоеве, flash).
- `src/vfx.ts` — `VfxSystem` държи `shadowBoltVfx`, три role graphics в `groundLayer`/`airLayer` (`boltGroundGfx` normal, `boltMassGfx` normal, `boltAddGfx` add), `triggerShadowBolt()`, `setReducedFlash()`, `setReducedMotion()`, quality gating в `setQuality()`; в `observeFx` при реален cast event type 9 на астрален bolt (sid 20 Weaken / 30 Mana Burn / 46 Siphon Ley / 48 Marrow Dart) намира новия projectile (`pS === sid+1`) и пуска ефекта от ръката на кастъра към реалната цел (`pT`). `updateAndDraw` вика `updateShadowBolts(dtMs)` и рисува pooled ops.
- `src/render.ts` — 1 ред: `this.vfx?.setReducedMotion(reducedMotion)` в съществуващия sync блок (за SKILL §12 настройка за намаляване на flash-овете).
- `tests/shadow-bolt-vfx.test.ts` — 9 guard теста.

## Доказателство

- Build/commit: `96011b70 (+ `ca6ad391` biome fix, `d722c4c9` format)` (виж `docs/AGENT-QUEUE.md` реда VFX1 и `docs/DEEPSEEK-STATUS.md` за CI/Deploy run ID-та; зелени на един HEAD).
- Жива игра: Vite dev build `vfx1-wt` на порт 5175, Playwright Chromium 1280×800, `?mission=act1-world&campaign=m01-blood-at-the-ford&hero=mage,m,medium&playtest=1&quality=2`, High quality; героят получи Mana Burn (sid 30) и истински cast order към преместен на 5 плочки враг (реален `sim` cast pipeline → `observeFx` → `ShadowBoltRuntime`); реалният часовник на рендера е забавен ×0.03 в harness-а, за да хване кадрите в headless SwiftShader. 0 console/page errors.
  - `docs/screenshots/vfx1-live-travel.png` — travel (age ~202 ms): ярко ядро по оста ръка→цел + тъмна виолетова маса с гънки/пролуки, 21 ops.
  - `docs/screenshots/vfx1-live-impact.png` — impact (age ~389 ms): локален flash/колапс в целта, fold-back, ground ring/прах, 41 ops.
  - `docs/screenshots/vfx1-live-release.png` — release (age ~591 ms): тъмни клетки се разпадат/охлаждат, пръстенът довършва, 35 ops.
  - `docs/screenshots/vfx1-overlay-50.png` — 50% average blend на travel+impact кадрите (същата камера/seed), диагностичен; НЕ е срещу концепт на Ивайло (няма концепт в repo).
- Overlay 50% срещу концепта: `not assessed` (липсва концепт изображение в repo; нищо не е теглено/генерирано).
- Предишна версия за сравнение: няма (нов пилот).

## Предавателна карта — VFX1 (GS1)

- Задача / claim: VFX1, DeepSeek, 2026-12-19 12:12 Sofia
- Commit: `96011b70 (+ `ca6ad391` biome fix, `d722c4c9` format)`; CI/Deploy: виж `docs/AGENT-QUEUE.md` (зелени на един HEAD)

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| Origin ръка→target, launch burst + bright core по оста | built | `vfx1-live-travel.png`; guard тест за посока/точки; launch burst 0–140 ms |
| 2 outer folds с различна скорост/фаза | built | back 0.82× / front 1.14×, различни честоти; guard тест `meanX(front) > meanX(back)` |
| Impact fold-back | built | дъги около целта 0–420 ms след impact; `vfx1-live-impact.png`; guard тест |
| Тъмна маса защитена, glow само по ръба | built | pigment normal blend, тъмни цветове (luma <70), additive само ядро/ръб/искри/flash с малък радиус; guard тест |
| Пролуки — земята/героят се виждат | built | 3 структурни дупки в масата + seed holes + пропуски в гънките + erosion; guard тест |
| Erosion вместо fade, release фаза | built | шумов праг 0→0.85, клетките падат по-noise с постоянна alpha и охлаждат; guard тест |
| Ground ring + прах при impact от контактната точка | built | елипсов пръстен, светлина, 4 пукнатини, 6 puff-а staggered; guard тест (старт точно на impact) |
| Flash локален ≤2 кадъра + настройка за намаляване | built | 30 ms ≤ 2 кадъра @60fps, радиус 20, alpha ≤0.72, втори offset импулс, pressure front; `setReducedFlash` / `setReducedMotion`; guard тест |
| Изключване/fallback при намалени ефекти | built | Low quality = off (съществуващите spell VFX остават), Medium = намален, reducedMotion = без flash/по-малко частици; guard тест |
| Seed и повторяемост | built | seed 1; еднакъв seed+точки = еднакви ops; различен seed = различни; guard тест |
| Жив скрийншот от живата игра | built | `docs/screenshots/vfx1-live-{travel,impact,release}.png`, dev build, 0 console errors |
| Overlay 50% срещу концепт | not assessed | няма концепт изображение в repo; `vfx1-overlay-50.png` е self-overlay travel+impact, не концепт |
| CI + Deploy на един HEAD | built | виж `docs/AGENT-QUEUE.md` реда VFX1 (run ID-та) |
| Реален телефон / performance профил | not assessed | само headless SwiftShader; пул/без алокации на кадър, но не е мерено на устройство |
| Нов арт | built (няма) | само процедурни Graphics форми; 0 нови арт файла |

Not yet played by a person: не — никой човек не е играл новия build; живата проверка е автоматизиран Playwright срещу dev build с ×0.03 забавен рендер часовник за хващане на кадрите.

## Следваща една конкретна корекция

Ефектът се чете, но на 5 плочки (≈160 px) е малък спрямо героя: увеличи масата/гънките с ~1.35× и вържи `travel` времето към реалната скорост на projectile-а (PSPEED = 9 tiles/s), за да съвпада impact-ът с пристигането на снаряда и на далечни cast-ове.

## Честни остатъци

- Overlay срещу концепт на Ивайло НЕ е правен — няма концепт файл в repo; концептът се прави от Ивайло (Gemini/Canva).
- Няма нов арт (процедурно е); ако Ивайло иска по-богат силует/flipbook, това е нов арт със „да“.
- Закачени са само астралните bolt магии (sid 20/30/46/48); Fire/Frost Bolt и другите школи не са пипани.
- Headless SwiftShader кадрите са с ×0.03 забавен рендер часовник (harness) и cast order през `__game.queue` след даване на Mana Burn на героя; не е човешки playtest, не е реален телефон.
- Локалният `npm run build` не стигна до край в worktree: shared offline `node_modules` няма `.bin` и `@apideck/better-ajv-errors` (PWA плъгин); `tsc --noEmit` (двата tsconfig) и vite transform минават; CI пуска пълния build.
