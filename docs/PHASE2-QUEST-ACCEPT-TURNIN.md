# Phase 2 — Accept / предаване на куестове от NPC (жив playtest + поправки)

Дата: 23.12.2026 · Клон: `fix/phase2-quest-accept-turnin` (от `origin/main` @ `31b698ed`) · Работа в отделен worktree, без push.

## 1. Диагноза — какво беше счупено/липсващо на живо

Проверено на production build в реален Chrome (1280×720, headless): създаване на герой от shell → Waypoints → Thornwick Market → клик върху NPC.

1. **Нямаше Accept / Decline.** `SteppedQuestAdapter.talk()` приемаше куеста (стъпка-1) още при отваряне на диалога. Панелът показваше само `Close` — играчът нямаше как да откаже и не виждаше, че нещо е прието освен по смяната на `!` маркера.
2. **Нямаше Complete / Turn-in бутон.** Предаването ставаше автоматично при `talk()`; наградата се появяваше като текст след вече свършилото действие. Нямаше и потвърждение преди награда.
3. **Двойни talk-ове при избор.** `turnIn()` връщаше текст без опции, когато следващата стъпка е `dialogue_choice` при същия NPC (sq60: стъпка-2 Hobb → стъпка-3 избор при Hobb) — играчът трябваше да затвори и да говори пак. Същото и при приемане на sq65 (приемане → веднага избор при Durn): първият диалог беше без опции.
4. **Нямаше ясен toast за приемане/завършване.** `accept` не емитваше телеметрия (`quest_accept`) и не показваше toast; Q10 ботът затова маркира sq62 като „blocked“ — не е видял, че куестът е приет. (Q10 бележката „sq62 блокиран при Brother Aldous“ не е проблем в data/гейт: sq62 е отключен, а sq63→sq64→sq65 веригата е умишлено зад `unlocks_after`.)
5. **Подвеждащ drop-log ред при приемане.** `questLogLine()` взимаше последния журнал (на *следващата*, недовършена стъпка) — след Accept на Vane пишеше „Silt and Sorrow — Brought Corporal Vane through the willow sink…“ (сякаш е свършено).
6. **Escort задачата в tracker/журнала казваше „Report back to <giver>“** още преди ескортиране (sq50 Vane: „Silt and Sorrow: Report back to Corporal Vane“ веднага след приемане).
7. **Клик върху Corporal Vane от стартовата позиция в града не отваряше диалог.** В точката на Vane (пиксел [706,362]) стоеше selectable team-0 unit i=5 (екран [687,356]); `handle()` правеше `pickUnit(…, PICK=24)` и избираше него вместо да извика `townTap()`. Наложи се втори клик след разместване на героя — точно „клик → диалог“ не работеше от първия път.

## 2. Какво е сменено

- `src/sidequests-adapter.ts`
  - Нови: `previewTalk()` (четящ изглед `offer | turnin | choice | progress | escort_reset`, без мутация), `acceptOffer()`, `declineOffer()`, `completeTalk()`, `rearmEscort()`, `chooseStep()`; тип `QuestTalkView`.
  - `waitsFor()` вече проверява `requires_step` (няма празни/предварителни „turn-in“ диалози).
  - `turnIn()` каскадира към `dialogue_choice` при същия NPC (sq60 Hobb вече дава опциите веднага).
  - `task()` за escort: `Escort <target> to a safe waypoint` (при fall-behind остава `Collect <target> from <giver>`).
  - Старите `talk()` / `choose()` са запазени със същото поведение (за съществуващите тестове и други call sites).
- `src/main.ts`
  - `showQuestTalk()` рисува бутони: **Accept / Decline** за оферта; **Complete** (финална стъпка) / **Continue** (междинна) за предаване; опциите за избор; **Pick up again** при паднал ескорт. `data-testid`: `quest-accept`, `quest-decline`, `quest-complete`, `quest-choice-N`, `quest-rearm`.
  - Accept → `acceptOffer` → toast `📜 Quest accepted: <title> — <задача>` (или веднага избор/Complete, ако следва); Complete → награда + toast `📜 Quest complete: <title> — +N gold, +N XP, Item`; избор → следващ диалог (при sq59 веднага диалог с Complete и наградата).
  - Диалогът за предаване показва `complete_line` и `Reward: …` **преди** клика; наградата се дава точно веднъж през `onQuestAdvance → grantSteppedQuestRewards`.
  - `arrive()` използва `previewTalk()` вместо `talk()`.
  - Телеметрия: `quest_offer` при показване на оферта, `quest_accept` при Accept, `quest_complete` при финално Complete.
  - `questLogLine()` ползва журнала на приключилата стъпка (drop-log редът е точен).
  - `townTap(..., npcOnly)` + в `handle()` NPC под курсора има приоритет пред selectable ally (без да краде клик върху самия герой).
