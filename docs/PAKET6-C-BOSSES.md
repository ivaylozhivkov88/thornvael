# PAKET 5+6 — Резен C: Босове (арт анимации + теми + роари + главно меню)

Дата: 2026-12-22. Клон: `feat/paket6-slice-c-bosses` (worktree `paket6c-wt`).
Обхват: само Резен C. Без нов арт/генериране, без промени по карти, UI стилове, paperdoll, `path.ts`, `terrain.ts`, `minimap.ts`, `act1-world.map.json`.

## 1. Арт — 7 бос листа → 112 PNG клетки

- Декодирано с `python public/art/paket6/decode.py bosses-`: 7 листа (`idle`, `walk`, `attack-windup`, `attack-impact`, `roar`, `phase2`, `death`) × 16 клетки = **112 PNG** в `public/art/paket6/sheets/bosses-<clip>/`.
- `git rm` на 7-те `public/art/paket6/sheets/b64/bosses-*.webp.b64`. Остават **67** b64 в `public/art/paket6/sheets/b64` (`boss-portraits-phase2.webp.b64` е оставен за UI слайс — не е анимация).
- Клетки 1–12 са wire-нати (12 боса), клетки 13–16 са празни → `missingCells` 28 в манифеста (7 листа × 4).
- `tools/make-boss-anim-manifest.mjs` → `public/art/paket6/boss-anim.json`:
  - `baseCellPx: 118`, `pivot: [200, 400]`, `cellSize: 400` (като Slice B);
  - 12 боса с per-boss uniform scale 1.6–2.25 (без per-frame rescale);
  - `bindings` 18 id-та (data id / alias → slug);
  - `liveInMaps`: `krag-ironhide`, `malakor`;
  - `dataOnly`: 9, `missingData`: 1 (`captain-draven`), `noPaket6ArtBosses`: 9 стари боса.

### Мапинг на 12-те paket6 бос клетки

| Клетка | Slug | Scale | Статус | Данни / къде | Тема | Роар |
|---|---|---|---|---|---|---|
| 1 | `arch-mage` | 1.75 | data-only | `arch-mage-malrik` (Act 4 m39), няма поставен unit | **BLOCKED — НЕ е вързана** (22.12 11:10) | да |
| 2 | `arch-warden` | 1.85 | data-only | `arch-warden-korrath` (Act 4 m45) | `music_boss_arch-warden` (0.8×) | да |
| 3 | `captain-draven` | 1.7 | missing-data | само boss-dialogue / boss-extra / achievement име; няма `bosses.json` запис, няма unit | `music_boss_captain-draven` (0.8×) | да |
| 4 | `elder-juggernaut` | 2.15 | data-only | `elder-juggernaut` (Act 3 m32) | `music_boss_elder-juggernaut` (0.8×) | да |
| 5 | `ember-overlord` | 2.1 | data-only | `ember-overlord-vorak` (Act 4 m46) | `music_boss_ember-overlord` (0.8×) | да |
| 6 | `high-tide-oracle` | 1.6 | data-only | boss-dialogue + mission-rosters m40 | `music_boss_high-tide-oracle` (0.8×; и главно меню) | да |
| 7 | `inquisitor` | 1.7 | data-only | `inquisitor-varro` / `inquisitor` (m44) | `music_boss_inquisitor` (0.8×) | да |
| 8 | `ironclad-leviathan` | 2.25 | data-only | boss-dialogue + mission-rosters m43 | `music_boss_ironclad-leviathan` (0.8×) | да |
| 9 | `krag-ironhide` | 2.2 | **LIVE** | `act1-world` zone `m09` (Ironhide Hunt), unit 237, family `krag-ironhide`, super-unique | `music_boss_krag-ironhide` (0.8×) | да |
| 10 | `lady-selene` | 1.7 | data-only | `lady-selene` (Act 2 m16) | `music_boss_lady-selene` (0.8×) | да |
| 11 | `malakor` | 1.85 | **LIVE** | `map4-obsidian-caldera`, super-unique family `dreadlord-malakor` (unit 30); display name в данните „Lord Varakh, the Seal Keeper“ — арт клетката е `malakor` | `music_boss_malakor` (0.8×) | да |
| 12 | `matriarch-voss` | 1.9 | data-only | `matriarch-voss` (Act 2 m19) | `music_boss_matriarch-voss` (0.8×) | да |

