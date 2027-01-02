# Q33 — Отношения между наемниците (02.01.2027)

## Какво е направено

- **Код:** `d62d6f02` `feat(q33): mercenary bonds...` + `b3490e55` `fix(q33): compact tavern bond lines...`; нов модул `src/sim/mercenary-bonds.ts`.
- **Четирима наемници в кръчмата (ред 0..3):** Henric Voss, Bram Tolliver, Odo Fenwick, Corvin Ash.
- **Връзки (симетрични, без скрити числа):**
  - Приятели: Henric–Odo, Bram–Corvin, Odo–Corvin → +5% щета за всеки, който е в радиус **3 плочки** от приятеля си.
  - Врагове: Henric–Bram, Henric–Corvin, Bram–Odo → кръчмата **отказва** да наеме двама врагове заедно; ако някога бъдат принудени да са в 3 плочки, всеки губи 5% щета.
- **Лимит:** `MERC_CAP = 2` в `src/party.ts` (герой + до 2 наемника); проверката в `src/sim/town.ts` първо гледа капацитета, после отказа за враг.
- **Бой:** `src/sim/combat.ts` (`strike()`) умножава щетата на наемник-съюзник по `mercBondDamageMult(sim, src)` (+5% / −5% / 1). `state().mercs = { hired, activeBonds }`, а `snapshot().mercs[i].bonds` носи редовете за връзки.
- **UI в кръчмата (`src/townui.ts`):**
  - В реда на всеки наемник (компактно, без допълнителни редове) — икони с къси имена: `Hire: 60 gold · 🤝 Fenwick · ⚔ Tolliver, Ash`; пълните имена и бележките са в `title` на бутона.
  - Отказ за враг: `Rival of <name> — will not serve together`; бутонът е `Rivals Refuse` и е disabled.
  - Пояснение на английски (2 реда, видимо в панела): `Bonds: 🤝 within 3 tiles +5% damage · ⚔ rivals refuse together (-5% if forced within 3) · max 2 mercs.`
  - `b3490e55`: статистиката на избрания наемник е в 2 реда (Health/Damage, Accuracy/Defence), бележката е 10px/2 реда → кръчмата се побира без вътрешен скрол при 1366x768 (`merc-panel` scrollHeight = clientHeight = 393) и 1280x720 (345 = 345); поправя падналия `e2e/q149b-no-scroll.spec.ts`.
- **HUD в бой (`src/ui/squad-bar.ts`, `squad-bar.css`):** при активна връзка картата на наемника показва ясен бадж `🤝 +5%` (или `⚔ -5%`) с tooltip/aria-label, напр. `Friend bond with Odo Fenwick nearby: +5% damage`.
- **Изометричен свят (`src/iso-main.ts`):** наетите наемници вече се рисуват в играта с име и подходящ спрайт (guard/blacksmith/hunter/scribe) и се броят в `state.drawn.mercs`.

## Реален браузър (production dist, локален preview :5355, Chrome 1280x720)

Проверка на `b3490e55` (същият dist, който ползват CI/Deploy; локалният preview е нужен, защото живият GitHub Pages от тази машина се throttl-ва и артът не зарежда навреме), 0 console/page грешки:

1. **Кръчма преди наем:** всичките 4 наемника с икони `🤝/⚔` в реда си + пояснението с числата; `Gold 300`; бутони `Hire: 60/60/80/140 gold`.
2. **Наемане на Henric Voss през UI:** `Gold 240`; Henric `Hired`; Bram `Rival of Henric Voss — will not serve together`; десният бутон за Bram е `Rivals Refuse` и disabled; `playtest.hireMerc(1)` → `{ ok: false, reason: "refused" }`.
3. **Наемане на Odo Fenwick (приятел на Henric) през UI:** `Gold 160`; двама наети (Warrior + Archer); Odo `Hired`; Corvin също е отказан като враг на Henric; `state.mercs.hired = 2`.
4. **Излизане към Thornwick Outskirts:** `state.drawn.mercs = 2`, `state.mercs.activeBonds = [{ a: "Henric Voss", b: "Odo Fenwick", kind: "friend", distanceTiles: 0.6..2.7, damageMult: 1.05 }]`; HUD картите показват `Henric Voss 🤝 +5%` и `Odo Fenwick 🤝 +5%`.
5. **Бой в Outskirts:** 4 врага в радиус 4 плочки (най-близък 1.5), активна приятелска връзка на 2.7 плочки, балон `"For Thornwick!"` (Q34), 0 грешки; скрийншот на боя с двамата наемници, героя, враговете и двата HUD баджа.

Скрийншоти:
- `docs/screenshots/2027-01-02-q33-tavern-rival-refused.png` — Henric нает, Bram отказан (Rivals Refuse).
- `docs/screenshots/2027-01-02-q33-tavern-two-mercs.png` — Henric + Odo наети (Gold 160), двама наемника.
- `docs/screenshots/2027-01-02-q33-tavern-bonds-note.png` — кръчмата преди наем: всичките 4 наемника с икони + английското пояснение с числата, без вътрешен скрол.
- `docs/screenshots/2027-01-02-q33-outskirts-combat.png` — бой в Outskirts: Henric и Odo (имена над спрайтовете), балон, HUD `🤝 +5%`.

## Тестове

- `npx tsc --noEmit` → 0 грешки.
- `@biomejs/biome@2.6.8 lint` по пипнатите файлове → 0 errors (23 pre-existing warnings/6 infos).
- `node tools/check-repo.mjs` → pass.
- `npx vitest run tests/mercenary-bonds.test.ts tests/squad-bar.test.ts tests/town.test.ts tests/party-squad.test.ts tests/q7-traitor-merc.test.ts tests/save.test.ts tests/campaign.test.ts tests/flow.test.ts tests/combat.test.ts tests/boss-balance-probe.test.ts tests/t036-warlord-mercs.test.ts tests/act1-world.test.ts` → **12 файла / 99 теста зелени**.
  - `tests/mercenary-bonds.test.ts` покрива: симетрия и пълнота на връзките, `rivalInParty`, `mercBondDamageMult` 1.05 / 1 / 0.95, `activeMercBonds`, `bondStatusForUnit`, HUD баджовете в `extractSquadMembers`, и реална щета през `strike()` (приятел наблизо прави повече щета от същия удар без приятел).
- `npx playwright test e2e/iso-main.spec.ts` → **4/4 passed**.
- `npx playwright test e2e/q149b-no-scroll.spec.ts` → **9/9 passed** (Tavern fit без вътрешен скрол при 1366x768 и 1920x1080, заедно с Shop/Inventory/Stats/Skills/Quests/Codex и мобилните ширини).

## Забележки

- Няма промяна по глобален баланс, арт или модели; ефектът е точно малкият боен ефект, поискан в Q33, и е изписан с числа в UI.
- `Max 2 Mercenaries` бутонът рядко се вижда при текущата четворка, защото при всяка двойка приятели останалите двама са врагове на поне един от тях; капацитетът е наличен в симулацията и е проверен в unit тестовете.
