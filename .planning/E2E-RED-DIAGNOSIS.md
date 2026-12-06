# E2E червено на CI — диагноза (Thornvael)

Дата: 2026-12-06 · HEAD: `eff4876` · Работно дърво: `C:\Users\SD\AppData\Local\Temp\opencode\tv-e2e` (клон `diag/e2e-red`)
Нищо в main repo, нито в тестовете не е променяно. Всички измервания са от това дърво, порт 4185.

---

## 1. Инвентар на провалите

### `abfc0e7` (`e2e-abfc.log`) — 25 failed / 50 passed, 50.4 min

| № | Spec | Начин на провал |
|---|---|---|
| 13, 14 | `hud-layout.spec.ts:89:5`, HUD **900x450** и **844x390** | `locator.click` на `.squad-bar .squad-member.is-hero` → **120 s timeout**, „element is not visible“ (елементът е резолвнат в DOM, но невидим) |
| 1 | `android-install.spec.ts:18:5` 844x390 | `expect(#btn-install).toBeVisible()` → **hidden**, 5 s |
| 3, 4 | `big-pass-journey.spec.ts:74:3` (900x450), `:133:3` (390x844) | `#btn-inv` → **hidden** / 120 s click timeout |
| 5–10 | `hero-equipment.spec.ts` (3 mouse + 3 finger) | 120 s timeout (finger вариантите: `setup()` цъка `#btn-inv`) |
| 2 | `art.spec.ts:56:1` | стига до `#btn-controls` и 120 s timeout (в abfc) |
| 23, 25 | `smoke.spec.ts:42`, `squad-controls.spec.ts:358` | timeout / геометрия (`squadBoxes.length = 2`, очаквани ≥ 4) |
| 11, 12, 15–22, 24 | `hero-presentation`, `keyboard`, `preferences`, `savebackup`, `smoke:load` | 120 s test timeout (каскада от същия HUD режим) |

### `eff4876` (`e2e-fail.log`) — 18 failed / 57 passed, 34.4 min

| Група | Тестове | Режим |
|---|---|---|
| A. HUD е скрит/свит | `android-install:18` 844x390 (`#btn-install` hidden), `big-pass:133` 390x844 (`#btn-inv` hidden), `big-pass:74` (`#btn-inv` 120 s click timeout) | assertion / click timeout |
| B. Арт boot | `art:13`, `art:56`, `art:70`, `combat-animation:33`, `combat-animation:99`, `combat-art` ×6 (`stand/walk/attack/cast/hurt/die`) | `page.waitForFunction(... unitArt(0)?.frame / previewArt()?.[0]?.frame)` → 120 s |
| C. Числова регресия | `artbudget:17` | `approxAtlasBytes` 486 539 264 ≠ 335 544 320 |
| D. Съдържание на squad | `squad-controls:358` | `squadBoxes.length` = 2, очаквани ≥ 4 |
| E. Touch sheet | `hero-equipment:128/146/168` | 120 s timeout |

**Важно:** `hud-layout` **не** е в списъка на `eff4876`, но е в `abfc0e7`. Тоест този синдром е флаки по режим/среда, не постоянно червен — виж §3.

---

## 2. Код, който участва

`src/ui/mobile-hud.ts:21-22`
```ts
const COMPACT_QUERY =
  '(pointer: coarse) and ((max-width: 900px) or (max-height: 500px))';
```
`apply()` (ред 154-160) слага `body.hud-compact` при `mql.matches`.

`src/style.css:7182-7188` — при `body.hud-compact`:
```css
body.hud-compact #hint,
body.hud-compact #btn-controls,
body.hud-compact #btn-missions,
body.hud-compact #btn-saves,
body.hud-compact #btn-install,
body.hud-compact #btn-credits {
  display: none !important;
}
```
`src/style.css:7417-7420` — `.utility-buttons { display: none }` и се показва само с `.is-open` (там живее `#btn-inv`).

