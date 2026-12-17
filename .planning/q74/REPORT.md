# Q74 — Ден 0 build, зелен Deploy, commit (2026-12-17)

Чист build от HEAD в temp worktree: `npm run typecheck` + `npm run build`
— зелени. Първите CI/Deploy run-ове за деня бяха червени от три причини,
всички поправени по пътя:

1. **Липсващ provenance за Q73 снимките** (`51058400`): `check:repo`
   падаше на `docs/screenshots/q73/*.png`. Добавени `assets.json`
   записи (license own, източник жив проход Q73); локално на чист build:
   `Repo check passed (6318 files)`.
2. **Остарял chapter manifest** (`5d801f2d`): след doll арт промените
   (bow/shield слоеве) 76 записа за размери + `total` не съвпадаха с
   реалните файлове (`offline.test.ts` падаше: 19357 срещу 20152).
   Регенериран в чист worktree — diff точно 76 размера + total;
   самите арт файлове не са пипани.
3. **Забранено име в описанието на Q147** (`9d8fc33c`): втора поява на
   името в реда (automap фразата) след първата неутрализация на DeepSeek;
   заменена с „D2", както е прието.

След поправките: CI **success** (run 50041984829 за `9d8fc33c`) и
Deploy **success** (run 50046007346 за HEAD `0c2acaba`, който включва
трите фикса като предци). Build-ът за ден 0 е зелен и деплойнат.
