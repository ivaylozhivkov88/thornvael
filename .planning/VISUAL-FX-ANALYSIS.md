# VISUAL-FX-ANALYSIS — технически анализ за петте техники от Nostra

> Read-only анализ. Нищо в `src/`, `public/`, `tools/` или тестовете не е променяно.
> База: worktree `tv-visual-analysis`, клон `analysis/visual-fx`, от `D:\ROM 2 clone\game` @ `ac88979`.
> Източник на обхвата: `.planning/VISUAL-FX-PLAN.md` (не се дублира).

---

## 1. Резюме

1. Петте техники са реализуеми, но **само V-04 (зима) и V-05 (мъгла) са евтини**, защото лягат върху вече съществуващи системи; V-01/V-02/V-03 искат нови render проходи.
2. Най-важната констатация: **в целия код няма нито един `Mesh`, `Shader` или `RenderTexture`** (0 попадения) — първото използване на всяко от тях ще създаде нов shader program и ще добави A-12-подобен stall, освен ако не се направи warm-up.
3. Рендерът е **WebGL по подразбиране** (`app.init` без `preference`), така че GLSL е безопасен; WGSL не е нужен, стига никой да не форсира `?renderer=webgpu`.
4. `src/atmosphere.ts` е **мъртъв код** — `AtmosphereSystem`/`updateAtmosphere` не се викат от `render.ts`; това прави V-05 почти безплатна (само свързване).
5. V-03 (истински сенки) **застъпва вече отворените R-04…R-06** (X-03, ~12 ч, „изискват `src/render.ts` + одобрение“) — трябва да се реши дали се сливат, преди да се планира.

---

## 2. Техники

### V-01 · Трева, която се разтваря

**Имаме**
- Теренът е изпечен на chunk canvas: `paintTerrainChunk` — `src/terrain.ts:619`; тревни туфи/цветя вече се рисуват статично в `paintDecals` — `src/terrain.ts:399–488`.
- `Terrain.Grass` съществува и е 24.8% от `act1-world` (измерено: 136 046 от 548 600 плочки).
- Контейнерна структура: земни слоеве се добавят в `this.world` на `src/render.ts:921–930`, юнитите — на `1041–1045`, въздушни/надземни слоеве — на `1049–1063`.
- Слоеве по качество: `QualityTier = 0 | 1 | 2` — `src/device-tier.ts:12`.
- Готов източник на стъпки: `FootstepSystem` (`src/fx/footsteps.ts:106`), surface `grass` (`:50`, `:65`).
- Камера: `MIN_ZOOM = 1`, `MAX_ZOOM = 3` — `src/render/camera-controller.ts:5–6`; `world.scale` се задава всяко кадро — `src/render.ts:1623`.

**Липсва**
- Никакъв `Mesh`/`Shader` в проекта (0 попадения) — това ще е първият.
- Няма y-sort: юнитите са в реда на вмъкване (`src/render.ts:1041–1045`), няма `sortableChildren`.
- Няма grass атлас (`public/` няма `grass/`), няма плотност/метаданни за туфи.
- Няма shader warm-up механизъм (A-12: stalls са именно program creation — `.planning/D4-A12-RESULT.md`).

**Точки на включване (file:line)**
- `src/render.ts:921–930` — място за `grassBack` (над `chunkCache.chunks`, под юнитите).
- `src/render.ts:1044` / `1049` — място за `grassFront` (след юнитите, преди `this.shots`).
- `src/render.ts:1605` (`draw`) — ъпдейт на uniforms (вятър, натиск, камера) веднъж на кадър.
- `src/render.ts:1605` → `this.updateChunks()` `:1636` — синхрон на видимите ленти с камерата.
- `src/fx/footsteps.ts:106–123` — позиции на стъпки за пътека.
- `src/terrain.ts:399` — съществуващата статична трева остава; динамичната е само допълнение.

