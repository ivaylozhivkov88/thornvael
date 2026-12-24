# Пакет 19 — Claim 1: Matriarch Voss пренормализация + вкарване в играта

Дата: 2026-12-24 · Branch: `feat/paket19-claim1` (от `origin/main` @ `63c3c379`, worktree `D:\ROM 2 clone\_wt-p19c1`) · Без push.

Оригинали (lossless, точен `#FF00FF`): `D:\downloads\_paket19-orig\paket19-013-walk.webp`, `paket19-014-attack.webp`, `paket19-014-death.webp`, `paket19-014-hurt.webp` — НЕ са местени/трити и НЕ са качвани в repo-то. Staging `.webp.b64` файловете на Muse в `public/art/paket19/` (001–003) не са пипани.

## 1. Pipeline (какво е направено)

Репо-скриптове (всички са възпроизводими, `sharp`):

1. **Keying** — `tools/paket19-keying.mjs` (`keyPixels`, параметри по подразбиране: threshold 0.015, deep 0.10, depth 3) върху оригинала ПРЕДИ нормализация. Точен `#FF00FF` → alpha 0; fringe до 3 px + малки/тънки deep magenta компоненти → un-premultiply; вътрешността на модела е непокътната. Резултат за 4-те листа: **0 остатъчни розови пиксела** (`m>0.35`), 0 силно розови (`m>0.55`), max magenta score 0.098 (под deep прага, оригинални топли/тъмни пиксели). Големият лилав плащ на Voss е оцветен в лилаво в оригинала — `deepKeptLargePixels = 0` (не е имало голям magenta-кандидат за триене изобщо), т.е. плащът е запазен.
2. **Измерване на преди** — `tools/paket19-voss-normalize.mjs` (`measureKeyed`): за всяка клетка (кадър × посока) главната фигура = най-голямата 8-свързана компонента на `alpha >= 16` (така дребните фрагменти, преминали от съседна клетка, не влияят на дъното). Дъно = последен ред с `alpha >= 128` в главната фигура. Мерят се още bbox височина/широчина, alpha-центроид x, фрагменти по ръбовете.
3. **Пренормализация** — `normalizeKeyed`: всяка клетка се премества вертикално с цяло число `dy = BASELINE − bottom`, с `BASELINE = 397` (0-базиран ред в 400×400 клетката; 2 px долен margin). Ако `dy` би извадил пиксел (`alpha > 0`) над `y=0`, `dy` се ограничава до `−minY` (не се отрязва нищо). **Хоризонтално: `dx = 0`** (вж. §3). Само транслация на цялата клетка в паметта; запълване с прозрачно; alpha/цветове непокътнати. След това RGB на напълно прозрачните пиксели се нулира (невидимо, само за компресията).
4. **Компресия** — само на финалния alpha резултат: WebP, lossy цвят + `alphaQuality: 100` (lossless alpha), `effort: 6`. Walk е по-голям (8 кадъра) → `quality 74, preset picture`; attack/death/hurt → `quality 90, preset default`. Всички < 3 MiB.
5. **QA контактни листове** — `tools/paket19-voss-qa.mjs`: преди/след, посоки S/W/N/E, всички кадри, червена линия на `y=397`.
6. **Вкарване в играта** — `public/art/paket19/voss-anim.json` + `src/sprites/paket19-voss.ts` + минимални промени в `src/sprites/paket12-anim.ts` (без `src/render.ts`).
7. **Live probe** — `tools/paket19-c1-live.mjs` (production preview, Playwright Chrome headless).

## 2. Измервания преди/след (по alpha, 0-базиран y, клетка 400×400)

Всички числа са за главната фигура на всяка клетка (виж §1.2); проверени и върху **декодираните** финални WebP файлове (guard тест).