Data id-та за binding: `krag-ironhide`; `dreadlord-malakor` / `malakor-the-drowned` / `malakor` → `malakor`; `arch-mage-malrik` / `arch-mage` → `arch-mage`; `arch-warden-korrath` / `arch-warden` → `arch-warden`; `ember-overlord-vorak` / `ember-overlord` → `ember-overlord`; `inquisitor-varro` / `inquisitor` → `inquisitor`; + директните `elder-juggernaut`, `lady-selene`, `matriarch-voss`, `high-tide-oracle`, `ironclad-leviathan`, `captain-draven`.

### Код на анимациите

- `src/sprites/boss-anim.ts`: `BOSS_ANIM`, `PAKET6_BOSS_SLUGS`, `bossSlugForDataId`, `bossAnimArt`, `resolveBossFrame`, `BossAnimAtlas` (2048×1024 canvas атлас), `loadBossAnimAtlas`, `BossAnimSprite`, `BossAnimSprite.inspect()` (kind `'paket6-boss'`, `resolvedClip`, `frame`, `baseScale`, `phase`, `facing`, `headOffsetY`, `bodyRadiusX`).
- `src/sprites/anim-sprite.ts`: `AnimSprite = EnemyAnimSprite | BossAnimSprite`, `isAnimSprite`.
- Резолвър ([`resolveBossFrame`]): `die` > `roar` (24 тика) > attack (`windup`/`impact` по tick) > `phase2` (при hp ≤ 50% за stand **и** walk) > `walk` > `idle`.
- Огледално `facing` ляво/дясно; един pivot `[200,400]`; мащабът винаги е `baseScale = 118/400 × perBossScale` (никога per-frame rescale).
- `src/render.ts`: BossAnimSprite се зарежда/освобождава прогресивно (`deferredBossSlugs`), замества placeholder-а при upgrade; в update loop подава `bossPhase2 = hp > 0 && hp*2 <= hpMax`, `triggerBossRoar(unitId, tick, ticks)` (24 тика), death gore е с isBoss; `unitArt()` инспектира и двата вида спрайт.
- `src/nameplate.ts`, `src/render/atlas-overlays.ts`, `src/render/world-overlays.ts`: union типове/проверки към `AnimSprite`/`isAnimSprite` (без промяна на стария 16-dir договор).

## 2. Аудио — 12 теми (11 вързани), 12 роара, 10 weapon SFX

Файлове:
- `public/audio/boss-themes/music_boss_<slug>.mp3` — 12 теми (от `decode_boss_themes.py`; `krag-ironhide` е сглобена от 3 части). `b64/` папката (14 файла) е премахната с `git rm`.
- `public/audio/boss-roars-sfx/roar_<slug>.mp3` — 12 роара, + 10 `sfx_*.mp3` (weapon SFX draft-ове: axe/bow/crossbow/dagger/mace/staff/sword hit/swing/release/cast). `b64/` папката (22 файла) е премахната с `git rm`.
- Всички 146 нови бинарни файла (112 PNG + 12 теми + 12 роара + 10 SFX) са в `assets.json` (`license:"own"`, source Ivan/Muse 22.12.2026).
- `krag-ironhide` темата: оригиналът беше 4 323 615 B > 3 MB repo guard (`tools/check-repo.mjs` „binary larger than 3 MB“). Пре-енкодирана с ffmpeg 192 → 128 kbps → **2 878 111 B**, същата продължителност **179.8269 s**, без trim. Записано и в `public/audio/boss-themes/README.md`.