**Нови файлове и данни**
- `public/grass/grass.png` + `grass.json` (6–8 туфи, 32–48 px, alpha; под 3 MB — `tools/check-repo.mjs:17` `MAX_BINARY`).
- `tools/make-grass.mjs` — генерира атласа (или ръчен арт + manifest).
- `src/render/grass-layer.ts` — геометрия на ленти, GLSL (wind/press uniforms), pooling по камера.
- `Region.visual` (по избор) за `grassDensity`.

**GPU и FPS**
- Плюс: за разлика от Nostra (един mesh от ~47 000 quad-а за цялата карта), ние **отсичаме до видимото** — при 1280×720, `TILE=32` (`src/map.ts:5`) това е ~40×22 плочки ≈ 880 плочки; при 2–3 туфи/плочка ≈ 1 800–2 600 quad-а. Един draw call на лента.
- Минус: първият Mesh създава shader program → ~0.3–0.6 s stall при първо влизане (риск A-12). Warm-up при зареждане е задължителен.
- Мобилен tier 0: 1 слой, по-ниска плотност, без `grassFront`.
- Целеви бюджет: +1–2 ms/кадър на tier 2, +0.5 ms на tier 0.

**Арт и tooling**
- Атласът трябва да е **pixel-art, цели пиксели**, без bilinear; `imageSmoothingEnabled = false` вече се ползва при bake (`src/terrain.ts:630`).
- Проверка на размери/прозрачност: разшири `tools/check-atlases.mjs` или нов `check:grass`.

**Тестове**
- Unit: геометрия на лентите (брой quad-а за даден viewport, без извън `Terrain.Grass`).
- Unit: uniforms (натиск намалява с разстояние, връща се).
- E2E: `tools/shoot-world.mjs` преди/после; `tools/perf-60v60.mjs` за stall брой.
- Ръчно: 900×450 и 812×375 (протокол в плана).

**Рискове**
- **Най-голям:** сортиране. Без `sortableChildren` героят не може да е „между“ лентите. Решение: два контейнера (`grassBack` под юнитите, `grassFront` над тях), а не per-frame sort на `this.world`.
- WebGPU: ако някой форсира WebGPU, GLSL не работи → или force WebGL за слоя, или WGSL (не сега).
- Плътността може да „убие“ pixel-art рязкостта, ако туфите се местят с дробни пиксели → закръгляне във vertex shader.

**Разбивка на задачи** → виж таблицата (V-01.1…V-01.5), ~10.5 ч.

---

### V-05 · Мъгла и светлина призори

**Имаме**
- Цяла система за атмосфера, която **не се използва**: `AtmosphereSystem` — `src/atmosphere.ts:338`; `updateAtmosphere` — `:694` (документиран като „single-call hook for src/render.ts“, но не се вика).
- Резолюция на регион: `regionAtTile` — `src/atmosphere.ts:643`; `resolveRegionAtmosphere` — `:668`.
- Биомни конфигурации и партикли (fog/snow/dust/fireflies) — `src/atmosphere.ts:22–57`, `getBiomeAtmosphereConfig` `:288`.
- Screen-space мъгла/време: `src/aesthetic-vfx.ts`, рисува се на `src/render.ts:1672`.
- Ден/нощ: `sim.daylight` — `src/sim/sim.ts:495`; `dayLight` — `src/sim/daynight.ts:9` (0..255, зора в края на цикъла).
- Регионални параметри: `Region` — `src/mapdoc.ts:79–91` (`biome`, `weather`, `light`).
- Сценично вмъкване: `src/render.ts:1065–1075`; lighting pass: `:1066`, `:1648`.

**Липсва**
- Никакво свързване на `updateAtmosphere` в draw loop.
- Паралакс слоеве мъгла (2–3) и additive лъчи като отделни quads.
- Параметър `fogDensity`/`rayStrength` по регион и час (има `weather`/`light`, но не интензитет).
- Мотелки/прашинки в screen-space (atmosphere има партикли, но не е включен).

