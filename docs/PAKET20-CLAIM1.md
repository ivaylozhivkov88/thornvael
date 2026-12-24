# Пакет 20 — Claim 1: герой + героиня walk/run (задачи 1–3), attack/cast/hurt/die (43) и idle (44) в играта

Дата: 2026-12-25 · Branch: `feat/paket20-claim1` (от `origin/main` @ `6e58b619`, worktree `D:\ROM 2 clone\_wt-p20c1`) · **Без push.**

Оригинали: `D:\downloads\_paket20-orig\` (не са местени/трити/качвани в repo-то). Решенията на Ивайло от 25.12 00:32–00:34 (`docs/MUSE-CORRECTIONS.md`) са приложени: closure скоковете се приемат (герой NNE, героиня run NNE/SSE, герой run N — връзват се така); базовата разлика walk↔run се компенсира програмно (артът не се пипа); героиня idle 044 остава с новото облекло от пакет 20.

## 1. Вкарани листове (14 WebP + manifest)

Всички 14 листа от задачи 1–3, 43 и 44 (само герой/героиня — 4-те наемнишки idle от 044 не са в този claim) са минати през `tools/paket20-c1-build.mjs`, който ползва `keyPixels`/`readSheet` от `tools/paket19-keying.mjs` (същите параметри: `threshold 0.015`, `deep 0.10`, `depth 3`; точен `#FF00FF` → alpha 0, fringe/deep un-premultiply, без прерисуване/мащаб). Компресия само на финалния alpha резултат: WebP, lossy цвят, `alphaQuality: 100` (lossless alpha), `effort: 6`, `preset: 'picture'`; всички се побират на **q92** (< 3 MiB), без да се налага сваляне на качеството.

| Файл в `public/art/paket20/` | Задача (оригинал) | Мрежа | Размер px | Байтове | MiB | q | Native база | Shift | След decode: дъна | Розови `m>0.35`/`>0.55` | max magenta |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---:|
| `heroine-idle.webp` | 044 `paket20-044-hero-female-idle.webp` | 4×16 | 1280×5120 | 637 514 | 0.61 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.039 |
| `heroine-walk.webp` | 001 `paket20-001-female-walk.webp` | 8×16 | 2560×5120 | 1 370 900 | 1.31 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.071 |
| `heroine-run.webp` | 003 `paket20-003-female-run.webp` | 8×16 | 2560×5120 | 1 476 208 | 1.41 | 92 | 298 | **+8** | 298–298 | 0 / 0 | 0.082 |
| `heroine-attack.webp` | 043 `paket20-043-female-attack.webp` | 4×16 | 1280×5120 | 601 424 | 0.57 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.039 |
| `heroine-cast.webp` | 043 `paket20-043-female-cast.webp` | 4×16 | 1280×5120 | 685 678 | 0.65 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.047 |
| `heroine-hurt.webp` | 043 `paket20-043-female-hurt.webp` | 2×16 | 640×5120 | 375 618 | 0.36 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.047 |
| `heroine-die.webp` | 043 `paket20-043-female-die.webp` | 4×16 | 1280×5120 | 615 040 | 0.59 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.043 |
| `hero-idle.webp` | 044 `paket20-044-hero-male-idle.webp` | 4×16 | 1280×5120 | 547 422 | 0.52 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.039 |
| `hero-walk.webp` | 002 `paket20-002-male-walk.webp` | 8×16 | 2560×5120 | 1 161 854 | 1.11 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.047 |
| `hero-run.webp` | 003 `paket20-003-male-run.webp` | 8×16 | 2560×5120 | 1 264 506 | 1.21 | 92 | 300 | **+6** | 300–300 | 0 / 0 | 0.055 |
| `hero-attack.webp` | 043 `paket20-043-male-attack.webp` | 4×16 | 1280×5120 | 552 510 | 0.53 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.047 |
| `hero-cast.webp` | 043 `paket20-043-male-cast.webp` | 4×16 | 1280×5120 | 614 226 | 0.59 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.075 |
| `hero-hurt.webp` | 043 `paket20-043-male-hurt.webp` | 2×16 | 640×5120 | 355 732 | 0.34 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.047 |
| `hero-die.webp` | 043 `paket20-043-male-die.webp` | 4×16 | 1280×5120 | 600 070 | 0.57 | 92 | 306 | 0 | 306–306 | 0 / 0 | 0.039 |
| **Общо** | | | | **10 858 702** | **10.36** | | | | | **0 / 0** | ≤0.082 |