`src/main.ts:6558-6562` — при compact:
```ts
if (compact) squadBar.setCollapsed(true);
```
`src/ui/squad-bar.ts:510-513` — collapse слага `hidden` на целия `.squad-bar-list`:
```ts
this.listEl.hidden = this.collapsed;
```

Тоест при compact: squad bar-ът е свит до chip, `.squad-member` са в `hidden` контейнер (0×0), `#btn-install`/`#btn-controls` са `display:none`, `#btn-inv` е в затворен „⋯“ грид.

---

## 3. Възпроизвеждане и измерени времена

Команди (в worktree; `node_modules` е junction към main repo; `npm run build` е направен веднъж, `dist` се сервира с `vite preview`):

```powershell
# 1) Нормално (pointer: fine), както е при локален Chrome/headless на Windows
$env:PW_PORT="4185"; npx playwright test e2e/hud-layout.spec.ts --reporter=list
# 2) CI-еквивалент: същинската media заявка, но с coarse pointer (hasTouch)
#    diag.config.ts = base config + use.hasTouch:true; НЕ пипа тестовете
$env:PW_PORT="4185"; $env:CI="1"; npx playwright test e2e/hud-layout.spec.ts --config diag.config.ts -g "HUD 900x450|HUD 844x390"
```

| Run | Резултат | Времена |
|---|---|---|
| `hud-layout`, pointer fine | **3 passed** | 1366x768 17.1 s · 900x450 13.3 s · 844x390 12.3 s (общо 46.2 s) |
| `hud-layout`, coarse (hasTouch), CI timeout | **2 failed** | и двата точно 120 s, call log **буквално идентичен** с CI: `locator resolved to <button … class="squad-member is-hero is-selected">` → `element is not visible` |
| `art.spec` „all in-game models“, coarse | pass | 24.6 s |
| `artbudget`, coarse | pass | 46.9 s, `approxAtlasBytes = 335544320` (точно колкото очаква тестът) |
| `squad-controls` „44px touch geometry“, pointer fine | **fail** | 8.2 s, `squadBoxes.length = 2` |
| `android-install` 844x390, pointer fine (тестът сам задава `hasTouch`) | **fail** | 5 s, `#btn-install` → hidden |
| `art.spec` „normal hero animates“, coarse | **fail** | 60 s на `unitArt(0)` |

DOM проба при coarse, 900x450:
```json
{"coarse":true,"bodyClass":"hud-compact",
 "squadBarClass":"squad-bar is-compact is-mobile-landscape is-collapsed",
 "squadListHidden":true,"heroVisible":{"w":0,"h":0},
 "#btn-install":"display:none","#btn-controls":"display:none",
 ".utility-buttons":"display:none"}
```
Същата проба при pointer fine: `bodyClass:""`, `squadListHidden:false`, hero 46×48, `#btn-install` 56×44, `#btn-inv` 46×48.

---

## 4. Присъда

**Хипотеза (a) — реален HUD проблем, не забавяне на runner-а.** Данните го подкрепят категорично за `hud-layout`:

1. Елементът **не е бавен за появяване** — той е `0×0` в `hidden` контейнер през всичките 120 s. Playwright съобщава `element is not visible`, не „waiting for element“.
2. Причината е детерминирана: `body.hud-compact` → `squadBar.setCollapsed(true)` (`src/main.ts:6560`) → `listEl.hidden = true` (`src/ui/squad-bar.ts:513`). Същите правила крият `#btn-install`/`#btn-controls` и сгъват `#btn-inv` в „⋯“.
3. Локално, при `pointer: fine`, същият тест минава 3/3 за 46 s; при `coarse` пада точно както на CI. Тоест разликата не е скорост, а **състояние на media заявката**.
4. `COMPACT_QUERY` изисква `(pointer: coarse)`. На CI runner-а (Ubuntu, headless, без мишка) браузърът връща coarse; на локалния Windows headless — fine (измерено: `coarse:false, fine:true`). Затова `hud-layout` е зелен локално и червен на CI, без нито един ред разлика в кода.

