# T-004 — Опис на локалните файлове за check:repo

Дата: 15.12.2026 · Само опис и доклад. Нищо не е триено, местено, качвано или игнорирано.
Проверка: `node tools/check-repo.mjs` в main дървото → exit 1, **1512 реда за 1460 уникални файла** (всички untracked; tracked нарушения 0).

| Вид грешка | Редове |
|---|---|
| no provenance entry in assets.json | 1458 |
| binary larger than 3 MB | 49 |
| contains a forbidden original name (Rage of Mages ×2, Diablo ×2, Paladin ×1) | 5 |

## Група A — `assets/sprites/**` + `assets/paperdoll/**` (нова/сурова арт в папка извън регистъра)

- **Какво е:** 953 PNG в 52 папки-единици (951 в `assets/sprites/`, 2 в `assets/paperdoll/male/`), общо **269.2 MB**; mtime 10–12.12.2026.
- **Съдържание:** сурови кадри от вълните за врагове — по 9–137 PNG на единица (`walk_045.png`, `attack_02_00.png`, `spawn_045.png`…). 49 от файловете са >3 MB (общо 183.9 MB; най-голям `golem/spawn_045.png` 5.4 MB).
- **Ползва ли се от кода:** не. Нито един път `assets/...` не се вгражда във build-а (не е в `public/`); в tracked кодове/документи `assets/sprites` се среща само в бележки (`TASKS.md`, `docs/T-024-SPELL-VFX-SMOKE.md`). `assets.json` няма редове под `assets/` (4350 реда, 0 под `assets/`).
- **Заменя ли нещо качено:** 48 от 52 единици имат tracked атлас `public/sprites/<unit>.png` (0.47–0.89 MB, 06–11.12) — това са изходните кадри/по-стара версия на вече качените атласи; **0 файла са байтово идентични** с tracked. 4 единици нямат tracked атлас: `female_plate_mace` (137 файла, 9.7 MB), `male_plate_spear` (137, 10.0 MB), `skeleton` (51, 13.4 MB), `test-unit` (10, 2.2 MB).
- **Предложение:** да се изнесат в архив извън repo (напр. `D:\thornvael-assets\raw\`) или да се изтрият, ако вече не трябват; **да не се добавят в `assets.json`** както са — 49 са >3 MB и REPO-01 пак ще ги отхвърли. Ако единица липсва в играта (4-те), отделно решение кои искаш да се направят на атлас.

## Група B — `public/townart/doll*` (работни папки за куклата + 15 нови helm файла в `doll/`)

| Папка | Файлове | Размер | Период | Бележки |
|---|---|---|---|---|
| `public/townart/doll-probe-limbs/` | 294 (11 подпапки) | 82.7 MB | 14–15.12 | probe-арт (ръце/оръжия/banner); 0 съвпадения по име със `doll/`; ползва се само от probe страниците |
| `public/townart/doll-new/` | 169 | 33.5 MB | 27.11–14.12 | 119 имена съвпадат с качени в `doll/`, 53 файла са байтово идентични с tracked; кандидат-арт за T-050 (неодобрен) |
| `public/townart/doll-test/` | 23 | 1.4 MB | 08.12 | тестови brig-*/helm-* файлове; 0 идентични с tracked |
| `public/townart/doll-probe/` | 12 | 0.7 MB | 14.12 | probe-оръжия; 0 идентични с tracked |
| `public/townart/doll/` (само 15 untracked `helm--new-*`/`helm--sheet*`) | 15 | 0.7 MB | 08.12 | от 409 плоски файла в `doll/` 394 са tracked; тези 15 не се споменават в нито един tracked код (търсене `helm--new`, `helm--sheet` → 0) |

- **Ползва ли се от кода:** probe папките се споменават само в `public/doll-test.html` (tracked, но мръсен работен файл) и в untracked `public/doll-probe-limbs.html`; в играта (`src/**`, `dist`) не влизат. `doll-new`/`doll-test` се споменават и в `docs/T-050-ARMOR-DIAGNOSIS.md` като работни материали.
- **Заменя ли нещо качено:** 53 идентични копия от `doll-new`; останалите са нови/различни версии и искат одобрение на собственика (T-050/арт процес).
- **Предложение:** да се махнат от repo работните папки (`doll-new`, `doll-probe*`, `doll-test`) в `D:\thornvael-assets\` или да се оставят извън git; 15-те `helm--*` в `doll/` да се преместят при работните, докато не се реши дали влизат в играта (тогава с `assets.json` редове и одобрение).

## Група C — `out/` (промо/превю материали)

- **Какво е:** 3 файла, 2.3 MB: `out/preview-in-game.png` (1.45 MB, 10.12), `out/yt-avatar.png` (0.71 MB, 09.12), `out/yt-banner.jpg` (0.29 MB, 09.12).
- **Ползва ли се от кода:** не; не е в `public/`/`dist`; споменава се само в `TASKS.md`.
- **Заменя ли нещо качено:** не.
- **Предложение:** да се изнесат в промо архив извън repo или да се оставят извън git; към `assets.json` не е нужно (не се доставя с играта).

## Група D — `.planning/*.md` (planning бележки с forbidden имена)

- **Какво е:** 5 untracked `.md` в `.planning/cutscenes/`:
  - `FULL-VISUAL-OVERHAUL-PLAN.md` (30.5 KB, 11.12, 233 реда) — съдържа „Rage of Mages“, „Diablo“, „Paladin“ → 3 от 5-те грешки;
  - `GEMINI-WEB-SESSION-QUEUE.md` (18.6 KB, 12.12, 184 реда) — съдържа „Rage of Mages“, „Diablo“ → 2 грешки;
  - `DEEPSEEK-HANDOFF-LOG.md` (24 KB, 12.12, 426 реда), `SESSION-2026-12-09.md` (2 KB, 09.12), `VISUAL-REMAINING-PLAN.md` (1.1 KB, 10.12) — чисти, без грешки.
- **Ползва ли се от кода:** нищо в tracked код не ги цитира.
- **Заменя ли нещо качено:** не.
- **Предложение:** ако ще влизат в repo — двете с forbidden имената да се санират (заместване с общо описание, напр. „classic ARPG“), защото REPO-02/04 сканира и `.planning/**` текст; иначе да останат извън git/в архив.

## Други untracked извън грешките на check:repo (за пълнота, без действие)

- `public/doll-test.html` (tracked, мръсен), `public/doll-probe-limbs.html`, `probe.mjs` (354 B), `probe2.mjs` (400 B), `fixvar.ps1` (447 B), `tools/doll-server.py`, `tools/doll_probe_*.py`, `tools/hang_probe.py`, `tools/integrate-wave3-art.py`, `tools/verify_clean_wrist_full.py` — probe/инструменти за куклата.
- `docs/PAPERDOLL-ANCHOR-CONTRACT.md`, `docs/T-023-ACT1-RETEST-FRESH.md` — чернови доклади.
- `.planning/doll-fit-check/`, `.planning/mockups/clearing.jpg`, `.planning/playtest-t023-retest-fresh/` — planning медия (check:repo пропуска binary под `.planning/`).

## Обобщение за решение

| Група | Размер | Може ли да излезе от repo без риск | Какво иска одобрение |
|---|---|---|---|
| A `assets/sprites/**` | 269.2 MB | да — не се ползва от build/код | 4 единици без атлас; 49 >3 MB не влизат в `assets.json` |
| B `public/townart/doll*` | 119.0 MB | да за probe/test папките; `doll-new` — по избор | артът за T-050/одобрените части |
| C `out/` | 2.3 MB | да | няма |
| D `.planning/cutscenes/*.md` | 76 KB | да (или саниране на 2 файла) | дали влизат в repo |