- **Alpha е lossless:** след декодиране alpha каналът съвпада байт-по-байт с key-натия резултат за всичките 14 листа (`alphaLossless=true` в изхода на build скрипта); 0 розови пиксела, max magenta score 0.082 (под `deep 0.10`; оригинални топли/тъмни пиксели, не розов halo).
- **Мрежа/посоки:** кадри по колони, посоки по редове в реда на пакет 20 (тяло): `S, SSW, SW, WSW, W, WNW, NW, NNW, N, NNE, NE, ENE, E, ESE, SE, SSE` (ред 0 = S … 15 = SSE), като при слоевете 020–023 (обърнатият ред е само там, Claim 2).
- **`public/art/paket20/hero-anim.json`** (manifest, 4.9 KB): `actors.male = { actorId: "hero", label: "Hero (male)", clips }`, `actors.female = { actorId: "heroine", label: "Heroine (female)", clips }`; всеки клип: `file`, `cols`, `rows: 16`, `frames`, `ticksPerFrame`, `loop`, `nativeBaseline`, `baselineShiftY`. Глобално: `cell [320,320]`, `pivot [160,306]`, `baseline 306`, `scale 0.16`, `directionOrder`, `tasks`.

## 2. Базова компенсация (числа, без прерисуване)

- Walk (001/002), idle (044) и 043 са с native дъно **306** (проверено по alpha ≥ 128 на всяка клетка след decode: 306–306, 0 размах).
- Run: героиня **298** (разлика **8 px**), герой **300** (разлика **6 px**). Артът в `public/art/paket20/` е **непокътнат** — листовете пазят native дъното си; shift-ът е в manifest (`baselineShiftY = 306 − nativeBaseline`: 8 за heroine-run, 6 за hero-run, 0 за останалите).
- Как се прилага в играта: `paket20DisplayPlacement(clip)` в `src/sprites/paket20-hero.ts` закача **native долния ред** на клипа към общата линия на краката на hero16 (`DIR16_GROUND_OFFSET = 3.6` display px):
  `x = −160·scale`, `y = 3.6 − (nativeBaseline + 1)·scale`, `scale = 0.16`.
  Еквивалентно: спрямо общата база 306 run листът се рисува с `shift·scale` по-ниско — heroine-run +8·0.16 = **+1.28 px**, hero-run +6·0.16 = **+0.96 px** (в source px: 8/6). След shift всички клипове са с ефективно дъно **306** (всяка клетка; guard тестът проверява `b + baselineShiftY ∈ [304,306]` и точно 306 за всички 14 листа).
- Мащаб: `scale 0.16` → 320 px клетка = 51.2 display px, фигура ~288 px → ~46.1 px, колкото старите hero16 листове (512 клетка при 0.1, фигура ~460 px → 46 px). Един и същ мащаб за всички клипове и посоки, без per-frame/per-clip rescale.

## 3. Връзване в играта (файлове и поведение)