**Хипотеза (b) — отпада за `hud-layout`.** Няма transition/await, който да „не се установява“; няма 3× забавяне — има различен CSS/JS режим. Забавяне под SwiftShader съществува (fps ~2 в `artbudget`), но то не обяснява `element is not visible` за 120 s.

**Но:** `hud-layout` е само един от симптoмите. Пълната картина има поне още три независими причини, две от които се провалят и локално:

- **Touch viewport-и (дизайн срещу очаквания на теста).** `android-install` 844x390, `hero-equipment` finger 390x844, `big-pass` mobile 390x844 сами задават `hasTouch`/`isMobile`. Те са истински телефонни контексти, compact HUD е нарочен, а тестовете искат видими `#btn-install` / `#btn-inv` / `#btn-controls`. Това не е CI-специфично: `android-install` 844x390 пада локално за 5 s при `pointer: fine`, защото тестът сам включва touch. Тези тестове са писали срещу desktop HUD и след phone pass са несъвместими с него.
- **`unitArt(0)` е null по принцип.** Entity 0 не е герой: при `?hero=warrior,m,medium` `sim.cb.kind[0] = 2`, а героят е индекс 1 (`unitArt(1).unit = "warrior"`). Проверено на 900x450 и 1366x768, с coarse и fine — винаги null. Затова `art.spec:56` и двата `combat-animation` boot-а чакат 120 s. Това не е phone HUD и не е runner — индексно/данново разминаване.
- **`artbudget` байтове.** Локално 335 544 320 (точно колкото смята тестът), на CI 486 539 264 = 29 × 16 MiB при 20 семейства локално. Мирише на различно опаковане/брой atlas sources при CI GPU (SwiftShader), но не е доказано — отделен арт-pipeline въпрос.
- **`squad-controls`.** `?hero=warrior,m,medium` ражда squad от **2** членове и локално (8.2 s, pointer fine), а тестът иска ≥ 4. Също детерминирано, не е CI.

---

## 5. Минимална поправка (source, не тестове)

### 5.1 CI-специфичният false-positive (hud-layout) — `src/ui/mobile-hud.ts:21-22`

Phone HUD-ът е за **touch** устройства, а media заявката приема „няма мишка“ за телефон. Добавя се реална touch-способност:

```ts
const COMPACT_QUERY =
  '(pointer: coarse) and ((max-width: 900px) or (max-height: 500px))';

// ...
const apply = (): void => {
  // A mouse-less headless desktop (CI) also reports pointer:coarse; only real
  // touch hardware should get the folded phone HUD.
  const compact = mql.matches && navigator.maxTouchPoints > 0;
  body.classList.toggle('hud-compact', compact);
  // ...
};
```
(ред 155 е `const compact = mql.matches;`)

Ефект: `hud-layout` 900x450/844x390 минават на CI (машината има `maxTouchPoints = 0`), а на телефон/tablet (`maxTouchPoints ≥ 1`) compact HUD-ът остава непроменен. Не отслабва покритие — проверява се същият HUD, само в правилния режим.

### 5.2 Останалите touch-тестове — не се поправят в source без да се счупи дизайнът

`android-install` 844x390, `hero-equipment` finger и `big-pass` mobile емулират телефон и очакват desktop контроли, които phone pass-ът умишлено крие/сгъва. Правилната поправка е в тестовете (отваряне на „⋯“ грида преди assertion, или проверка на достижимостта през него) — това е промяна на тестове и е извън обхвата на тази задача. **Да не се „поправя“ чрез връщане на скритите бутони** — това би развалило phone layout-а; и да не се махат assertion-ите — това е отслабване на покритие.

### 5.3 Извън HUD (за собственика)

