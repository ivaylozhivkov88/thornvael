# WIRING AUDIT — 30.12.2026 (DeepSeek, без push)

Цел: да се намерят готови, но невключени в живата игра неща и да се вържат едно по едно с доказателство в реален браузър. Прегледани: `docs/MUSE-QUEUE.md`, `docs/GEMINI-STATE.md`, `STATE.md`, `TASKS.md`, `docs/PAKET20-CLAIM6.md`, `docs/PAKET20-SHEETS.md`, `assets.json`, `public/art/**`, `src/sprites/paket22-icons.ts`, `src/townicons.ts`, `src/codex.ts`, пакет 24 (`D:\downloads\_paket24-orig`, доклади 001–028).

## Кандидати и статус

| # | Готово като файл/код | Къде трябва да се върже | Статус на 30.12 | Причина/числа |
|---|---|---|---|---|
| 1 | `public/art/paket22/icons/*.webp` (15 икони, вкл. поправения `paket23/icons/staff.webp`) + `src/sprites/paket22-icons.ts` `paket22IconPathForItem()` | `src/townicons.ts` `itemIconEl` | **BLOCKED (не се вързва)** | Правилото „gear икона = кукла“ (WIRE5, 20.12; пакет 24 задача 14) и `Q150` тестовете изискват `itemicons/<slug>.png` / генерираните `sh-*.png`; 139 gear предмета вече имат собствен/генериран PNG. Вкарване на 15 общи икони би заменило одобрени икони и би счупило `tests/q150-item-icons-shop-doll.test.ts`. |
| 2 | `public/art/paket23/forge/*.webp` (12 файла) + `paket23ForgeAssetPath`, `starsAssetForUpgradeLevel`, `glowAssetForUpgradeLevel` | Forge/upgrade UI | **BLOCKED** | В играта няма Forge upgrade UI, който да ги показва (няма извиквания на тези функции извън `paket22-icons.ts` и guard теста); `+8/+9/+10` звезди/glow не съществуват като система. Нов UI без одобрение не се прави. |
| 3 | `public/art/paket20/{act2-items,redmarsh-props,ironheart-road-props,ironheart-props}.webp` (4 листа, 106 WebP в paket20, 4 нереферирани) | Act 2 props/items в карти/свят | **BLOCKED** | Act 2 не е в Q8 playtest; `032–034` props изискват редакция на map data (забранено без одобрение); `035` act2-items е 4×4 лист, само 1 икона (`redmarsh-scale-hauberk.png`) е изрязана и вързана. `036` terrain е 45° diamond срещу 32×32 ортогонална мрежа. |
| 4 | Lyra `archer-f-walk.webp` 15/16 посоки (1c6fb49e) + `archer-f-idle.webp` 16/16 | `public/art/hero-classes/manifest.json` | **ВЕЧЕ ВЪРЗАНО** | Манифестът е `cols: 8, rows: 16`, `attack` клип се поддържа от `hero-class-anim.ts` без код; липсва само файл за attack и ENE walk (Gemini след reset ~04.01.2027). |
| 5 | Пакет 24 листове 004–007 (armor walk/run мъж/жена) в `D:\downloads\_paket24-orig` | `public/art/paket20/*-armor-{walk,run}.webp` + `layers-anim.json` | **BLOCKED** | Чакат одобрение на посоката от контактен лист 003 (Ивайло); не са в repo; `hero-layer` регистрацията е през engine anchor (+2 px женски run), не е одобрено още. |
| 6 | Пакет 24 всичко останало (доклади 015–026: текстове, журнал, диалози, награди, чеклисти m02–m11) | — | **BLOCKED / за Иван** | Текстовете са предложения (не готов пакет за вмъкване); чеклистите не са игра; нищо не се вмъква без одобрение. |
| 7 | `public/art/faction-emblems/order-of-the-empty-helm.png` | faction emblems | Проверен | Зарежда се динамично през `faction-emblems/manifest.json`; не е невързан. |
| 8 | `public/art/enemies-act3/*` (8 от 16) и `enemies-act4/*` (8 от 16) нереферирани по име | Act 3/4 карти | Извън обхват | Act 3/4 не са в Q8; без одобрение не се пипат. |

## Заключение

Няма нито един готов, одобрен и чист за връзване файл/модул, който да не е вече в играта — всички намерени невключени неща са или вече вързани (Lyra 15/16 + idle 16/16, paket21/22 hero layers, paket20 врагове/босове/наемници, paket22/23 helper модули), или BLOCKED по изрични правила/липсващ одобрен UI/чакат Ивайло. Затова в тази сесия няма промяна по код и няма push.

## 2026-12-30 17:15 Sofia — след одобрението на Ивайло (локални commit-и, без push)

- **Вързано и видяно:** paket24 armor walk/run 004–007 (4 keyнати WebP в `public/art/paket20/`, живият `hero-layers-anim.json`, female armor overlay включен; живи скрийншоти `p24-armor-male-S.png`, `p24-armor-female-SE.png`; commit `2d86acb2`). Paket23 Forge UI в Thornwick shop (нов `src/forge.ts` + `townui.ts`; Spiked Cudgel +0→+3 в реален Chrome, 2 неуспеха без унищожаване, Ward OFF, Gold 300→55; `p24-forge-plus3.png`; commit `923ebcac`).
- **Paket 22 икони (15):** BLOCKED по правило — всички предмети вече имат икона (Q150 16/16, 0 липсващи), нищо не е заменено.
- **Paket 20 Act 2 props:** BLOCKED — 3 prop листа × 16 = 48 клетки без placements в Act 2 карти (map data забранено); `act2-items` 4×4: 1/16 клетка използвана, 15 неизползвани.
- **Остава:** Gemini — Lyra ENE walk (1/16), attack 16×4, Briar Matron/Morvessa/Velen, втора осмица Act 1 врагове (24 листа), наемници run/attack/death/hurt, оръжейни слоеве; Иван/пакет 24 — текстови корекции блок Б; Q8 Quest 3–11, Q9–Q34.

## Q8 playtest (реален браузър, Warrior Easy, 30.12)

- Quest 1 отново минат: Briar Matron убит на ~61–79 s, Ford Ledger взет, Lv 4, Gold 814, 0 page/console errors; целта се смени на `Clear The Whispering Willows & Marshes: Recover the Drowned Reliquary`.
- Quest 2: водачът стигна до (222.5, 138–141) и спря на източната граница на зона `m01-outskirts` — това НЕ е доказан блокер: изходът към `m01-willows` е door при (222, 70); следващият сеанс трябва да мине през него и да стигне fetch точката (331, 198).
- 16px рамка при Skip: не се възпроизведе и днес. Autosave failed toast и движение на изток след вълк: още не са тествани (Q13).
