# Q73 — Дефекти блокиращи и средни, ремонт и претест (2026-12-17)

Класификацията е от Q39: блокиращи — няма. Средните кандидати бяха
разследвани живо на свеж build (temp worktree, собствен preview 4175,
act2-world поток):

## 1. HUD „[Q] Quests" бутон без панел — НЕ се възпроизвежда
`#btn-quests.click()` отваря journal-а (`#quest-journal.hidden=false`,
„CHRONICLE OF THORNVAEL — Garrison Quest Journal", снимка
`docs/screenshots/q73/02-journal-opens-on-button.png`). Бутонът е вързан
два пъти (missionui `bindHudButtons` + main.ts `toggleQuestLog`), но и
двете водят до `toggleJournal` — безвреден дубъл, оставен както е.
Находката от Q39 най-вероятно е coordinate miss на автоматизацията.
Кодова промяна не е направена по този пункт.

## 2. Tracker разширен по подразбиране — ВЪЗПРОИЗВЕДЕН И ПОПРАВЕН
При spawn на act2-world tracker класът беше `gothic-hud-tracker expanded`
(конструкторът на MissionUi разширяваше за multi-zone карти:
`isObjectivesCollapsed = !(doc.zones.length > 1)`).
Фикс: винаги `collapsed` по подразбиране (`src/missionui.ts`), един клик
на хедъра разширява. Ретест жив на пребилитнат build: клас
`gothic-hud-tracker collapsed`, бутонът продължава да отваря journal-а.
Guard: `tests/q73-tracker-default.test.ts` (source pin) + батч
q73+act1-world+pausemenu+text-integration **27/27**.

## Остава отворено (не е скрито)
- Ford standalone wedge след briefing (Q44) — възможна причина в
  `src/render.ts` (забранен за Ember); записана за собствениците.
- Shop UI екранът — недостигнат от canvas автоматизацията (Q27/Q32/Q39).