- `unitArt(0)`: или тестовете да адресират героя по `unitArt(1)`/`unitArt(sim.heroId)`, или entity 0 да не заема индекс на герой — но това е промяна в тест/симулация, не в HUD.
- `squad-controls`: партито при boot е 2, тестът иска 4 — да се реши дали е регресия в party spawn или остарял тест.
- `artbudget`: 29 × 16 MiB на CI срещу 20 × 16 MiB локално; да се провери `maxTextureSize`/разцепването на atlas sources под SwiftShader.

---

## 6. Увереност

- **hud-layout = (a), реален HUD режим, не runner slowness: много висока (≈0.95).** Точен локален репро с идентичен call log, 0×0 елемент, детерминирана CSS/JS верига, обяснена разлика CI↔локално през `pointer: coarse`.
- **Тригерът е `(pointer: coarse)` на Linux runner-а: висока (≈0.9).** Логическата верига е затворена (само `body.hud-compact` крие точно тези елементи; класът се слага само от тази заявка; локално fine → зелен). Не съм пускал Linux браузър локално, за да видя `coarse:true` с очите си.
- **Останалите групи (unitArt(0), squad 2, atlas bytes, touch-viewport assertions): висока за първите две (локално репро), средна за atlas bytes (само числа от CI, локално минава).**

---

## 7. Follow-up (2026-12-06, след `5b168b8` + `dc56e2b`)

След като `hud-layout` беше затворен с `5b168b8` (`mql.matches && navigator.maxTouchPoints > 0`),
останалите три пункта са изяснени. **Важна корекция:** заключението в §4/§5.3, че
`unitArt(0)` е „индексно разминаване в теста“, беше **погрешно**. Става дума за реален
регрес в `src/render.ts`, причинен от сливането на Mixamo plate knight атласа.

### 7.1 `unitArt(0) = null` — РЕАЛЕН БЪГ в `src/render.ts` (не се пипа по указание)

**Факти.** При `?hero=warrior,m,medium` (без `&art=1`) `sim.hero.id = 0`, `sim.cb.kind[0] = 2`
(`Kind.Hero`), т.е. entity 0 **е** героят. Но `unitArt(0) === null` през цялото време (проверено
на 900x450 и 1366x768, coarse и fine), докато `unitArt(1..5)` са `warrior`. Значи героят губи
`UnitSprite` и получава fallback `Sprite`.

**Причина (верига):**
- Loader-ът смята `this.heroArtId = this.resolveHeroArtId(sim)` (`src/render.ts:969`) →
  `heroArtForClassVariant(cls, 'hero-warrior-mixamo')` (`src/render.ts:545-547`).
  За warrior (cls 0) това е **`'hero-warrior-mixamo'`** (`src/sprites/units.ts`,
  `HERO_CLASS_ART_MIXAMO`), и точно този атлас се зарежда (`neededCore = [heroArtId]`, ред 970).
- Но `createUnitSprite()` избира атласа с твърдо зададени id-та и за hero warrior вика
  **`this.atlasByArt.get('hero')`** (`src/render.ts:732-739`):
  ```ts
  : kind === Kind.Hero
    ? sim.hero?.cls === 1
      ? this.atlasByArt.get('mage')
      : sim.hero?.cls === 2
        ? this.atlasByArt.get('archer')
        : sim.hero?.cls === 3
          ? this.atlasByArt.get('necromancer')
          : this.atlasByArt.get('hero')   // ← ред 739
  ```
  `'hero'` вече **не се зарежда** в нормален gameplay (зарежда се `'hero-warrior-mixamo'`),
  затова `get('hero')` е `undefined` → `new Sprite(this.fallbackUnitTex)` (ред 758) →
  `unitArt(0)` връща `null`. Това е регресът: преди Mixamo слива merge-а loader-ът също
  ползваше `'hero'`, а сега двата пътя се разминават. За cls 1/2/3 id-тата съвпадат, затова
  само warrior героят е засегнат.