Нови модули:
- **`src/sprites/paket20-hero.ts`** (чист модул, без pixi): чете `hero-anim.json`; `paket20RowForSector(sector) = (16 − sector) % 16` (DIR16 сектори: 0=S, 4=E, 8=N, 12=W → редове 0, 12, 8, 4); `paket20ClipFor({poseClip, moving, running})`; `paket20FrameIndex(...)`; `paket20DisplayPlacement(clip)`; `paket20SheetSize`; `paket20EffectiveBaseline`.
- **`src/sprites/paket20-hero-atlas.ts`**: `Paket20HeroAtlas.load(sex)` — зарежда 7-те WebP за мъж/жена (alpha WebP → директно, без keying при зареждане), реже текстури по `(row = paket20RowForSector(sector), col = frame)`, layout `frames[sector * frames + frame]`. Ако **което и да е** от 7-те липсва/не се декодира/е с грешен размер → `console.warn('[paket20] …')` и `null` (никога смес от ново и старо тяло). Кеш по пол; `forTest(...)` за guard теста.

Промени:
- **`src/sprites/units.ts`** (`UnitSprite`, +108/−4 реда):
  - `UnitSprite.paket20Loader` (test seam; default `Paket20HeroAtlas.load`); при `isHeroUnit` (атлас `hero` или `isHero`) и познат пол (от `heroOpts.female` или от `hero16Layers[0].sex`) се заявява **веднъж** атласът за този пол. Ако липсва/счупен → остава старият hero16 стек / legacy тяло (fallback).
  - Когато атласът е зареден: нов `Sprite` (добавен на child index 0) рисува клипа; старите hero16 слоеве, `hero16Root` и legacy `layers` се скриват. `inspect().paket20` дава `{active, sex, clip, frame, sector, animFrame, frameCount}`.
  - Избор на клип: `die`→die, `hurt`→hurt, `attack`→attack, `cast`/`special`→cast, `block`→idle (в пакет 20 няма block клип), движещ се → `run` при включен run (`sim.hero.running && moving`), иначе `walk`; стоене → `idle`.
  - **Каденция** (уникални кадри, както са дадени; без нови кадри): idle 4×4 = 16 ticks (0.64 s, loop); walk 8×2 = 16 ticks (0.64 s, loop); run 8×1 = 8 ticks (0.32 s, loop); attack 4×2 = 8 ticks; cast 4×2 = 8 ticks; hurt 2×2 = 4 ticks; die 4×3 = 12 ticks (задържа последния). Часовникът е **sub-tick** (`performance.now()`, 40 ms = 1 sim tick, същата схема като `Paket12AnimSprite`): `clock = tick + frac`, `age = pose.age + frac`; посоката/кадърът се чете на всеки render frame (≥30/60 fps), а смяната на уникатния кадър става на точната sub-tick граница. При потвърдена sim поза (`pose.clip` attack/cast/hurt/die) се ползва `pose.age + frac`; walk/run/idle се въртят от часовника.
  - Hit-flash силуетът (SPR3) ползва текстурата/позицията на новия sprite, когато е активен; stone/status tint се прилага върху новия sprite.
- **`src/render.ts`** — **минимална 1-редова промяна** (единственото пипане, само за героя): в `s.update(...)` на `UnitSprite` се подава последен optional аргумент
  `isHero && sim.hero ? { running: sim.hero.running === true && !!sim.moving[i], female: sim.hero.female } : undefined`.
  Причина: `UnitSprite.update` няма достъп до `sim.hero.running` (run toggle) и `sim.hero.female` (пол), а без тях run клипът никога не би се показал и не може да се избере правилният лист за невъоръжен/безслоен герой. Никаква sim логика, никакви други редове в `render.ts` не са пипани.
- Старите листове (`public/art/paket12/`, `paket13/`, `public/art/sprites/*-16`, hero16 body-anim, gear sheets) **не са трити/пипани** — остават fallback. `public/art/paket12/anim.json`, `assets.json`, `public/chapter1-manifest.json`, регистрите — не са пипани.

### Бележка за екипировката (за Ивайло)
Докато пакет 20 листовете са активни, те са **цялостното тяло** на героя (както са генерирани: герой/героиня по подразбиране, без екипировка). Старите hero16/gear слоеве (paket12–14 броня/оръжие/шлем/щит върху старото тяло) са скрити, за да не се смесват две различни тела; при липсващ пакет 20 лист се връщат старите слоеве. Ако Ивайло иска екипировката да се вижда върху новото тяло, това е отделна задача (gear слоеве, нормализирани към 320 клетка/нова база) — не е правено тук.

