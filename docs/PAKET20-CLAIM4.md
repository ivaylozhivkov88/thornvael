# Пакет 20 — Claim 4: Act 1 врагове (задачи 010–019 walk, 025–028 attack/death/hurt) + 4 наемника walk — вкарване в играта

Дата: 2026-12-25 · Branch: `feat/paket20-claim4` (от `origin/main` @ `a3d270f9`, worktree `D:\ROM 2 clone\_wt-p20c4`) · **Без push.**

Оригинали: `D:\downloads\_paket20-orig\` (не са местени/трити/копирани в repo-то). Решения на Ивайло от 25.12 00:32–00:34 (`docs/MUSE-CORRECTIONS.md`): програмно изместване на базова линия при връзване, артът не се пипа; малки closure скокове се приемат; моделите точно както са дадени.

## 1. Обработени листове (44 WebP + 2 manifest-а)

Всички 44 листа са key-нати през `tools/paket19-keying.mjs` (`keyPixels`: `threshold 0.015`, `deep 0.10`, `depth 3`; точно `#FF00FF` → alpha 0, fringe/deep un-premultiply, без прерисуване/мащаб/ерозия) и компресирани само на финалния alpha резултат: WebP lossy цвят, `alphaQuality: 100` (lossless alpha), `effort: 6`, `preset: 'picture'`, **q92** за всички 44 (нито един не надхвърля 3 MiB). Скрипт: `tools/paket20-c4-build.mjs`.

| Група | Задачи | Брой | Клетка / грид | Размер на лист | Файлове в `public/art/paket20/` |
|---|---|---:|---|---|---|
| Act 1 врагове walk | 010–017 | 16 | 256 px, 8×16 (16 посоки × 8 кадъра) | 2048×4096 | `enemy-<family>-walk.webp` |
| Act 1 врагове attack/death/hurt | 025–028 | 24 | 256 px, 4×16 / 4×16 / 2×16 | 1024×4096 / 1024×4096 / 512×4096 | `enemy-<family>-{attack,death,hurt}.webp` |
| Наемници walk | 018–019 | 4 | 256 px, 8×16 | 2048×4096 | `merc-{bram-tolliver,sella-marrow,odo-fenwick,marta-quill}-walk.webp` |
| **Общо** | | **44** | | | **32.09 MiB общо** |

- **Alpha lossless:** `alphaLossless=true` за всички 44 листа (alpha след decode = alpha след keying, байт по байт).
- **0 розови пиксела:** `pink (m>0.35) = 0` и `strongPink (m>0.55) = 0` за всички 44; max magenta score 0.345 (imp hurt — червената кожа на imp дава висок score, но под прага 0.35; 0 пиксела над прага). Останалите max са 0.035–0.153.
- **0 overflow:** минимален margin 8 px навсякъде (0 клетки с margin < 8, 0 edge-touch), 0 празни клетки.
- **Посоки:** walk и merc листовете са в реда на пакет 19 (ред 0 = S, 1 = SSW … 15 = SSE, `ccw`); attack/death/hurt листовете (025–028) са в реда на задачата (ред 0 = S, 1 = SSE … 15 = SSW = DIR16 sector index, `cw`). Манифестът пази `directionOrder` на всеки клип; runtime редът е `(16 − sector) % 16` за `ccw` и `sector` за `cw`.
- **Кадри/време:** walk 8 кадъра × 2 ticks (loop, 0.64 s); attack 4 × 2 ticks; hurt 2 × 2 ticks; death 4 × 3 ticks (clamp на последния кадър). Същото като босовете от Claim 3.

### Пълна таблица (размер, качество, native база, shift)