**Защо `art.spec` test 1 минава, а test 2 не:** при `&art=1` `baselineArtOnly = true` и
`neededCore = ALL_UNIT_ART`, т.е. `'hero'` е зареден и preview-ът работи. В нормален gameplay
(`?hero=...` без `art`) `'hero'` липсва → `unitArt(0)` null. Затова `art.spec:56` чака 120 s.

**Минимална поправка (НЕ е приложена — `src/render.ts` е извън обхвата по указание):**
`src/render.ts:732-739` — да се ползва вече изчисленият `heroArtId` вместо твърдите id-та:
```ts
: kind === Kind.Hero
  ? this.atlasByArt.get(this.heroArtId)   // вместо вложения cls-тернар (ред 732-739)
  : kind === Kind.Archer
```
`this.heroArtId` се задава на ред 969 преди създаването на спрайтовете (ред 1045-1048) и
съвпада точно с атласа, който loader-ът е заредил за всички класове. Ефект: warrior героят
пак получава Mixamo plate knight арта; mage/archer/necromancer са непроменени. Тестът **не** се
пипа — `art.spec:56` е коректен, очаква `unitArt(0)` (героя) да има кадър.

**Увереност: много висока (≈0.97).** Логиката е затворена: `atlasByArt` съдържа само
заредените id-та (в probe `loadedFamilies` няма `'hero'`, има `'hero-warrior-mixamo'`),
а `get('hero')` → undefined → fallback `Sprite` → `unitArt` null.

### 7.2 `squad 2 вместо ≥ 4` — НЕ е бъг; умишлен cap (остарял тест)

`src/party.ts:8` `MERC_CAP = 1`; `src/sim/town.ts` hire case и `src/main.ts`/`src/ui/squad-bar.ts`
са променени нарочно в `0499443` (`.planning/BUG-SQUAD-12.md`: партито е **hero + 1 mercenary**).
При `?hero=warrior,m,medium` boot-ът дава точно 2 членове (hero + 1 merc) — съвпада с дизайна.
Тестът `e2e/squad-controls.spec.ts:363` още чака `>= 4` от времето преди cap-а.

**Предложение (чака одобрение, не е приложено):** `>= 4` → `>= 2` (или `=== 1 + MERC_CAP`).
Покритието на 44px геометрията остава — то се проверява за всеки наличен `.squad-member`.
Алтернатива: ако собственикът иска да тества пълен squad, сценарият трябва да наеме
mercenary-та през tavern, но cap-ът пак е 1, т.е. 2 е таванът.

### 7.3 `android-install` 844x390 — минаване през реалния потребителски път (чака одобрение)

При compact HUD `#btn-install` е `display:none` (CSS), но **не** е `hidden` (атрибут), затова
pause менюто пак показва item **„Install App“** (`src/main.ts:3028-3038`: push-ва се при
`install && !install.hidden`, а action-ът е `install.click()`). Това е реалният път на телефон.
Проверено с проба при 844x390 и 390x844 (hasTouch+isMobile): `.bar-menu-btn` отваря pause
диалога, списъкът съдържа „Install App“, „⋯“ (`.hud-more-btn`) отваря `.utility-buttons.is-open`
и `#btn-inv` става 44×44 (hero sheet се отваря) — т.е. гридът работи.

**Предложение за теста (НЕ е приложено):** за compact viewport-а (844x390) да не се цъка
скритият `#btn-install`, а:
1. `__installTest.offer()`.
2. Отвори pause менюто (`.bar-menu-btn`) и натисни item-а „Install App“ → `install.click()`.
3. Състоянието (disabled/busy) да се чете от `#btn-install` чрез `page.evaluate` върху
   `disabled`/`hidden` атрибутите (controller-ът е source of truth, `render()` ги set-ва),
   а не чрез `toBeVisible()`.