Каталог и възпроизвеждане (`src/audio-catalog.ts`, `src/audio-adaptive.ts`, `src/audio.ts`, `src/main.ts`):
- `PAKET6_BOSS_THEMES` — 11 вързани теми; `PAKET6_UNWIRED_BOSS_THEMES = ['arch-mage']`; `PAKET6_BOSS_THEME_SLUGS` (11).
- `PAKET6_BOSS_ROARS` — 12 роара (`boss_roar_<slug>`).
- `AUDIO_ASSET_OVERRIDES` — 23 записа (11 теми + 12 роара) → `audio/boss-themes/*.mp3` / `audio/boss-roars-sfx/roar_*.mp3`; `audioAssetSrc(id, baseUrl)` ги прилага, всичко останало пази `audio/<id>.m4a`.
- `getBossMusic(key, phase)`: за 11-те вързани slug-а → `music_boss_<slug>` (phase 1 и 2); за **arch-mage** → предишният fallback `music_battle_elite` (темата НЕ е вързана); за старите 4 story боса (`morvessa`, `gorrathul`, `vesperion`, `ashkarath`) → старите `.m4a` иди, `getBossMusic('ashkarath', 2)` → `music_boss_ashkarath_phase2`.
- **Забавяне 0.8× (корекция 22.12 ~11:10):** `BOSS_THEME_PLAYBACK_RATE = 0.8`; `trackPlaybackRate(trackId)` връща **0.8** за всеки `music_boss_*` (11-те нови теми, High-Tide Oracle в менюто и старите story boss теми/фази), **1.0** за всичко останало. В `AdaptiveAudioDirector.crossfadeTo` (единственият път за streaming music) новият handle получава `handle.playbackRate = trackPlaybackRate(trackId)`; `defaultTrackFactory` го записва в `HTMLAudioElement.playbackRate` (clamp 0.25–4) и държи `preservesPitch = true`. Няма Howler/WebAudio rate — музиката е streaming `Audio` елемент.
- `ON_DEMAND_SFX` включва 12-те роара; `loadBuffer` минава през `audioAssetSrc`. Старите `SFX_BOSS_ROARS`, `ALL_MUSIC_TRACKS`, `WAVE2_SFX_IDS`, `ALL_ON_DEMAND_SFX_IDS`, `MUSIC_MENU` не са пипани (старите броеве 42/44/18/20 пазят).
- Главно меню: `AdaptiveAudioDirector.setMenu()` пуска `MENU_ORACLE_THEME_ID = 'music_boss_high-tide-oracle'` (streaming от `audio/boss-themes/music_boss_high-tide-oracle.mp3`, loop, 0.8×). `MAIN_THEME`/`MUSIC_MENU.mainTheme` остават в каталога непроменени. Бележка: `syncMediaSession()` публикува metadata само за `MAIN_THEME.id`, така че при менюто media card-ът се чисти (приемливо).
- `src/main.ts` `updateMusic`: сканира за видим бос с paket6-boss арт или `isBossArt`; при нов бос → intro roar (`playBossRoar`) + тема (`getBossMusic(key, 1)`); при hp ≤ 50% → phase-2 roar + `getBossMusic(key, 2)`; при изчезване → reset. Debug bridge: `window.__game.audioDebug()` (`track`, `playbackRate`, `lastBossRoar`, …), `window.__game.bossPresentation()`.

## 3. Жива проверка (production preview 5266, пълен Chromium, 1280×720)

Probe: `tools/paket6c-live.mjs` (`node tools/paket6c-live.mjs --url=http://127.0.0.1:5266/thornvael/ --out=.planning/paket6c-live --shots=docs/screenshots`). Резултат: **`ok: true`**, pageErrors `[]`, consoleErrors `[]`.