| Лист | Клетки | Дъно преди (min–max, медиана, размах) | Дъно след (min–max, медиана, размах) | `dy` (min..max, мед., clamp-нати) | Височина мед. (min–max) | Широчина мед. (min–max) |
|---|---:|---|---|---|---|---|
| walk (8×16) | 128 | 353–397, мед. 383, **размах 44** | **397–397**, мед. 397, **размах 0** | 0..44, мед. 15, 0 | 359 (313–377) | 364 (327–394) |
| attack (4×16) | 64 | 345–399, мед. 377, **размах 54** | **397–399**, мед. 397, **размах 2** | −2..52, мед. 21, **1** | 335 (243–377) | 377 (337–400) |
| death (4×16) | 64 | 359–390, мед. 375, **размах 31** | **397–397**, мед. 397, **размах 0** | 7..38, мед. 22, 0 | 231 (154–363) | 365 (286–383) |
| hurt (2×16) | 32 | 352–382, мед. 371, **размах 30** | **397–397**, мед. 397, **размах 0** | 15..45, мед. 26, 0 | 317 (242–363) | 376 (261–393) |

- **Общо между 4-те листа след корекцията: дъна 397–399 → размах 2 px (≤ 2 px).** Във всеки лист размахът е 0–2 px.
- Единствената clamp-ната клетка: **attack, посока SSW (ред 1), кадър 2** — оригиналното дъно е 399, а фигурата е висока 400 px (`minY=0`, вдигнатите предни крака вече са отрязани от горния ръб на клетката в оригинала). `dy = 0` вместо −2, за да не се отреже още от върха; дъното остава 399 (2 px под общата линия). Това е единствената клетка извън 397; не е отрязан нито един пиксел.
- Медиани преди (за сверка с Muse): walk 383, attack 377, death 375, hurt 371 → съвпадат с посочените от Muse (384/377/375/371.5; малката разлика е от threshold-а за дъно/главна компонента).

### Дъно преди по посоки (медиана [min–max]) — walk

`S 392[381–396] · SSW 391[380–397] · SW 391[387–397] · WSW 389[373–392] · W 368[364–396] · WNW 365[356–389] · NW 381[354–393] · NNW 374[367–375] · N 384[353–391] · NNE 375[359–385] · NE 375[374–376] · ENE 376[367–382] · E 383[376–390] · ESE 384[382–386] · SE 386[379–387] · SSE 385[383–387]`

След корекцията: всяка посока/кадър е на 397 (walk/death/hurt) или 397–399 (attack, само SSW кадър 2 е 399).

## 3. Хоризонтална корекция и мащабна вариация

### Хоризонтален дрейф (измерен, НЕ е коригиран — `dx = 0`)

Alpha-центроид x на главната фигура по посоки (медиана, клетка център = 200):

- **walk**: 170.0 (E) … 226.0 (NNW); медиана на листа 199.1; всички клетки 155.1–233.9.
- **attack**: 163.7 (NNE) … 231.4 (SW); медиана 198.6; всички 148.0–241.7.
- **death**: 176.4 (ENE) … 216.4 (NNW); медиана 192.1; всички 167.1–225.9.
- **hurt**: 206.2 (SSE) … 255.5 (SSW); медиана 216.4; всички 173.8–255.5.

Посоките S↔W и N↔E имат систематично отместване ±27 px заради анатомията (огромният корем/плащ е отзад — при профил/гръб центроидът тежи към корема, при фронт е централен). **Решение: не се мести хоризонтално**, защото: (а) pivot-ът на клетката (200, 398) е центриран по тяло/глава, а не по корема — центроидът не е правилният pivot; (б) фигурите вече опират в хоризонталните ръбове на клетките (вж. §4), всяко хоризонтално местене би отрязало още; (в) вътре в посока кадрите имат собствено люлеене (част от анимацията). Ако Иван реши, компенсация по посока може да е pivot по лист/посока в engine (като геройските 3 px), но не е пипано.

### Мащабна вариация по посоки (НЕ е оправяна — само измерена)

Медиани по посока на височина × широчина на главната фигура:

- **walk**: височина 336 (WNW) – 369 (S/ESE/SE) → ~33 px (≈10%) между посоки; широчина 349 (NE/ENE) – 387 (ESE) → ~38 px.
- **attack**: височина 320 (WNW) – 354 (S/SSW) → ~34 px; широчина 368 (N) – 390 (SW) → ~22 px.
- **hurt**: височина 317 (NNE) – 363 (E/SSE) → ~46 px; широчина 376–393.
- **death**: височина 180 (SSE) – 360 (SSW) — тук спадането е позата на колапса (очаквано), широчина 337–381.

