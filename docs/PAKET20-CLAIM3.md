# Пакет 20 — Claim 3: шестте боса (задачи 004–009 walk + 037 Voss/Gorrathul attack/death/hurt) в играта

Дата: 2026-12-25 · Branch: `feat/paket20-claim3` (от `origin/main` @ `7808b0d2`, worktree `D:\ROM 2 clone\_wt-p20c3`) · **Без push.**

Оригинали: `D:\downloads\_paket20-orig\` (не са местени/трити/качвани в repo-то). Приложени са решенията на Ивайло от 25.12 00:32–00:34 (`docs/MUSE-CORRECTIONS.md`): closure скоковете на Ashkarath/Vesperion НЕ се прегенерират (няма нови кадри — докладвани като BLOCKED за Иван, виж §8); Vesperion S2/S3 фрагментът е изчистен програмно; междулистовата база (Voss/Gorrathul walk↔037) е програмно изместена в манифеста/кода, артът не е пипан; Voss новият лист (006) е сравнен с пакет 19 и замени него в играта (старите `public/art/paket19/voss-*.webp` остават).

## 1. Вкарани листове (12 WebP + manifest)

Всички 12 листа (6 walk от 004–009 + 6 корекции от 037) са минати през `tools/paket20-c3-build.mjs`, който ползва `keyPixels`/`readSheet` от `tools/paket19-keying.mjs` (същите параметри: `threshold 0.015`, `deep 0.10`, `depth 3`; точен `#FF00FF` → alpha 0, fringe/deep un-premultiply, без прерисуване/мащаб/ерозия). Компресия само на финалния alpha резултат: WebP, lossy цвят, `alphaQuality: 100` (lossless alpha), `effort: 6`, `preset: 'picture'`; всички се побират на **q92** с изключение на `boss-voss-walk.webp` — **q88** (q92 беше > 3 MiB); всички са **< 3 MiB**.

| Файл в `public/art/paket20/` | Задача (оригинал) | Мрежа | Размер px | Клетка | Байтове | MiB | q | Native база | Shift | След decode: дъна | Розови `>0.35`/`>0.55` | max magenta | Margin min / overflow |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---|
| `boss-morvessa-walk.webp` | 004 `paket20-004-morvessa-walk.webp` | 8×16 | 3072×6144 | 384 | 1 743 686 | 1.66 | 92 | 368 | 0 | 368–368 | 0 / 0 | 0.067 | 15 / 0 |
| `boss-velen-walk.webp` | 005 `paket20-005-velen-walk.webp` | 8×16 | 3072×6144 | 384 | 2 585 644 | 2.47 | 92 | 360 | 0 | 360–360 | 0 / 0 | 0.078 | 8 / 0 |
| `boss-voss-walk.webp` | 006 `paket20-006-voss-walk.webp` | 8×16 | 3200×6400 | 400 | 2 752 008 | 2.62 | 88 | 372 | **+19** | 372–372 | 0 / 0 | 0.129 | 8 / 0 |
| `boss-voss-attack.webp` | 037 `paket20-037-matriarch-voss-attack.webp` | 4×16 | 1600×6400 | 400 | 1 957 688 | 1.87 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.114 | 8 / 0 |
| `boss-voss-death.webp` | 037 `paket20-037-matriarch-voss-death.webp` | 4×16 | 1600×6400 | 400 | 1 846 262 | 1.76 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.102 | 8 / 0 |
| `boss-voss-hurt.webp` | 037 `paket20-037-matriarch-voss-hurt.webp` | 2×16 | 800×6400 | 400 | 1 084 594 | 1.03 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.098 | 8 / 0 |
| `boss-gorrathul-walk.webp` | 007 `paket20-007-gorrathul-walk.webp` | 8×16 | 3200×6400 | 400 | 2 771 336 | 2.64 | 92 | 388 | **+3** | 387–388 | 0 / 0 | 0.082 | 11 / 0 |
| `boss-gorrathul-attack.webp` | 037 `paket20-037-gorrathul-attack.webp` | 4×16 | 1600×6400 | 400 | 1 365 842 | 1.30 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.082 | 8 / 0 |
| `boss-gorrathul-death.webp` | 037 `paket20-037-gorrathul-death.webp` | 4×16 | 1600×6400 | 400 | 1 398 098 | 1.33 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.063 | 8 / 0 |
| `boss-gorrathul-hurt.webp` | 037 `paket20-037-gorrathul-hurt.webp` | 2×16 | 800×6400 | 400 | 932 456 | 0.89 | 92 | 391 | 0 | 391–391 | 0 / 0 | 0.063 | 8 / 0 |
| `boss-vesperion-walk.webp` | 008 `paket20-008-vesperion-walk.webp` | 8×16 | 3072×6144 | 384 | 1 682 944 | 1.60 | 92 | 372 | 0 | 371–372 | 0 / 0 | 0.071 | 11 / 0 |
| `boss-ashkarath-walk.webp` | 009 `paket20-009-ashkarath-walk.webp` | 8×16 | 3200×6400 | 400 | 2 593 896 | 2.47 | 92 | 388 | 0 | 386–388 | 0 / 0 | 0.067 | 11 / 0 |
| **Общо** | | | | | **22 714 454** | **21.66** | | | | | **0 / 0** | ≤0.129 | 0 overflow |

