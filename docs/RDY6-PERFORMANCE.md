# RDY6 — Производителност Low/Med/High с PX/SPR ефектите + авто-качество одит

Дата: 2026-12-21 ~07:05 Sofia. Агент: DeepSeek (claim 06:12).
Метод: реален production build (`vite build` от worktree), `vite preview` на
`127.0.0.1:5241`, Playwright Chromium 156 в нов headless режим
(`channel: 'chromium'`, истински GPU през ANGLE/D3D11 — не SwiftShader),
1280×720, dpr 1 (основна таблица) и dpr 2 (high-DPI проверка). Всяка
комбинация: 6 s загрявка + 20 s замер на rAF интервалите в страницата +
`__game.stats()` (`drawMs`, `stepMs`, `fps`, `resolution`, `quality`), 3
повторения, числата са медиана. 0 page/console грешки във всички замервания.

Машина: Intel Core i5-1235U (10 ядра / 12 нишки), 16 GB RAM, Intel Iris Xe
(интегрирана, D3D11). VSync в headless режима държи тавана на ~60 Hz, затова
при леки сцени разликата между нивата се вижда в `drawMs` (JS frame работа) и
в редките пропуснати кадри, а при тежките сцени — в FPS/p95.

## Сцени

- **Град:** `?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1&quality=<q>`
  — Thornwick Market: 747 единици в симулацията (23 свои, 31 NPC, 40 сгради),
  HUD, minimap, атмосфера/трева/вода/сенки.
- **Бой (кампания):** `?mission=act1-world&campaign=m01-blood-at-the-ford&hero=mage,m,medium&spawnX=70&spawnY=56&playtest=1&quality=<q>`
  — магьосник срещу глутницата Briar Hounds в Act 1 света. За да се задействат
  живи PX2/PX3/PX5 ефектите, на L1 магьосника е включен Fireball (spell id 1,
  `sim.cb.known` бит) с autocast + attack ордер на ~450 ms; `attr=100`, hp/mana
  се поддържат, за да не свърши боят преждевременно. Измерени са реални кастове
  (7 убити хънда за прозореца, 633–638 тика/20 s — еднакъв game-time и на трите
  нива).
- **Бой (стрес, вграден `?battle=1`):** 150 срещу 150 (300 единици, включително
  магьосници), непрекъснат бой. Важно честно уточнение: при Med/High
  hit-stop замразяванията са по-дълги (Low ги реже до 2 кадъра, `feel.ts`),
  затова симулацията върви ~2× по-бавно (≈283 тика/20 s срещу ≈558–586 на Low).
  Числата са валидни за кадри за еднаква стенна секунда при 300 единици, но
  gameplay-напредъкът не е еднакъв; затова това е допълнителна стрес-таблица,
  не основна.

## Основна таблица — 1280×720, dpr 1 (медиана на 3 повторения)

| Сцена | Ниво | Avg FPS | p95 ms | p99 ms | 1% low FPS | Пропуснати >20 ms | >33 ms | drawMs | Резолюция / quality | PX филтри в `airLayer` |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Град | Low | 59.79 | 17.0 | 17.1 | 58.5 | 0.08% | 1 | 1.74 | 1.00x / 0 | 0 (null) |
| Град | Med | 59.84 | 17.0 | 17.1 | 58.5 | 0.08% | 1 | 2.28 | 1.00x / 1 | 1 (bloom) |
| Град | High | 59.79 | 17.0 | 17.1 | 58.5 | 0.08% | 1 | 2.64 | 1.00x / 2 | 1 (bloom) |
| Бой (кампания) | Low | 59.79 | 17.0 | 17.1 | 58.5 | 0.08% | 1 | 2.50 | 1.00x / 0 | 0 (null) |
| Бой (кампания) | Med | 59.74 | 16.9 | 17.1 | 58.5 | 0.08% | 1 | 3.62 | 1.00x / 1 | до 4 (bloom + shockwave + displacement) |
| Бой (кампания) | High | 58.34 | 16.9 | 18.2 | 55.0 | 0.26% | 3 | 4.49 | 1.00x / 2 | до 4 (до 6 при серия удари) |
| Бой (`?battle`) | Low | 55.79 | 18.4 | 33.4 | 29.9 | 1.71% | 16 | 13.02 | 1.00x / 0 | 0 |
| Бой (`?battle`) | Med | 51.52 | 33.4 | 36.1 | 27.7 | 10.28% | 68 | 15.78 | 1.00x / 1 | 1+ (при кастове повече) |
| Бой (`?battle`) | High | 51.84 | 33.3 | 33.5 | 29.9 | 8.80% | 31 | 15.74 | 1.00x / 2 | 1+ (при кастове повече) |

Забележки към числата:
- В град и кампанийния бой и трите нива държат ~60 fps на тази машина при
  dpr 1; цената на PX/SPR се вижда в `drawMs`: град 1.74 → 2.28 → 2.64 ms
  (+52% Med, +52% High спрямо Low), бой 2.50 → 3.62 → 4.49 ms (+45% / +80%).