**Точки на включване (file:line)**
- `src/render.ts:52` — вече се импортира само `isReducedMotionActive`; тук се добавя `updateAtmosphere`.
- `src/render.ts:1605–1672` — в `draw()`, след `updateFog`/преди `this.app.render()` (`:2002`).
- `src/render.ts:1065–1075` — ред на stage слоевете (мъгла под `nameplates`/`overlay`, лъчи под UI).
- `src/render.ts:1137` — `setRegionContext` за подаване на регионалните параметри.
- `src/atmosphere.ts:694` — готов entry point.

**Нови файлове и данни**
- `src/render/atmosphere-layers.ts` — 2–3 паралакс спрайта с noise текстура + additive лъчи + motes.
- `Region.visual?: { fogDensity?, rayStrength?, ambient? }` — разширение на `src/mapdoc.ts:79`.
- 1 noise PNG (може процедурен canvas, без нов арт).

**GPU и FPS**
- 2–3 full-screen спрайта + няколко additive quad-а = ~1–2 ms; на tier 0 → 1 слой.
- Без нов Mesh/Shader → **без нов shader program stall** (само Sprite/Graphics), което е голямо предимство пред V-01.

**Арт и tooling**
- Noise текстура може да се генерира в код (детерминистично), за да не влиза в binary бюджета.
- Лъчите са gradient quads → без нов арт.

**Тестове**
- Unit: `resolveRegionAtmosphere` + дневен профил дава очаквани `fogDensity`/`rayStrength`.
- E2E: screenshot на зора (tick с `dayLight` в 0.90–1.00 сегмента) преди/после.
- `reducedMotion` изключва паралакса.

**Рискове**
- Двойна мъгла: `aesthetic-vfx` вече има haze → трябва координация, иначе сцената „мляко“.
- Мъртвият `atmosphere.ts` може да има скрити бъгове (не е викан) — първото включване може да извади проблеми.
- Прозрачност + `blendMode` върху голяма площ е fill-rate тежко на телефон.

**Разбивка на задачи** → V-05.1…V-05.4, ~8 ч.

---

### V-02 · Вода-огледало

**Имаме**
- `Terrain.Water` (5.4% от `act1-world`, 29 515 плочки), `paintDecals` умишлено пропуска вода — `src/terrain.ts:401`.
- Прецедент за per-tile текстура: fog-of-war маска — `src/render.ts:902–915` (canvas на плочка, `Texture.from`, `Sprite`).
- Прецедент за нисък target: `LightingPass` 384×216 multiply/add — `src/render/lighting-pass.ts:57–70`, throttle 40 ms `:194`.
- Chunk cache: `TerrainChunkCache` — `src/render/chunk-cache.ts:72`, 12/24 слота `:85`.
- Рипъл от стъпка във вода: `FootstepSystem` surface `water` (`src/fx/footsteps.ts:45`).
- VRAM бюджет: 160 MB mobile / 220 MB desktop — `src/render/vram-manager.ts:31–32`.

**Липсва**
- Нито един `RenderTexture` (0 попадения) — вторият render pass не съществува.
- Няма водна маска/извличане на водни тела.
- Няма вълнов shader (цели пиксели) и няма дистанционно отслабване.
- Няма механизъм за „обект по собствената му долна линия“.

**Точки на включване (file:line)**
- `src/render.ts:902–915` — модел за водната маска (същият per-tile подход, но 1 тексел/плочка).
- `src/render.ts:921–930` — спрайтът на отражението се вмъква над `chunkCache.chunks`, под юнитите.
- `src/render.ts:2002` — `this.app.render()`; преди него се прави mirror pass в RenderTexture.
- `src/render.ts:1636` / `1648` — синхрон с камерата и lighting.
- `src/render/chunk-cache.ts:88` — източник на изпечените chunk текстури за статичното отражение.

**Нови файлове и данни**
- `src/render/water-mirror.ts` — маска, mirror RenderTexture, clip, distance falloff.
- `Region.visual?.waterReflect` (0..1) за сила по регион.
- Опционално `public/water/noise.png` (или процедурен).