Височините варират и по кадри в една посока (напр. walk S 313–377 — присядане/стъпване). Това е мащабна/пропорционална вариация на генерацията между посоки (най-видимо ~10% при walk/attack/hurt), **не е коригирано с мащабиране/прерисуване** — за Иван в следващ пакет. В играта при 132 px клетка разликата е ~10 px и не личи като скокове на базата (краката са на една линия); вж. контактните листове.

## 4. Открито в оригиналите: съдържание, преминаващо границата на клетката (за Иван, НЕ е поправяно)

При рязане на грида някои фигури в оригиналните листове не се побират в 400×400 клетката си и преливат в съседната колона: част от фигурата отива на ръба на предишната/следващата клетка, а в съседната клетка се появява отделен фрагмент (2–32 px широк). Измерено (компоненти с `alpha>=16`, не главната):

| Лист | Клетки с фрагмент отляво (макс. px) | Клетки с фрагмент отдясно (макс. px) | Главна фигура опира в `x=0` (отрязан ръб) |
|---|---:|---:|---:|
| walk | 1 (1 px) | 19 (до 22 px) | 23 клетки |
| attack | 4 (до 7 px) | 17 (до 10 px) | 18 клетки |
| death | 2 (до 19 px) | 6 (до 22 px) | 5 клетки |
| hurt | 12 (до **32 px**) | 3 (до 6 px) | 0 |

Най-сериозно е при **hurt**: кадър 1 (лявата колона) излиза надясно с до 32 px извън клетката си; при рязане кадър 1 е отрязан отдясно, а кадър 2 носи неговия фрагмент вляво (общо ~9 900 px фрагменти в 12 клетки от 16 посоки). **Не е трито/местено** (правилото е само транслация на клетката; фрагментите са част от оригинала). В in-game скрийншотите при zoom 3 и 132 px клетка не се забелязва розов контур или очевидно изяден ръб; при по-голям zoom/бъдещ idle би могло да се види. Препоръка за Иван: генерация с margin (фигурата да не докосва ръба на клетката) или по-широка клетка за Voss; при следващ пакет да се пре-режат от пълния лист.

## 5. Финални alpha листове (`public/art/paket19/`)

| Файл | Размер (px) | Мрежа | Байтове | MiB | Качество | След декодиране: дъна (min–max) | Розови `m>0.35` / `m>0.55` | max magenta score | Alpha flag |
|---|---:|---|---:|---:|---|---|---|---:|---|
| `voss-walk.webp` | 3200×6400 | 8 кол. × 16 ред. | 3 103 850 | 2.96 | q74, preset picture, aq100 | 397–399 (размах 2; главни фигури 397) | 0 / 0 | 0.165 | да |
| `voss-attack.webp` | 1600×6400 | 4 × 16 | 2 476 032 | 2.36 | q90, default, aq100 | 397–399 (размах 2; 1 клетка 399) | 0 / 0 | 0.129 | да |
| `voss-death.webp` | 1600×6400 | 4 × 16 | 1 966 828 | 1.88 | q90, default, aq100 | 397–398 (размах 1; главни 397) | 0 / 0 | 0.118 | да |
| `voss-hurt.webp` | 800×6400 | 2 × 16 | 1 189 262 | 1.13 | q90, default, aq100 | 397–399 (размах 2; главни 397) | 0 / 0 | 0.122 | да |

- Всички < 3 MiB (лимит 3 145 728 B). Walk е с 53 KB под лимита; ако при бъдещ `sharp`/libwebp ъпдейт надебелее, падане на `quality` до 70 дава ~2.9 MiB.
- Гориво: lossy WebP сваля малко цветовете (max magenta score 0.098→0.165), но няма нови розови пиксели; alpha е lossless (`alphaQuality: 100`).
- `public/art/paket19/voss-anim.json` — манифест: unit `paket12-010`, actorId `matriarch-voss`, 16 посоки (ред 0 = S … 15 = SSE), клетка 400×400, pivot `[200, 398]`, baseline 398, клипове walk/attack/hit/death с файл, колони, кадри, `ticksPerFrame`, `loop`.
- Оригиналните имена/файлове на Иван не са в repo-то.

### Контактни листове (преди/след, червена базова линия y=397)

