# PAKET 6-B — Враговете на живо (paket 5 стоящи пози + paket 6 анимации, Акт 1–4)

Дата: 22.12.2026 · Worktree: `C:\Users\SD\AppData\Local\Temp\opencode\paket6b-wt`, клон `feat/paket6-slice-b-enemies`, база `origin/main` @ `07b8f608` (ребейз от `c7ca3537`).
Жива проверка: production `vite preview` `http://127.0.0.1:5264/thornvael/`, Playwright с пълния Chromium (`chromium-1248/chrome-win64/chrome.exe`, `--use-angle=swiftshader`), 1280×720, `?hero=warrior,m,medium&playtest=1&mission=map{1..4}-*`. **0 console/page errors** и в четирите акта.

## 1. Какво влезе

### 1a. Декодирани арт листове

- **36 вражески листа × 16 клетки = 576 PNG** в `public/art/paket6/sheets/enemies-act{1..4}-{walk-frame1..4, attack-windup, attack-impact, hit, death, special-cast}/` (всяка клетка 400×400, маджента key → прозрачно, 5×2 клетки на лист).
- **48 стоящи пози от paket 5** в `public/art/enemies-act{2,3,4}/*.png` (по 16 на акт; Акт 1 няма paket 5 стоящи пози).
- **84 b64 премахнати** (48 paket5 + 36 използвани paket6 листа). Остават **74 b64** в `public/art/paket6/sheets/b64/` — 70 други (за следващи слайсове) + 4-те `enemies-act*-projectiles.webp.b64`, запазени за Slice F. Папките `public/art/enemies-act{2,3,4}/b64/` са махнати.
- `public/art/paket6/decode.py`: опционален prefix аргумент; пропуска вече декодирани листове (липсващ b64), декодира в паметта без междинен webp и пропуска липсващи image b64.
- `public/art/paket6/manifest.json`: 73 празни клетки (`opaque_px < 500`) маркирани `"missing": true`.
- `assets.json`: 9384 → **10016** записа (+632: 576 клетки + 48 стоящи пози + 8 screenshot-а), `license:"own"`, source `Ivan/Muse 22.12.2026`, note за всяко PNG. README-та на `enemies-act{2,3,4}` и `paket6` обновени.

### 1b. Манифест и mapping (35 фамилии, Акт 1–4)

`tools/make-enemy-anim-manifest.mjs` → `public/art/paket6/enemy-anim.json` (v1, `baseCellPx: 118`, `cellSize: 400`, `pivot: [200,400]`, `families`, `decodedSheets: 36`, `missingCells: 14`, `unmappedFamilies: 9`).

| Акт | Фамилии (клетка, sizeMul) |
|---|---|
| 1 (7) | `briar-hound` (1, 0.95), `thorn-boar` (2, 1.00), `cinderling` (7, 0.80), `gloom-stag` (10, 1.00), `fallen-shaman` (11, 0.98), `quill-fiend` (12, 0.90), `rootbound` (13, 1.10) |
| 2 (16) | `dune-lurker` (1, 0.90), `sand-raider` (2, 0.98), `dune-scarab` (3, 0.85), `claw-viper` (4, 0.95), `dune-beast` (5, 0.90), `maggot-swarm` (6, 0.72), `basalt-brute` (7, 1.22), `pale-burrower` (8, 0.82), `salt-crab` (9, 0.85), `fetish-blowdart` (10, 0.90), `witch-doctor` (11, 0.98), `spore-matron` (12, 1.02), `mire-wisp` (13, 0.86), `flintback` (14, 0.85), `lantern-eel` (15, 0.88), `silt-colossus` (16, 1.22) |
| 3 (7) | `hollow-knight` (1, 1.00), `hollow-king` (2, 1.10), `greater-mummy` (3, 1.00), `ruin-mite` (4, 0.78), `night-orchard` (5, 1.08), `rift-moth` (6, 0.90), `ash-weaver` (8, 0.98) |
| 4 (5) | `redglass-drake` (3, 1.12), `doom-knight` (5, 1.08), `cinderhorn` (6, 1.22), `anvilmaw-smith` (7, 1.28), `cinder-shaman` (9, 0.98) |