**GPU и FPS**
- Втори render pass = double draw calls за видимата сцена. Най-скъпата от петте заедно с V-03.
- Стратегия: **само видимата вода** се рендира, при това в **половин резолюция** (напр. 480×270), после се разтяга с `nearest`.
- Tier 2: статично отражение + юнити; tier 1: само статично; tier 0: изключено (само вълни-тинт).
- Очаквано: +3–6 ms/кадър на tier 2 при голяма вода; бюджетът е реален риск.

**Арт и tooling**
- Без нов арт: отражението е копие на съществуващите chunk текстури + спрайтове.
- Вълните са shader/UV разместване с цели тексели.

**Тестове**
- Unit: водна маска (плочки → тексели, брегова мекота).
- Unit: distance falloff и clip регион.
- E2E: screenshot на река (`act1-world` m01-ford) преди/после; FPS на 900×450 и мобилен.
- Проверка: отражението не изтича извън водата (визуален gate).

**Рискове**
- **Най-скъпо и най-рисково за FPS** от всички; втори pass върху цялата сцена на телефон е нереалистично.
- „Всеки обект по собствената си долна линия“ иска per-object origin; при нас спрайтовете са с общ anchor → пълната версия иска метаданни (същите като V-03).
- RenderTexture + clip в Pixi 8 има крайни случаи с `resolution`/`autoDensity` (`src/render.ts:892–893`).

**Разбивка на задачи** → V-02.1…V-02.5, ~15 ч (най-евтината приемлива: статично отражение + вълни + рипъл, без юнити в отражението ≈ 11 ч).

---

### V-04 · Процедурна зима

**Имаме**
- Региони с `biome`/`zone`/`weather`/`light` — `src/mapdoc.ts:79–91`; `migrate` пази непознати полета чрез `structuredClone` (`:153`), `validate` ги игнорира (`:223`) → **ново `visual` поле е безопасно без вдигане на версия**.
- Вече има сняг като зона: `BIOME_ZONES.highlands = [..., 'snow']` — `src/terrain.ts:75`; скин `public/terrain/skin-snow.png`.
- `paintTerrainChunk` има достъп до `map.height` и сянка по ръб — `src/terrain.ts:673–681`.
- Сняг стъпки: `snow: 'crunch'` — `src/fx/footsteps.ts:44`, `:57`.
- Редактор на региони: `src/editor/editor.ts:222`, `:426`.
- Chunk cache ключ е само `cx,cy` (изрично отбелязано в `src/terrain.ts:611–615`) — важно за зимния bake.

**Липсва**
- `Region.visual` схема и резолюция.
- Зимен overlay в `paintTerrainChunk` (сняг по горни ръбове, преспи, улей по пътеки).
- „Зимни близнаци“ на обектите (снежни шапки по корона/покрив).
- Нощен син тинт + по-топли лампи.
- Паралакс снежинки (3 слоя).
- Следи от героя в снега (частично има footstep, но не и улей).

**Точки на включване (file:line)**
- `src/mapdoc.ts:79–91` — `visual?: { winter?: number; ... }`.
- `src/terrain.ts:619` (`paintTerrainChunk`) + `:673–681` (height) — зимен bake.
- `src/terrain.ts:489+` (`drawCastShadow` `:532`) — място за снежни шапки по обекти.
- `src/render/chunk-cache.ts:88–122` — cache init/bake; ключът трябва да включва зимния параметър, иначе замърсяване между региони.
- `src/render.ts:1137` (`setRegionContext`) — подаване на `winter` при влизане в регион.
- `src/editor/editor.ts:426` — поле за `winter` в UI.

**Нови файлове и данни**
- `src/render/winter.ts` — резолюция на `winter` (0..1) от регион/биом/час + bake helper.
- Разширение на `paintTerrainChunk` options (внимателно: кеш ключ).
- Опционално `public/terrain/snow-overlay.png` (или процедурно).

**GPU и FPS**
- Почти нула runtime разход: снегът е **изпечен в chunk** като съществуващите decals/shadows.
- Цената е при **bake** (при влизане в зона/преместване): +10–30 ms на chunk, маскира се от съществуващия chunk LRU.
- Паралакс снежинки: 3 слоя спрайтове, ~0.5–1 ms.