## 4. Живи скрийншоти и GIF/WebM в играта

Probe: `tools/paket20-c1-live.mjs` срещу `npx vite preview --port 5318 --strictPort` (build от този worktree; `http://localhost:5318/thornvael/?hero=warrior,{m|f},medium&playtest=1&quality=high`), Playwright Chrome headless (`channel:'chrome'`), 1280×720, `serviceWorkers:'block'`, zoom 3. **0 page errors, 0 console errors.** Preview процесът е спрян, порт 5318 е свободен. Отчет: `C:/Users/SD/AppData/Local/Temp/opencode/p20-c1-live.json` (не е в repo).

Probe-ът ползва само съществуващия debug bridge (`__game.queue`, `__game.step(1)` на пауза, `__game.unitArt(0)`, `__game.animation(0)`, `__game.centerOn`, `__playtest.castSpell`) — без нови debug hooks и без промяна в sim логиката; не-героите са замразени (`order still`), героят е на home tile. `hurt` кадърът се задейства чрез намаляване на `cb.hp[hero]` преди `step(1)` — същият път, по който `CombatAnimation.observe` засича реална щета (първоначалният опит с удар от замразен враг не даде hurt поза).

### PNG (34 файла, `docs/screenshots/paket20-c1-*.png`, 1280×720)

| Група | Файлове | Какво се вижда |
|---|---|---|
| Hero walk (мъж) | `paket20-c1-hero-walk-{s,se,e,ne,n,w}.png` | Новото тяло в 6 посоки (S/SE/E/NE/N/W) в реален ход с move ордер; сектори от probe-а: 0/2/4/6/8/12; кадри 2–7; краката на линията на ring-а, чист contour без розово |
| Hero run (мъж) | `paket20-c1-hero-run-{s,se,e,ne,n,w}.png` | Същите 6 посоки с включен run toggle (`sim.hero.running = true`); сектори 0/2/4/6/8/12; кадри 2–7 |
| Hero actions | `paket20-c1-hero-{idle,attack,cast,hurt,die}.png` | idle (кадър от 4-кадровия цикъл), attack (4-кадров, animFrame 3), cast (Healing sid 7, animFrame 2, с лечебния VFX), hurt (animFrame 1, превит), die (animFrame 3, на земята) |
| Heroine walk (жена) | `paket20-c1-heroine-walk-{s,se,e,ne,n,w}.png` | Същото за героинята — 6 посоки, walk |
| Heroine run (жена) | `paket20-c1-heroine-run-{s,se,e,ne,n,w}.png` | 6 посоки, run (новото облекло от пакет 20, native база 298 + shift 8) |
| Heroine actions | `paket20-c1-heroine-{idle,attack,cast,hurt,die}.png` | idle / attack (animFrame 2) / cast (Healing) / hurt (animFrame 1) / die (animFrame 3) |

Всички са прегледани с `read` (извадка): героят и героинята са видими, едри (zoom 3), с новите много-кадрови листове; посоките съвпадат с движението (напр. walk-se = профил надясно-надолу, walk-n = гръб); няма розов контур/изядени ръбове; краката стъпват на линията на selection ring-а; върху героя има малък жълт outline (hero outline filter, както преди). Наемниците в кадър са стари hero16 герои (само играчът е с пакет 20) — очаквано.

### Видео (walk + run, мъж и жена)

| Файл | Размер | Съдържание |
|---|---:|---|
| `docs/screenshots/paket20-c1-hero-walk-run.webm` | 74 322 B | 6.3 s, 480×377, VP9 CRF 40; ~1.2 s стоене (boot), ~1.3–3.8 s **walk SE**, ~4.0–6.3 s **run SE**, мъж |
| `docs/screenshots/paket20-c1-hero-walk-run.gif` | 1 696 899 B | Същото, 16 fps, 360 px ширина, 128 цвята |
| `docs/screenshots/paket20-c1-heroine-walk-run.webm` | 75 136 B | Същото за героинята |
| `docs/screenshots/paket20-c1-heroine-walk-run.gif` | 1 407 074 B | Същото за героинята |