- **Stand:** 27 фамилии ползват paket 5 стоящата поза (същият акт; `cinder-shaman` → `cinder-warder.png`, `doom-knight` → `dread-knight.png`); 8 фамилии (всичките 7 от Акт 1 + `doom-knight`) — `walk-frame1`.
- **Cast:** 30 фамилии имат `special-cast` кадър; 5 фамилии с празна `special-cast` клетка (`hollow-knight`, `ruin-mite`, `doom-knight`, `cinderhorn`, `anvilmaw-smith`) падат към `attack` windup/impact, никога към празна клетка.
- **14 празни клетки** (всички `opaque_px: 0`): `enemies-act3-special-cast` клетки 1, 4, 7, 10, 11, 16 и `enemies-act4-special-cast` клетки 1, 5, 6, 7, 10, 11, 13, 15. Маркирани са `missing` в манифеста; 9 от тях са на неназначени клетки, 5 — на mapping фамилии (cast fallback).
- **Неназначени реални фамилии (9)** — остават на старите атласи: `glasswing`, `storm-kite`, `ironbark`, `wendigo-bruiser`, `crowned-maw`, `frost-bell`, `stormtree`, `bog-leech`, `cultist-warden`. Босовете остават стари арт (Slice C), projectile листовете — Slice F.

### 1c. Runtime интеграция

- `src/sprites/enemy-anim.ts` (нов): типове на манифеста, `enemyFamilyArt`, `resolveEnemyFrame` (stand → стояща поза; walk → 4 кадъра в loop; attack → windup кадър 0 за sim кадри 0–1, impact кадър 1 за 2–3; cast → special-cast или attack fallback; hurt → hit; die → death; block → attack), `loadEnemyAnimAtlas` (за всяка фамилия зарежда ≤10 PNG последователно и сглобява 2048×1024 canvas атлас 5×2 клетки, linear filter), `EnemyAnimSprite` (Container с един Sprite + additive hit-flash, mirror при ляво/дясно `sprite.scale.x = facing`, secondary motion, stone/status tint, `inspect()` с kind `paket6-enemy`; getters `art`, `headOffsetY`, `bodyRadiusX`, `baseScale`).
- `src/render.ts`: отделен път за paket 6 врагове преди legacy `UnitAtlas` (стар 16-dir договор не се пипа); superunique се резолвва към базовата фамилия (`getSuperUniqueById`), champion/named ×1.2; фамилиите с paket 6 арт не вдигат стария core/extended атлас (`resolveCoreArtId` / `resolveExtendedArtId`), атласите се зареждат прогресивно/критично и се освобождават при смяна на картата; placeholder се надгражда до `EnemyAnimSprite` при пристигане на арта; draw loop-ът обновява `EnemyAnimSprite` по същите sim pose/facing/status/stone/attack-started/flash данни.
- `src/nameplate.ts`, `src/render/atlas-overlays.ts`, `src/render/world-overlays.ts`: union типовете приемат `EnemyAnimSprite`; ползват `s.headOffsetY` за nameplate/бар, `s.bodyRadiusX` за selection/hover радиус; corpse mark не се рисува върху враг с paket 6 арт.

### 1d. Мащаб и визуална проверка

- Базова клетка: `baseCellPx = 118` world px (400 px клетка × 118/400 ≈ 0.295) × `sizeMul` на фамилията (0.72–1.28) × 1.2 за champion/named. Hero16 тялото е ≈129 world px високо (старият hero `KIND_LOOK` = 2.75). Един и същ pivot `[200,400]`/клетка за всички кадри — без per-frame rescale.
- Живa проверка (production preview 5264, реални клик поръчки в paused sim, `unitArt(i).kind === 'paket6-enemy'`):
  - Акт 1 `map1-border-fords`: 51 paket6 unit-а (briar-hound 6, quill-fiend 6, thorn-boar 2, flintback 4, cinderling 3, hollow-knight 7, fallen-shaman 2, rootbound 5, pale-burrower 4, ruin-mite 4, ash-weaver 2, gloom-stag 1, mire-wisp 2); чути clip-ове stand/walk/attack/hurt.
  - Акт 2 `map2-redmarsh-wastes`: sand-raider, dune-beast и champion `Zara, the Crimson Prowler` (×1.2); stand/walk/attack/hurt.
  - Акт 3 `map3-iron-coast`: ash-weaver, spore-matron, maggot-swarm, doom-knight, night-orchard; stand/walk/attack/cast/hurt.
  - Акт 4 `map4-obsidian-caldera`: doom-knight, anvilmaw-smith, cinderhorn, redglass-drake; stand/walk/attack/cast.
  - Във всички кадри враговете са пропорционални на героя (дребни рояци/гризачи ≈ 0.5–0.8× височината на героя; хора/конници/дракони ≈ 1.0–1.45×; champion ×1.2), без гиганти или миниатюри, с еднаква плътност и плътна връзка с пода (pivot по краката).