**Арт и tooling**
- Без нов арт за терена (процедурно по height); по избор 1 снежна текстура.
- Редакторът трябва да запазва `visual` (той прави `JSON.stringify(doc)` — `src/editor/editor.ts:54`, така че работи автоматично, ако полето е в `doc`).

**Тестове**
- Unit: `winter` резолюция (регион > биом > 0).
- Unit: `paintTerrainChunk` с `winter=1` не пипа вода и не излиза извън chunk.
- Unit: cache ключ включва `winter` (регресия срещу замърсяване).
- E2E: screenshot на snow зона преди/после; проверка, че пътеките остават видими.

**Рискове**
- **Кеш ключът е само `cx,cy`** — ако `winter` се промени по време на игра без инвалидация, целият регион ще покаже грешен сняг. Трябва explicit invalidate при смяна на региона.
- Пълната процедурна версия (всички обекти, покриви като равнина) иска метаданни — реално е седмица; **най-евтиният приемлив вариант е регионален overlay**.
- „Сняг, осветен като света“ при нас е трик: tint върху bake + lighting pass; нощният син тинт може да конфликтира с `regionGrade`.

**Разбивка на задачи** → V-04.1…V-04.6, ~14 ч (най-евтината приемлива: V-04.1…V-04.4 ≈ 10.5 ч, без паралакс снежинки).

---

### V-03 · Истински сенки (shadow proxies)

**Имаме**
- Изпечени сенки на декор: `drawCastShadow` — `src/terrain.ts:532` (фиксирано NW слънце, мек елипсов градиент).
- `map.height` (0..3) — `src/map.ts`; `bakeLight` — `src/mapdoc.ts:313`.
- Dynamic lighting pass: `gatherDynamicLights` — `src/render/lighting-pass.ts:100`.
- Дневен цикъл за посока на слънцето: `sim.daylight` / `dayLight` — `src/sim/sim.ts:495`, `src/sim/daynight.ts:9`.
- Мащаб на картата: `act1-world` 844×650, **3 621 обекта**, 431 юнита (измерено).

**Липсва**
- Height buffer на пиксел и 5-стъпков ray-march към слънцето.
- Метаданни за височина/равнина на всеки обект (FRONT/ROW/DEPTH).
- Сенки на юнитите (това е **R-04…R-06**, вече в опашката — `MASTER-QUEUE.md:94`, ~12 ч, иска `src/render.ts` + одобрение).
- Нощни/лунни сенки.
- Runtime слой за сенки (сега всичко е bake).

**Точки на включване (file:line)**
- `src/terrain.ts:532` — сегашните baked сенки; остават като fallback за tier 0.
- `src/render/lighting-pass.ts:100` — място за събиране на shadow proxies.
- `src/render.ts:921–930` — слой сенки под юнитите.
- `src/render.ts:1605` — ъпдейт на слънчевата посока от `sim.daylight`.
- `src/render.ts:1137` — регионален контрол (напр. „сенки изключени в crypt“).
- `src/render/chunk-cache.ts` — източник на изпечените текстури за height buffer (ако се прави пълната версия).

**Нови файлове и данни**
- `src/render/shadow-proxies.ts` — proxy metadata (ellipse + height) и runtime слой.
- `data/shadow-proxies.json` или разширение на object catalog (`public/objects/objects.json`).
- Опционално height-buffer render target (само tier 2).

**GPU и FPS**
- Най-скъпата техника. Cheapest: ellipsis proxy за видимите дървета/сгради + юнити = ~200–400 quad-а в изглед → 1–2 ms.
- Пълната версия: height buffer + 5-sample march на пиксел = още един pass; на телефон нереалистично.
- Задължителен tier gate: tier 2 пълно, tier 1 ellipsis, tier 0 baked.

**Арт и tooling**
- Метаданни за височина на обект тип (дърво/сграда/скала) — малка таблица, не нов арт.
- Проверка: сенките да не излизат извън `blocked`/водата.