Проверени покадрово (ffmpeg → контактни ленти по 10 fps в средата на walk и run фазите): в walk фазата краката се редуват в по-тесни стъпки, в run фазата — по-дълъг замах и наклон напред; героинята също. Записите са правени на пауза със `step(1)` на ~38 ms реално време (≈25 fps четене) и `centerOn` към героя.

## 5. Guard тест `tests/paket20-claim1-hero.test.ts` (12 теста)

- Manifest/връзка: `actors.male.actorId = hero`, `actors.female.actorId = heroine`, 7 клипа, 16 посоки в реда на пакет 20, клетка 320, baseline 306, pivot `[160,306]`, scale 0.16; файлове `art/paket20/hero-<clip>.webp` / `heroine-<clip>.webp`; брой кадри 8/8/4/4/2/4/4; loop само idle/walk/run; native бази 306 (walk/idle/043), 298 female run (+8), 300 male run (+6); ефективна база 306 за всички.
- 14 WebP: съществуват, < 3 MiB, размери = кол.×320 × 16×320, WebP alpha flag, прозрачна част > 50%, общо < 14×3 MiB.
- След decode (sharp): 0 розови `m>0.35`, 0 силни `m>0.55`, max magenta < 0.25; всяка клетка native дъно = `nativeBaseline` (306/298/300) и `b + baselineShiftY ∈ [304,306]` (точно 306).
- Мапинг/селекция/време: сектори → редове; `paket20ClipFor` (stand/idle, walk, run, attack, cast, special, hurt, die, block); loop/clamp и субтикови граници (walk/run/idle, attack/cast/hurt/die); placement: native долен ръб на всеки клип на `DIR16_GROUND_OFFSET`, run е +6/+8 source px по-ниско от walk при 0.16.
- `UnitSprite` с фалшив `Paket20HeroAtlas.forTest(...)`: heroine минава idle→walk→run→attack→cast→hurt→die→idle със сектори 0/4/8, `animFrame`, `frameCount` и позиция (run y − walk y = 8·0.16); male loader → run (6·0.16) + stone tint; липсващ атлас → `paket20.active=false`, hero16/legacy слоеве видими, повторен опит за нов пол; старите hero16 визуализации остават непокътнати без пакет 20.

## 6. Проверки (резултати)

- `npx vitest run tests/paket20-claim1-hero.test.ts tests/paket12-anim.test.ts tests/combat-smoothness.test.ts tests/sprites16-hero16.test.ts tests/hero-gear-visuals.test.ts tests/paket19-claim1-voss.test.ts tests/slice-a-hero-body.test.ts tests/phase3b-hero-gear.test.ts` → **8 files, 98 tests passed** (старите тестове минават непроменени; никой не е обновяван).
- `npx tsc --noEmit` → exit 0. `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx vite build` → OK (exit 0).
- `node --check tools/paket20-c1-build.mjs`, `node --check tools/paket20-c1-live.mjs` → 0 грешки.
- `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary` → **0 errors** (540 warnings / 131 infos, предимно съществуващи; новите/пипнатите файлове: 0 errors, 4 warnings).
- `node tools/check-repo.mjs` → FAIL **само** с 50 реда „no provenance entry in assets.json“ за новите файлове (14 WebP + 34 PNG + 2 GIF; `.webm` не се проверява). `assets.json`, `public/chapter1-manifest.json` и регистрите НЕ са пипани — основната сесия добавя provenance и пуска `npm run manifest`.
- Live probe: 0 page errors, 0 console errors; preview процесът е спрян.

## 7. Какво НЕ е пипано

