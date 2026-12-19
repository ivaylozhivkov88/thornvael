# VFX3 — thornvael-vfx пилот: ground blast

- Задача / claim: `VFX3`, Ember, 2026-12-19 20:04 Sofia
- Motion brief: при контактната точка на земята нисък елипсов пръстен тръгва навън от краката/точката на удара; 7 прахови puff-а се издигат ниско със собствена скорост/шум и умират по шумов праг (erosion, не равномерно fade); искри и парчета излитат със закъснение и гравитация; локален flash ≤2 кадъра при удара. Земята се вижда през пролуките между puff-овете. Окото води пръстена навън, после праха.
- Точки: ground contact = точката на удара (impact point); няма origin→target ос — ефектът е земен, не проектил.
- Концепт: **липсва файл в repo-то** (като VFX1/VFX2). Overlay 50% срещу концепт е honest `not assessed`.

## Слоеве (роли от `GROUND_BLAST_EFFECT.layers`, 4 ≤ maxLayers 4)

- `ground` normal — нисък елипсов пръстен (8→48 px, ry 0.32×) + кратко светло петно по плочките; започва в impact (0 ms).
- `pigment` normal — 7 прахови puff-а (всеки с под-клетка, seeded ъгъл/скорост/шум), ниско издигане, смърт по шумов праг (erosion).
- `fragments` additive — 10 искри (нагоре веер, гравитация, staggered старт) + 5 парчета streaks.
- `flash` additive — локален при контактната точка (радиус 18, alpha ≤0.7, 30 ms = ≤2 кадъра @60fps) + втори offset импулс.

Разминати часовници: puff-ове със закъснение 0–90 ms, искри 0–40 ms, парчета 20–90 ms, всеки със собствен живот и шум.

## Бюджет и настройки

- Слоеве 4 / частици ≤22+подклетки (7 puff ×2 + 10 искри + 5 парчета = 29 ops) / flash ≤2 кадъра alpha ≤0.7; пул 4 едновременни взрива, op pool 200 без алокации в update; процедурни Graphics форми — 0 нови арт файла.
- Seed: `3`; същият seed + точка = идентични ops (guard тест).
- Намаляване: `setReducedFlash` маха flash-а; `setReducedMotion` маха flash + по-малко puff-ове/искри; Medium = редуциран; Low = изключен (trigger връща false).

## Свързване в живата игра

- `src/fx/ground-blast-vfx.ts` — данни (`GROUND_BLAST_EFFECT`) + чист runtime `GroundBlastRuntime`.
- `src/vfx.ts` — `VfxSystem.groundBlastVfx`, два role graphics (`blastGroundGfx`, `blastAddGfx`), `triggerGroundBlast()`; в `observeFx`: Fireball (sid 1) impact точката пуска и ground blast заедно със съществуващия fireball impact; type 5 огнени area събития също пускат ground blast на контактната точка. Quality/reduced forwarding като VFX1/VFX2.
- `tests/ground-blast-vfx.test.ts` — 8 guard теста.

## Доказателство

- Жива игра: пресен билд, Playwright Chromium 1280×800, директен mission старт с mage и `quality=2` (методът на VFX1/VFX2); blast тригерна през `__game.vfx().triggerGroundBlast(...)` на точка 5 плочки източно от героя (debug път, както PX2/PX5 пробите). 0 page грешки.
  - `docs/screenshots/vfx3-burst1.png` — ранен кадър: пръстен + тъмен прахов куп на контактната точка, земя видима през пролуките.
  - `docs/screenshots/vfx3-burst4.png` — по-късен кадър: пръстенът спокоен, прахът ерозирал частта си (по-малко puff-ове).
  - Първоначалният кадър преди настройка показа пръстен твърде голям и прах невидим на терена — след настройката (пръстен 8+40p, puff-ове 7–13 px по-тъмни) ефектът се чете. Искрите са фини в статичен кадър (тест-доказани).
- Overlay 50% срещу концепта: `not assessed` (няма концепт файл в repo).

## Предавателна карта — VFX3 (GS1)

- Задача / claim: VFX3, Ember, 2026-12-19 20:04 Sofia
- Commit: виж DONE реда в регистъра; CI/Deploy — на същия HEAD след push

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| Нисък прахов пръстен от контактната точка | built | guard тест (ring расте, ry < 0.5×rx); `vfx3-burst1.png` |
| 5–9 димни puff-а с erosion вместо fade | built | 7 puff-а; guard тест (брой пада късно, alpha константна); кадри |
| Искри/парчета | built | guard тест; фини в статичен кадър |
| Локален flash ≤2 кадъра + настройка намаляване | built | guard тест; `setReducedFlash/Motion` |
| Земята се вижда през пролуката | built | кадри: пръстенът е тънък, puff-овете са разделени, теренът прозира |
| Seed и повторяемост | built | seed 3; guard тест за идентичност |
| Жив скрийншот от живата игра | built | `vfx3-burst1.png`, `vfx3-burst4.png`; 0 page грешки |
| Overlay 50% срещу концепт | not assessed | няма концепт файл в repo |
| Реален телефон / performance профил | not assessed | само headless SwiftShader |
| Нов арт | built (няма) | само процедурни Graphics форми |

Not yet played by a person: не — автоматизиран Playwright срещу пресен билд; никой човек не е играл този build.

## Следваща една конкретна корекция

Праховите puff-ове на светъл терен все още се сливат с фона: дай им по-тъмен пигмент тон или мек ръб (втори цвят по контура), за да се четат и на сняг/пясък, не само на кал.

## Честни остатъци

- Overlay срещу концепт на Ивайло не е правен — няма концепт файл.
- Искри/парчета са фини в статични кадри (headless fps); доказани са с тестове, не с кадър.
- Закачени са Fireball impact и огнени area събития; Meteor/Blizzard/Acid имат собствени ground ефекти и не са пипани.
