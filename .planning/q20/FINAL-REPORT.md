# Q20 — Финален доклад (2026-12-17)

## Какво е проверено (Q11–Q20, Ember)

- **Q11 куестове**: инвентар 46 мисии + 103 side + 99 specs; stepped sweep (47, двата
  клона), adapter проход през истинския in-game път (приемане при giver, цели,
  насоки, escort fail/re-arm, save/load по средата, награди), spec система за 56
  декларативни, smoke на 90 карти. Gap (а) поправен в `734d3273`.
- **Q12 реплики**: 337 диалога — graph integrity, reachability, runtime walk за
  всички 36 говорещи (условия/клонове/прекъсване/повторно говорене), placeholder
  scan 1394+ текста. Gap (б) поправен в `ac726ce1`.
- **Q13 карти**: 90 BUILT_IN карти — validate, достижимост на единици/NPC/props/
  изходи, zone doors, навигационен проход (90/90 moved). 5 недостижими props в ford
  преместени; act1-world копията → E5.
- **Q14 врагове**: 44 фамилии + 4 боса — регистър, спаун, бойно присъствие, смърт/XP,
  тълпа/бягство/save-restore ръбове.
- **Q15 предмети**: 246 builtin — иконки, цени (buy/sell), носимост по класове,
  ефекти, източници, save/load на инвентара за всеки id.
- **Q16 умения**: 12 hero skills (клас/мана/cooldown), 50 common spells през sim
  cast пътя, skill-tree allocate/respec, save/load на known mask.
- **Q17 градове/NPC**: 4 campaign града; услуги през `townCommand` (shop buy/sell,
  school learn/train/respec, tavern offers/hire/accept) с точни такси; NPC роли.
- **Q18 playthrough**: матрица 4 класа × 3 трудности — бот изчиства m01 във всички
  12 клетки; пълна 46-мисиена верига на record ниво; continue-from-save; NG+.
- **Q19 производителност**: измервания на най-тежките сцени + guard прагове
  (`tests/q19-perf.test.ts`), baseline доклад в `.planning/q19/PERF-REPORT.md`.
- **Q20 (този доклад)**: пълен regress, build в чист worktree, placeholder/asset
  sweep, save съвместимост.

## Финални проверки (Q20)

- `npm run test` (цял suite): **324/326 файла, 2471 теста минават**, 1 skip.
  Два failure-а: (1) `offline.test.ts` manifest sizes — виж Известни проблеми №1;
  (2) timeout flake в собствения `q11-spec-pass` под паралелен товар — поправен
  (`fe322e45`, suite timeout 180s), тестът минава повторно.
- `npm run typecheck`: зелен.
- Build в чист temp worktree (`npm run build`): успешен — dist 5113 файла,
  sw precache 177 entries; манифестът в главния worktree не е пипан.
- Save съвместимост: save батч (save/savebackup/save-exit/monster-ai-save/
  h3-save-reputation/item-serial) 41/41, включително legacy bundle-и.
- Placeholder sweep в `src/`: няма TODO/FIXME дълг за изчистване (единственият
  `TODO-family` е документиран template placeholder в quest-validate за нови
  куестове, не е шипнат контент).
- Manifest asset sweep: 4652 записа, **0 липсващи файла** на диска.

## Известни проблеми (по тежест)

### Блокиращи / критични — няма

### Средни

1. **Manifest size drift** — `public/chapter1-manifest.json` размерите не съвпадат
   с дисковете за десетки контент файла (+ локални чужди редакции в worktree),
   затова `offline.test.ts` е червен на мръсно дърво. Фикс: реген на манифеста
   върху чисто дърво при следващия build (собственик: DeepSeek/build). В чист
   worktree build-ът минава и генерира коректен манифест.
2. **`check:repo` червен** — helm sheet-ове от Q9 follow-up (`e51c507b`) нямат
   provenance записи в `assets.json`; плюс потребителски untracked файлове в
   `.planning/cutscenes/` с „забранени имена" (само в локалното дърво, не са в git).
   Фикс: provenance за helm-овете (собственик на Q9 линията).

### Ниски

3. **E5** — 5 props върху Water/Rock в `act1-world.map.json` (DeepSeek TODO, pin в q13 теста).
4. **E6** — 13 ambient field NPC-а без runtime път, wiki-only flavor (DeepSeek TODO, pin в q17 теста).
5. **4 tier-5 tome-а** (Meteor/Blizzard/Thunderstorm/Time Warp) без надежден източник
   (pin в q15 теста); **Sandals** с нулеви базови stats (pin в q15 теста).

### Информационни

6. Визуалните/браузърни проходи (Q11–Q19) не са изпълнени — в средата на агента
   няма интерактивна браузър сесия; всяка задача отбелязва това изрично в реда си.
7. Q10 (DeepSeek дълга опашка) е в ход паралелно и не е част от Ember обхвата.

## Извод

Няма отворен блокиращ или критичен бъг в проверените обхвати Q11–Q19.
Известните проблеми по-горе са извън Ember файловете или вече са отделни E-задачи
с точен pin. Q20 е DONE при критерия „няма отворен блокиращ/критичен бъг".