4. `mode(true)` → отвори отново менюто → item-ът „Install App“ **липсва** (реалният видим
   сигнал за standalone); `mode(false)` → item-ът се връща; `appinstalled` → липсва.
5. 44px геометрията да се мери върху pause item-а, не върху скрития бутон.
Desktop варианта (1180x820) остава както е (там `#btn-install` е видим).

Забележка: `toBeHidden()` на `#btn-install` при compact е винаги true (заради `display:none`),
затова е вакуумна проверка — item-ът в pause менюто е правилният видим индикатор.

**Статус:** приложено в клон `diag/e2e-red`, комит `5da869b` (`e2e/squad-controls.spec.ts`,
`e2e/android-install.spec.ts`). `src/render.ts` не е пипан — идва от `main` @ `3a4b913`.
Pause sheet-ът е скалиран с `matrix(0.9852)` за 390px височина, затова геометрията се мери
като логически `min-height` (44px), не като трансформиран bounding box (43.35px).

### 7.4 Art-preview под fine pointer — приложено правило и остатъчен проблем

**Приложено (по одобрение на собственика):** `src/sprites/units.ts` вече пази source
resolution само за листа, който играта реално рисува —
`ACTIVE_HERO_ART = heroArtForClassVariant(0, 'hero-warrior-mixamo')`, дефиниран до
`HERO_CLASS_ART_MIXAMO`. Legacy листовете `hero` и `hero-warrior` минават през стария cap
≤2048². Печалба: 128 MB (три 4096² композита → един), с нулева визуална разлика.
`e2e/artbudget.spec.ts` смята по същото правило (един hero лист на пълна резолюция), без да
вдига тавана; `artbudget` минава (44.2 s, точно изчислените байтове). `src/render.ts` не е
пипан.

**Остатъчен проблем (докладван, не резан):** при `(pointer: fine)` `?art=1` все още гърми с
`Cannot read properties of null (reading 'addressModeU')` при първия render в
`warmupCombatPipeline()`. Изолирах причината до preview-то, не до играта:

- `?crowd` (същите 20 core атласа, всички заредени) стартира без грешка.
- `?hero=warrior,m,medium&art=1` гърми само когато `ArtPreview` държи в stage достатъчно
  обединени текстури. С временен `pn=N` параметър (само за диагностика, не е в комита):
  `pn=1…11` стартира, `pn=12` гърми. Дванадесетият атлас е `flintback` — нормален лист,
  същият метаданни/размер като съседите, тоест не е конкретен повреден атлас.
- Ако изключа source-res изцяло (`keepSource=false`, временно), `pn=56` стартира — значи
  проблемът е комбинацията „един 4096² източник + още ~11 листа, bind-нати наведнъж“, а не
  логиката на единичния атлас.
- `pn`-прагът при coarse (hasTouch) не се достига: там и 20-те атласа (≈320 MB) стартират,
  защото няма 4096² източник. Затова CI с touch/coarse минава, а fine pointer — не.

Заключение: `ArtPreview` товари и bind-ва всички core атласи в един stage наведнъж; при
fine pointer това води до провален GPU upload (Pixi `prepare.upload` е с погълната грешка),
после render-ът bind-ва полу-инициализиран source и гърми. Играта никога не прави това.
Затова не режа повече качество — нужно е решение в preview-то (напр. да не държи всички
атласи в един контейнер/един upload, или да се ограничи preview-то до избран набор), ако
собственикът иска `?art=1` стабилен и на fine pointer.

### 7.5 Пълен `npm run e2e` (CI=1, 75 теста) — изходно състояние (преди A/B)

Kоманда: `CI=1 PW_PORT=4185 npm run e2e` (default `playwright.config.ts`, viewport 900x450,
`(pointer: fine)`), върху `main` @ `3a4b913` + тестовите промени от `5da869b`.
**61 passed / 14 failed, 33.8 min.** `art.spec:56` (hero art) вече минава — `unitArt(0)` е
оправен. Останалите 14 се делят на два независими клъстера, нито един от тях не е причинен
от промените по точки 2/3.