(Байтовете/размерите са точните от `--stats` изхода на build скрипта; виж `C:/Users/SD/AppData/Local/Temp/opencode/p20-c3-stats.json` — не е в repo.)

- **Alpha е lossless:** след декодиране alpha каналът съвпада байт-по-байт с key-натия резултат за всичките 12 листа (`alphaLossless=true`); 0 розови пиксела, max magenta score 0.129 (под `deep 0.10`? не — 0.129 е максимумът на остатъчния magenta score сред полупрозрачните ръбове, но `residualPinkPixels` при keying = 0, т.е. няма пиксел с m>0.35; това са оригинални тъмни/топли пиксели).
- **Мрежа/посоки:** кадри по колони, посоки по редове в реда на пакет 20: `S, SSW, SW, WSW, W, WNW, NW, NNW, N, NNE, NE, ENE, E, ESE, SE, SSE` (ред 0 = S … 15 = SSE) — същият ред като пакет 19 Voss, затова `paket12/DIR16 sector → row = (16 − sector) % 16` (sector 0=S→row 0, 4=E→row 12, 8=N→row 8, 12=W→row 4, 15=SSW→row 1).
- **Каденция:** walk 8 кадъра × 2 ticks (0.64 s, loop); attack 4×2 (8 ticks); hurt 2×2 (4 ticks); death 4×3 (12 ticks, задържа последния). Същата като пакет 19 Voss.
- **Мащаб:** междупосочна вариация (медианна височина по ред за walk / по колона за 037): Morvessa 0.29%, Velen 0.62%, Voss walk 1.34%, Voss attack 1.29% / death 0.41% / hurt 0.70%, Gorrathul walk 0.29%, attack 0.31% / death 0.42% / hurt 0.57%, Vesperion 0.30%, Ashkarath 0.89% — всички ≤ 3%.
- **`public/art/paket20/boss-anim.json`** (manifest): `actors.<actorId>` = `{ unit, actorId, label, cell, baseline, pivot, clips }`; всеки клип: `file`, `cols`, `rows: 16`, `frames`, `ticksPerFrame`, `loop`, `task`, `nativeBaseline`, `baselineShiftY`, `pivot: [cell/2, nativeBaseline+1]`. Актьори: `morvessa → paket12-001`, `gorrathul → paket12-002`, `vesperion → paket12-003`, `ashkarath → paket12-004`, `velen → paket12-005`, `matriarch-voss → paket12-010`.

## 2. Voss нов (006) срещу пакет 19 — числа и решение

Измерено след декодиране на `public/art/paket19/voss-*.webp` (старите) и `public/art/paket20/boss-voss-*.webp` (новите), същата метрика (alpha WebP, последен видим пиксел = дъно, margin = отстъп на всеки alpha>0 пиксел от ръба на 400 клетката):

| Лист | Overflow клетки (margin<8) | Edge-touch клетки | Min margin | Дъна (размах) | Височина по посоки/колони (медиани) | Вариация |
|---|---:|---:|---:|---|---|---:|
| пакет 19 `voss-walk` | **128/128** | 47 | **0 px** | 397–399 (2) | 341–370 px | **8.08%** |
| пакет 20 `boss-voss-walk` (006) | **0/128** | 0 | **8 px** | 372–372 (0) | 296–300 px | **1.34%** |
| пакет 19 `voss-attack` | 64/64 | 33 | 0 | 397–399 | 320–360 px | 11.66% |
| пакет 20 `boss-voss-attack` (037) | **0/64** | 0 | 8 | 391–391 | 306–310 px | **1.29%** |
| пакет 19 `voss-death` | 64/64 | 15 | 0 | 397–398 | 186–361 px | 59.42% |
| пакет 20 `boss-voss-death` (037) | **0/64** | 0 | 8 | 391–391 | 241–242 px | **0.41%** |
| пакет 19 `voss-hurt` | 32/32 | 25 | 0 | 397–399 | 317–365 px | 13.81% |
| пакет 20 `boss-voss-hurt` (037) | **0/32** | 0 | 8 | 391–391 | 284–286 px | **0.70%** |

