# TEST-10 — Инвентар, екипировка, forge +0..+10 (02.01.2027)

## Реален браузър (днес)

Реален Chrome (Playwright, headless, GPU `--use-angle=d3d11`), 1280x720, production dist на `1778aa36` (локален preview :5355), `mission=act1-world&campaign=town-thornwick&hero=warrior,m,easy`.

- Влизане в търговеца (Thornwick Market: Shop, `townUi.enter(0,1)`), бутон **?? Forge Upgrades** → панел „Forge — Upgrades (+0 to +10)“.
- Налични предмети: `Spiked Cudgel +0`, `Padded Jerkin +0`, `Sandals +0`; избран `Spiked Cudgel +0`:
  - `Upgrade to +1 (25g)` — активен, `Ward OFF (+15g)`;
  - Ward бутонът превключва `Ward OFF (+15g)` ↔ `Ward ON (+25g)` и обратно (само текст/състояние, без промяна по героя).
- Реални кликове **Upgrade** (два пуска на пробата):
  - `+0 → +1`: Gold `300 → 275`, „Success! Spiked Cudgel is now +1.“, следваща цена `+2 (45g)`;
  - `+1 → +2`: Gold `275 → 230`, „Success! ... +2.“, следваща `+3 (65g)`;
  - `+2 → +3`: Gold `230 → 165`, „Success! ... +3.“, следваща `+4 (85g)`, екран: `Next: +4 · Success 80% · Drop on failure 15%`, бутон `Ward OFF (+50g)`;
  - `+3 → +4` (80% успех): в единия пуск падна на **провал** — „Failed — Spiked Cudgel stays +3. It was not destroyed.“, предметът остава +3; в другия пуск мина успешно (финална снимка: `Spiked Cudgel +3`, „Success! Spiked Cudgel is now +3.“, Gold `120`). И в двата случая няма загуба на предмет и 0 грешки.
- Затваряне на forge (`← Back to Shop`), `Escape` от магазина, отваряне на **Inventory & Equipment** (`#sheet`): видим е (не е hidden, display flex), `scrollHeight = clientHeight = 720` (без вътрешен скрол на 1280x720), показва `Gold 120`, Equipment с екипирани броня/оръжие, Potions 3/3/0/0, `Pack (2/24)`, Weight `17 / 52`, Codex/Close, телепорт на героя; `eq = [1001,-1,-1,19,25,-1,-1]`, `instances` има ъпгрейднат предмет, 0 console/page грешки.
- Документът е точно 1280x720 (без хоризонтален/вертикален скрол).

## Автоматизирани проверки

`npx vitest run tests/forge.test.ts tests/shop-equip-paperdoll.test.ts tests/two-handed-equip.test.ts tests/equipment-palette.test.ts` → **4 файла / 24 теста зелени**:

- `forge.test.ts`: `forgeCost`, `forgeSuccessChance` (95% от +0, −5% на ниво, 50% на +9), `forgeDropChance` (5% на ниво, 0% от +0, 45% на +9), `forgeAttempt` (провалът никога не чупи предмета; Ward блокира drop; таван **+10**; цена/злато), `applyForgeLevel`/`forgeLevelLabel` (+0..+10), стойности на предмета.
- `shop-equip-paperdoll.test.ts`, `two-handed-equip.test.ts`, `equipment-palette.test.ts`: покупка от магазин, екипиране/сваляне, две ръце, слотове, paperdoll палитра, тегло.

## Остатъчно / забележки

- Пълният списък +0..+10 (до +10) е проверен в unit тестовете (RNG-зависимият реален клик стигна +3/+4 с наличното злато 300 g; +5..+10 цените са 105..205 g и изискват повече злато — по дизайн).
- Forge цените/шансовете не са променяни днес.

**Статус: DONE DeepSeek 02.01.2027 14:58 Sofia** — реален browser forge/ward/inventory pass на production dist `1778aa36` (0 грешки, 2 снимки `2027-01-02-test10-forge.png`, `2027-01-02-test10-inventory.png`) + 4 файла / 24 unit теста за forge +0..+10, екипировка и инвентар.
