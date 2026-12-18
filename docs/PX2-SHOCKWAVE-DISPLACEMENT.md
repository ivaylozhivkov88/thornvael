# PX2 — Shockwave + Displacement (VFX надстройка 2)

- Задача / claim: `PX2` в `docs/AGENT-QUEUE.md`, DeepSeek, 2026-12-18 22:58 Sofia
- Код commit: `b9b9052d` (feat(px2): shockwave + displacement at Meteor/explosions/ground strikes, quality-gated)
- Motion brief: при удар/експлозия/земен удар от контактната точка тръгва тънък вълнов фронт; въздушният VFX слой (искри/пламъци/прахообразни частици/flash) се пречупва радиално назад-напред по оста на вълната; фронтът расте бързо и избледнява за <0.75 s; земният слой остава стабилен (без филтър); при Meteor вълната тръгва точно в момента на impact, не при cast.
- Точки: origin = impact точката на ефекта (Meteor target, Fireball hit, Fire Nova/Frost Nova център, Earth nova/ground strike център); target/impact/ground contact = една и съща точка в световни пиксели; пътуване = 0 (мигновен вълнов фронт от контактната точка навън).
- Слоеве: само PX1 `airLayer` (VFX слой); филтърна верига `[AdvancedBloom (PX1), ...ShockwaveFilter, DisplacementFilter]`; `groundLayer` и теренът не се филтрират.
- Ground реакция: вълната се задейства от земни/експлозивни събития (Meteor impact, Fireball impact, Fire Nova, Frost Nova, Earth nova `type 5 / el 4` ground strike, публичен `triggerGroundStrike`), но рисуваната ground реакция остава съществуващата (кратер/пръстени/прах) — PX2 не добавя нов арт.
- Seed: филтрите са детерминирани по време и позиция; частиците около тях продължават да ползват съществуващия `Math.random()` (без промяна на seed политиката на VFX).
- Бюджет: `MAX_SHOCKWAVES = 4` (High 4, Medium 2, Low 0); един `DisplacementFilter` + 128×128 процедурна карта; нула нови алокации на кадър в update цикъла; филтрите се премахват веднага щом изтекат.

## Качество

| Тир | Поведение |
|---|---|
| Low (0) | PX2 изключен: `airLayer.filters = null` (и PX1 bloom е off), trigger-ите се игнорират, активните вълни се чистят при превключване |
| Medium (1) | включен: amplitude ×0.55, displacement ×0.5, max 2 едновременни вълни; PX1 bloom с намалени параметри |
| High (2) | пълен: amplitude ×1, displacement ×1, max 4 вълни; PX1 bloom пълен |

## Реализация

- `src/vfx.ts`:
  - `shockwaveTuningForQuality(q)` (export) — таблицата Low/Med/High.
  - Пул `shockwaves[4]` (`ShockwaveFilter`, `resolution = 1` за логически screen px) + lazy `import('pixi-filters')` (същата document guard архитектура като PX1 `0d2239d7`); `disposed` guard срещу pending import след destroy.
  - `DisplacementFilter` + `Sprite` (alpha 0, само за world transform/map) с процедурна радиална пръстенова displacement карта (RG = посока навън, неутрално 0.5), създадена в `init()` при наличен `document`.
  - `triggerShockwave(x, y, radiusPx, energy, duration)` и `triggerGroundStrike(gx, gy, radTiles)`; автоматични trigger-и: Meteor impact (веднъж на cast чрез нов `impacted` флаг — поправя и multi-trigger при бавен кадър), `triggerFireballImpact`, `triggerFrostNova`, `triggerFireNova`, Earth nova `type 5 / el 4` в `observeFx`.
  - `updateShockwaves(dt)` във `updateAndDraw`; `filterArea` = видимата камера в локални world px, така `filter.centerX/Y = x*zoom - camX/camY` е 1:1 с екранните пиксели; `refreshAirFilters()` държи PX1 bloom + активните PX2 филтри в една верига.
- `src/main.ts`: debug hook `__game.vfx()` (връща `renderer.vfx`) за live Playwright проверка/бъдещи VFX тестове; без gameplay промяна.
- `tests/px2-shockwave-displacement.test.ts`: 7 теста (tier таблица, Low off, High верига + премахване след duration, Meteor точно 1 вълна на cast, Medium reduced/cap, explosion/earth triggers + pool cap, Low↔High превключване).

## Доказателство

- Build/live: production `vite build` + `vite preview` на `b9b9052d` (преди rebase върху `0d2239d7`: `1738366b`, идентично съдържание на PX2).
- Live лог от новия build (Playwright, 1280×800, graphicsMode high):
  - pre-trigger: `{"q":2,"bloom":true,"shock":[true,true,true,true],"disp":true}`
  - live-low (чрез `vfx.setQuality(0)` + FireNova): `{"filters":null,"active":0}`
  - live-medium (`setQuality(1)` + FireNova): `{"filters":["e","e","Bn"],"amplitude":2.704385757446289,"dispOn":true}`
  - page errors: `[]`
- Снимки (кадри от Playwright видеото на живия preview build, `docs/screenshots/`):
  - `px2-live-shockwave.png` — FireNova/Fireball burst около героя в мисия (High, филтърната верига активна)
  - `px2-live-shockwave-2.png` — експлозивен момент от същия run
- Overlay 50% срещу концепт: НЕ е правен — за PX2 няма предоставен концепт от Ивайло (правилото на скила казва концептът да е негов); използван е motion brief по-горе, без да се измисля арт.

## Предавателна карта

| Критерий | Статус |
|---|---|
| Shockwave филтър при Meteor impact | built (unit + live filter chain) |
| Shockwave при експлозии (Fireball/Fire Nova/Frost Nova) | built (unit + live trigger) |
| Shockwave при земни удари (Earth nova / `triggerGroundStrike`) | built (unit) |
| Displacement рефракция върху VFX air слоя | built (live `dispFilter.enabled = true`, `scale.x > 0` в Medium; High аналогично) |
| Качество Low / Medium / High | built (unit + live Low/Medium probe; High pre-trigger) |
| PX1 bloom запазен в същата верига | built (unit + live) |
| Живи скрийншоти от нов build | built (`docs/screenshots/px2-live-shockwave*.png`) |
| Overlay 50% срещу концепт | not assessed (няма концепт от Ивайло) |
| Реален телефон / performance профил | not assessed (само headless SwiftShader) |
| CI + Deploy на един HEAD | built: CI `50393469227` success + Deploy `50393468855` success на `b9b9052d` |

Not yet played by a person: не — живият playtest е автоматизиран Playwright preview; човек не е играл новия build.

## Честни остатъци

- Ефектът е филтър върху VFX `airLayer` само (както е задачата „върху VFX слоя от PX1“); теренът/героите не се пречупват — ако Ивайло иска по-силно усещане за удар върху целия свят, следваща стъпка е филтър върху `world` контейнера (отделно решение, извън PX2 обхвата).
- В headless SwiftShader кадрите са ~5–15 fps и dt се clamp-ва на 0.1 s, затова wall-clock времето на видеото не съвпада 1:1 с VFX времето; снимките са избрани от реални кадри на записа, не са ръчно композирани.
- Displacement картата е процедурна (128×128), без собствен арт; при желание за по-богат flipbook/erosion е PX3/PX4.

## Една конкретна следваща корекция

`triggerShockwave` да получава и school-специфичен цвят/brightness (напр. ледено синьо за Frost Nova, зелено за Earth strike) през `ShockwaveFilter.brightness`/displacement сила, за да се чете стихията и по вълната, не само по частиците.