#### Клъстер A — `?art=1` / всички атласи под fine pointer (10 теста, pre-existing)

| Тест | Причина |
|---|---|
| `art.spec:13`, `art.spec:70` | `previewArt()` не се появява; renderer init гърми с `Cannot read properties of null (reading 'addressModeU')` |
| `combat-art` ×6 (`stand…die`) | същото при `?hero=warrior,m,medium&art=1` |
| `combat-animation:99` | `&art=1` boot чака `unitArt(0)`, same OOM преди `__game` |
| `artbudget:17` | `approxAtlasBytes` 486 539 264 vs очаквани 335 544 320 |

**Причина (доказана):** `UnitAtlas.load` (`src/sprites/units.ts:302`) пази hero-атласите в
source resolution при `!coarse`: meta 2048² → композитен canvas 4096×4096. Три hero-атласа
(`hero`, `hero-warrior`, `hero-warrior-mixamo`) = +150 994 944 байта спрямо half-res. Точно
`335 544 320 + 150 994 944 = 486 539 264` — същото число, което CI дава в `artbudget`.
При ограничена headless GPU `Texture.from(cv)` остава с null source → `ArtPreview` гърми.

**Доказателство, че е среда/резолюция, не логика:** същите тестове с `hasTouch: true`
(coarse → hero half-res) минават: `art.spec:13`, `art.spec:70`, `combat-art` ×6 и `artbudget`
(точно 335 544 320). Тоест логиката е наред; проблемът е, че при fine pointer трите 4096²
текстури надхвърлят паметта на headless renderer-а. `artbudget` дори кодира half-res
формулата твърдо, затова при fine винаги очаква по-малко, отколкото loader-ът прави.

**Иска решение от потребителя:** дали да се ограничи hero source-res композитът (напр.
`keepSource` само за един активен hero атлас, или cap на композита ≤ 2048²), или
`artbudget` да смята очакваното по същото правило. Това е в `src/sprites/units.ts` +
`e2e/artbudget.spec.ts` — извън обхвата на текущата задача и пипа качеството на hero арта.

#### Клъстер B — compact HUD сгъва `#btn-inv` в „⋯“ (4 теста)

| Тест | Причина |
|---|---|
| `big-pass-journey:133` mobile 390x844 | `expect(#btn-inv).toBeVisible()` → hidden (в затворения utility grid) |
| `hero-equipment` finger ×3 (`:128,:146,:168`) | `setup()` цъка `#btn-inv`, който е скрит → 120 s timeout |

Същият конфликт „дизайн срещу assertion“ като `android-install`, но тук тестовете не отварят
„⋯“ грида. Проверено: `.hud-more-btn` отваря `.utility-buttons.is-open`, `#btn-inv` става
44×44 и hero sheet-ът се отваря — реалният път работи. **Приложено** по одобрение: преди
`#btn-inv` действие се отваря „⋯“ гридът (без връщане на скрити бутони и без махане на
assertion-и). `big-pass-journey.spec.ts` отваря `.hud-more-btn` изрично; `hero-equipment.spec.ts`
има `openInventory()` helper, който цъка `.hud-more-btn` само ако е видим (compact), после
`#btn-inv`.

#### Диагностична бележка

Пълният suite с `--config diag.config.ts` (hasTouch) не е чист CI proxy: там `art.spec:56`,
`combat-animation:33/:65` падат заради virtual-stick overlay, който при touch прихваща pointer
events — артефакт на емулацията, не на кода. Затова числата по-горе са от реалния
`npm run e2e`; coarse се ползва само точково за клъстер A.

### 7.6 Пълен `npm run e2e` след A + B (CI=1, 75 теста) — резултат