- `docs/screenshots/paket19-c1-baseline-before-after-walk.png` (1024×1168)
- `docs/screenshots/paket19-c1-baseline-before-after-attack.png` (544×1168)
- `docs/screenshots/paket19-c1-baseline-before-after-death.png` (544×1168)
- `docs/screenshots/paket19-c1-baseline-before-after-hurt.png` (430×1168)

прегледани с `read`: преди — дъната плуват (S/W/N/E); след — всички стъпват на червената линия. При attack S кадър 2 (вдигнати крака) си личи, че върхът е отрязан от горния роб на клетката още в оригинала (същата clamp-ната клетка).

## 6. Вкарване в играта (само визуално; `src/sim/**` НЕ е пипан)

Мапинг: Voss е `paket12-010` (`PAKET12_BOSS_ORDER[9] = 'matriarch-voss'`; `paket12ActorForSimUnit('maggot-swarm', ['boss']) → paket12-010`). Не се пипа `anim.json` — старите paket13 записи остават за fallback и тестовете в `tests/paket12-anim.test.ts` минават непроменени.

- **`src/sprites/paket19-voss.ts`** (нов, чист модул без pixi): чете `voss-anim.json`; `vossRowForSector(sector) = (16 − sector) % 16` (paket12/DIR16 секторите са в обратна посока: 0=S, 4=E, 8=N, 12=W → редове 0,12,8,4); `vossFrameIndex(clip, moving, age, clock, poseClip)`; `vossSheetSize`.
- **`src/sprites/paket12-anim.ts`** (минимални промени):
  - `Paket12ClipFrames.frameCount?` (1 по подразбиране = статична клетка на посока; N = multi-frame, layout `frames[sector * N + frame]`); `Paket12Atlas.frameCount(clip)` и `frame(clip, sector, frameIndex = 0)` — за старите клипове индексът е идентичен на предишния.
  - `loadPaket19VossClips(...)`: за unit `paket12-010` зарежда 4-те `art/paket19/voss-*.webp` (вече alpha → decoder-ът ги ползва директно без chroma-key), реже текстури по `(row = vossRowForSector(sector), col = frame)`; ако **което и да е** от 4-те липсва/не се декодира/е с грешен размер → `console.warn` и **fallback към старите paket13/paket12 клипове** от `anim.json`. Другите unit-и не пипат paket19.
  - `Paket12AnimSprite.update`: за multi-frame клип изчислява `animFrame` чрез `vossFrameIndex` с **sub-tick фракция** от реалното време (`performance.now()`, 40 ms = един 25 Hz sim tick): часовникът се движи на всеки render frame (≥30/60 fps четене, плавно превключване на посока/кадър), без нови кадри. Каденция на уникалните кадри (както са дадени, D2-стил): walk 8 кадъра × 2 ticks = 16 ticks (0.64 s, 12.5 кадъра/с, цикъл; стоене → кадър 0), attack 4 × 2 = 8 ticks, hurt (hit) 2 × 2 = 4 ticks, death 4 × 3 = 12 ticks (задържа последния). Ако sim потвърди поза (`pose.clip` attack/hurt/die), се ползва `pose.age` (+ фракция), за да съвпадне ударът; walk се върти от часовника. Скоростта е в `ticksPerFrame` в манифеста, ако трябва да се настрой.
  - `inspect()` добавя `animFrame` и `frameCount` (старите полета непроменени; `frame` за стари клипове е `clip/sector`, за Voss `clip/sector#frame`).
- **`src/render.ts` — НЕ е пипан.** `createUnitSprite`/`update` вече викат `loadPaket12Atlas`/`Paket12AnimSprite` за `paket12-010`, така че Voss автоматично получава новите листове. Fallback: ако новите липсват, `loadPaket12Atlas` връща старите клипове.
- `src/sim/**`, hash/replay/save, `public/art/paket12/anim.json`, `public/art/paket13/`, staging b64 — НЕ са пипани.

## 7. Скрийншоти в играта (production build, реален preview)

Probe: `tools/paket19-c1-live.mjs` срещу `npx vite preview --port 5313` (build от този worktree, `?mission=act2-world&hero=warrior,m,medium&playtest=1&quality=high`), Playwright Chrome headless (`channel:'chrome'`), 1280×720, `serviceWorkers:'block'`. **0 page errors, 0 console errors.** Preview процесът е спрян след probe-а.