- **Krag Ironhide** (`?mission=act1-world&hero=warrior,m,medium&playtest=1`, unit 237, family `krag-ironhide`, HP 616, плочка [310.5, 568.5]):
  - intro: `resolvedClip: roar` (`roar/roar/0`), track `music_boss_krag-ironhide`, `playbackRate: 0.8`, roar cue `boss_roar_krag-ironhide`, phase 1, `baseScale: 0.649`;
  - след 26 тика: `idle` (`idle/idle/0`);
  - реален клик-атака: hero `attack`, бос `attack` (`attack/impact/1`);
  - phase 2 (hp 42%): `bossPresentation().phase === 2`, темата пак `music_boss_krag-ironhide` с 0.8× и нов roar cue; след roar прозореца `resolvedClip: phase2` (`phase2/phase2/0`);
  - death: `resolvedClip: die` (`die/death/0`).
  - HTTP: `audio/boss-roars-sfx/roar_krag-ironhide.mp3` 200, `audio/boss-themes/music_boss_krag-ironhide.mp3` 206.
- **Malakor** (`?mission=map4-obsidian-caldera`, unit 30, family `dreadlord-malakor`, HP 568, плочка [106.5, 168.5]):
  - intro `roar`, track `music_boss_malakor` 0.8×, roar `boss_roar_malakor`, `baseScale: 0.54575`;
  - phase 2: `phase === 2`, `resolvedClip: phase2`; death: `resolvedClip: die`;
  - HTTP: `roar_malakor.mp3` 200, `music_boss_malakor.mp3` 206.
- **Главно меню** (`?menu=1`): `#sh-music-btn` = „♫ Music: On“, заявка `audio/boss-themes/music_boss_high-tide-oracle.mp3` 206; 0 errors.

## 4. Скрийншоти (11, в `docs/screenshots/`, всички в `assets.json`)

- `paket6-c-boss-krag-ironhide-roar.png` — Krag в roar кадър до героя.
- `paket6-c-boss-krag-ironhide.png` — Krag idle до героя.
- `paket6-c-boss-krag-ironhide-fight.png` — реален клик бой (hero attack, бос attack impact).
- `paket6-c-boss-krag-ironhide-phase2.png` — Krag phase2 кадър.
- `paket6-c-boss-krag-ironhide-death.png` — Krag death кадър върху трупа.
- `paket6-c-boss-malakor-roar.png`, `paket6-c-boss-malakor.png`, `paket6-c-boss-malakor-fight.png`, `paket6-c-boss-malakor-phase2.png`, `paket6-c-boss-malakor-death.png`.
- `paket6-c-main-menu-oracle.png` — главно меню с пусната Music (High-Tide Oracle).

Всички са прегледани с read: босовете са в разумен мащаб спрямо героя (Krag ≈ 1.5× героя — едър орк/трол; Malakor ≈ 1.25×), без абсурдни размери; roar/phase2/fight/death кадрите се виждат.

## 5. Тестове и проверки (реален изход)

- Нов `tests/paket6-bosses.test.ts`: **9/9 passed** (манифест/мапинг/арт файлове; 11 вързани теми + 12 роара; **arch-mage тема не е вързана** → `music_battle_elite`, mp3 файлът остава; `trackPlaybackRate` 0.8 за boss теми и 1.0 за останалите; `AdaptiveAudioDirector` mock handle-и с `playbackRate === 0.8` за менюто, `krag-ironhide`, `lady-selene`, `ashkarath` phase 2 и 1.0 за explore/arch-mage fallback; резолвър на кадрите вкл. `phase2` за stand и walk; live мапинг Krag/Malakor; data-only/missing-data/no-art списъци; стар 16-dir договор непокътнат).
- `tests/paket6-enemies.test.ts`: обновен брояч на b64 74 → **67** (7 boss листа декодирани; `boss-portraits-phase2.webp.b64` остава).
- Targeted стари (audio-system, audio-wave2, audio-combat-crossfade, q31-audio, q170-audio-wiring, audio-cues, audio-balance, audio, unit-animation, sprites, combat-animation, boss-encounters) + новите: **14 файла / 109 теста passed**.
- `node node_modules/typescript/bin/tsc --noEmit` → 0; `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.sw.json` → 0.
- biome lint по променените/новите файлове → **0 errors** (само pre-existing warnings в старите файлове).
- `node tools/check-repo.mjs` → `Repo check passed (14697 files)` (след `assets.json` добавяне на 11-те screenshot-а: 10173 записа).
- `node tools/check-atlases.mjs` → `Atlas contract, PNG pixels and provenance passed.`
- `node node_modules/vite/bin/vite.js build` → успешен.