- 8 screenshot-а в `docs/screenshots/` (2 на акт: „enemies" преди бой и „combat" по време на реален клик attack): `paket6-b-act{1..4}-enemies.png`, `paket6-b-act{1..4}-combat.png`. В `assets.json` с `license:"own"`.

## 2. Проверки

- `tsc --noEmit` → 0; `tsc --noEmit -p tsconfig.sw.json` → 0.
- `tests/paket6-enemies.test.ts` (нов, 5 теста): 35 фамилии/акт 1–4/400 px клетки/pivot/валидни clip-ове/съществуващи PNG-та и `assets.json` записи; покритие на всички реални roster фамилии (mapped или в `unmappedFamilies`); 73 празни paket 6 клетки `missing` и 14 празни enemy клетки никога не се wire-ват; b64 премахнати за декодираните листове и paket 5 папките, 74 b64 запазени; resolve на всички clip-ове + cast fallback + mirror + stone tint + hit flash без per-frame rescale.
- Targeted стари тестове: `unit-animation`, `sprites`, `combat-animation`, `spr3-hit-flash`, `spr4-outline`, `chunk-loading` + новия → **7 файла / 52 теста passed**.
- `node tools/check-repo.mjs` → `Repo check passed (13893 files)` (след ребейз; поправено и забранено име в `docs/ivan-paket7/paket7-102.md` от upstream, което чупеше check:repo на `07b8f608`).
- `node tools/check-atlases.mjs` → `Atlas contract, PNG pixels and provenance passed.`
- `node tools/make-manifest.mjs` → `chapter1-manifest.json: 7129 files, 524010623 bytes` (без промяна; новият арт е в `public/art/` и не влиза в него).
- Production build + preview: `node node_modules/vite/bin/vite.js build` успешен; preview на 5264; живите проверки по-горе с 0 console/page errors.

## 3. Файлове, комити, CI/Deploy

- **Комити:** `61f39077` `feat(paket6-b): wire paket 5 standing poses and paket 6 enemy animations live in Acts 1-4` (+ арт, `assets.json`, manifest, код, тест, probe); `47fe841f` `fix(repo): sanitize forbidden name in paket7 QA checklist to unblock check:repo` (1 ред в чужд upstream док). Docs/evidence follow-up е отделен комит върху тях.
- **Probe:** `tools/paket6b-live.mjs` (`--act --mission --url --out --shots --tag`), пълният Chromium (`chrome.exe --use-angle=swiftshader --enable-unsafe-swiftshader`), service workers block; playwright `chrome-headless-shell` на тази машина дава `ERR_INSUFFICIENT_RESOURCES` по asset заявките и не се ползва.
- **CI/Deploy:** на `47fe841f` CI run `51001225527` мина validate + chromium smoke, но беше cancelled на webkit стъпката от конкурентните paket8 b64 push-ове; Deploy run `51001225738` е от същата поредица. Docs follow-up комит `974f181b` (този док + 8 screenshot-а + status запис) е с **CI run `51004389381` success + Deploy run `51004389447` success** (validate, chromium+webkit smoke, build, e2e, deploy). След него `origin/main` продължава с paket9 b64 комити на друг агент; `974f181b` остава в историята.
- **Остава / BLOCKED:** няма блокер за Slice B. Следващи слайсове: 9 неназначени фамилии (стари атласи), босове (Slice C), 4 projectile листа с b64 (Slice F), 70 други b64 в `paket6/sheets/b64`; `public/art/paket6/sheets/b64` намаля от 110 на 74 b64.