- Във всяко 20 s измерване има по един общ за всички нива кадър >33 ms
  (max 67–133 ms; един изолиран 834 ms в едно от трите High повторения на
  бой — вероятно външен/asset hitch, не корелира с нивото). p95/p99 не го
  отразяват; не е изхвърлян от статистиката.
- При `?battle` Low е ~55.8 fps, а Med/High ~51.5–51.8 fps с 9–10% пропуснати
  кадри (срещу 1.7% на Low) — Med/High падат до 30 fps в серии; разликата
  Med↔High е в рамките на шума при dpr 1 (еднаква резолюция, High добавя
  повече частици).
- В `?battle` High/Med реално изпълняват ~2× по-малко симулационни тикове за
  същото време заради hit-stop замразяванията (виж по-горе) — честно, не е
  скрито.

## High-DPI проверка — 1280×720 @ dpr 2 (1 повторение)

Тук dprCap на пресетите работи: Low рендира 1.00x (1280×720), Med 1.25x
(1600×900), High 2.00x (2560×1440).

| Сцена | Ниво | Avg FPS | p95 ms | p99 ms | 1% low FPS | Пропуснати >20 ms | >33 ms | drawMs | Ефективна резолюция |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Град @2x | Low | 56.14 | 18.3 | 18.7 | 53.5 | 0.1% | 1 | 1.85 | 1.00x |
| Град @2x | Med | 56.07 | 18.3 | 18.6 | 53.8 | 0.2% | 2 | 2.88 | 1.25x |
| Град @2x | High | 55.96 | 18.3 | 18.6 | 53.8 | 0.1% | 1 | 4.89 | 2.00x |
| Бой (`?battle`) @2x | Low | 55.83 | 18.3 | 34.9 | 28.7 | 1.1% | 12 | 12.16 | 1.00x |
| Бой (`?battle`) @2x | Med | 49.65 | 35.6 | 36.2 | 27.6 | 13.3% | 132 | 16.32 | 1.25x |
| Бой (`?battle`) @2x | High | 37.24 | 36.5 | 52.5 | 19.0 | 49.3% | 368 | 21.79 | 2.00x |

На 2× дисплей в тежък бой High (2.0x) пада до 37 fps с ~49% пропуснати
кадри, Med (1.25x) до 49.7 fps, Low (1.0x) държи 55.8 fps. Това е основното
място, където dprCap на пресетите има реално значение.

## PX/SPR гейтинг — код + жива проверка

Живият probe на `__game.vfx()` при Fireball autocast:
- **Low (fx 0):** `airLayer.filters = null`; `shockwaveTuning.enabled=false`,
  amp 0 / disp 0 / maxConcurrent 0; bloom не е закачен; PX частиците се
  спавнят на ~30%; трева/вода/атмосферни слоеве изключени (`quality <= 0`).
- **Med (fx 1):** bloom threshold 0.55 / bloomScale 0.7; шоквейв amp 0.55,
  displacement 0.5, maxConcurrent 2; godray gain 0.12; жива верига до 4
  филтъра (bloom + shockwave + displacement).
- **High (fx 2):** bloom 0.45 / 1.1; шоквейв 1 / 1 / maxConcurrent 4; godray
  gain 0.2; жива верига до 6 филтъра при серия Fireball удари (наблюдавани
  `["e","e","e","e","e","Bn"]` — 5 филтъра тип bloom/shockwave + displacement).
- **SPR:** SPR1 контактна сянка на всички нива, насочена cast сянка при
  `quality >= 1`; SPR2 вторична анимация на всички; SPR3 hit flash на всички;
  SPR4 outline на герой/бос е без quality-гейт — известен остатък от SPR4 реда
  (иска hook в забранения `src/render.ts`). Нови дефекти в гейтинга не са
  намерени; `render.ts` не е пипан.

## Авто-качество — код + живи тестове

Код: `resolveGraphicsMode(stored graphicsMode, legacy thornvael.quality)` →
URL `?quality=` override → `effectivePreset(mode, deviceProfile)`:
`recommendedPreset` дава Low при бавна мрежа, Ultra при tier 2 със score ≥ 96 и
desktop, High при други tier 2, Medium при tier 1, Low при tier 0. Runtime
авто-тунингът работи само в `auto` режим: `FrameTimeMonitor` (120 кадъра) +
`stepAdaptiveQuality` — при средно >20.8 ms (или p95 > 33 ms) за 2.5 s и 3 s
cooldown сваля resolution scale ×0.85 до `minScale` на пресета, после едно
ниво ефекти; при 4 s гладки кадри връща ефекти, после резолюция.

Живи резултати (реален build, 0 page грешки):

| Сценарий (override) | Профил | Auto избор |
|---|---|---|
| Реална машина (Iris Xe, 12 нишки, 8 GB, dpr 1, 1280×720) | score 61 → tier 1, desktop | **Medium** (fx 1, dprCap 1.25) |
| Симулация нисък клас: Android phone UA, 2 ядра, 2 GB, dpr 2 | score 18 → tier 0 | **Low** (fx 0, dprCap 1) |
| Симулация RTX 4070, 4 ядра, 4 GB, dpr 1, 1280×720 | score 95 → tier 2 | **High** (fx 2, dprCap 2) |
| Симулация RTX 4070, 16 нишки, 8 GB, 1920×1080 | score 100 → tier 2, desktop | **Ultra** (fx 2, dprCap 2.5) |
| Софтуерен renderer (headless shell / SwiftShader) | tier 0 | **Low** (fx 0) |

