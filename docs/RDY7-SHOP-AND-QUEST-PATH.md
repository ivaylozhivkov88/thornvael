# RDY7 — Act 1 магазин/куест път: Marta магазин + Vane куест (21.12.2026)

## Среда и build

- Worktree `C:\Users\SD\AppData\Local\Temp\opencode\rdy7-wt`, клон `feat/rdy7-shop-quest`, база `origin/main` @ `734047d4` (след rebase върху Muse комити: `43784102`).
- Vite dev на `127.0.0.1:5255` от worktree-а; Playwright Chromium 1280×720, `?mission=market&campaign=town-thornwick&hero=warrior,m,medium&playtest=1` (свеж герой Lv1, 300 gold); **0 console/page errors** на целия проход.
- `assets.json` + 3 записа (`license: own`, source, note), `npm run manifest` пуснат (манифестът не се промени), `node tools/check-repo.mjs` → passed.

## 1. Marta магазин — Thornwick Market (отворен, купува)

- Път на живо: герой от старт `[28.5, 22.5]` → извървян до вратата на магазина `[15.5, 11.5]` → клик сграда `[16, 9]` → панел **`Thornwick Market: Shop`**, Gold 300.
- Рафт „Shelf · Buy“: `Healing Draught 25 ∞`, `Mana Draught 30 ∞` + gear/scrolls; pack: `Healing Draught 12 x3`, `Mana Draught 15 x3`.
- Реална покупка: клик `Healing Draught` → `Confirm deal -25` (активен) → клик → **Gold 300 → 275**, балансът и рафтът се обновяват; `Exit` затваря панела.
- Честно за Marta: отделен алхимичен панел на Widow Marta няма (както в PROP7) — клик на NPC `Widow Marta` `[24, 15]` отваря диалог „Widow Marta: The sickhouse is full and my shelves are empty. Fetch me what the marsh grows.“; магазинът е общият градски Shop (цитат Master Hobb). Скрийншот: `docs/screenshots/rdy7-marta-shop.png`.

## 2. Vane куест (Silt and Sorrow, `sq50-peat-spade-salvage`) — от начало до край

Герой: Lv1, 300 gold, 0 XP.

1. **Приемане:** клик на Corporal Vane `[30, 22]` (герой застава на `[30.5, 24.3]`, за да не закрива спрайта му) → панел `Corporal Vane` / `Silt and Sorrow` с briefing + `accept_line`; quest е приет и влязъл в tracker-а. Скрийншот: `docs/screenshots/rdy7-vane-quest-offer.png`.
2. **Изпълнение (escort):** герой излиза пеша през източната порта (зона door `town (55,21) -> m01-outskirts`, warp на `(66,21)`), после се връща през обратната врата (стъпва извън arrival tile, за да се arm-не изходът, и докосва `(66,21)` → `Entering Thornwick Market...`, warp на `(55,21)`).
3. **Връщане/награда:** клик отново на Vane → панел `Corporal Vane` / `Silt and Sorrow` с `complete_line` и `Reward: 90 gold, 265 XP, Alder Flatbow`; **Gold 300 → 390 (+90 веднъж)**, XP 265, Lv 2. Скрийншот: `docs/screenshots/rdy7-vane-quest-complete.png`.

## Поправки (само счупеното по пътя)

1. **Escort не се arm-ваше в town node** (`src/main.ts` `inEscortSafeRegion` + нов чист helper `isEscortSafePlace` в `src/sidequests-adapter.ts`). Преди: `if (isTownNode || sim.town.inside >= 0) return true;` — при `campaign=town-thornwick` (act1-world, `isTownNode=true`) цялата карта се смяташе за safe, `onLeaveSafeZone()` никога не се викаше и стъпка 2 `escort_safe` не можеше да се изпълни дори след излизане от града; Vane не затваряше куеста. Сега: при наличие на региони safe е само tile в `town*`/`post` регион или до waypoint; `isTownNode` пази само town карти без региони. Жив резултат: оферта → изход от града → връщане → turn-in работи.
2. **Двойна награда при turn-in** (`src/main.ts` `showQuestTalk`). `SteppedQuestAdapter` вече дава reward-а през `onAdvance → grantSteppedQuestRewards`, а `showQuestTalk` пускаше втори `queue({type:"reward",...})` → злато/XP/unique се даваха два пъти (в първия жив проход: 300 → 480 gold и дублиран Alder Flatbow). Махнат е вторият `queue`; текстът `Reward: ...` в панела остава. Жив резултат след поправката: 300 → 390 gold (+90 веднъж), XP 265.

## Тестове

- Нов guard: `tests/rdy7-vane-path.test.ts` (4 теста): `isEscortSafePlace` за town/field/waypoint/no-region случаи; пълен `sq50` цикъл в адаптера (offer → не се затваря в safe → `onLeaveSafeZone` → `onEscortSafe` → turn-in с точно 1 reward 90/265/`uniq-alder-flatbow`); wiring guard, че `main.ts` ползва helper-а и не пуска втори reward command.
- `node node_modules/vitest/vitest.mjs run tests/rdy7-vane-path.test.ts tests/act1-quest-offers.test.ts tests/act1-quests-integration.test.ts` → **3 files / 12 tests passed**.
- `node node_modules/typescript/bin/tsc --noEmit` → **0 грешки**.
- `node tools/check-repo.mjs` → **Repo check passed (10767 files)**.

## Файлове

- Код: `src/main.ts`, `src/sidequests-adapter.ts`.
- Тест: `tests/rdy7-vane-path.test.ts`.
- Докс/артефакти: `docs/RDY7-SHOP-AND-QUEST-PATH.md`, `docs/AGENT-QUEUE.md`, `docs/DEEPSEEK-STATUS.md`, `assets.json`, `docs/screenshots/rdy7-marta-shop.png`, `docs/screenshots/rdy7-vane-quest-offer.png`, `docs/screenshots/rdy7-vane-quest-complete.png`.

## Остатък (честно)

- Няма BLOCKED по пътя. Забележки без промяна на дизайна: (а) Widow Marta няма собствен магазин/алхимия — магазинът е градският Shop (PROP7); (б) при излизане от града в `campaign=town-thornwick` играта минава през зона door и показва „The escorted one falls behind“ toast, но куестът се arm-ва и се затваря при връщане; (в) пътят е автоматизиран Playwright проход, не ръчна игра от човек.
- Not yet played by a person: да — автоматизиран Playwright на жив dev build.