**Присъда: новият пакет 20 Voss е по-добър по всеки измерим критерий** — 0 overflow срещу 128/64/64/32 клетки с overflow (допиране до ръба) в пакет 19; стабилна линия (0 размах на дъната в 037, 0 при новия walk), мащабна вариация 1.29–1.34% срещу 8–59% в пакет 19; ключовият кадър (вдигане/удар/падане) е цял в клетката. Затова в играта Voss играе новите `paket20/boss-voss-*.webp`; `public/art/paket19/voss-*.webp` и `voss-anim.json` НЕ са трити/пипани и остават fallback (новата верига: paket20 → paket19 Voss → старите paket13/paket12 клипове). Визуално сравнение: `docs/screenshots/paket20-c3-voss-vs-paket19.png` (ред 1 = пакет 19, ред 2 = пакет 20, S кадри 1–4, crop 400×400).

## 3. Базова компенсация (числа, без прерисуване)

- Всяко копче пази native дъното си; `baselineShiftY = baseline − nativeBaseline`; `pivotY = nativeBaseline + 1` (кодът рисува всеки клип закачен за собственото си дъно, т.е. спрямо общата линия на боса клипът пада с `shift` source px по-ниско; артът не е местен).
- **Voss:** target `baseline = 391` (от 037). walk native 372 → **shift +19** (19·0.33 = 6.3 display px при `PAKET12_DISPLAY_PX.boss = 132`, клетка 400); attack/death/hurt native 391 → shift 0. Ефективна база след shift: 391 на всички клипове (размах 0).
- **Gorrathul:** target `baseline = 391` (от 037). walk native 387–388 (mode 388) → **shift +3**; ефективно 390–391 (размах 1 px ≤ 2); attack/death/hurt native 391 → shift 0.
- **Morvessa** 368 (shift 0, размах 0), **Velen** 360 (0, 0), **Vesperion** 371–372 → mode 372 (shift 0, размах 1), **Ashkarath** 386–388 → mode 388 (shift 0, размах 2). При тези босове пакетът дава само walk, така че няма междулистова разлика; старите attack/hit/death/special клипове са с отделен pivot от `anim.json` (както досега) и per-clip scale `displayCellPx / meta.cell[0]` държи еднакъв визуален размер между 384/400/512 клетки.
- Защо shift-ът е в манифеста, а не в картинката: Ivan决策 т.4 — „програмно изместване при връзване; артът не се пипа“. Guard тестът проверява `nativeBottom + baselineShiftY = actor.baseline ±2` за всеки клип и `native `размах ≤ 2 px`.

## 4. Vesperion S2/S3 изчистване (програмно, без прегенериране)

- **Метод:** в `tools/paket20-c3-build.mjs` (`cleanVesperion`), след `keyPixels` и преди измерване/компресия: в ред 0 (S), колони 2 и 3 (0-базирани индекси 1 и 2) се занулява `RGBA = 0` за всички `x <= 135` (136 колони вляво от основната фигура + върха на сабята). Изборът на границата е от анализ на свързаните компоненти: преди изчистването S2/S3 бяха един компонент, защото върхът на сабята на основната фигура се допира до фрагмента при x≈136; колона 135 е последната колона на фрагмента (S2: 25 px висок @y253–357; S3: 7 px @y253–259), а от x=136 започва сабята/фигурата (S2: 5 px @y271–275; S3: 15 px @y250–268). Маската е само по x-позиция в тези 2 клетки — тялото, сабята и моделът не се пипат; S1 и S4–S8 не се докосват.
- **Преди/след (числа от `--stats`):**

| Клетка | Изрязани px | Изрязан bbox (x: 0..135) | Компонент преди | Компонент след |
|---|---:|---|---|---|
| S2 (row 0, col 1) | 6 286 | x 0–135, y 113–372 | 1 комп., 32 051 px, bbox 88–294 × 51–372 | 1 комп., 25 765 px, bbox **136**–294 × 51–372 |
| S3 (row 0, col 2) | 3 042 | x 0–135, y 114–300 | 1 комп., 30 034 px, bbox 87–296 × 45–372 | 1 комп., 26 992 px, bbox **136**–296 × 45–372 |

- **Визуално преди/след:** `docs/screenshots/paket20-c3-vesperion-S2S3-before-after.png` (горе: оригинал 008 S2/S3 с половин фигура/ръка/крак вляво; доло: `boss-vesperion-walk.webp` S2/S3 — фрагментът го няма, основната фигура и сабята са цели). Guard тестът проверява: 0 alpha пиксела за `x<=135` в S2/S3, точно 1 компонент в двете клетки с `minX = 136`, и 1 компонент в S1/S4–S8 (маската не е пипала други клетки).

## 5. Връзване в играта (файлове и поведение)

Нов модул:
- **`src/sprites/paket20-boss.ts`** (чист, без pixi): чете `public/art/paket20/boss-anim.json`; `PAKET20_BOSS_ANIM`, `PAKET20_BOSS_UNITS` (unit → actorId), `paket20BossActorByUnit(unit)`, `paket20BossActorByActorId(id)`, `bossRowForSector(sector) = (16 − sector) % 16`, `bossSheetSize(actor, clip)`, `bossFrameIndex(rule, moving, age, clock, poseClip?)` (същата логика като `vossFrameIndex`, но от manifest правилото: walk върти по `clock` докато `moving`, attack/hit/death ползват `pose.age` при потвърдена sim поза, иначе `clock`; не-loop се задържа на последния кадър).

Промени в **`src/sprites/paket12-anim.ts`**:
- `Paket12ClipFrames` += `anim?: BossFrameRule` (timing/loop за paket20 клипове); `Paket12Atlas.animRule(clip)`.
- Нов `loadPaket20BossClips(unit, actor, meta, base, decode, timeoutMs)`: за единиците на 6-те боса зарежда paket20 клиповете (ред по посоки със `bossRowForSector`, `cell = actor.cell`, `pivot = clip.pivot` = native дъно + 1, `frameCount = clip.frames`, `anim = { clip, frames, ticksPerFrame, loop }`); ако decode/размерът не съвпаднат → унищожава зареденото, `console.warn('[paket20] …')` и връща `null` (fallback). При **walk-only** босовете (Morvessa, Velen, Vesperion, Ashkarath) в същия атлас се добавят старите клипове `attack/hit/death/special` от `anim.json` (без нови кадри за тях — пакетът не дава такива); при **Voss/Gorrathul** (пакетът има walk+attack+death+hit) старите клипове не се смесват — атласът е само paket20, както беше при пакет 19 Voss (няма `special`, `triggerBossRoar` не прави нищо за тях).
- `loadPaket12Atlas(unit)`: верига **paket20 → paket19 Voss (само unit `paket12-010`) → старите paket12/paket13 клипове от `anim.json`**. `Paket12Atlas`/`Paket12AnimSprite` не се пипат по API.
- `Paket12AnimSprite`: мулти-кадрови клипове ползват `atlas.animRule(clip)` → `bossFrameIndex(...)`; ако няма правило (пакет 19 Voss в тестове) → `vossFrameIndex(...)` както досега. **Per-clip мащаб:** `setPlacement(meta)` вече задава `baseScale = displayCellPx / meta.cell[0]` (преди беше фиксиран от първия клип), за да е еднакъв визуалният размер при смесени клетки (paket20 384/400 + стари 400/512, напр. Velen walk 384 + стар attack 512). Sub-tick часовникът (40 ms = 1 tick, `performance.now()`, четене на всеки render frame ≥30 fps) е непроменен.
- `src/render.ts`, `units.ts`, `src/sim/**`, hash/replay — **НЕ са пипани** (босовете вече минават през `Paket12AnimSprite`/`loadPaket12Atlas`, затова новите листове влизат без промяна в render/units).

## 6. Живи скрийншоти и GIF в играта

Probe: `tools/paket20-c3-live.mjs` срещу `npx vite preview --port 5321 --strictPort` (build от този worktree; `http://localhost:5321/thornvael/?mission=<...>&hero=warrior,m,medium&playtest=1&quality=high`), Playwright Chrome `channel:'chrome'` headless, 1280×720, `serviceWorkers:'block'`. **0 page errors, 0 console errors.** Preview процесът е спрян накрая.

Кой бос в коя мисия/карта (проверено в живата игра):
- **Morvessa** — `mission=m11` (Ashbrook Retreat, family `morvessa`, boss unit `paket12-001`) — нов walk.
- **Velen** — `mission=act1-world` (family `velen` + boss mod, unit `paket12-005`) — нов walk.
- **Matriarch Voss** — `mission=act2-world` (family `maggot-swarm` + boss mod, unit `paket12-010`) — нов walk + attack/death/hurt.
- **Gorrathul** — `mission=gullet-of-dunes` (family `gorrathul`, unit `paket12-002`) — нов walk + attack/death/hurt.
- **Vesperion** — `mission=drowned-choir` (family `vesperion`, unit `paket12-003`) — нов walk (изчистен S2/S3).
- **Ashkarath** — `mission=cinder-throne` (family `ashkarath`, unit `paket12-004`) — нов walk.

Probe-ът ползва само съществуващия debug bridge (`__game.step(1)` на пауза, `__game.unitArt(i)`, `__game.paket12Loaded()`, `__game.posTiles(i)`, `__game.sim.place`, `__game.centerOn`) — без нови debug hooks и без промяна в sim логиката; всички единици са с вдигнат hp, за да не излиза mission-complete панел по средата. Секторът в името на PNG-а е реалният `art.sector`, който спрайтът играе в момента на снимката (0=S, 1=SSE, … 15=SSW), и е различен за двете посоки на всеки бос.

### 6.1 Дозамерване след Claim 3 (25.12 ~06:15–07:00, branch `feat/paket20-c3-fix`, БЕЗ push)

Какво беше коригирано в `tools/paket20-c3-live.mjs` (само probe-ът; `src/**`, sim логиката и арт файловете — нищо):
- Нови аргументи `--only=<key,...>` (подмножество босове) и `--parts=walk,attack,gif` (по подразбиране и трите); `--report=<file>`.
- **Zoom 3:** probe-ът завърта реалния mouse wheel (`page.mouse.wheel(0,-240)`) до `__game.zoom() === 3` (след затваряне на intro панел, който иначе поглъща wheel-а); при `m11` първоначално zoom беше 1 → всички нови кадри са при zoom 3.
- **Attack кадър:** причината да не се хващаше досега: Morvessa/Vesperion/Ashkarath са `hexer_caster` в enemy бота (`src/sim/bot.ts`), който на planning tick (`tick % 10 === 3`) издава `order: retreat` на кастъра, ако героят е < 3.5 плочки — с герой на 2 плочки босът безкрайно се оттегля/връща и не стига до удар. Probe-ът вече: `queue({type:'order',order:'hold',ids:[0]})` за героя (през съществуващия debug bridge `queue`), на нормалните ticks държи героя на съседен тайл (до боса), а точно на planning tick го мести на ~5 плочки (в обхвата на cast 3.5–7.5, извън kite радиуса), за да не получава retreat заповед; така босът или замахва (windup/impact/attack pose), или каства. Никакви нови hooks в играта — само `sim.place`, `__game.order/queue`, `__game.step`, `__game.animation`, `__game.unitArt`, `setCameraFollow`, `centerOn`.
  - Резултат: **Morvessa** — `paket20-c3-morvessa-attack.png` (pose=attack windup, tick 44, `resolvedClip=attack`, legacy `paket12-001-attack`, sector 0, zoom 3, камерата центрирана на боса → цялата фигура в кадъра). **Vesperion** — `paket20-c3-vesperion-attack.png` (pose=attack impact, tick 93, `resolvedClip=attack`, legacy `paket12-003-attack`, sector 1, zoom 3, пълен бос). И двете са старите single-frame `attack` листове (пакет 20 дава само walk за тези два боса) — позата е реалната `attack` поза от `CombatAnimation`, не idle/walk. (При кастване Morvessa минава през `cast` → legacy `special` лист; при този run уловихме windup `attack`.)
  - За attack PNG камерата се заключва на боса (`setCameraFollow(false)` + `centerOn(bx, by-0.35)`) и след това се връща на героя за GIF-а.
- **GIF:** камерата е заключена на боса (`centerOn(bx, by-0.45)`), кадър 800×600 около екрана на боса; записват се само 16 **последователни** ticks с `pose=walk` и `resolvedClip=walk` (при спиране поредицата се рестартира и героят се премества на следващ кандидат-тайл ~2/~5 плочки, за да продължи босът да ходи); палитра/дитер се свалят автоматично (v1 128 цвята bayer → v2 96 → v3 64 none → v4 48 none), докато GIF-ът падне под 2.9 MiB (лимитът на `check-repo` е 3 MiB).
- **Проверки:** `node --check tools/paket20-c3-live.mjs` → 0; `npx @biomejs/biome@2.6.8 lint --reporter=summary` → **0 errors** (542 warnings / 133 infos, repo-wide; `tools/paket20-c3-live.mjs` 0 warnings); `node tools/check-repo.mjs` → FAIL **само** за provenance на 2-те нови PNG (`paket20-c3-morvessa-attack.png`, `paket20-c3-vesperion-attack.png`) — `assets.json`/manifest НЕ са пипани; live probe срещу `vite preview --port 5331`: **0 page errors, 0 console errors**, preview процесът е спрян.
- `docs/screenshots/paket20-c3-{morvessa,vesperion}-attack.png` (нови), `paket20-c3-{velen,gorrathul,ashkarath,vesperion}-walk.gif` (презаписани; `morvessa` и `voss` GIF-овете не са пипани). Новите 2 PNG искат provenance редове в `assets.json` от основната сесия.

### PNG (1280×720, `docs/screenshots/paket20-c3-*.png`)

| Бос | Посоки (файлове) | Attack/action кадър | Какво се вижда |
|---|---|---|---|
| Morvessa | `-morvessa-nnw.png`, `-morvessa-wsw.png` | `-morvessa-attack.png` | Нов walk лист в игра; attack кадър уловен в реалния build: `pose=attack` windup (age -2, tick 44), `resolvedClip=attack` (старият single-frame `paket12-001-attack` лист, sector 0 S), zoom 3, камерата центрирана на боса — фигурата (бяла плитка, тъмно палто, изнесена ръка) е цяла в кадъра; долу остава субтитърът на Garrick (не закрива боса) |
| Velen | `-velen-s.png`, `-velen-sw.png`, `-velen-se.png`, `-velen-sse.png`, `-velen-w.png` | `-velen-attack.png` | Нов walk (щит + боздуган), едър план; attack е старият single-frame клип |
| Voss | `-voss-ssw.png`, `-voss-nw.png`, `-voss-w.png` | `-voss-attack.png` | Нов walk (8 крака, корем) и нов attack (вдигане/удар с малко VFX), 0 розов контур |
| Gorrathul | `-gorrathul-se.png`, `-gorrathul-sse.png` | `-gorrathul-attack.png` | Нов walk и нов attack (вила вдигната, преди AoE VFX), видим |
| Vesperion | `-vesperion-sw.png`, `-vesperion-nnw.png`, `-vesperion-ese.png`, `-vesperion-ene.png`, `-vesperion-ne.png` | `-vesperion-attack.png` | Нов walk без дублирания фрагмент; attack кадър уловен в реалния build: `pose=attack` impact (age 0, tick 93), `resolvedClip=attack` (старият single-frame `paket12-003-attack` лист, sector 1 SSE), zoom 3, камерата центрирана на боса — шапка, палто и изтеглена сабя са цяли в кадъра (25! dmg + miss VFX долу при героя) |
| Ashkarath | `-ashkarath-e.png`, `-ashkarath-wsw.png`, `-ashkarath-w.png` | `-ashkarath-attack.png` | Нов walk; attack е старият single-frame клип (с огнен VFX в кадър) |
| Voss vs пакет 19 | `paket20-c3-voss-vs-paket19.png` | | S кадри 1–4: горе пакет 19, долу пакет 20 (чист contour, по-стабилен мащаб) |
| Vesperion S2/S3 | `paket20-c3-vesperion-S2S3-before-after.png` | | преди/след изчистването |

Пълен списък на реално запазените файлове (и кои посоки са хванати) — виж `docs/screenshots/` по шаблон `paket20-c3-<boss>-*.png`; в отчета на probe-а (`C:/Users/SD/AppData/Local/Temp/opencode/p20-c3-live.json`) има `shots`, `dirs`, `extra.attack`, `gif`.

### GIF (16 кадъра, 12 fps, `docs/screenshots/paket20-c3-<boss>-walk.gif`)

`paket20-c3-morvessa-walk.gif`, `-velen-walk.gif`, `-voss-walk.gif`, `-gorrathul-walk.gif`, `-vesperion-walk.gif`, `-ashkarath-walk.gif` — от реалното ходене в игра (ffmpeg palettegen/paletteuse). **Дозамерени на 25.12 ~06:15–07:00 (branch `feat/paket20-c3-fix`, виж §6.1):**
- `morvessa` (8 кадъра, 880×660) и `voss` (9 кадъра, 880×660) — **не са пипани** (оригиналните файлове от Claim 3; пълен бос в кадър).
- `velen`, `gorrathul`, `ashkarath` — **презаснети с широка рамка 800×600, 16 последователни walk ticks** (по 1 пълен 8-кадров цикъл, 2 ticks/кадър): камерата е заключена на боса (`setCameraFollow(false)` + `centerOn(bx, by-0.45)`), героят е на Hold и се премества на съседен тайл (~2 или ~5 плочки) само когато босът спре в обсег, за да продължи да марширува; броят кадри е 16 последователни (при спиране поредицата се нулира). Пълният бос (глава/оръжия/крака, клетка 396 px при zoom 3) е в кадъра и при тримата — прегледано на контактни листове (4 кадъра на бос).
- `vesperion` — също презаснет 800×600/16 кадъра (старата тясна рамка 420×440 не хващаше боса в кадър); пълен бос, центриран, чист contour.
- Размери: `velen` 3 011 868 B (v1: 128 цвята, bayer), `gorrathul` 2 895 011 B (v2: 96 цвята, bayer5), `ashkarath` 2 918 199 B (v2), `vesperion` 2 561 011 B (v1) — всички < 3 MB (лимитът на `check-repo`); `morvessa` 1 732 663 B и `voss` 1 581 153 B без промяна.

## 7. Guard тест `tests/paket20-claim3-bosses.test.ts` (10 теста) и проверки

- Manifest/връзка: 6 актьора, unit → actorId (`paket12-001..005, 010`), всички са `boss` в `PAKET12_BOSS_ORDER`; клипове/файлове/кадри/ticks/loop/task; Voss/Gorrathul имат walk+attack+death+hit, другите само walk.
- 12 WebP: съществуват, < 3 MiB всеки, общо < 12×3 MiB, alpha flag, размери = cols×cell × 16×cell, прозрачна част > 50%.
- След decode: 0 розови `m>0.35` / `>0.55`, max magenta < 0.25; 0 празни клетки; margin ≥ 8 px (0 overflow); native дъна размах ≤ 2 px на клип; `дъно + baselineShiftY = actor.baseline ± 2`; Voss target 391 shift 19, Gorrathul 391 shift 3.
- Мащаб: медианна височина по посоки ≤ 3% вариация за walk и по колони за 037.
- Vesperion: S2/S3 — 0 alpha за x≤135, точно 1 компонент с minX=136; S1/S4–S8 — 1 компонент.
- Мапинг/време: сектори → редове; `bossFrameIndex` за walk/attack/hit/death (вкл. задържане на последния кадър и отрицателни/големи времена).
- Loader: за 6-те unit-а иска paket20 файловете; Voss/Gorrathul — само 4-те paket20 клипа (без special); walk-only — нов walk 8 кадъра + стари single-frame attack/death/special; pivot y = native+1.
- Fallback: paket20 липсва → Voss пада на paket19 (`art/paket19/voss-walk.webp`), Morvessa — на старите `paket12-001-*`; paket19 файловете и manifestът съществуват и сочат старите файлове; новият manifest сочи `art/paket20/boss-voss-walk.webp`.
- Sprite: `Paket12AnimSprite` върти paket20 walk/attack/hit/death със `frameCount` 8/4/2/4, per-clip anchor (Voss walk 373/400, attack 392/400; Gorrathul walk 389/400), per-clip scale (Velen walk 132/384, стар attack 132/512).

**Обновен стар тест:** `tests/paket19-claim1-voss.test.ts` — loader интеграционният тест вече очаква paket20 файловете първи (новата верига), добавени са 2 теста: paket20 липсва → paket19 Voss; и двата липсват → старите paket13 клипове; тестът „non-Voss units“ ползва `paket12-017` (bog-leech), защото `paket12-001` вече е paket20 бос. Всички стари твърдения за paket19 manifest/файлове/пивот 398 остават непроменени и минават.

**Резултати:**
- `npx vitest run tests/paket20-claim3-bosses.test.ts tests/paket19-claim1-voss.test.ts tests/paket12-anim.test.ts tests/paket6-bosses.test.ts tests/act2-bosses.test.ts tests/combat-smoothness.test.ts tests/paket20-claim1-hero.test.ts` → **7 files, 82 tests passed**.
- `npx tsc --noEmit` → exit 0; `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx vite build` → OK (exit 0).
- `node --check tools/paket20-c3-build.mjs`, `node --check tools/paket20-c3-live.mjs` → 0 грешки.
- `npx --yes @biomejs/biome@2.6.8 lint --reporter=summary` → **0 errors** (540 warnings / 133 infos, съществуващи; новите/пипнатите файлове: 0 errors).
- `node tools/check-repo.mjs` → FAIL **само** с „no provenance entry in assets.json“ за новите файлове (12 WebP + manifest + PNG/GIF + доклада); `assets.json`, `public/chapter1-manifest.json` и регистрите НЕ са пипани — основната сесия добавя provenance и пуска `npm run manifest`.
- Live probe: 0 page errors, 0 console errors; preview процесът е спрян.

## 8. BLOCKED / остава / за Ивайло

- **BLOCKED за Иван (closure 8→1, решение т.1):** Ashkarath (6 скока: WNW, NW, NNW, N, NNE, E) и Vesperion (5 скока: SSW, SW, NNW, N, NNE) не са прегенерирани — в пакета няма коригирани листове и не измисляме нови кадри; листовете са вързани както са дадени. При Vesperion S2/S3 фрагментът е изчистен, но closure скоковете остават за прегенериране/корекция от Иван в конкретните посоки. Малките скокове при Morvessa (0), Velen (2: WNW, NNW), Voss (1: SSE), Gorrathul (2: S, W) са приети по решението и не са пипани.
- **Voss/Gorrathul attack/death/hurt:** новите листове от 037 са вързани в играта; старият `special` клип при тях вече не се зарежда (както при пакет 19 Voss) — ако Ивайло иска roar/special за Voss/Gorrathul, трябва да се добави отделно (не е в 037).
- **Walk-only босове (Morvessa, Velen, Vesperion, Ashkarath):** attack/hit/death/special остават старите single-frame paket12/пакет-13 клипове (пакетът не дава нови); в бъдещ пакет нови attack/death/hurt за тях биха влезли в същия manifest без промяна в кода (просто нов клип в `actors.<id>.clips`).
- **Бележка:** `max magenta score` на новите alpha листове е до 0.129 (при `deep 0.10`), но `residualPinkPixels` (m>0.35) = 0 и визуално няма розов контур; това са тъмни оригинални пиксели с лек топъл оттенък, не halo.
- **За Claim 4+:** ако се добавя нов Voss/Gorrathul special/roar лист — в `boss-anim.json`; Ashkarath/Vesperion closure корекциите от Иван се вкарват през `tools/paket20-c3-build.mjs` (същите имена/клетки) без промяна в кода; `assets.json` provenance за новите файлове и `npm run manifest` — от основната сесия.

## 9. Нови/променени файлове (за provenance)

Нови (public, за provenance в `assets.json`):
- `public/art/paket20/boss-anim.json` (manifest)
- `public/art/paket20/boss-{morvessa,velen,vesperion,ashkarath}-walk.webp`, `boss-{gorrathul,voss}-walk.webp`, `boss-{gorrathul,voss}-{attack,death,hurt}.webp` (12)
- `docs/screenshots/paket20-c3-*.png` (всички реални PNG от probe-а + `paket20-c3-voss-vs-paket19.png`, `paket20-c3-vesperion-S2S3-before-after.png`; от §6.1 са нови `paket20-c3-morvessa-attack.png` и `paket20-c3-vesperion-attack.png`)
- `docs/screenshots/paket20-c3-{morvessa,velen,voss,gorrathul,vesperion,ashkarath}-walk.gif` (6; от §6.1 презаписани velen/gorrathul/ashkarath/vesperion)
- `docs/PAKET20-CLAIM3.md`
- `src/sprites/paket20-boss.ts`
- `tests/paket20-claim3-bosses.test.ts`
- `tools/paket20-c3-build.mjs`, `tools/paket20-c3-live.mjs`

Променени:
- `src/sprites/paket12-anim.ts` (paket20 loader + per-clip scale/anim rule + fallback верига)
- `tests/paket19-claim1-voss.test.ts` (loader очаквания за новата верига paket20 → paket19 → стар; `paket12-017` вместо `paket12-001`)

## 10. Какво НЕ е пипано

- `src/sim/**`, hash/replay/save, `src/render.ts`, `src/sprites/units.ts`, `src/terrain.ts`, `src/worlds/*.map.json`, `src/minimap.ts`, UI css — нищо.
- Стари арт файлове и манифести: `public/art/paket12/` (вкл. `anim.json`), `public/art/paket13/`, `public/art/paket18/`, `public/art/paket19/` (вкл. `voss-*.webp` и `voss-anim.json` — само четени), `docs/ivan-paket19/`, `docs/dan-paket20` — нищо не е трито/местено/променяно.
- `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `assets.json`, `public/chapter1-manifest.json`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md` — нищо (само четени).
- `D:\downloads\_paket20-orig` — оригиналите не са местени/трити. Без `git add -A`; без push.