**Тестове**
- Unit: proxy височина по тип; посока от `dayLight` (изток→запад, нощ → луна).
- Unit: сенките на юнитите не застъпват bake слоя при tier 0.
- E2E: screenshot в 3 часа от деня; FPS 60v60.
- Регресия: `tests/render-webgl-context.test.ts`, `tests/device-tier.test.ts`.

**Рискове**
- **Най-голям:** застъпване с R-04…R-06 (X-03). Ако се правят и двете, ще се дублира работа и ще има два свята на сенките. Първо решение: R-04…R-06 се разширяват, V-03 става тяхно продължение.
- Height buffer в Pixi 8 иска допълнителен render target и четене — скъпо и сложно.
- Фиксираното NW слънце е вградено в bake; динамичното слънце ще разсинхронизира baked и runtime сенките.

**Разбивка на задачи** → V-03.1…V-03.6, ~19 ч cheapest (без height-buffer), ~25 ч пълна.

---

## 3. Атомични задачи

> Всяка ≤4 ч. „render.ts?“ = дали задачата пипа `src/render.ts` (иска отделно одобрение по правилото от X-03).

### V-01 · Трева

| ID | Задача | Файлове | Ч | Зависи от | Gate | render.ts? |
|---|---|---|---|---|---|---|
| V-01.1 | Grass атлас (6–8 туфи) + manifest + проверка на размери | `public/grass/*`, `tools/make-grass.mjs`, `tools/check-atlases.mjs` | 2 | — | `check:repo`, размер <3 MB | не |
| V-01.2 | `grass-layer.ts`: геометрия на ленти + GLSL (wind/press), culling по viewport | `src/render/grass-layer.ts` | 3 | V-01.1 | `typecheck`, unit геометрия | не |
| V-01.3 | Свързване: `grassBack`/`grassFront` контейнери + uniforms в `draw()` | `src/render.ts` | 2 | V-01.2 | screenshot, FPS | **да** |
| V-01.4 | Натиск от всички юнити + пътека от footsteps + spring-back; плотност по tier | `src/render/grass-layer.ts`, `src/render.ts` | 2 | V-01.3 | FPS 60v60, mobile | **да** |
| V-01.5 | Shader warm-up (A-12) + WebGL fallback + reducedMotion | `src/render.ts`, `src/render/grass-layer.ts` | 1.5 | V-01.3 | `perf-60v60` stall брой | **да** |

### V-05 · Мъгла/лъчи

| ID | Задача | Файлове | Ч | Зависи от | Gate | render.ts? |
|---|---|---|---|---|---|---|
| V-05.1 | Включване на `updateAtmosphere` в draw loop + biome/region подаване | `src/render.ts` | 2 | — | screenshot, `typecheck` | **да** |
| V-05.2 | `atmosphere-layers.ts`: 2–3 паралакс мъгли + additive лъчи | `src/render/atmosphere-layers.ts` | 2.5 | V-05.1 | screenshot | не |
| V-05.3 | Дневен профил (`fogDensity`/`rayStrength` от `dayLight`) + `Region.visual` | `src/render/atmosphere-layers.ts`, `src/mapdoc.ts` | 2 | V-05.2 | unit резолюция | не |
| V-05.4 | Tier gate, reducedMotion, координация с `aesthetic-vfx`, тестове | `src/render.ts`, `src/render/atmosphere-layers.ts` | 1.5 | V-05.2 | E2E зора, FPS | **да** |

### V-02 · Вода

| ID | Задача | Файлове | Ч | Зависи от | Gate | render.ts? |
|---|---|---|---|---|---|---|
| V-02.1 | Водна маска (per-tile canvas→Texture) + извличане на водни тела | `src/render/water-mirror.ts` | 3 | — | unit маска | не |
| V-02.2 | Mirror RenderTexture (половин рез.) за статичен декор + clip + falloff | `src/render/water-mirror.ts` | 4 | V-02.1 | screenshot, FPS | не |
| V-02.3 | Вълнов shader с цели тексели + брегова мекота + mobile clip | `src/render/water-mirror.ts` | 3 | V-02.2 | screenshot | не |
| V-02.4 | Юнити в отражението (долна линия, втори малък target) | `src/render/water-mirror.ts` | 3 | V-02.2 | screenshot | не |
| V-02.5 | Рипъл от вода/дъжд/риба (pool) + свързване в `draw()` | `src/render/water-mirror.ts`, `src/render.ts` | 2 | V-02.3, V-01.4 | E2E, FPS | **да** |

