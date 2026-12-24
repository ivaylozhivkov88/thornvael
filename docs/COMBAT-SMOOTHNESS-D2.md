# Бойна плавност по еталон D2 (24.12.2026)

Клон: `feat/combat-smoothness`, база `82cedf5c` (Paperdoll фикс A, `origin/main`).
Обхват: само одобрените 5 точки; без пипане на `origin/main`, без push.

## 1. Какво е направено по 5-те точки

### 1. Easing при старт/стоп + интерполация между тикове

- Нов чист модул `src/sprites/combat-smoothness.ts`:
  - `smoothStep(t) = t²(3−2t)`, `easeInOutCubic`, `easeOutCubic` — 0→1, монотонни, нулева скорост в краищата (използват се в кривите на hit reaction).
  - `MovementSmoother` — критично демпфериран follower върху вече интерполираната позиция `(px + (sim.x − px)·alpha)`:
    - `MOVE_SMOOTH.omega = 72 rad/s`, `maxLagPx = 8`, `teleportPx = 96`, `snapPx = 0.08`, `snapVel = 0.75`, `maxDtSec = 0.1`.
    - Точен преход за постоянно target: `e(t) = (e0 + B·t)·e^(−ωt)`, `B = v0 + ω·e0`; без overshoot; при teleport/load/spawn snap; при `reducedMotion` — нула smoothing (точно target).
    - `beginFrame(dtMs)` веднъж на draw; `sampleInto(id, tx, ty, enabled, out)` без алокации.
- `src/render.ts`: `Renderer` пази `moveSmooth`, `_moveScratch`, `corpseSince`, `hitReactions`, `_hitRxScratch`; `ensureFxState()` ги инициализира и за stub средите в unit тестовете. `resetAnimation()` и `init()` ги ресетват. `draw()` вече взима `targetX/targetY` без преждевременно `Math.round` и подава резултата на smoother; при `reducedMotion` позицията е точно интерполираната.
- `src/feel.ts`/`render.ts`: hit-stop-ът остава в `CombatFeelSystem` и gate-ва sim часовника в `main.ts` (`if (!renderer.feel.isFrozen(now))`) — без промяна в `Sim`, replay, hash или save.

### 2. Walk анимация по изминато разстояние, не по глобален тик

- `WALK_FRAME_DISTANCE_FP = 99` fixed-point единици (1 tile = 256 FP; ~0.387 tile ≈ 3 тика при default 3.2 tiles/s).
- `walkPhaseForDistance(d) = d / 99` (строго пропорционална: 2× дистанция → 2× фаза), `walkFrameForDistance(d, frames) = floor(phase) % frames`.
- `src/sprites/combat-animation.ts`:
  - `walkDist: Float64Array` акумулира `hypot(Δx, Δy)` само докато `sim.moving[i]` е 1; нулира се при спиране/нов locomotion run.
  - `AnimationPose` носи optional `walkDist` и `attackPhase`.
  - `sample()` за `walk` взима `frame = walkFrameForDistance(walkDist, 8)`; `age` остава за cast/hurt/block/die.
- `src/sprites/hero16.ts`: `heroBodyFrame(anim, age, tick, haste, walkDistFP?)` — при подадена дистанция 4-dir hero body walk е `1 + floor(walkDist/99) % 4`; без дистанция пази стария tick fallback (старите unit тестове).
- `src/sprites/units.ts`: подава `pose?.walkDist` към `heroBodyFrame`; legacy 16-dir UnitSprite и paket6 EnemyAnimSprite автоматично получават distance frame през `pose.frame`.
- Paket12/Paket6 boss клиповете са single-frame per direction (няма фазови кадри за walk), затова там няма какво да се движи по дистанция; town NPC bob/патрулът в `town-npc-motion.ts` не е пипан.

### 3. Атака: къс windup → impact → бърз recovery; движение по време на recovery