## 6. Комити / CI / Deploy

- Feat комит: **`a456949d`** `feat(paket6-c): wire 12 boss animation sheets, 11 boss themes (0.8x rate) and 12 roars with live Krag/Malakor, oracle menu theme` (220 файла: 177 нови/променени + 43 изтрити b64, 50.8 MB нови бинарни; ребейз върху `origin/main` @ `26fc203b`).
- Push: `git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 push origin HEAD:main` (първите два опита с default HTTP/2 паднаха с HTTP 408 / connection reset на 50 MB pack).
- **ЗЕЛЕНА ДВОЙКА на `a456949d` (22.12 ~12:34 Sofia): CI run `51027977033` success + Deploy run `51027976806` success на един HEAD.** Веднага след това `origin/main` продължава с `eebc70c8` (Antigravity, docs VEL2), чийто parent е `a456949d` — зелената двойка остава в историята на HEAD-а.
- Docs follow-up (този раздел + записът в `docs/DEEPSEEK-STATUS.md`) е отделен лек комит след зелената двойка.

## 7. BLOCKED / честни бележки

- **Arch-Mage тема — BLOCKED, НЕ е вързана** (корекция 22.12 11:10): ще се прави наново от Ивайло. `music_boss_arch-mage.mp3` остава декодиран и в `assets.json`; `getBossMusic('arch-mage-malrik')` / `('arch-mage')` връща предишния fallback `music_battle_elite`; няма override път. Роарът `boss_roar_arch-mage` и арт клетката на arch-mage остават вързани (за тях няма отмяна).
- **4 story боса** (`morvessa`, `gorrathul`, `vesperion`, `ashkarath`) — нямат paket6 boss клетки → пазят старите атласи (BLOCKED/missing) и старите `.m4a` теми.
- **9 paket6 боса са data-only** (arch-mage, arch-warden, elder-juggernaut, ember-overlord, lady-selene, matriarch-voss, high-tide-oracle, inquisitor, ironclad-leviathan): мапингът по id е готов, арт/тема/роар са налични, но нямат поставен unit в картите (не се пипа map data в Резен C).
- **`captain-draven` — missing-data**: има само име в boss-dialogue/boss-extra/achievement, без `bosses.json` запис и без unit; арт клетка 3, тема и роар съществуват и са в мапинга, но няма жив бос.
- **Без paket6 арт** (стари атласи): `velen`, `grok-tar`, `mordred-the-ashen`, `lord-captain-korvus`, `baron-vane`.
- **10 weapon SFX draft-а** са декодирани и регистрирани, но НЕ са вързани — за Резен F. Малките процедурни звуци (fanfares, footsteps, hits, magic, monster/npc voices, UI) НЕ са пипани (отхвърлени са като 8-битови, чакат реалистична прегенерация).
- **Malakor / Lord Varakh**: арт клетката и темата са `malakor`, а display името в map4 данните е „Lord Varakh, the Seal Keeper“ (family `dreadlord-malakor`) — разминаване в името, не в мапинга.
- **`krag-ironhide` тема**: пре-енкодирана 192 → 128 kbps (пълни 179.83 s, без trim), за да мине 3 MB binary guard-а на `check-repo.mjs` (4 323 615 → 2 878 111 B).
- **`boss-portraits-phase2.webp.b64`** остава (портрети, не анимации; за UI слайс).
- **0.8× rate** важи за всички `music_boss_*` (вкл. High-Tide Oracle в менюто и старите story boss `.m4a` теми) — те са boss теми; небос музиката остава 1.0×.