`CI=1 PW_PORT=4185 npm run e2e`, същият default config (fine pointer), върху `main` @ `3a4b913`
+ A (`units.ts`, `artbudget`) + B (`big-pass`, `hero-equipment`).
**66 passed / 9 failed, 39.9 min** (преди: 61/14).

Поправено спрямо изходното състояние:
- `artbudget:17` — минава (44.2 s), байтовете вече отговарят на едно-hero-source правилото.
- `big-pass-journey:133` mobile — минава (8.0 s) през „⋯“ грида.
- `hero-equipment` finger ×3 — минават през `openInventory()`.
- `art.spec:56`, `squad-controls` 44px, `android-install` — остават зелени.

Остават 9, всичките от клъстер A (единствена причина):
`art.spec:13`, `art.spec:70`, `combat-animation:99`, `combat-art` ×6 — `?art=1` под fine pointer
гърми при preview-то (виж §7.4 за доказателството, че е ArtPreview-специфично: `?crowd` със
същите атласи работи; праг `pn=11` OK / `pn=12` crash; без source-res `pn=56` работи; при
coarse 20-те атласа работят). Не са регресии от A/B и не се дължат на `src/render.ts`.

Следваща стъпка (чака решение): поправка в `ArtPreview` — например preview-ът да не bind-ва
всички core атласи в един stage/един upload (отделен render group/контейнер на модел, или
собствен набор от текстури), вместо да се реже още качество на hero арта.

### 7.7 Реалната причина за `?art=1` и поправката (след 7.6)

Първоначалната хипотеза (GPU OOM при 4096²) беше **погрешна**. Инструментирах
`TextureSource.prototype.destroy` и хванах точния източник: uid 17, `flintback`, 2048²,
унищожен от `LruVramManager.evictToBudget` → `onEvict` → `atlas.source.destroy(true)`,
задействан от `chunkCache.update` в `render.init` (регистрацията на теренните текстури
избутва бюджета). `TextureSource.destroy()` нулира `style`, а след това render-ът bind-ва
същия source → `Cannot read properties of null (reading 'addressModeU')`.

Това обяснява всички странности: `pn=11` (без `flintback` в preview) стартира, `pn=12` гърми;
`?crowd` никога не bind-ва `flintback`; при изключен source-res изобщо не се стига до destroy.
Не е OOM и не е резолюция.

**Поправка:**
- `src/sprites/units.ts` — `UnitAtlas.rebindFromCanvas()` / `adoptBlankSource()` /
  `reacquireSource()`; при `destroy` на source-а preview-ът synchronous слага нов source от
  запазения canvas (по време на `destroy` canvas-ът е още жив), иначе 1×1 placeholder и
  презареждане от URL-ите. Резолюционната политика е непокътната.
- `src/sprites/preview.ts` — всеки preview модел се абонира за `destroy` на своя source и
  вика `resurrect()`; така preview-ът преживява VRAM евикция.
- `src/render.ts` — **една** игра-странична линия (единствената в целия фикс):
  `isCoreArtInUse()` връща `true`, когато има `artPreview`. В `?art=1` всички core атласи се
  показват едновременно, значи са „в употреба“; иначе LRU ги унищожава и
  `artMetrics().loadedFamilies` губи `flintback` (това чупеше `combat-art`). Само debug режимът
  е засегнат; gameplay-ът не влиза в този клон.
- `e2e/combat-art.spec.ts` — байтовата формула вече огледално спазва едно-hero-source
  правилото (както `artbudget`), без да вдига тавана.

**Проверено:** `?art=1` стартира с 20/20 core атласа, 20 различни GPU source-а, по 1 source
на модел, пълна hero резолюция; source uid-овете са стабилни 25 s; `art.spec` 3/3,
`combat-art` 6/6, `combat-animation` 12/12, `artbudget` 1/1.
**Пълен `npm run e2e` (CI=1, 75 теста): 75 passed / 0 failed, 12.7 min.**