- `ATTACK_TIMELINE` в `combat-smoothness.ts`:
  - `windupTicks = 2` (80 ms), `impactTicks = 2` (impact frame 2, age 0–1), `recoveryTicks = 6` (240 ms), `clipTicks = 8` (320 ms), `impactFrame = 2`.
  - `attackClipFrame(age) = (floor(age/2) + 2) % 4` → `[2,2,3,3,0,0,1,1]`.
  - `attackClipPhase(age) = age < 2 ? 'impact' : 'recovery'`.
  - `windupFrameForCooldown(cd)`: cd 2 → frame 0, cd 1 → frame 1.
- `CombatAnimation.sample()`:
  - При жив, неподвижен юнит с валиден target и `cb.cd ∈ {1,2}` (последните 2 тика от cooldown-а преди следващия удар) показва `clip: 'attack'`, `attackPhase: 'windup'`, `frame: 0/1`, `age: −2/−1`. Това е presentation-only anticipation; **не** пипа `Sim`.
  - На самия удар `age = 0`, `frame = 2`, `attackPhase = 'impact'`; щетата в `Sim` е на същия тик (не в края на клипа). След това `recovery` за 6 тика и клипът свършва на age 8, много преди hero cooldown 18 тика.
  - `dir4AttackTimelineFrame(age, phase)`: windup 1→2, impact strike **3**, recovery 4→1→2. `hero16.dir4FrameForAttackTimeline` и `UnitSprite` го ползват само когато pose има `attackPhase` (старият `dir4FrameForAttackAge` остава за ръчно подадени pose-ове в старите тестове).
- Движение по време на атака/recovery: `CombatAnimation.sample()` дава приоритет на `walk`, когато `sim.moving[id]` е 1 и действието е attack; `Sim` никога не е блокирал move команди от анимацията. `render.ts` не заключва input.

### 4. Врагове: видима hit reaction, пълна death анимация, трупове остават

- `HitReactionSystem` + `hitReactionPose`/`hitReactionBump` в `combat-smoothness.ts`:
  - `HIT_REACTION`: `durationMs = 180`, `heavyDurationMs = 200`, `critDurationMs = 220`, `strengthPx = 5`, `heavyPx = 8`, `critPx = 11`, `killPx = 11`, `rotationRad = 0.075`, `maxPx = 14`, `peakAt = 0.18`.
  - Единичен C1 bump: бързо отхвърляне навън (easeOutCubic) за първите 18%, после плавно връщане (easeInOutCubic) до 0; малка ротация; ограничен до `maxPx`.
  - При `reducedMotion` → 0 отместване/ротация.
- `src/render.ts` `handleHitEvent()` (в `runFx`, на всяко quality ниво):
  - намира жертвата (по `cb.tgt` на жив атакуващ или fallback по координати за spell/AoE), изчислява посока от атакуващия към целта;
  - вика `hitReactions.trigger(...)` със сила според normal/heavy/crit/kill;
  - в `draw()` отмества `s.x/s.y` с `hitDx/hitDy` и добавя `rotation` (при Sprite topple + 25% от reaction; при останалите – реакцията).
- Death анимация: `CombatAnimation` държи `die` 12 тика (`4 frames × 3 ticks`), `finished` става true на age 12; `render.ts` вече не крие мъртвия юнит при `cb.corp <= 0`, стига да има death visual (`UnitSprite.hasClip('die')`, hero body death, Sprite/EnemyAnim/Boss/Paket12). `corpseSince` пази времето на смъртта.
- Трупове остават: `corpseVisualAlpha(corpTicks, ageSinceDeathMs)`:
  - първите `CORPSE_VISUAL.minDeathVisualMs = 480 ms` (12 тика, пълния death клип) → alpha 1;
  - после `max(persistAlpha, min(1, corpTicks / 200))`, `persistAlpha = 0.85`;
  - при `corp = 0` (изтекъл Sim corpse timer) alpha остава 0.85, тялото не изчезва. `Sim.cb.corp` и неговите 24–90 s правила не са пипани — само render видимостта.

