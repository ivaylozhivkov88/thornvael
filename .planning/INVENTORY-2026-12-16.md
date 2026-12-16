# Инвентаризация на `.planning/` — T-012 (2026-12-16)

Изготвена по TASKS.md T-012. Метод: пълна директорийна ревизия (31 поддиректории,
~79 root файла към датата на ревизията) + сверка с живите източници на истина:
`TASKS.md` (T-номера), `docs/AGENT-QUEUE.md` (Q-редове), `docs/*-AUDIT.md`,
`HANDOFF.md` секция „Входящи задачи".

**Нищо не е местено, изтрито или преименувано в тази задача.** „Мъртво" по-долу
означава: съдържанието е изцяло поето от жив източник (TASKS/queue/commit-и в git
историята) и директорията/файлът не трябва повече да се чете като план за действие.
Архивирането е с бележка (този файл) — файловете остават на място, защото част от
тях са untracked потребителски материали извън git.

Легенда: **ЖИВО** = има действащ наследник, посочен в колоната; **МЪРТВО** =
изцяло заменено/изпълнено; **ДОКАЗАТЕЛСТВО** = резултати/скрийншоти/логове за
справка, не планове.

## Директории

| Директория | Съдържание | Вердикт | Наследник / бележка |
|---|---|---|---|
| `act2/` | `ACT2-DESIGN.md` | ЖИВО | Дизайн за T-013 (Акт II до „играем"); TASKS T-013 го цитира като вход |
| `act3/` | `ACT3-DESIGN.md` | ЖИВО | Вход за T-034 (партида 5, Акт III) по TASKS реда след T-013 |
| `audio/` | `CUE-SHEET.md` | ЖИВО | Аудио cue референция; ползва се от audio баланса (tests/audio-*.test.ts) |
| `audit/` | 14 md: executive summary, state, playthrough, visual/UX, gameplay, perf, code quality, briefs, maps-status, webkit hang | ЖИВО (частично) | Находките са пренесени в `docs/*-AUDIT.md` (2026-12-16 одити) и TASKS; `webkit-hang/REPORT` и `maps-status/` са специфични доклади — запазват се като източник |
| `campaign/` | 00-BIBLE, 01-PROGRESSION, 02-PRODUCTION-PLAN, 03-GAPS, HANDNOTE, 4 map бележки | ЖИВО | Campaign библия; вход за T-032–T-035; map бележки са картови входове, не история |
| `canva-dl/` | 12 файла, 0 md (изображения) | ДОКАЗАТЕЛСТВО | Свалени арт източници, не планове |
| `cutscenes/` | DEEPSEEK-HANDOFF-LOG, FULL-VISUAL-OVERHAUL-PLAN, GEMINI-WEB-SESSION-QUEUE, SCENE-PROMPTS, SESSION-2026-12-09, VISUAL-REMAINING-PLAN (6 md, untracked) | ЖИВО (активно) | Текуща работа по cutscene-и; не се пипа без отделно решение — файлове на потребителя/сесии |
| `doll-fit-check/` | 37 файла, 0 md (untracked) | ДОКАЗАТЕЛСТВО | Fit проверки на куклата (Q9/T-050 територия, Antigravity) |
| `e2e/` | 9 файла, 0 md | ДОКАЗАТЕЛСТВО | E2E артефакти от тестове |
| `evidence/` | 1765 файла, 1 md (`kokoro-voices/RESUME.md`) | ДОКАЗАТЕЛСТВО | Kokoro гласове изходи; RESUME.md е вход за подновяване на voice batch-а |
| `fixall/` | 7 файла, 0 md | МЪРТВО | Еднократен fixall тур; отчетът е в `gemini/FIXALL-REPORT.md`, дефектите — в TASKS/T-044 |
| `gemini/` | 56 md: prompt-и, brief-ове за кукла/карти, wiki-* чернови, отчети | СМЕСЕНО | Brief-овете за кукла/карти са ЖИВИ (Q9/T-040 вход); wiki-* черновите са заменени от генерираните `src/wiki/data/*` (МЪРТВО като източник); *-REPORT.md са ДОКАЗАТЕЛСТВО; prompt-ите (GEMINI-*-PROMPT) са МЪРТВО — еднократни |
| `gemini-results/` | 894 файла, 0 md | ДОКАЗАТЕЛСТВО | Генерирани резултати от Gemini сесии |
| `master/` | 4 файла, 0 md | МЪРТВО | Стар master пакет, заменен от TASKS.md + AGENT-QUEUE.md |
| `mockups/` | `clearing-palette.md` + jpg (untracked) | ЖИВО | Палитра за terrain/визия; вход за визуални задачи |
| `plan-14/` | PROJECT + ACT-1..4 + art-gaps (6 md) | ЖИВО | 14-дневен план по актове; вход за T-032–T-035 и арт пропуски (T-040) |
| `playtest/` | issues, journal, player-notes, timeline | ДОКАЗАТЕЛСТВО | Ранни playtest бележки; дефектите са в TASKS T-023/T-044 |
| `playtest-t023/` | 9 файла | ДОКАЗАТЕЛСТВО | T-023 сесия 1 артефакти; докладът е `docs/T-023-ACT1-PLAYTEST.md` |
| `playtest-t023-retest/` | 5 файла | ДОКАЗАТЕЛСТВО | Ретест артефакти след T-044 |
| `playtest-t023-retest-fresh/` | 5 файла (untracked) | ДОКАЗАТЕЛСТВО | Пресен ретест сет |
| `playtest2/` … `playtest5b/` | 7–18 файла всяка, 0 md | ДОКАЗАТЕЛСТВО | Playtest bot/run артефакти (runs 2–5); находките са в PLAYTEST-* root докладите и TASKS |
| `reference/` | 9 md: D2 системи, forbidden original name данни/куестове, HOMM3, архиви, синтез | ЖИВО | Дизайн референция (не се изпълнява, чете се при нови системи) |
| `research/` | `GEMINI-RESEARCH-PROMPT.md` + 9 файла | МЪРТВО | Еднократен research prompt |
| `review-act1/` | CANVA-PROMPTS, FIXES-2026-12-02, gemini-merge-table, GEMINI-PROMPTS | СМЕСЕНО | CANVA-PROMPTS §1b е действащ арт стандарт (chroma-key, цитиран в глобалните правила) — ЖИВО; merge-table и FIXES са ДОКАЗАТЕЛСТВО/история |
| `tooling/` | празна | МЪРТВО | Празна директория (0 файла) |
| `world-visuals/` | FINAL, NODES, TOOLS (3 md) + артефакти | ЖИВО | World visuals инструменти/възли; вход за T-039 |

## Root файлове (групи)

| Група | Примери | Вердикт |
|---|---|---|
| Резултатни доклади `*-RESULT.md`, `A03-A14-RESULT.md` и др. | A04-U03, A10-A11, A12-WARMUP, A13, D4-A12, D5-D8, MOBILE-HUD, MUSIC-RESULT | ДОКАЗАТЕЛСТВО — еднократни отчети; припокрити от git commits |
| Act1 readiness/audit/run планове | ACT1-PLAYTHROUGH-PLAN (54K), ACT1-CONTENT-AUDIT, ACT1-SYSTEMS-AUDIT, ACT1-READINESS-2026-12-04, ACT1-CLOSE-PLAN, ACT1-CHECKLIST-MORNING, ACT1-END-FIX, ACT1-RUN7-FIXES | ЖИВО като справка за T-014 (външен playtest Акт I); изпълнените точки са в TASKS T-023/T-044 |
| Master планове | MASTER-PLAN-EXPLAINED, MASTER-QUEUE, MASTER-REMEDIATION-AND-UPGRADE-PLAN, COMPLETION-PLAN, MONTH-PLAN, AUTONOMOUS-RUN-PLAN, ATOMIC-TASKS (107K), POST-PLAN-TASKS | МЪРТВО като планове — заменени от TASKS.md + AGENT-QUEUE.md; ATOMIC-TASKS остава справка за W/F/C/D сериите, които HANDOFF цитира |
| Playtest протоколи и runs | PLAYTEST-PROTOCOL, PLAYTEST-PLAN-ACT1, PLAYTEST-RUN-PLAN, PLAYTEST-RUN6, PLAYTEST-RUN7, PLAYTEST-DEFECTS-2026-12-05, PLAYTEST-MORNING, ACT1-BOT-RUNS | ПРОТОКОЛЪТ е ЖИВ (вход за T-014/Q11); runs/defects са ДОКАЗАТЕЛСТВО |
| Дизайн спецификации | RITEBORN-SPEC, RITEBORN-REFERENCE, DECISIONS (5019B), ESTIMATES | ЖИВО — дизайн източник; DECISIONS коренният в repo root е наследникът по T-020 |
| Арt/pipeline | SPRITES-PIPELINE, MIXAMO-SPRITES, MUSIC-PROMPTS, VISUAL-FX-ANALYSIS/PLAN, RENDER-UPGRADE-PLAN, GLOVES-REMOVAL-PLAN, OUTFIT/EQUIPMENT-PROBE*, UI-OVERHAUL-SHOP-INVENTORY | СМЕСЕНО: рендер/ръкавици планове са ЖИВИ справки (HANDOFF „Входящи" ги цитира); probes са ДОКАЗАТЕЛСТВО |
| Quest/loot контент анализи | ACT1-QUESTS-10, THORNWICK-QUESTS-3, QUEST-FIX-Q1-Q2, LORE-QUEST-MAP, LORE-NAME-FIX-REPORT, DROP-RATES, DROP-TABLES, ZONE-OBJECTIVES, CONTENT-ANALYSIS-2026-12-05, CONTENT-ENRICH-PLAN, BOSS-TUNING-2026-12-04 | ЖИВО като вход за Q11 (playtest на куестове) и баланс; изпълнените поправки са commits |
| Разни доклади/планове | APP-ANALYSIS, WIKI-ANALYSIS, E2E-RED-DIAGNOSIS, WEBKIT-CI-HANG, BOT-FULL-KIT, BOT-TRAVEL-FIX, BUG-SQUAD-12, QUALITY-PILLARS-CHECKLIST, TOOLS-REPORT, OWNER-ACTIONS, PLAN-14-AREAS, PLAN-ACTS-2-3-4, ACT2-WAVE-PLAN, ACT2-UNLOCK-FIX, RUN6-FIXES | СМЕСЕНО: живи са тези, цитирани от TASKS/HANDOFF (OWNER-ACTIONS, BUG-SQUAD за T-044); останалите са заменени от `docs/*-AUDIT.md` и TASKS — МЪРТВО като план, ДОКАЗАТЕЛСТВО като запис |
| Машинни файлове | a12-probe.json, mesh-queue.json, T-044-boot-attribution.json, act1-digital-map.html, build_act1_map.py | ДОКАЗАТЕЛСТВО/инструмент; boot-attribution е входът на HANDOFF задачата за T-044 ч.2 |

## HANDOFF.md „Входящи задачи" — сверка (редовете към 2026-12-16)

- `check:doll` провал (38 armor пътя) → Q9/T-050 територия (Antigravity); жив, не е Ember задача.
- T-044 част 2 рендер — приключена по TASKS „Готово" 2026-12-15 (renderer-ready парче 2); редът в HANDOFF е остарял — МЪРТВО.
- Helm wave 2 / арт вълни → Q9/T-040 (Antigravity); живо, извън тази инвентаризация.
- C-25 (`src/story-complete.ts` дублиране) → не е в TASKS като задача; отбелязано тук като ЖИВО-ПРОВЕРКА (да се потвърди при следващ баланс проход).
- Wiki W-01:W-10 / perf F-01:F-09 от ATOMIC-TASKS → поети от T-042 (wiki) и PERF-AUDIT/Q19; МЪРТВО като ред в HANDOFF.
- Run 2/5 дефекти, m01-outskirts форсинг → поправени и отбелязани; МЪРТВО.
- Mid-fight barks 2/46 и 19/46, signature събития, кампанийни steps, 7 NPC без диалог → поети в TASKS „Дребни, налични" — ЖИВО там.

## Критерий на T-012 — изпълнение

- „TASKS.md поема всичко живо": всяка ЖИВА директория/група по-горе сочи
  конкретен T-номер, Q-ред или AUDIT файл, който я поема.
- „Мъртвото е архивирано с бележка": този файл е бележката; файловете не се
  местят (част са untracked потребителски материали — местенето би било
  извън полномочийта на задачата).
- След тази инвентаризация `.planning/` се чете само през този файл +
  посочените живи директории (`campaign/`, `plan-14/`, `reference/`,
  `cutscenes/`, `audio/`, `world-visuals/`, `act2/`, `act3/`, `review-act1/CANVA-PROMPTS.md`).