| Файл | Зад. | Размер px | MiB | q | Native база (min–max, mode) | Anchor | Shift | Ефективна база |
|---|---|---:|---:|---:|---|---:|---:|---:|
| `enemy-briar-hound-walk.webp` | 010 | 2048×4096 | 0.78 | 92 | 242–244 (244) | 244 | 0 | 244 |
| `enemy-briar-hound-attack.webp` | 025 | 1024×4096 | 0.72 | 92 | 237–239 (239) | 239 | **+5** | 244 |
| `enemy-briar-hound-death.webp` | 025 | 1024×4096 | 0.43 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-briar-hound-hurt.webp` | 025 | 512×4096 | 0.32 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-thorn-boar-walk.webp` | 010 | 2048×4096 | 1.09 | 92 | 243–244 (244) | 244 | 0 | 244 |
| `enemy-thorn-boar-attack.webp` | 025 | 1024×4096 | 0.68 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-thorn-boar-death.webp` | 025 | 1024×4096 | 0.49 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-thorn-boar-hurt.webp` | 025 | 512×4096 | 0.33 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-gnoll-walk.webp` | 011 | 2048×4096 | 0.96 | 92 | 242–244 (244) | 244 | 0 | 244 |
| `enemy-gnoll-attack.webp` | 026 | 1024×4096 | 0.63 | 92 | 246–247 (247) | 247 | **−3** | 244 |
| `enemy-gnoll-death.webp` | 026 | 1024×4096 | 0.44 | 92 | 246–247 (247) | 247 | **−3** | 244 |
| `enemy-gnoll-hurt.webp` | 026 | 512×4096 | 0.33 | 92 | 245–247 (247) | 247 | **−3** | 244 |
| `enemy-imp-walk.webp` | 011 | 2048×4096 | 1.00 | 92 | 222–236 (mode 232, **bob**) | **236** | 0 | 236 (ground line) |
| `enemy-imp-attack.webp` | 026 | 1024×4096 | 0.77 | 92 | 246–247 (247) | 247 | **−11** | 236 |
| `enemy-imp-death.webp` | 026 | 1024×4096 | 0.71 | 92 | 246–247 (247) | 247 | **−11** | 236 |
| `enemy-imp-hurt.webp` | 026 | 512×4096 | 0.41 | 92 | 245–247 (247) | 247 | **−11** | 236 |
| `enemy-skeleton-walk.webp` | 012 | 2048×4096 | 0.95 | 92 | 242–244 (244) | 244 | 0 | 244 |
| `enemy-skeleton-attack.webp` | 027 | 1024×4096 | 0.34 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-skeleton-death.webp` | 027 | 1024×4096 | 0.34 | 92 | 238–239 (239) | 239 | **+5** | 244 |
| `enemy-skeleton-hurt.webp` | 027 | 512×4096 | 0.16 | 92 | 239–239 (239) | 239 | **+5** | 244 |
| `enemy-zombie-walk.webp` | 012 | 2048×4096 | 0.83 | 92 | 243–244 (244) | 244 | 0 | 244 |
| `enemy-zombie-attack.webp` | 027 | 1024×4096 | 0.42 | 92 | 239–239 (239) | 239 | **+5** | 244 |
| `enemy-zombie-death.webp` | 027 | 1024×4096 | 0.38 | 92 | 239–239 (239) | 239 | **+5** | 244 |
| `enemy-zombie-hurt.webp` | 027 | 512×4096 | 0.21 | 92 | 239–239 (239) | 239 | **+5** | 244 |
| `enemy-cinderling-walk.webp` | 013 | 2048×4096 | 1.33 | 92 | 230–239 (**bob 0/5/9/5**) | **239** | 0 | 239 (ground line) |
| `enemy-cinderling-attack.webp` | 028 | 1024×4096 | 0.54 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-cinderling-death.webp` | 028 | 1024×4096 | 0.36 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-cinderling-hurt.webp` | 028 | 512×4096 | 0.21 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-spore-matron-walk.webp` | 013 | 2048×4096 | 1.27 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-spore-matron-attack.webp` | 028 | 1024×4096 | 0.57 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-spore-matron-death.webp` | 028 | 1024×4096 | 0.48 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-spore-matron-hurt.webp` | 028 | 512×4096 | 0.26 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-claw-viper-walk.webp` | 014 | 2048×4096 | 1.00 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-gloom-stag-walk.webp` | 014 | 2048×4096 | 1.21 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-fallen-shaman-walk.webp` | 015 | 2048×4096 | 1.38 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-quill-fiend-walk.webp` | 015 | 2048×4096 | 2.02 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-pale-burrower-walk.webp` | 016 | 2048×4096 | 1.03 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-rootbound-walk.webp` | 016 | 2048×4096 | 1.19 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-husk-knight-walk.webp` | 017 | 2048×4096 | 1.02 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `enemy-mire-wisp-walk.webp` | 017 | 2048×4096 | 0.82 | 92 | 230–239 (**bob 0/5/9/5**) | **239** | 0 | 239 (ground line) |
| `merc-bram-tolliver-walk.webp` | 018 | 2048×4096 | 0.90 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `merc-sella-marrow-walk.webp` | 018 | 2048×4096 | 1.00 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `merc-odo-fenwick-walk.webp` | 019 | 2048×4096 | 0.91 | 92 | 239–239 (239) | 239 | 0 | 239 |
| `merc-marta-quill-walk.webp` | 019 | 2048×4096 | 0.85 | 92 | 239–239 (239) | 239 | 0 | 239 |

## 2. Базови линии и bob (без пипане на арта)

- Артът **не е изместван**: всеки клип пази native долния си ред; `pivot = [128, nativeBaseline + 1]`, а runtime-ът anchor-ва клипа в `nativeBaseline + 1`, така че краката му стъпват на общата ground точка. `baselineShiftY = family.baseline − nativeBaseline` е програмното изместване спрямо целевия ground ред на фамилията (target = native база на walk клипа).
- **Между листовете на един враг:** `nativeBaseline + baselineShiftY = family.baseline` за всеки клип (размах 0 px между листовете след shift); вътре в лист (без летящите walk) размахът е 0–2 px.
- **Летящи (bob по дизайн, запазен):**
  - `imp` walk: долен ръб 222–236; rest кадри 1/5 = 235–236 (ground line 236), средни 2/4/6/8 = 228–232, пик 3/7 = 222–226 (bob ~0/4/11/4). Anchor = 236 (max, ground line), не mode 232. Attack/death/hurt (native 245–247) са изместени с **−11** нагоре към 236 → в игра imp-ът хвърчи/боб-ва около ground линията и в walk, и в attack/hurt.
  - `cinderling` walk: 230–239, точно 0/5/9/5 (239, 234, 230, 234, 239, 234, 230, 234); anchor = 239 (ground line); attack/death/hurt native 239 → shift 0.
  - `mire-wisp` walk: 230–239, точно 0/5/9/5; anchor = 239; само walk в този пакет.
- **Забележка за imp death:** в източника (026) death кадри 3–4 са подравнени на ground линията 246–247; след shift −11 трупът „витае“ 11 px над ground линията, колкото е и walk anchor-ът. Това е последователно с летящия walk, но ако Ивайло иска трупът да пада на земята, трябва отделен per-frame офсет (не е правено; вж. §8).

## 3. Манифести

- **`public/art/paket20/enemy-anim.json`**: `families.<family>` = `{ family, unit: "paket20-enemy-<family>", label, cell: [256,256], baseline, pivot: [128, baseline+1], flying, clips }`; клипове `walk` (винаги), `attack`/`death`/`hit` (само 8-те пълни фамилии: briar-hound, thorn-boar, gnoll, imp, skeleton, zombie, cinderling, spore-matron). Всеки клип: `file, cols, rows: 16, frames, ticksPerFrame, loop, task, directionOrder, nativeBaseline, nativeMin, nativeMax, baselineShiftY, pivot`. `directionOrder: { ccw: [...], cw: [...] }`.
- **`public/art/paket20/merc-anim.json`**: `mercs.<actorId>` = `{ actorId, name, unit (paket12-021..024), mercId, className, cell, baseline: 239, pivot: [128,240], clips: { walk } }`; връзка към `PAKET12_MERCS` (Bram Tolliver = `paket12-021` / `merc-thornwick-levyman`, Sella Marrow = `paket12-022` / `merc-parish-sexton`, Odo Fenwick = `paket12-023` / `merc-alder-poacher`, Marta Quill = `paket12-024` / `merc-hedge-leech`).

## 4. Вкарване в играта

Нови/променени файлове:
- **`src/sprites/paket20-enemy.ts`** (нов, pure data, без pixi): типове + `PAKET20_ENEMY_ANIM`, `PAKET20_MERC_ANIM`, `paket20EnemyActorByFamily/ByUnit`, `paket20MercActorByUnit/ByActorId`, `paket20EnemyNeedsLegacy(actor)` (true за walk-only фамилиите), `enemyRowForSector(order, sector)`, `enemySheetSize`.
- **`src/sprites/paket12-anim.ts`**:
  - `loadPaket20EnemyClips(unit, actor, ...)`: зарежда paket20 листовете на фамилията (walk + наличните attack/hit/death), грид по `directionOrder`, `anim = { clip, frames, ticksPerFrame, loop }`; при грешка/липсващ лист → `null` (fallback).
  - `loadPaket20MercClips(unit, actor, meta, ...)`: paket20 walk (8 кадъра) + старите `anim.json` клипове (attack/hit/death/special, 4×4) за същия unit; при грешка → fallback към старите клипове.
  - `loadPaket12Atlas(unit)`: `paket20-enemy-*` → `loadPaket20EnemyClips`; `paket12-021..024` с paket20 merc → `loadPaket20MercClips`; после съществуващата верига (paket20 босове → paket19 Voss → anim.json).
  - `Paket12AnimSprite`: нов optional `legacyProvider` (пакет 6 `EnemyAnimAtlas`) — при walk-only paket20 фамилии (attack/hit/death/special липсват в 16-dir атласа) action позите се делегират на `EnemyAnimSprite` (2-dir paket6) в мащабиращ wrapper (`legacyRoot`), а walk/idle остават 16-dir; `inspect()` добавя `legacy: boolean`. Без провайдър → walk frame 0 (без счупен текстура).
- **`src/render.ts`** (минимално):
  - `resolvePaket12Actor`: за 16-те Act 1 фамилии връща `{ unit: "paket20-enemy-<family>", kind: 'enemy' }` (освен ако атласът е failed → fallback); за team-0 non-hero Warrior/Archer/Mage меркове: `mercContent(i, hint)` → `paket12MercByMercId` → ако unit-ът има paket20 merc walk и `partyMercIds(sim).includes(i)` → `{ unit: paket12-021..024, kind: 'merc' }`.
  - `legacyEnemyProviderFor(actor)`: за walk-only фамилии подава `() => this.enemyAnimAtlases.get(family)` (пакет 6 атласът, който вече се зарежда за тях).
  - `resolveEnemyAnimFamily`: за 8-те пълни paket20 фамилии връща `undefined` (не се зарежда излишен paket6 атлас; при failed paket20 → отново paket6 fallback); за walk-only фамилиите остава (пакет 6 е нужен за action fallback).
  - `resolveCoreArtId`: team-0 меркове, поети от paket12/paket20 атласа, не вдигат legacy core атлас.
  - `createUnitSprite`: подава `legacyEnemyProviderFor(p12Actor)` към `Paket12AnimSprite`.
- **Верига на fallback:** врагове: paket20 16-dir (walk + action) → при липсващ/счупен paket20 лист: paket6 2-dir `EnemyAnimSprite` (11 от 16 фамилии имат paket6; за 5-те без paket6 — виж §8) → legacy `UnitSprite`/core. Walk-only фамилии: 16-dir walk → paket6 2-dir за attack/hurt/die. Наемници: paket20 walk + стар `anim.json` за действия → при липсващ paket20 walk: старите `paket12-021..024` листове. Старите файлове в `public/art/paket12/`, `paket6/`, `paket15/` не са пипани.
- **Sub-tick часовник:** `Paket12AnimSprite` вече има sub-tick `clock = tick + frac` (40 ms = 1 tick, `performance.now()`), `bossFrameIndex` върти walk по `clock` (≥30/60 fps render), attack/hit/death по `pose.age + frac`; използва се и за новите врагове/наемници.
- **Мащаб:** `PAKET12_DISPLAY_PX.enemy = 78` (256 клетка → 0.305; фигура ~200 px → ~61 px), `PAKET12_DISPLAY_PX.merc = 62` (256 клетка → 0.242; фигура ~204 px → ~49 px); per-clip scale/anchor в `setPlacement` (walk 256 клетка, старите action клипове на наемниците 400 клетка → 62/400).
- **Не е пипано:** `src/sim/**`, hash/replay/save, `src/terrain.ts`, `src/worlds/*.map.json`, `src/minimap.ts`, UI css, `src/sprites/units.ts`, `assets.json`, `public/chapter1-manifest.json`, регистрите, старите арт файлове.

## 5. Живи скрийншоти и GIF/WebM (в играта)

Probe: `tools/paket20-c4-live.mjs` — вдига `npx vite preview --port 5332 --strictPort` от worktree (production build), Playwright Chrome `channel:'chrome'` headless, 1280×720, `quality=high`, `mission=act1-world&hero=warrior,m,medium&playtest=1&time=midday`, zoom 3 през реалния wheel; стъпва през `window.__game.step(1)` (пауза), зарежда реалния рендер/атлас loader; накрая убива preview сървъра. **0 page errors, 0 console errors.** Доклад: `C:/Users/SD/AppData/Local/Temp/opencode/p20-c4-live.json` (не е в repo).

### PNG (13, `docs/screenshots/paket20-c4-*.png`, 1280×720)

| Двойка (задачи) | Враг | Файл | Какво се вижда |
|---|---|---|---|
| briar-hound / thorn-boar (010/025) | briar-hound | `paket20-c4-enemy-briar-hound.png` | тъмният трънлив хрът върви по пътя (център), 16-dir walk кадър 1, sector 0 (S) |
| gnoll / imp (011/026) | gnoll | `paket20-c4-enemy-gnoll.png` | хиено-човекът с брадва, ясно видим в центъра, walk кадър 5, sector 15 (SSW) |
| gnoll / imp (011/026) | imp | `paket20-c4-enemy-imp.png` | червеният крилат демон в центъра, walk кадър 4, sector 0 (S) |
| skeleton / zombie (012/027) | skeleton | `paket20-c4-enemy-skeleton.png` | скелетът върви в центъра, walk кадър 1, sector 0 (S) |
| cinderling / spore-matron (013/028) | cinderling | `paket20-c4-enemy-cinderling.png` | пламтящото създание върви (център-ляво), walk кадър 7, sector 0 (S) |
| claw-viper / gloom-stag (014) | gloom-stag | `paket20-c4-enemy-gloom-stag.png` | тъмният елен с рога (център-ляво), walk кадър 5, sector 0 (S) |
| fallen-shaman / quill-fiend (015) | quill-fiend | `paket20-c4-enemy-quill-fiend.png` | бодливото създание с етикет „Quill Fiend“ (център-горе), walk кадър 5, sector 2 (SE) |
| pale-burrower / rootbound (016) | rootbound | `paket20-c4-enemy-rootbound.png` | дървеният кореново-вързан върви до фонтана, walk кадър 3, sector 0 (S) |
| husk-knight / mire-wisp (017) | mire-wisp | `paket20-c4-enemy-mire-wisp.png` | синята блуждаеща светлина с етикет „Mire Wisp“ (ляво), walk кадър 3, sector 3 (ESE) |

Наемници (всичките 4, `paket12-021..024` в отряда/в света на act1-world, разкрити от dormant слота и наредени с реална move заповед):

| Наемник | Unit | Файл | Какво се вижда |
|---|---|---|---|
| Bram Tolliver | `paket12-021` | `paket20-c4-merc-bram-tolliver.png` | воин с меч и щит върви (център-долу); в отряда пише „Bram Tolliver“ |
| Sella Marrow | `paket12-022` | `paket20-c4-merc-sella-marrow.png` | тъмна роба с тояга върви (център-долу) |
| Odo Fenwick | `paket12-023` | `paket20-c4-merc-odo-fenwick.png` | стрелец с лък върви (център-долу) |
| Marta Quill | `paket12-024` | `paket20-c4-merc-marta-quill.png` | магьосница с тояга върви (център-долу) |

Всички PNG-та са прегледани с `read`: героите са видими, новите 16-dir анимации играят (в `unitArt` е `paket20-enemy-<family>` / `paket12-021..024`, `resolvedClip: walk`, `animFrame > 0`), няма розов контур/изядени ръбове. Сцената е леко сумрачна (игровият daylight цикъл), но силуетите и цветовете се четат.

**Честно за reskin:** `gnoll`, `imp` и `skeleton` не са поставени в нито една карта в repo-то (нито в missions, нито в worlds; `zombie` и `husk-knight` също). За живата им проверка probe-ът в браузъра само сменя `sim.cb.family[i]` на един жив briar-hound unit (за imp — и `kind = Kind.Imp` за етикета), без промени по кода; рендерът, атлас loader-ът и sprite-ът са реалните. Затова при skeleton етикетът над него пише „Gnoll“ (kind на преизползвания unit).

### GIF + WebM (движение, 16 последователни walk кадъра, 12 fps, 640×480)

| Файл | Кадри | Размер | Забележка |
|---|---:|---:|---|
| `docs/screenshots/paket20-c4-enemy-briar-hound-walk.gif` | 16 | 2 961 635 B (2.82 MiB) | пълен 8-кадров цикъл × 2 ticks; камерата следва хръта; кадър 8 прегледан — видим, чист |
| `docs/screenshots/paket20-c4-enemy-briar-hound-walk.webm` | 16 | 26 268 B | VP9 CRF 40 от същите кадри |
| `docs/screenshots/paket20-c4-merc-bram-tolliver-walk.gif` | 16 | 2 587 972 B (2.47 MiB) | Bram върви напред-назад в града; кадър 8 прегледан — видим, чист |
| `docs/screenshots/paket20-c4-merc-bram-tolliver-walk.webm` | 16 | 31 149 B | VP9 CRF 40 от същите кадри |

## 6. Guard тест `tests/paket20-claim4-enemies.test.ts` (10 теста)

- Манифести/връзки: 16 фамилии × (walk + 8×3 action), unit `paket20-enemy-<family>`, клетка 256, baseline/pivot, `nativeBaseline + baselineShiftY = family.baseline`, `directionOrder` ccw/cw, кадри/ticks/loop/task; 4 наемника → `paket12-021..024` / `mercId` / име (свързани с `PAKET12_MERCS`); manifest-ите на диска съвпадат.
- 44 WebP: съществуват, < 3 MiB всеки, общо < 44×3 MiB, точен грид, alpha flag, прозрачност > 50%.
- Decode: 0 pink/strongPink, maxPink < 0.35, 0 празни клетки, margin ≥ 8 (0 overflow); вътрешен размах ≤ 2 px за не-летящи; летящи walk: imp range 14 (rest 236, peak 222, mid 228–232), cinderling/mire-wisp range 9 с точен 0/5/9/5 цикъл; ефективна база = family.baseline ±2 (летящи walk: ground line = baseline, peak = baseline − range); shift числа (briar-hound attack +5, imp −11, cinderling 0, mire-wisp 239); наемници 239 ±1.
- Мапване: `enemyRowForSector('ccw', 0/4/8/12/15) = [0,12,8,4,1]`, `('cw', …) = [0,4,8,12,15]`; `bossFrameIndex` за walk/attack/hit/death.
- Loader: пълен набор (walk+attack+hurt+death, редове ccw/cw, pivot = native+1, animRule); walk-only (само walk); наемник (paket20 walk 8 кадъра + стари anim.json клипове, walk pivot 240); fallback (paket20 404 → enemy `null` → paket6/legacy; merc → стар `paket12-021-walk.webp`; `paket12-017` непокътнат).
- Sprite: `Paket12AnimSprite` с paket20 враг (walk 8 / attack 4 / hit 2 / death 4, anchor по клип, sector редове, baseScale 78/256); walk-only с legacy провайдър → walk 16-dir, attack/hurt/die през `EnemyAnimSprite` (`legacy: true`), обратно walk → `legacy: false`; без провайдър → walk frame 0 без срив.
- Без регресия: paket6 `enemy-anim.json` (35 фамилии, 11 от нашите), старите `paket12-021..024-walk.webp` на диска.

## 7. Проверки

- `npx vitest run tests/paket20-claim4-enemies.test.ts` → **10/10 passed**.
- Засегнати: `paket12-anim`, `paket6-enemies`, `paket6-bosses`, `paket20-claim1-hero`, `paket20-claim3-bosses`, `paket19-claim1-voss`, `combat-smoothness`, `paket20-claim2-layers`, `q14-enemy-pass`, `act2-bosses` → **всички passed** (11 файла, 114 теста; `paket19-claim1-voss` има съществуващ 5 s timeout, който при паралелен CPU товар понякога пада — самостоятелно минава 11/11 за 2.5 s; не е причинено от този claim).
- `npx tsc --noEmit` → exit 0; `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx vite build` → OK (exit 0).
- `node --check tools/paket20-c4-build.mjs`, `node --check tools/paket20-c4-live.mjs` → 0 грешки.
- `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary` → **0 errors** (542 warnings / 133 infos, repo-wide); новите файлове (`paket20-enemy.ts`, тестът, двата `.mjs`) → 0 warnings; `paket12-anim.ts` → 0; `render.ts` → само съществуващите 8 warnings.
- `node tools/check-repo.mjs` → FAIL **само** с „no provenance entry in assets.json“ за новите файлове (44 WebP + 13 PNG + 2 GIF; `.webm` не се проверява). `assets.json`, `public/chapter1-manifest.json`, регистрите — не са пипани; основната сесия добавя provenance и пуска `npm run manifest`.
- Live probe: 0 page errors, 0 console errors; preview сървърът е спрян (порт 5332 свободен).

## 8. BLOCKED / бележки за Claim 5+

- **BLOCKED за живи карти:** `gnoll`, `imp`, `skeleton`, `zombie`, `husk-knight` не се срещат в нито една карта в repo-то (проверени `src/missions/*.map.json` и `src/worlds/*.map.json`). Затова живите им снимки са с probe reskin на жив unit (виж §5); кодът и артът са реални. `husk-knight` няма и paket6 арт → walk-only атласът му пада на walk frame 0 за attack/hurt/die (не се използва в карти).
- **5 от 16 фамилии без paket6 арт:** gnoll, imp, skeleton, zombie (пълни paket20 набори — нямат нужда от fallback) и husk-knight (walk-only, без fallback за действия). Останалите 11 имат paket6 2-dir за action fallback.
- **imp death/hurt:** източникът (026) е подравнен на ground линията 246–247; shift −11 ги вдига на 236 (ground линията на летящия walk). Трупът на imp не пада на земята, а остава на hover височината — последователно с walk, но ако Ивайло иска падане на земята, трябва per-frame офсет или нов арт (не е правено).
- **Наемници:** в играта само 4-те с paket20 walk (`paket12-021..024`) се рисуват през 16-dir paket12/paket20 атласа (идентичност през `mercContent(unit, hint)` + `partyMercIds`); останалите 20 наемника остават на legacy `UnitSprite` (както досега). Ако в бъдеще всички 24 трябва да са 16-dir, това е отделна задача (изисква и нови walk листове за 025–044).
- **`special`/cast** за 8-те пълни фамилии няма отделен лист → `resolvePaket12Clip` пада към `attack` (както при босовете без special).
- **`assets.json` provenance** за 44 WebP + 13 PNG + 2 GIF + manifest-ите (ако check-repo иска и JSON) — за основната сесия.
- **За Claim 5+:** ако се вкарват 029–031 (glasswing, salt-crab, Redmarsh NPC) — същият модел (`paket20-enemy.ts` + `loadPaket20EnemyClips` може да се разшири с нови фамилии/клипове); `glasswing` е летящ с bob по дизайн (029 не е в този claim).

## 9. Нови/променени файлове (за provenance)

Нови (public, без provenance в `assets.json`):
- `public/art/paket20/enemy-anim.json`, `public/art/paket20/merc-anim.json` (2 manifest-а)
- `public/art/paket20/enemy-<family>-walk.webp` × 16: briar-hound, thorn-boar, gnoll, imp, skeleton, zombie, cinderling, spore-matron, claw-viper, gloom-stag, fallen-shaman, quill-fiend, pale-burrower, rootbound, husk-knight, mire-wisp
- `public/art/paket20/enemy-<family>-{attack,death,hurt}.webp` × 24: briar-hound, thorn-boar, gnoll, imp, skeleton, zombie, cinderling, spore-matron
- `public/art/paket20/merc-{bram-tolliver,sella-marrow,odo-fenwick,marta-quill}-walk.webp` × 4
- `docs/screenshots/paket20-c4-enemy-{briar-hound,gnoll,imp,skeleton,cinderling,gloom-stag,quill-fiend,rootbound,mire-wisp}.png` × 9
- `docs/screenshots/paket20-c4-merc-{bram-tolliver,sella-marrow,odo-fenwick,marta-quill}.png` × 4
- `docs/screenshots/paket20-c4-enemy-briar-hound-walk.{gif,webm}`, `docs/screenshots/paket20-c4-merc-bram-tolliver-walk.{gif,webm}` (2 GIF + 2 WebM)
- `docs/PAKET20-CLAIM4.md`
- `src/sprites/paket20-enemy.ts`
- `tests/paket20-claim4-enemies.test.ts`
- `tools/paket20-c4-build.mjs`, `tools/paket20-c4-live.mjs`

Променени:
- `src/sprites/paket12-anim.ts` (paket20 enemy/merc loader + legacy fallback в `Paket12AnimSprite`)
- `src/render.ts` (paket20 enemy/merc резолвване, legacy провайдър, core-art skip за меркове)