### 5. Hit-stop и леко отхвърляне при удар

- `src/feel.ts`: `HIT_STOP` добавени `hitMs = 35`, `killMs = 70`; старите `critMs = 85`, `heavyMs = 55`, `bossDeathMs = 70`, `critFloaterMs = 45`, `lowQualityCapMs = 33`, `maxMs = 85` са запазени. `HitStopKind` вече включва `'hit' | 'kill'`.
- `resolveHitStopMs(kind, {quality, reducedMotion})`: `reducedMotion → 0`; low quality → cap 33 ms; high → съответната стойност.
- `render.ts` `handleHitEvent()`:
  - crit → `HIT_STOP.critMs` (85 ms) + trauma 0.4;
  - kill (non-crit) → `HIT_STOP.killMs` (70 ms) + trauma 0.32;
  - heavy/flinch → `HIT_STOP.heavyMs` (55 ms) + trauma 0.24;
  - нормален удар → `HIT_STOP.hitMs` (35 ms); ако целта е hero → trauma 0.2.
  - Всичко минава през `CombatFeelSystem.triggerHitStop` (cap според quality, 0 при reducedMotion). `main.ts` вече спира `acc` само докато `feel.isFrozen(now)`.
- Knockback: визуалният `HitReactionSystem` (точка 4) — 5–11 px, ограничен до 14 px, декей до 0 за 180–220 ms, 0 при reducedMotion. Не пипа `Sim.x/y`, така че няма ефект върху hash/replay/баланс.

## 2. Формули/константи (бърза справка)

| Нещо | Стойност |
|---|---|
| `MOVE_SMOOTH.omega` / `maxLagPx` / `teleportPx` | 72 rad/s / 8 px / 96 px |
| `WALK_FRAME_DISTANCE_FP` | 99 FP (~0.387 tile) |
| `ATTACK_TIMELINE` | windup 2, impact 2, recovery 6, clip 8 тика; impact frame 2 |
| Hero 4-dir attack frames | windup 1→2, impact strike 3, recovery 4→1→2 |
| `HIT_REACTION` | 180 ms normal, 220 ms crit/kill, 5/8/11/11 px, max 14 px |
| `HIT_STOP` | hit 35, heavy 55, kill 70, crit 85, bossDeath 70 ms; low cap 33; reduced 0 |
| `CORPSE_VISUAL` | fade 200 тика, persistAlpha 0.85, minDeathVisualMs 480 |

## 3. Пипани файлове / какво НЕ е пипано

Пипани (само тези):
- `src/sprites/combat-smoothness.ts` (нов)
- `src/sprites/combat-animation.ts`
- `src/sprites/hero16.ts`
- `src/sprites/units.ts`
- `src/feel.ts`
- `src/render.ts`
- `tests/combat-smoothness.test.ts` (нов)
- `tools/combat-smoothness-live.mjs` (нов)
- `docs/COMBAT-SMOOTHNESS-D2.md` (този), `docs/combat-smooth-probe-before.json`, `docs/combat-smooth-probe-after.json`, `docs/screenshots/combat-smooth-*` (доказателства)

НЕ са пипани:
- `src/sim/**` (никакви промени в `sim.ts`, `combat.ts`, `path.ts`, `hero.ts`, `ai/**`), `hash()`, snapshot/replay/save формати, баланс.
- `src/terrain.ts`, `src/minimap.ts`, `src/worlds/act1-world.map.json`, `src/render.ts` извън изброеното (няма промени в map/render на терена), `src/dom.ts`/`dom.ts`, CSS/UI стилове, `src/doll.ts`/`src/paperdoll.ts`, `src/sprites/preview.ts`, арт файлове (`public/art/paket12..16/`, `public/art/paket18/`, `docs/ivan-paket18/`).
- `assets.json`, `public/chapter1-manifest.json` — НЕ са пипани (основната сесия добавя provenance).
- `docs/DEEPSEEK-STATUS.md`, `STATE.md`, `TASKS.md`, `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md` — само четени/непипани.
- `origin/main` — не е пипан; работи се само в `_wt-combat`.