Voss в играта: `act2-world`, unit id 315, `family='maggot-swarm'`, `bossMods=['cursed','extra_fast','boss']` → `unitArt(315)` = `{kind:'paket12-actor', unit:'paket12-010', frameCount:8/4/2…}`. Проверка на реални кадри с пауза и `window.__game.step(1)` (само за probe, без промяна в sim логиката): хероят се телепортира от съответната страна на Voss, Voss се обръща и върви към него; камерата е центрирана върху нея, zoom 3.

| Файл | Какво се вижда | Sector / frame |
|---|---|---|
| `docs/screenshots/paket19-c1-voss-ingame-s.png` | Voss фронтално (S), върви към героя отдолу, цялата фигура, краката на линията на земята | sector 0, `walk/0#4` |
| `docs/screenshots/paket19-c1-voss-ingame-e.png` | Voss в профил надясно (E), героят отдясно | sector 4, `walk/4#6` |
| `docs/screenshots/paket19-c1-voss-ingame-n.png` | Voss отзад (N), корем/гръб, героят отгоре | sector 8, `walk/8#6` |
| `docs/screenshots/paket19-c1-voss-ingame-w.png` | Voss в профил наляво (W), героят отляво | sector 12, `walk/12#6` |
| `docs/screenshots/paket19-c1-voss-ingame-attack.png` | Voss в attack кадър (вдигнати предни крака), S, пълен кадър без HUD отгоре | sector 0, `attack/0#1` |
| `docs/screenshots/paket19-c1-voss-ingame-death.png` | Voss в death финалния кадър (срутена), S; (бонус, върху нея има бъдещи/остатъчни телеграфни кръгове от бос ability-тата) | sector 0, `death/0#3` |

Всички 6 са прегледани с `read`: Voss е видим, използва новите много-кадрови листове (посоките S/E/N/W съвпадат с движението към героя), няма розов контур/изядени ръбове, краката стъпват на една линия (съвпада с selection ring-а), мащабът е един и същ между посоките в кадъра (132 px клетка, `baseScale 0.33`, без per-clip scale). Забележка: при zoom 3 и HUD-а горната част на Voss в S кадъра е плътно под горната лента, но е видима; N кадърът е с героя над нея (име-плака). Отчет от probe-а: `C:/Users/SD/AppData/Local/Temp/opencode/p19-live.json` (не е в repo).

## 8. Guard тест `tests/paket19-claim1-voss.test.ts`

- Манифест/връзка: `unit = paket12-010`, `paket12ActorByUnit('paket12-010').id = 'matriarch-voss'`, `PAKET12_BOSS_ORDER[9]`, `paket12ActorForSimUnit('maggot-swarm',['boss'])`, 16 посоки в paket-19 реда, pivot/baseline, 4 клипа с колони/кадри.
- 4-те файла съществуват, < 3 MiB, размери = кол.×400 × 16×400, WebP alpha flag, прозрачна част > 50%.
- Декодирани с `sharp`: дъна на всички клетки в 397–399 (размах ≤2 px на лист и общо); главни фигури: 397 навсякъде освен clamp-натата attack клетка 399; 0 розови `m>0.35`, 0 силни `m>0.55`, max magenta score < 0.25.
- Мапинг на сектори/редове и frame selection (walk loop/hold, attack/hurt/death clamp, отрицателен windup age → 0).
- `Paket12AnimSprite` с multi-frame atlas: `frameCount` 8/4/2/4, смяна на animFrame, sector, resolvedClip.
- Loader seam: Voss зарежда `art/paket19/voss-*.webp`, E сектор (4) → ред 12, кадър 3 → колона 3; при липсващ paket19 лист fallback към `paket13-007-walk/attack`, `paket13-008-death` с `frameCount 1`; `paket12-001` не пипа paket19; `anim.json` записите за Voss непроменени.

## 9. Проверки (резултати)

