# CB8 — B Kokoro clips wired into the runtime (18.12.2026)

Статус: **DONE** — commit `39996c31`, CI `50282491250` success + Deploy
`50282491344` success на същия HEAD (потвърдени с gh); виж честните
остатъци долу. 1183-те B гласови
клипа вече са в runtime индекса и се пускат от съществуващите UI моменти
(radio, quest talk, boss engage/phase/death, town bark fallback). Claim:
CB8 `IN PROGRESS Ember 2026-12-18 12:47 Sofia` (ред в `docs/AGENT-QUEUE.md`,
commit `087cd0ff`).

## Индекс (генератор, не ръчен списък)

- `tools/generate-all-voices.py` `collect_clips()`: нова секция 7 — B.1–B.8
  редове от `tools/kokoro-missing-voices.json` (установеният KM източник;
  аудио от `tools/generate-missing-voices.py`), само ако `.m4a` съществува
  на диск (guard като при `dlg__`).
- Регенерация през същите генераторни функции (`collect_clips` +
  `write_voice_clips_ts`, без `update_assets_json` — той би изтрил 2194
  неиндексирани voice записа в assets, вкл. 608 hero; B записите вече са там):
  `src/voice-clips.ts` 1708 → **2891** clip id-та (+1183 B, 0 изтривания),
  TEXT_VOICE_INDEX 2707 хеша.
- Provenance/manifest: всички 1183 B файла вече са в `assets.json`
  (source `tools/generate-missing-voices.py`) и в `chapter1-manifest.json`
  с верни размери (проверено поименно: 1183/1183, 0 несъответствия) —
  затова без промени там, освен assets записите за новите скрийншоти.

## Runtime wiring (call sites)

- **B.8 radio** (`src/main.ts`): `playRadioVoice()` на 5-те `missionRadio`
  toast момента (start/win/victory_flavour/half_cleared/low_hp/lose).
- **B.2/B.3/B.1 quest talk** (`src/main.ts` `showQuestTalk` +
  `src/sidequests.ts` полета `accept_line`/`complete_line`): при offer се
  показва и озвучава giver-ската accept_line, при turn-in — complete_line
  (когато я има; иначе озвучава се показваният briefing/journal текст).
- **B.4 boss** (`src/missioncontent.ts` `BossContent` +
  `src/main.ts` `updateBossRuntime`): `boss-dialogue.json`
  phase_lines/death_line/taunt_class се зареждат; глас при engage
  (taunt по клас на героя, веднъж), при phase surge и при смърт.
  Показваните toast текстове не са променени.
- **B.7 town barks / B.6 reactions** (`src/townui.ts` + `missioncontent.ts`
  reactions loader/matcher): когато няма authored greeting, bark-ът е
  съвпадаща reaction (kind+class+female+requires: act/mission/boss/flag)
  или town bark — и се озвучава. Greeting има приоритет (както досега).
- **B.5 tutorial**: индексирани и resolvable по текст. Runtime triggered
  tutorial-ът (src/data/tutorial.json, 10 стъпки) има различни текстове от
  content уроците (34) и няма B клипове за тях; content уроците се показват
  само като общ help список — затова няма per-lesson playback момент.
  Честно: B.5 е навързан в индекса/resolver-а, не се пуска от UI сам.

## Проверка на данните

- Брой: B клипове на диск **1183/1183** (sq 259 = brief 103 + accept 78 +
  complete 78; boss 140 = phase 75 + death 13 + taunt 52; tut 34;
  react 106; townbark 200; radio 444). A: 493 задължителни вече свързани.
- AAC валидност: **3902/3902** `.m4a` под `public/audio/voices/` (вкл. hero/)
  са AAC, 24000 Hz, mono — проверено с ffprobe на живо (0 невалидни).
- Липсващи/счупени B файлове: **0**.

## Тестове

- `npm run typecheck` — чист.
- Нов guard `tests/cb8-kokoro-b-wiring.test.ts` (KM брой 1183, всеки B id в
  индекса + файл на диск >512B, resolve за всеки B.1–B.8 представител,
  всички 140 boss-dialogue phase/death/taunt линии → техните клипове).
- Целеви пакет 67/67: cb8 + voice-coverage + q31-audio + audio-system +
  sidequests-adapter/runtime + boss-content + town-npcs + town-dialogue-nodes.

## Живо доказателство (свеж build `main-C8ZhmYj0`, Playwright)

- **B.8 radio**: shell поток → BEGIN CAMPAIGN → Skip; DOM toast
  `Radio: Tollhouse roof is caving in—...` и мрежа
  `206 radio_m01_start.m4a` в същия момент. Снимка `cb8-radio.png`.
- **B.4 taunt**: при engage в същата мисия мрежата взе
  `206 boss_grok_tar_taunt_warrior.m4a` (hero = warrior).
- **B.2 accept**: разговор с Peddler Merrin → панел „Two Pence Short“ и
  мрежа `206 sq__sq59_two_pence_short__accept.m4a`. Снимка `cb8-quest.png`
  (панелът е зад dialogue modal-а на снимката; текстът е в DOM лога).
- **Town** (`cb8-town.png`): Shop панелът се отваря жив; при трите роли
  greeting-ът взима приоритет (`bark__npc_hobb_smith_greet_1`,
  `town__barkeep_greet_1`, `bark__npc_marta_alchemist_greet_1` — 206),
  затова **B.6/B.7 живо не са достигнати** — кодовият път (fallback bark)
  и resolver-ът са покрити от теста; за живо тригерване трябва град без
  authored greeting за ролята.
- B.3 complete и B.4 phase/death: същият кодов път като доказаните
  accept/taunt + resolver тест за всичките 140 boss линии и B.3
  представителя; пълен боен проход за phase/death под автоматизация не е
  достигнат (CB1 верига) — честно непроверено живо.

## Непроверено / остава

- B.5 tutorial клиповете: индексирани/resolvable, без playback момент в UI.
- B.6 reactions: matcher-ът покрива requires формите от данните
  (act_N_started, mXX_completed, boss_*_slain, flag_*); живо тригерване
  не е достигнато (greeting приоритет във всички роли на Thornwick).
- `mid`/`danger`/`reinforce`/`boss_spawn`/`boss_low` radio kind-овете
  нямат runtime тригер места (само данни) — клиповете са индексирани.
- Реален телефон — не е тестван за CB8.