### V-04 · Зима

| ID | Задача | Файлове | Ч | Зависи от | Gate | render.ts? |
|---|---|---|---|---|---|---|
| V-04.1 | `Region.visual` схема + резолюция + поле в редактора | `src/mapdoc.ts`, `src/editor/editor.ts` | 2 | — | unit, `typecheck` | не |
| V-04.2 | Зимен bake в `paintTerrainChunk` (ръбове/преспи) + cache ключ | `src/terrain.ts`, `src/render/chunk-cache.ts` | 3 | V-04.1 | unit bake, регресия кеш | не |
| V-04.3 | Снежни шапки по обекти (корона/покрив) от alpha top rows | `src/terrain.ts` | 3 | V-04.2 | screenshot | не |
| V-04.4 | Пътеки-улей + дълбочина + нощен син тинт | `src/terrain.ts`, `src/render/chunk-cache.ts` | 2.5 | V-04.2 | screenshot ден/нощ | не |
| V-04.5 | Паралакс снежинки (3 слоя) + следи от героя | `src/render/winter.ts`, `src/render.ts` | 2 | V-04.2 | FPS, screenshot | **да** |
| V-04.6 | Тестове: резолюция, кеш инвалидация, вода не се заснежава | `tests/` | 1.5 | V-04.2 | `vitest` | не |

### V-03 · Сенки

| ID | Задача | Файлове | Ч | Зависи от | Gate | render.ts? |
|---|---|---|---|---|---|---|
| V-03.1 | Proxy метаданни по тип обект (височина/елипса) | `data/shadow-proxies.json`, `src/render/shadow-proxies.ts` | 3 | — | unit | не |
| V-03.2 | Runtime ellipse слой за видимите дървета/сгради + слънчева посока | `src/render/shadow-proxies.ts` | 4 | V-03.1 | screenshot 3 часа | не |
| V-03.3 | Сенки на юнитите (кръг+височина, луна нощем) — сливане с R-04…R-06 | `src/render/shadow-proxies.ts` | 4 | V-03.2 | FPS 60v60 | не |
| V-03.4 | Височинен buffer + 5-sample ray-march (само tier 2) | `src/render/shadow-proxies.ts` | 3 | V-03.3 | screenshot, FPS | не |
| V-03.5 | Tier gate, нощен режим, координация с baked сенки | `src/render.ts`, `src/render/shadow-proxies.ts` | 3 | V-03.3 | E2E, FPS | **да** |
| V-03.6 | Тестове + регресия срещу `drawCastShadow` | `tests/` | 2 | V-03.4 | `vitest` | не |

> V-03.4 е „пълната“ версия. Cheapest acceptable = V-03.1…V-03.3 + V-03.5/6 без height buffer.

---

## 4. Граф на зависимости и препоръчан ред

```
V-04.1 ─ V-04.2 ─┬─ V-04.3
                 ├─ V-04.4
                 ├─ V-04.5
                 └─ V-04.6

V-05.1 ─ V-05.2 ─┬─ V-05.3
                 └─ V-05.4

V-01.1 ─ V-01.2 ─ V-01.3 ─┬─ V-01.4 ── V-02.5
                          └─ V-01.5

V-02.1 ─ V-02.2 ─┬─ V-02.3 ── V-02.5
                 └─ V-02.4

V-03.1 ─ V-03.2 ─ V-03.3 ─┬─ V-03.4 ─ V-03.6
                          └─ V-03.5
```

**Препоръчан ред (съгласуван с плана, но с мяна на V-04/V-05):**