- `npx vitest run tests/paket19-claim1-voss.test.ts tests/paket12-anim.test.ts tests/paket6-bosses.test.ts tests/act2-bosses.test.ts tests/act2-boss-units.test.ts tests/combat-animation.test.ts tests/combat.test.ts tests/unit-animation.test.ts` → **8 files, 95 tests passed**.
- `npx tsc --noEmit` → exit 0. `npx tsc --noEmit -p tsconfig.sw.json` → exit 0.
- `npx biome check src/sprites/paket12-anim.ts src/sprites/paket19-voss.ts tests/paket19-claim1-voss.test.ts` → exit 0.
- `npx vite build` → OK (exit 0).
- `node tools/check-repo.mjs` → FAIL **само** с липсващи provenance редове в `assets.json` за 4-те WebP листа и 10-те QA/live PNG-та (очаквано; `assets.json` и `public/chapter1-manifest.json` НЕ са пипани — основната сесия добавя provenance и пуска `npm run manifest`).
- Live probe: 0 page/console errors; preview процесът е спрян, порт 5313 е свободен.

## 10. Какво НЕ е пипано

- Модел/мащаб: никакво прерисуване, мащабиране, retouch, преоцветяване или триене на пиксели; само keying (Claim 0 pipeline), вертикална транслация на клетка и компресия на финалния alpha.
- `src/sim/**`, `src/sim/path.ts`, `src/terrain.ts`, `src/worlds/*.map.json`, `src/minimap.ts`, UI css — нищо.
- `src/render.ts` — нищо.
- `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `docs/AGENT-QUEUE.md`, `assets.json`, `public/chapter1-manifest.json`, `docs/ivan-paket19/`, `public/art/paket19/*.b64`, `docs/ivan-paket18/`, `public/art/paket18/`, старите `public/art/paket12/` файлове и `anim.json`, `public/art/paket13/`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md` — нищо.
- `D:\downloads\_paket19-orig` — оригиналите не са местени/трити. Без `git add -A`; без push.

## 11. Нови/променени файлове в този claim

Нови (за provenance):
- `public/art/paket19/voss-walk.webp`, `voss-attack.webp`, `voss-death.webp`, `voss-hurt.webp`
- `public/art/paket19/voss-anim.json` (manifest, не е бинарен; provenance по преценка)
- `docs/screenshots/paket19-c1-baseline-before-after-walk.png`, `-attack.png`, `-death.png`, `-hurt.png`
- `docs/screenshots/paket19-c1-voss-ingame-s.png`, `-e.png`, `-n.png`, `-w.png`, `-attack.png`, `-death.png`
- `docs/PAKET19-CLAIM1.md`
- `src/sprites/paket19-voss.ts`
- `tests/paket19-claim1-voss.test.ts`
- `tools/paket19-voss-normalize.mjs`, `tools/paket19-voss-qa.mjs`, `tools/paket19-c1-live.mjs`

Променен:
- `src/sprites/paket12-anim.ts` (multi-frame поддръжка + Voss loader/fallback; обратно съвместимо).

## 12. BLOCKED / бележки за Claim 2+ и за Ивайло

- **Няма BLOCKED за Claim 1**: 4-те листа са готови, вкарани в играта и видени в играта в S/E/N/W + attack (+death).
- За Иван (следващ пакет): (1) **клетъчен overflow** — фигури излизат от 400×400 клетката (до 22 px при walk/attack/death и до 32 px при hurt кадър 1 → отрязани ръбове/фрагменти в съседната клетка, §4); (2) **мащабна вариация по посоки** ~10% при walk/attack/hurt (§3); (3) **attack SSW кадър 2** е висок 400 px и вдигнатите крака са отрязани от горния роб още в оригинала; (4) **хоризонтален дрейф** на центроида ±27 px по посоки (§3) — ако иска pivot по посока, това е engine/манифест решение.
- За Claim 3 (босове): същият модел на `Paket12ClipFrames`/`frameCount`/manifest е преизползваем за Morvessa/Velen/Gorrathul/Vesperion/Ashkarath (384/400 клетка, 8/4/4/2 кадъра, 16 посоки); Morvessa/Velen са 384×384 клетка → нов манифест на бос, без пипане на render.
- Анимационна каденция: уникалните кадри се сменят на 12.5/с (walk/attack/hurt) и 8.3/с (death), както са дадени кадрите; часовникът/посоките/позицията се интерполират на всеки render frame (≥30 fps четене), без нови кадри. Ако Ивайло иска по-бърз цикъл — `ticksPerFrame` в `voss-anim.json`.
