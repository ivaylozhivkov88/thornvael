# Q8 — реален браузър playtest Акт 1 (main 1–11)

Среда: Chrome headless 1280×720, production build (`dist` от `origin/main` `7cc34e5a`), preview `:5341`; само клавиатура/мишка (WASD + LMB клик върху враг), без телепорт и без конзолни команди за прескачане. Най-малка трудност първо.

## Сесия 1 — 29.12.2026 12:50–12:58 Sofia — Warrior Male Easy, Quest 1 (Thornwick Outskirts)

- **Старт:** New Game → ⚔ Warrior / ♂ Male / Easy → Skip на Act I intro → Warden Hale (2 бележки) → Field Decision „Pull the wounded watchman clear…“ → герой `Dain Ironclad` в Thornwick Outskirts, Lv 2, 120/120 HP, 31/31 Mana, Gold 260 (300 opening purse − 40 от избора), 2-ра единица `Henric Voss` (veteran spearman recruit).
- **Цел:** `Clear Thornwick Outskirts: Slay Briar Matron and take the Ford Ledger`.
- **Игранo (~5 мин):** движение с WASD към враговете, LMB атака върху целта; убити **17 врага** (briar-hound глутница), Gold 260→413, HP 120→86, Lv 2. 0 page/console errors. Скрийншот: `docs/screenshots/q8-play-q1-outskirts.png` (жив бой в Thornwick Outskirts).
- **Наблюдения:** бой, лут (злато), движение и HUD работят; няма блокер до момента. Автоматичният водач заседна на ~(70.5, 51–54) пред дърво/тъмна граница срещу briar-hound на 0.3–1.4 плочки (не стига до целта — ботът се лута около препятствие, не е доказана играва блокировка; за ръчна проверка при продължаване на куеста).
- **Къде спря:** куест 1 НЕ е завършен — Briar Matron и Ford Ledger още не са взети; следва продължаване на сесията от този билд (нов герой или Continue) с фокус върху Briar Matron и Ford Ledger, после куест 2 (Whispering Willows) и т.н.
- **Дневник:** нови блокери няма; отворените от 28.12 (16px рамка при Skip — не се възпроизвежда; Q13 Autosave failed toast и движение на изток след вълк) остават за Q13.

## Сесия 2 — 29.12.2026 20:15–20:21 Sofia — Quest 1 ЗАВЪРШЕН (Warrior Male Easy)

- **Ръчна проверка на „заседналия водач“:** не е блокер на играта. Quest 1 целта е unit 36 при (191, 85) (Briar Matron, bossMods `extra_strong`/`magic_resistant`, HP 28), а не глутницата при (70, 52) до дървото; пътят на изток е проходим. Водачът от сесия 1 просто беше избрал грешна цел (briar-hound зад препятствие).
- **Игранo (~75 s до целта, после бой):** WASD на изток до (191, 85), LMB атака; убит Briar Matron (+ pack), взети **Ford Ledger** и **Blood-Marked Coin**, +10 gold; Lv 2→4, HP 120/120 (пил е Healing Draught), Gold 751. В 0:01:16 целта се смени на `Clear The Whispering Willows & Marshes: Recover the Drowned Reliquary` → **Quest 1 DONE**. 0 page/console errors. Скрийншот: `docs/screenshots/q8-play-q1-cleared.png` (виждат се Lv 4, Gold 751, Ford Ledger в лут лога, новата цел и репликата на Fenwick Ferryman).
- **Наблюдения:** бой/лут/XP/carry работят; боса е паднал за ~15 s на Easy с Warrior Lv2 + наемник; няма блокер.
- **Къде спря:** Quest 2 (The Whispering Willows & Marshes — Recover the Drowned Reliquary) е следващ; играта продължава от същата сесия/билд.