## 4. Тестове (реален изход)

- Нов `tests/combat-smoothness.test.ts`: **10/10 passed** (easing 0→1/монотонност/нулева скорост в краищата; movement smoother ease-in/out без overshoot + reducedMotion snap; walk phase 2× дистанция → 2× фаза и независимост от tick; реален `CombatAnimation` walk frame по дистанция; attack timeline helpers; реален удар с щета на impact тика, windup 0/1 преди него и 6-тиков recovery; move команда по време на recovery не се блокира; hit-stop 35/55/85/70/0/33; hit reaction/knockback ограничен, декей до 0, 0 при reducedMotion; death клип до age 12 и труп с alpha ≥0.85 след `corp=0`).
- Targeted стари + нов (71 файла, pattern `combat|fx-|hero|paket|npc|movement|arch|feel|hitstop|sprites|slice|auras|spells|prop3|juice|campaign|town`): **71 passed, 683 passed | 1 skipped (684)**. Включва `combat-animation`, `unit-animation`, `paket12-anim`, `town-npc-motion`, `phase5-npc-routines`, `arch-decomposition`, `prop3-hitstop`, `sprites16-hero16`, `slice-a-hero-body`, `feel`, `fx-suite`, `movement`, `combat`, `paket18-*`, `hero-*`.
- `npx tsc --noEmit` → exit **0**; `npx tsc --noEmit -p tsconfig.sw.json` → exit **0**.
- `npx --yes @biomejs/biome@2.6.8 lint --diagnostic-level=error` по променените → **0 errors** (Checked 8 files).
- `npx vite build` → **OK** (Vite 8.3.5, 1201 modules, PWA 178 entries, built in ~12–16 s; само стандартните chunk-size/PWA warnings).
- `node tools/check-repo.mjs` → **FAIL само** за 20 нови PNG в `docs/screenshots/combat-smooth-*` без provenance в `assets.json` (очаквано: `assets.json` е забранен за тази задача; основната сесия добавя редовете). Други грешки няма; `combat-smooth-after.webm` не е в BINARY_EXT и не се проверява за provenance/размер, но е 115 773 bytes (<3 MiB).
- Локално e2e: `PW_CHANNEL=chrome PW_PORT=5305 npx playwright test e2e/combat-animation.spec.ts e2e/combat-art.spec.ts e2e/squad-controls.spec.ts --reporter=line` → **18 passed (2.8m)**. (Изпълнено преди последното lint-only премахване на неизползвани импорти; поведението е идентично.)

## 5. Живи доказателства преди/след

Инструмент: `tools/combat-smoothness-live.mjs` (Playwright, Chrome headless, 1280×720, `channel:'chrome'`). Пуска се срещу preview на базовия build (порт 5303, worktree `_wt-combat-base` @ `82cedf5c`) и срещу нашия build (порт 5304). За изолиран дуел probe-ът държи не-героите `Still` през debug bridge `queue`, но движение/атака/щета/смърт минават през реалните `Sim`/`Renderer`. 0 console/page errors и в двата probe-а.

