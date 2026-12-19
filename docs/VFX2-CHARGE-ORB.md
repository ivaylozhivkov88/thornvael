# VFX2 — thornvael-vfx пилот: charge orb / aura

- Задача / claim: `VFX2`, Ember, 2026-12-19 19:07 Sofia
- Motion brief: тъмна сфера се събира при ръката на кастъра (charge, 700 ms) — тъмният център остава тъмен и защитен, вътрешни разрези се въртят бавно през ядрото, разкъсаната обвивка (back/front клетки с пролуки) пулсира само по ръба; при release (500 ms) обвивката се разрязва навън и се разпада по шумов праг, ядрото охлажда, от краката тръгва земен пръстен с прах, локален flash ≤2 кадъра. Окото води ръба на сферата, после разрязването и земния пръстен. Героят/лицето остават четими: сферата стои до ръката (+14/−18 px от центъра на плочката), не пред лицето.
- Точки: origin = ръка на героя (caster tile center +14 px x, −18 px y); ground contact = краката на кастъра (tile center +14 px y); target не се използва (self-charge ефект).
- Концепт: **липсва файл в repo-то** (`docs/skills/thornvael-vfx/` — 0 изображения, както при VFX1). Не е теглен/генериран нов арт. Overlay 50% срещу концепт е honest `not assessed`.

## Слоеве (роли от `CHARGE_ORB_EFFECT.layers`, 7 ≤ maxLayers 7)

- `ground` normal — елипсов пръстен при краката (8→42 px) + 4 прахови puff-а с erosion праг; започва при release (700–1200 ms).
- `back` normal — задна обвивка: 12 rim клетки зад ядрото, seeded пролуки (noise ≤0.45 не се рисува).
- `pigment` normal — защитена тъмна сърцевина (`0x14082e`, дълбоката `0x050310`), охлаждане до `0x0a0618`; erosion праг по време на release; вътрешни разрези (3 тъмни линии, бавно противоположно въртене).
- `highlight` additive — само по външния ръб на предните клетки (пулсираща лилава), никога върху центъра.
- `front` normal — предна обвивка с различна фаза/пролуки от задната.
- `fragments` additive — 8 парчета при release със закъснение, гравитация и шумова смърт.
- `flash` additive — локален при hand точката, радиус 16, alpha ≤0.7, 30 ms (≤2 кадъра @60fps) + втори импулс 17–30 ms.

Разминати часовници: разрези 0.0035 rad/ms, rim пулс с клетъчна фаза, парчета/прах със закъснения след release.

## Бюджет и настройки

- Слоеве 7 / частици ≤28 (12 rim + 8 парчета + 4 прах + разрези) / flash ≤2 кадъра, alpha ≤0.7; пул 2 едновременни орба, op pool 220 без алокации в update; процедурни Graphics форми — 0 нови арт файла.
- Seed: `2` (`CHARGE_ORB_EFFECT.seed`); същият seed + точка = идентични ops (guard тест).
- Намаляване: `setReducedFlash` маха flash-а; `setReducedMotion` маха flash + по-малко rim/парчета/прах; Medium = редуциран; Low = изключен (trigger връща false, съществуващите spell VFX остават).

## Свързване в живата игра

- `src/fx/charge-orb-vfx.ts` — данни (`CHARGE_ORB_EFFECT`) + чист runtime `ChargeOrbRuntime` (seed, пул, erosion, слоеве, flash), без pixi импорт.
- `src/vfx.ts` — `VfxSystem.chargeOrbVfx`, три role graphics (`orbGroundGfx` в groundLayer, `orbMassGfx`/`orbAddGfx` в airLayer), `triggerChargeOrb()`, forwarding на quality/reduced настройките; в `observeFx` при реален cast на self-buff магии (Meditation sid 23, Time Warp sid 31 — `CHARGE_ORB_SPELLS`) ефектът тръгва от центъра на кастъра.
- `tests/charge-orb-vfx.test.ts` — 8 guard теста.

## Доказателство

- Жива игра: пресен build `main-Do-7CmxT`, Playwright Chromium 1280×800, директен mission старт (методът на VFX1: `?mission=act1-world&campaign=m01-blood-at-the-ford&hero=mage,m,medium&playtest=1&quality=2`), mage герой; orb тригерна през `__game.vfx().triggerChargeOrb(...)` debug пътя (същият клас на harness като PX2/PX5 пробите) на позиция в ръката на героя. 0 page грешки.
  - `docs/screenshots/vfx2-charge-early.png` — charge фаза: тъмна сърцевина с разрези, лилави rim клетки с пролуки, глава/лице на героя четими над сферата.
  - `docs/screenshots/vfx2-burst1.png` — втори орб (re-arm), същата фаза — четимост на обвивката с пролуки.
  - Release фазата не е замразена в headless кадър (fps в SwiftShader прескача 700/500 ms фазите между кадрите); разрязването/flash/erosion са доказани детерминистично с guard тестове на фиксирани възрасти.
- Overlay 50% срещу концепта: `not assessed` (няма концепт файл в repo).

## Предавателна карта — VFX2 (GS1)

- Задача / claim: VFX2, Ember, 2026-12-19 19:07 Sofia
- Commit: виж DONE реда в регистъра; CI/Deploy — на същия HEAD след push

| Критерий | Статус | Доказателство / бележка |
|---|---|---|
| Charge при ръката, тъмен център защитен | built | `vfx2-charge-early.png`; guard тест (luma <70 на центъра) |
| Glow само по ръба | built | highlight additive само на външни rim клетки; guard тест (разстояние > core) |
| Разкъсана обвивка back/front с пролуки | built | guard тест (клетки < максимум); кадри горе |
| Вътрешни разрези | built | 3 въртящи се тъмни линии през ядрото (guard + кадри) |
| Release с разрязване + erosion вместо fade | built | guard тестове на фиксирани възрасти (release 700–1200 ms); жив release кадър — not assessed (headless fps) |
| Ground ring + прах от краката при release | built | guard тест (ground само след 700 ms) |
| Flash локален ≤2 кадъра + настройка намаляване | built | guard тест; `setReducedFlash/Motion` forward в `VfxSystem` |
| Hero/лице четими по време на заряда | built | кадри: главата над сферата, пролуки в обвивката |
| Seed и повторяемост | built | seed 2; guard тест за идентичност |
| Жив скрийншот от живата игра | built | `vfx2-charge-early.png`, `vfx2-burst1.png`; 0 page грешки |
| Overlay 50% срещу концепт | not assessed | няма концепт изображение в repo (като VFX1) |
| Реален телефон / performance профил | not assessed | само headless SwiftShader |
| Нов арт | built (няма) | само процедурни Graphics форми; 0 нови арт файла |

Not yet played by a person: не — никой човек не е играл новия build; живата проверка е автоматизиран Playwright срещу пресен билд.

## Следваща една конкретна корекция

Charge-ът е 700 ms, но в истински бой Meditation/Time Warp се кастват за миг — вържи продължителността на заряда към реалния cast clock на заклинанието (като VFX1 границата с projectile скоростта), за да не „вися“ сферата по-дълго от каста.

## Честни остатъци

- Overlay срещу концепт на Ивайло не е правен — няма концепт файл; концептът се прави от Ивайло.
- Жив release кадър не е уловен (headless fps); release/flash/erosion са тест-доказани, не кадър-доказани.
- Закачени са само mage self магиите (23/31); другите школи/кастове не са пипани.
- Aura вариантът като отделен постоянен ефект около героя не е направен — пилотът е charge orb с torn shell при release (по реда charge orb/aura: обвивката е aura-стил разкъсана, но не и постоянна аура).
