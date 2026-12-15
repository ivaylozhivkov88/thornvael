# T-016 — Бос телеграфи (16) + 6 декала: render pass и визуален smoke

- Дата: 15.12.2026 · База: `1492df6` (T-044 парче 2)
- Сборка: `SITE_BASE=/ npm run build` (нов build), сервиран с `vite preview` на `http://localhost:4173/`
- Среда: Playwright Chromium (headless SwiftShader), desktop 1280×720 + mobile 390×844
- URL: `/?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,medium&playtest=1`

## Какво беше положението преди

- `AtlasOverlayPass` вече имаше pass за телеграфи и env-anim декали, но за телеграфите ползваше
  **placeholder кадрите 128×128** от `public/art-wave3/boss-telegraphs.png` (общо 23 кадъра,
  генерирани от `gen-art-wave3.py`). Те са плоски схематични форми.
- **16-те чисти изрязани телеграфа** (`public/boss-telegraphs/<boss>/<kind>.png`,
  котви по вид в `index.json`, 384/344/339 px, от `e9f2404`) стояха в repo с provenance, но
  никой код не ги зареждаше/рисуваше.
- 6-те декала = 6-те env-anim типа в `public/art-wave3/env-anims.json` (torch-flicker, bonfire,
  banner, water-wheel, cauldron, smoke-column) вече се рисуваха през `AtlasOverlayPass`
  (градове, shrine/пропове, подземия) — проверени са визуално в smoke-а по-долу.

## Промяна

- **Нов `src/sprites/boss-telegraphs.ts`**:
  - `BossTelegraphLibrary` (`bossTelegraphArt`): лениво тегли `boss-telegraphs/index.json` при
    първо искане (без boot разход), после зарежда on-demand PNG на всеки бос/вид; текстура с
    `scaleMode = 'linear'`; `preloadBoss(boss)` стартира 4-те форми на бос, щом босът е видим.
  - `explicitTelegraphPlacement(kind, size, anchor, radiusPx, angle, chargeRatio)` — чиста
    функция за геометрията: пази стария footprint (`128 * radiusPx / 58`), така че обхватът
    на телеграфите не се мени; cone сочи по ъгъла (`rotation = angle + π/2`, котва долен
    център), line е с котва ляво-център, ring/glyph центрирани; `chargeRatio` пулсира
    ring/glyph и усилва alpha.
- **`src/render/atlas-overlays.ts`**:
  - `SpritePool` вече поддържа `acquireTexture(tex, x, y, opts)` и флаг `add` → `blendMode = 'add'`
    (нулира се на `'normal'` при reuse, за да не изтича additive по други спрайтове).
  - В pass-а за телеграфи: за всеки активен телеграф (`setBossTelegraphs`) първо се взима
    чистият `bossTelegraphArt.get(boss, shape)` и се рисува additive с котва/ъгъл/размер от
    `explicitTelegraphPlacement`; ако PNG-то още не е заредено → fallback към стария atlas кадър.
  - Ambient телеграфът под видим бос при `cb.cd` 1..6 вече ползва чистите `glyph` + `ring` на
    боса (бавно въртене, пулс по charge step, alpha 0.42/0.32+), с fallback към atlas
    `glyph` + `ring/fill-N` докато текстурите се заредят. `preloadBoss()` се вика за всеки
    видим бос.
- **`src/main.ts`**: debug bridge `__game.setTelegraphs(list)` (тънък wrapper над
  `renderer.setBossTelegraphs`) — за детерминирания визуален smoke; не пипа gameplay.
- 6-те env-anim декала: без промяна по кода — вече рисувани от `AtlasOverlayPass`.

Пипнати файлове: `src/sprites/boss-telegraphs.ts` (нов), `src/render/atlas-overlays.ts`,
`src/main.ts`, `tests/boss-telegraphs.test.ts` (нов), този доклад. Без нов арт, без
`assets.json`, без `src/doll*`, без `.planning/**`.

## Визуален smoke (нов build)

Скрипт: `%TEMP%/t016-smoke.mjs`; резултат: `D:\downloads\t016-smoke\result.json`.
Снимки (извън repo):

| Файл | Какво показва |
|---|---|
| `t016-telegraphs-morvessa-gorrathul.png` | desktop, 8 чисти телеграфа: morvessa + gorrathul × cone/ring/line/glyph, additive върху терена (тъмните квадрати от непрозрачния фон изчезнаха) |
| `t016-telegraphs-vesperion-ashkarath.png` | desktop, останалите 8: vesperion + ashkarath × 4 форми |
| `t016-ambient-boss.png` | реален боен кадър: видим `gorrathul` (cd 5) → чистите му glyph + ring се рисуват под него в draw loop |
| `t016-town-env-anims.png` | Thornwick: градски сгради, NPC, огньове/факли, знамена — env-anim декалите се виждат (6 типа) |
| `t016-telegraphs-mobile.png` | mobile 390×844, morvessa × 4 форми |

Технически числа (smoke):
- 16/16 чисти PNG + `index.json` → HTTP **200**; 0 HTTP ≥ 400.
- `errors: []`, `consoleErrors: []` (desktop и mobile).
- Ambient: `ok: true` (мутиран видим враг `family='gorrathul'`, `cd=5`; реальният render loop
  нарисува clean glyph+ring).
- Първоначално бях забравил `add: true` за явните телеграфи → на снимките се виждаха черни
  квадрати; след корекцията са additive и фонът е прозрачен (визуално потвърдено).

## Проверки

- `npm run typecheck` — exit 0
- `npx vitest run tests/boss-telegraphs.test.ts` — 4/4 pass (16 PNG/индекс файла, котви,
  footprint 128→256px при radius 116, cone/line ротация, charge пулс)
- `SITE_BASE=/ npm run build` — exit 0
- `node tools/check-repo.mjs` — tracked нарушения 0 (untracked собственикови → exit 1)

## Рискове / непроверено

- Clean телеграфите се теглят при първа поява на бос (индекс + 4 PNG ≈ 0.7–1 MB на бос);
  докато пристигнат, се показва старият atlas кадър (fallback) — без празен кадър.
- `index.json` е статичен; ако липсва/мрежата падне, pass-ът остава изцяло на стария atlas.
- Активните cone/ring/line телеграфи в нормална игра зависят от `setBossTelegraphs` (днес
  няма producer в sim — ambient glyph/ring е това, което се вижда при charge); smoke-ът за
  16-те форми е през debug bridge `__game.setTelegraphs`. Не е добавяна нова бойна система
  или баланс (забранено за T-016).
- 6-те env-anim декала са проверени визуално в Thornwick (desktop снимка), не с отделен
  automated assert; те са налични и преди задачата.