Ръчен override (живо):
- `#btn-quality` цикъл Auto → Low → Medium → High → Ultra → Auto: прилага
  точния `quality`/`resolution`, `documentElement.dataset.graphicsMode/Preset`
  и `localStorage.thornvael.graphicsMode` (+ legacy `thornvael.quality` 0/1/2).
  След reload избраният режим се пази (проверено с High → `mode=high fx=2`).
- Pause menu → Settings → Display & Graphics: бутоните `Auto`, `Retro (Low)`,
  `Balanced (Med)`, `Crisp (High)`, `Ultra` слагат съответно mode/preset/fx
  (проверено с изчакване >1 s за `live.mode`).
- URL `?quality=low` побеждава запазения режим; legacy `thornvael.quality=1`
  резолвва до Medium.
- **Runtime адаптация:** при CDP CPU throttle 10–15× в `auto` на `?battle`
  scale пада 1 → 0.85 → 0.72 → 0.65 и после ефектите 1 → 0 (работи надолу).
  След спиране на throttle ефектите се връщат 0 → 1; при borderline натоварване
  (300 единици, Medium, ~42–51 fps при fx 1 срещу ~59 fps при fx 0) ефектът
  се колебае 1 ↔ 0 на ~4–6 s заради cooldown/hysteresis, а resolution scale
  остава 0.65 (не се вдигна до 1 в 34 s наблюдение). Честно: надолу и връщане
  на ефекти работят; пълно връщане на scale не е наблюдавано в този сценарий.

## Намерен и поправен дефект (само в обхвата на ръчния override)

**Shell Settings „Quality: Low/Medium/High“ пишеше Medium като `high` в
`thornvael.graphicsMode`.** В `src/shell/settings-binder.ts` `syncDocumentQuality`
мапваше `q === 0 ? 'low' : 'high'`, т.е. изборът „Quality: Medium“ в главното
меню записваше `graphicsMode = "high"` и следващата мисия тръгваше на High
(fx 2) вместо Medium. Живо потвърдено преди поправката: click1 Low →
`gm=low`, click2 Medium → `gm=high` (btn „Quality: Medium“), click3 High →
`gm=high`. Поправка: `mode = q <= 0 ? 'low' : q === 1 ? 'medium' : 'high'` за
`thornvael.graphicsMode`; legacy `thornvael.graphicsQuality` и dataset остават
груби low/high. Guard тест: `tests/rdy6-quality-override.test.ts` (3 стъпки
Low→Medium→High проверяват `thornvael.quality`, `graphicsMode` и
`resolveGraphicsMode`). Жив retest след rebuild: Low/Medium/High записват
`gm=low/medium/high`, мисията тръгва в избрания режим.

## Препоръки (без нови системи / без промени сега)

1. За 60 Hz екрани в тежък бой авто-тунингът на Medium може да „плюе“ между
   effect tier 1 и 0 на ~4–6 s при borderline 42–51 fps; по-дълъг `fastMs` или
   хистерезис (напр. връщане само под 50% от slow прага) би стабилизирал.
   Не е пипано — извън „само измерване“ и логиката има unit тестове.
2. При 2× дисплей High (2.0x, 2560×1440) е тежък за интегриран GPU в 300-унит
   бой (37 fps); Auto на tier 1 избира Medium, което е разумно, а на tier 2
   desktop с 2× дисплей High/Ultra може да е агресивен — бъдеща настройка на
   `dprCap`/score тежестта, не сега.
3. SPR4 outline остава без quality-гейт (известен остатък, иска `render.ts`).
4. `#btn-quality` в HUD е скрит (`hud-dock` display:none) при 1280×720; ръчният
   път за играча е Pause → Settings → Display. Не е perf дефект, само бележка.

## Предавателна карта — RDY6

| Критерий | Статус | Доказателство |
|---|---|---|
| Числа в град и бой за Low/Med/High с PX/SPR | built | таблиците по-горе, 3×20 s медиани + dpr2 проверка |
| Авто-качество проверка | built | 5 живи профила + код одит + runtime адаптация с throttle |
| Ръчен override работи | built (след поправка) | pause menu 5 режима, #btn-quality цикъл, reload persistence, URL и legacy ключ; shell Medium фикс + guard тест |
| Без нови системи | built | само 1 ред-мапинг поправка в `settings-binder.ts`; `render.ts` и симулацията не са пипани |
| PX/SPR гейтинг | built | живи probe-ове (0/1/4–6 филтъра; tuning Low/Med/High) + код |
| Зелен CI + Deploy | виж DONE реда в `docs/AGENT-QUEUE.md` | commit/run ID-та |

Not yet played by a person: не — автоматизиран Playwright замер на реален GPU
(Intel Iris Xe); реален телефон не е тестван (симулиран е профил).