- `tests/quest-accept-turnin.test.ts` — нови 7 теста за новия API (offer без мутация, decline, accept→escort→Complete с еднократна награда, sq59 choice→turn-in + отключване на sq60, sq60 Hobb без втори talk, sq65 избор веднага след Accept, sq62 Aldous до flag, escort reset/rearm).
- `tools/phase2-quest-live.mjs` — възпроизводим жив probe (създава герой, пътува до Thornwick, говори с NPC-та, пуска реални кликове и пише скрийншотите).
- `docs/screenshots/phase2-quest-*.png` — 10 живи скрийншота (1280×720).
- `assets.json` и `public/chapter1-manifest.json` **не са пипани** (по инструкция; PNG-тата чакат централно добавяне).

## 3. Живо доказателство (финален build, 1280×720, 0 console/page errors)

`node tools/phase2-quest-live.mjs --port 5284 --base / --out dist --shots docs/screenshots`

- `phase2-quest-01-offer-accept-decline.png` — диалог на Corporal Vane: Accept / Decline / Close.
- `phase2-quest-02-declined-journal-empty.png` — след Decline: журналът е празен (няма приет куест), `!` остава.
- `phase2-quest-03-accepted-toast.png` — след Accept: toast „📜 Quest accepted: Silt and Sorrow — Escort Corporal Vane to a safe waypoint“ + drop-log „Silt and Sorrow — Corporal Vane agreed to guide…“.
- `phase2-quest-04-journal-accepted.png` — журнал: карта „Silt and Sorrow · Side Quest · In Progress“ и цел „◻ Escort Corporal Vane to a safe waypoint“.
- `phase2-quest-05-turnin-complete.png` — диалог за предаване: журнал на стъпката + `complete_line` + „Reward: 90 gold, 265 XP, Alder Flatbow“ + бутон **Complete**.
- `phase2-quest-06-completed-toast-reward.png` — след Complete: злато 260→350, XP 0→265, toast „📜 Quest complete: Silt and Sorrow — +90 gold, +265 XP, Alder Flatbow“, drop-log ред.
- `phase2-quest-07-journal-completed.png` — журнал: „Silt and Sorrow · Side Quest · Completed“, двете цели с ✔.
- `phase2-quest-08-aldous-offer.png` — Brother Aldous: оферта за sq62 с Accept / Decline.
- `phase2-quest-09-aldous-accepted.png` — sq62 приет: toast „📜 Quest accepted: The Kiln-Row Reliquary — Slay: Cinderling (0/6)“.
- `phase2-quest-10-tracker-objective.png` — разгънат tracker: „✔ [Optional] Silt and Sorrow“ и „◻ [Optional] The Kiln-Row Reliquary: Slay: Cinderling (0/6)“.

Път в играта: shell → Create New Hero (Qwen, Warrior, Normal) → Skip → Waypoints → Thornwick Market → реален клик върху Vane → Decline → журнал → пак Vane → Accept → журнал → излизане в Outskirts (пътна карта „A Moment on the Road: outskirts-kiln-row“ се затваря) и връщане в града → Vane → Complete → журнал → реален клик върху Aldous (героят отива при него) → Accept → tracker.

## 4. Проверки (реален изход)

- `npx tsc --noEmit` → 0 грешки; `npx tsc --noEmit -p tsconfig.sw.json` → 0 грешки.
- `npx --no-install @biomejs/biome lint --diagnostic-level=error src/sidequests-adapter.ts src/main.ts tests/quest-accept-turnin.test.ts tools/phase2-quest-live.mjs` → 0 error-level (само schema-info).
- `npx vite build` / `SITE_BASE=/ npm run build` → success.
- Targeted: `tests/quest-accept-turnin.test.ts` 7/7; `quest|side|q10-|q11|q23|mission-choice|dialogue|town|npc|escort|rdy7|h2-|q12|playtest-telemetry|playtest-report` → **72 файла, 608 теста PASS** (вкл. `sidequests-adapter`, `sidequests-runtime`, `quest-talk`, `act1-quest-offers`, `q11-adapter-pass`, `quest-chains`, `escort-tether`, `rdy7-vane-path`, `quest-texts`, `q10-*`, `q23-farm-zones`, `mission-choice`).
- Пълен `npx vitest run`: 418/419 файла, 3128 passed / 1 skipped; един timeout flake `tests/q151-seamless-paperdoll.test.ts` (5 s лимит под товар) — самостоятелно 13/13 PASS.
- `npm run check:repo`: пада **само** по 10-те нови `docs/screenshots/phase2-quest-*.png` (нямат ред в `assets.json` — по инструкция не е пипан; да се добавят централно при интеграцията).

## 5. Остава / BLOCKED

- `assets.json`: 10 реда за `docs/screenshots/phase2-quest-*.png` (central; след това `check:repo` е зелен).
- Пълно живо изиграване на kill/collect веригите sq62→sq65 (6 cinderling → Bone Ring ×2 → Stone Charm → turn-in, после sq63/sq64/sq65) не е карано до край на живо; adapter-ът е покрит с unit тестове (sq62 до flag, sq63–sq65 през q11-adapter-pass), а на живо е доказано Accept при Aldous и тракер „Slay: Cinderling (0/6)“. Живото Complete е доказано през Vane (sq50: accept → escort → Complete → награда/flag-път в adapter тест).
- `HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `assets.json`, `public/chapter1-manifest.json` — не са пипани.