1. **V-05** (8 ч) — независима, най-добра възвръщаемост, не пипа нищо чуждо освен `render.ts` hook.
2. **V-04** (14 ч) — независима, почти без runtime разход; иска само `mapdoc` + `terrain` + cache ключ.
3. **V-01** (10.5 ч) — първият нов Mesh; прави инфраструктурата за ленти/uniforms.
4. **V-02** (15 ч) — зависи от V-01.4 (пътека/стъпки) и от същия слой-ред.
5. **V-03** (19–25 ч) — последна; първо се решава съдбата на R-04…R-06.

> Забележка: планът казва V-01 преди V-05. Аз предлагам V-05/V-04 първи, защото дават ефект за ~22 ч общо и **не** въвеждат нов shader program (нула A-12 риск), докато V-01 е първият Mesh в проекта.

---

## 5. Часове и агент-дни

| Техника | Cheapest acceptable | Пълна версия |
|---|---|---|
| V-01 Трева | 10.5 ч | 10.5 ч |
| V-05 Мъгла/лъчи | 8 ч | 8 ч |
| V-02 Вода | 11 ч (без юнити в отражението) | 15 ч |
| V-04 Зима | 10.5 ч (без паралакс снежинки) | 14 ч |
| V-03 Сенки | 19 ч (без height buffer) | 25 ч |
| **Общо** | **59 ч** | **72.5 ч** |

- Агент-ден = 8 ч чиста работа → **cheapest ≈ 7.4 агент-дни**, пълна ≈ **9.1 агент-дни**.
- С буфер за review/интеграция (+25%) → **~9–11.5 агент-дни**; планът казва „~2 седмици“ за всичките пет, което е консистентно.
- V-01 + V-05 = 18.5 ч ≈ **2.3 агент-дни** и дават ~80% от визуалния ефект (съгласно плана).

---

## 6. Реални отворени въпроси

1. **Y-sort:** приемаме ли два контейнера (`grassBack`/`grassFront`) вместо `sortableChildren` на `this.world`? Последното ще сортира стотици деца всяко кадро и ще удари FPS.
2. **V-03 vs R-04…R-06:** сливаме ли ги (R-04…R-06 стават част от V-03), или V-03 остава отделна и R-04…R-06 се правят първи? Дублиране на сенките е реален риск.
3. **Вода на телефон:** приемаме ли, че tier 1/0 **няма** отражение (само вълни-тинт)? Ако не — V-02 става 2 пъти по-скъпа.
4. **Зимен кеш:** при смяна на `winter` по средата на игра — инвалидираме целия chunk LRU (скъпо, но просто) или правим runtime overlay (по-скъпо за GPU, по-евтино за CPU)?
5. **WebGPU:** гарантираме ли WebGL (force), или пишем WGSL за новите Mesh/Shader слоеве? Сега `app.init` е без `preference` → WebGL, но това не е договор.
6. **Регионален `visual`:** добавяме ли го като свободно поле без version bump (migrate/validate го позволяват), или вдигаме `version` за яснота? Редакторът го запазва автоматично.
7. **Бюджет на арт:** grass атласът и евентуалните snow/noise текстури трябва да са под 3 MB (`tools/check-repo.mjs:17`). Процедурни текстури предпочитаме, за да не расте репото.
8. **Двойна мъгла:** `aesthetic-vfx` вече има haze; V-05 трябва да го намали или изключи по регион, иначе сцената става непроницаема.

---

## 7. Най-рисков елемент

**V-02 вода-огледало** — единствената техника, която иска втори render pass върху цялата видима сцена и `RenderTexture`, каквито в проекта няма. На телефон това е директна заплаха за FPS и за VRAM бюджета (160 MB), а „обект по собствената му долна линия“ иска per-object метаданни, които днес липсват.

## 8. Първи три задачи

1. **V-05.1** — включване на мъртвия `updateAtmosphere` в draw loop (2 ч, нула нов shader, веднага видим ефект).
2. **V-04.1** — `Region.visual` схема + резолюция (2 ч, отключва цялата зима и после `fogDensity` за V-05).
3. **V-01.1** — grass атлас + manifest (2 ч, независима, отключва V-01.2).