- `src/sim/**`, hash/replay/save, `src/terrain.ts`, `src/worlds/*.map.json`, `src/minimap.ts`, UI css — нищо.
- `src/render.ts` — само 1-редовият optional аргумент към `UnitSprite.update` (виж §3); нищо друго.
- Стари арт файлове и манифести: `public/art/paket12/` (вкл. `anim.json`), `public/art/paket13/`, `public/art/paket14/`, `public/art/paket15/`, `public/art/paket18/`, `public/art/paket19/`, `public/art/sprites/**` — нищо не е трито/местено/променяно.
- `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `assets.json`, `public/chapter1-manifest.json`, `docs/ivan-paket19/`, `docs/ivan-paket20/`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md` — нищо (само четени).
- `D:\downloads\_paket20-orig` — оригиналите не са местени/трити. Без `git add -A`; без push.
- Забележка: build скриптът пише временен `--stats` извън repo-то; старите `hero16` PNG/atlas-и все още се зареждат от `render.ts` (за fallback) и са скрити, докато пакет 20 е активен.

## 8. Нови/променени файлове (за provenance)

Нови (public, за provenance в `assets.json`):
- `public/art/paket20/hero-anim.json` (manifest)
- `public/art/paket20/hero-{idle,walk,run,attack,cast,hurt,die}.webp` (7)
- `public/art/paket20/heroine-{idle,walk,run,attack,cast,hurt,die}.webp` (7)
- `docs/screenshots/paket20-c1-hero-{walk,run}-{s,se,e,ne,n,w}.png` (12)
- `docs/screenshots/paket20-c1-heroine-{walk,run}-{s,se,e,ne,n,w}.png` (12)
- `docs/screenshots/paket20-c1-hero-{idle,attack,cast,hurt,die}.png` (5)
- `docs/screenshots/paket20-c1-heroine-{idle,attack,cast,hurt,die}.png` (5)
- `docs/screenshots/paket20-c1-hero-walk-run.{gif,webm}`, `docs/screenshots/paket20-c1-heroine-walk-run.{gif,webm}` (4)
- `docs/PAKET20-CLAIM1.md`
- `src/sprites/paket20-hero.ts`, `src/sprites/paket20-hero-atlas.ts`
- `tests/paket20-claim1-hero.test.ts`
- `tools/paket20-c1-build.mjs`, `tools/paket20-c1-live.mjs`

Променени:
- `src/sprites/units.ts` (пакет 20 клипове + fallback в `UnitSprite`)
- `src/render.ts` (1 ред: `heroOpts` към `UnitSprite.update`)

## 9. BLOCKED / бележки за Claim 2+

- **Няма BLOCKED за Claim 1**: 14-те листа са готови, вкарани в играта и видени в играта (мъж и жена; walk/run в 6 посоки; idle/attack/cast/hurt/die).
- Closure скоковете (герой walk NNE, героиня run NNE/SSE, герой run N) са приети по решение на Ивайло и не са пипани — връзват се така; при нужда каденцията е в `ticksPerFrame` в `hero-anim.json`.
- Екипировка: докато пакет 20 е активен, старите hero16/gear слоеве (paket12–14 броня/оръжие/шлем/щит) са скрити (виж §3); ако трябва да се рисуват върху новото тяло — отделна задача (мапване по име, +6 px и 320 клетка).
- `block` позата ползва idle (в 043 няма block клип); при желание може да се запази старият block-parry за block, но тогава ще се смесват две тела за един клип.
- За Claim 2: слоеве 020–023 (броня/меч/щит) — обръщане на реда по име + +6 px; Voss/Gorrathul 037 база; героиня idle 044 вече е с новото облекло (потвърдено от Ивайло).
- Анимационна каденция: walk 12.5 кадъра/с (16 ticks цикъл), run 25 кадъра/с (8 ticks), idle 6.25 кадъра/с; ако Ивайло иска различен темп — `ticksPerFrame` в `hero-anim.json` (без пипане на код).