| Метрика | Преди (base `82cedf5c`) | След (този клон) |
|---|---|---|
| Impact pose (tick) | `attack`, frame 2, age 0, без `attackPhase` | `attack`, frame 2, age 0, `attackPhase: 'impact'` |
| Щета на impact тика | 45 → 28 hp | 45 → 28 hp |
| Windup | няма (няма поле) | tick 196: `attack`, frame 0, age −2, `attackPhase: 'windup'` |
| Recovery | age 2, frame 3 | age 2, frame 3, `attackPhase: 'recovery'` |
| Enemy hit reaction offset | dx 1, dy 2 px (kick) | dx 3, dy 5 px (HitReaction, bounded) |
| Hit-stop (configured) | `hit: null`, heavy 55, crit 85, kill: null, bossDeath 70 | `hit: 35`, heavy 55, crit 85, kill 70, bossDeath 70 |
| Hit-stop live frozen | true (heavy) | true (heavy) |
| Move по време на recovery | `moving: 1`, cd 15, pose още `attack` age 3 (клипът още стои) | `moving: 1`, cd 15, pose `walk` frame 0 age 0, `walkDist: 33.5` веднага |
| След 6 тика move | cd 9, `walk` frame 2, age 6 | cd 9, `walk` frame 2, age 6, `walkDist: 235.3` |
| Death | die frame 0 age 0 → frame 2 age 6 → frame 3 age 16 finished | същото |
| Труп след `corp = 0` | `screen: null`, `visible: false` (изчезва) | `screen: [632,370]`, `visible: true`, alpha ≥0.85 (остава) |
| Reduced motion | (не е пускан на base) | offset dx 0, dy 0; hit-stop всички 0; `nowFrozen: false`; target pose `hurt` (само клип/флаш) |

Скрийншоти (всички са прегледани с read):
- Преди: `docs/screenshots/combat-smooth-before-{impact,hit-reaction,recovery,move-during-recovery,move-after-6-ticks,death,death-mid,corpse,corpse-after-corp-expiry}.png`
  - `before-impact.png`: герой и gnoll един до друг, damage 17, gnoll е в hurt поза; `before-hit-reaction.png`: същата сцена с малък kick (1–2 px); `before-recovery.png`: втори swing е miss; `before-move-during-recovery.png`: герой вече е тръгнал, но hero клипът още е attack pose; `before-corpse-after-corp-expiry.png`: след `corp=0` трупът е изчезнал (вижда се само героят и damage number).
- След: `docs/screenshots/combat-smooth-after-{windup,impact,hit-reaction,recovery,move-during-recovery,move-after-6-ticks,death,death-mid,corpse,corpse-after-corp-expiry,reduced-motion}.png`
  - `after-windup.png`: кадър 0 (windup) преди втория swing; `after-impact.png`/`after-hit-reaction.png`: impact frame 2, gnoll е в hurt и е отместен (3–5 px); `after-recovery.png`: recovery frame 3; `after-move-during-recovery.png`: геройът вече върви (`walk`, `walkDist`), докато cd е 15; `after-death.png`/`after-death-mid.png`: пълен death клип (age 0 → 6); `after-corpse.png`: завършен death frame 3 (age 16, finished); `after-corpse-after-corp-expiry.png`: трупът още е видим след `corp=0`; `after-reduced-motion.png`: удар без отместване/замръзване.
- Видео: `docs/screenshots/combat-smooth-after.webm` — 4.0 s, 960×540, VP9, 115 773 bytes (<3 MiB), заснет с Playwright `recordVideo` и изрязан/компресиран с ffmpeg; показва windup → impact → recovery → kill/death и оставащ труп. Кадър от видеото е проверен визуално (hero + gnoll в центъра, HUD, paused overlay).

Probe отчети: `docs/combat-smooth-probe-before.json`, `docs/combat-smooth-probe-after.json`.

## 6. BLOCKED / остава

- **BLOCKED (само за check-repo):** 20 нови PNG в `docs/screenshots/combat-smooth-*` нямат provenance редове в `assets.json`. `assets.json` е забранен за тази задача — основната сесия трябва да добави `own` редове за тези PNG (и по желание за `combat-smooth-after.webm`, ако реши). След това `node tools/check-repo.mjs` ще мине.
- Няма промени в `Sim`/hash/replay/save; няма промени в арт файлове, UI, paperdoll, map data.
- Локалните комити са в `feat/combat-smoothness`; **няма push**.
