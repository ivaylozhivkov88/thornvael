# Пакет 20 — таблица на листовете, GIF-овете и JPG-тата (Claim 0)

Дата: 2026-12-25. Източник: оригиналите на Иван в `D:\downloads\_paket20-orig` (НЕ са копирани в repo-то). Таблицата е извлечена от докладите `paket20-001…049.md` и манифеста `paket20-049.md`; размерите са сверени програмно със `sharp` metadata на всеки файл, а за всички 107 арт листа с мрежа е проверено, че `колони×клетка = ширина` и `редове×клетка = височина`.

## Резюме

| Група | Брой | Какво е |
|---|---:|---|
| Анимационни гридове | 102 | 30 walk/run (001–019) + 14 hero слоеве (020–023) + 24 врага (025–028) + 14 Act 2 врагове/NPC (029–031) + 6 босови attack/death/hurt (037) + 8 hero attack/cast/hurt/die (043) + 6 idle (044) |
| Проп/иконни/теренни гридове (4×4, клетка 512) | 5 | 032–036 (Redmarsh props, Ironheart road props, Ironheart props, Act 2 items, Act 2 terrain) |
| Контактни/overlay листове (не са анимационни гридове) | 7 | 024 overlay, 032-036 contact, 048 contact-1/-2, blockA-contact-1/-2/-3 |
| **Общо .webp** | **114** | 107 арт листа с мрежа (както в 049) + 7 контактни |
| .gif | 76 | 38 листа × E/S: 001–019 (30 листа) + 029/030 walk (2) + 031 walk/idle (6) |
| .jpg | 12 | 6 скрийншота (039) + 6 „after“ mockup-а (042) |
| .md | 49 | доклади 001–049 без дупки |

### По блокове (всички файлове в манифеста, по номер на задача)

| Блок | Задачи | Доклади | .webp | .gif | .jpg | .md | Забележка |
|---|---|---:|---:|---:|---:|---:|---|
| А — корекции | 001–019 | 19 | 30 | 60 | 0 | 19 | 30 walk/run листа (герои, 6 боса, 20 врага/наемника), всеки с E/S GIF |
| Б — слоеве | 020–024 | 5 | 15 | 0 | 0 | 5 | броня 4, меч 6, щит 4, overlay contact 1; **ред на редовете обърнат спрямо тялото** (виж бележка) |
| В — пакет 6 врагове | 025–028 | 4 | 24 | 0 | 0 | 4 | 8 врага × attack/death/hurt, пълни 16 посоки, без GIF |
| Г — Act 2 | 029–037 | 9 | 26 | 16 | 0 | 9 | glasswing 4, salt-crab 4, NPC 6, props/items/terrain 5 + contact 1, Voss/Gorrathul 6; GIF само walk/idle (029–031) |
| Д — критици | 038–042 | 5 | 0 | 0 | 12 | 5 | 6 скрийншота (039) + 6 after mockup (042); без арт листове |
| Е — QA | 043–049 | 7 | 16 | 0 | 0 | 7 | hero анимации 8 (043), idle 6 (044), контактни 2 (048); 049 е манифест |
| *извън номера* | blockA | — | 3 | 0 | 0 | 0 | `blockA-contact-1..3.webp` — QA прегледи на блок А, без номер в името |
| **Общо** | 1–49 | **49** | **114** | **76** | **12** | **49** | 30+15+24+26+0+16+3 = 114 .webp |

Покритие на докладите: `paket20-001.md` … `paket20-049.md` — 49/49, без дупки и без дублирани номера (проверено програмно). `paket20-049.md` е едновременно доклад и манифест (250 реда + самият той = 251 файла).

### По клетка (само 107 арт листа с мрежа)

| Клетка | Брой | Кои (задачи) |
|---|---:|---|
| 320×320 | 28 | 001–003 (4), 020–023 слоеве (14), 043 (8), 044 герои idle (2) |
| 384×384 | 3 | 004, 005, 008 walk (3) |
| 400×400 | 9 | 006, 007, 009 walk (3) + 037 Voss/Gorrathul attack/death/hurt (6) |
| 256×256 | 62 | 010–019 (20), 025–028 (24), 029–030 (8), 031 NPC (6), 044 наемници idle (4) |
| 512×512 | 5 | 032–036 проп/икони/терен (5, мрежа 4×4) |
| **Общо** | **107** | + 7 контактни/overlay без клетъчна мрежа = 114 .webp |

## Пълна таблица на .webp листовете (114)

| # | Файл | Зад. | Персонаж / обект | Действие / тип | Мрежа (кол.×ред.) | Клетка px | Посоки × кадри / клетки | Бележки |
|---:|---|---:|---|---|---|---:|---|---|
| 1 | `paket20-001-female-walk.webp` | 1 | Героиня | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Нов 8-кадров цикъл; GIF E/S; базова 306; идентичност на лицето непроверена за част от редовете (реф. блокирана). |
| 2 | `paket20-002-male-walk.webp` | 2 | Герой | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Нов 8-кадров цикъл; GIF E/S; базова 306; 1/16 реда със скок 8→1 по одита ни (NNE). |
| 3 | `paket20-003-female-run.webp` | 3 | Героиня | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Нов 8-кадров цикъл; GIF E/S; базова 298; идентичност на лицето непроверена. |
| 4 | `paket20-003-male-run.webp` | 3 | Герой | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Нов 8-кадров цикъл; GIF E/S; базова 300. |
| 5 | `paket20-004-morvessa-walk.webp` | 4 | Morvessa (бос) | walk | 8×16 | 384 | 16 посоки × 8 кадъра (128) | Нов цикъл по еталон p19-009; GIF E/S; базова 368; 0 overflow. |
| 6 | `paket20-005-velen-walk.webp` | 5 | Velen (бос) | walk | 8×16 | 384 | 16 посоки × 8 кадъра (128) | Тежка бронирана походка; GIF E/S; базова 360; боздуганът чете като чук в част от редовете. |
| 7 | `paket20-006-voss-walk.webp` | 6 | Matriarch Voss (бос) | walk | 8×16 | 400 | 16 посоки × 8 кадъра (128) | 8 паячи крака в противоположни фази; GIF E/S; базова 372; 0 overflow (23 клетки до 22px в пакет 19); SE/SSE без референция. |
| 8 | `paket20-007-gorrathul-walk.webp` | 7 | Gorrathul (бос) | walk | 8×16 | 400 | 16 посоки × 8 кадъра (128) | GIF E/S; базова 387–388; SSW завъртян към SW; връх на вилата в кадър 4 леко подрязан на места. |
| 9 | `paket20-008-vesperion-walk.webp` | 8 | Vesperion (бос) | walk | 8×16 | 384 | 16 посоки × 8 кадъра (128) | GIF E/S; базова 371–372; забелязан отделен дублиран фрагмент (половин фигура/меч) в S кадри 2–3 (виж PAKET20-CLAIM0). |
| 10 | `paket20-009-ashkarath-walk.webp` | 9 | Ashkarath (бос) | walk | 8×16 | 400 | 16 посоки × 8 кадъра (128) | GIF E/S; базова 386–388; дребни фрагменти от връх на меч по ръба на клетката на места (margin ≥11). |
| 11 | `paket20-010-briar-hound-walk.webp` | 10 | briar-hound | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | briar-hound: базова 242–244; GIF E/S; 0 overflow (доклад). |
| 12 | `paket20-010-thorn-boar-walk.webp` | 10 | thorn-boar | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | thorn-boar: базова 243–244; GIF E/S; 0 overflow (доклад). |
| 13 | `paket20-011-gnoll-walk.webp` | 11 | gnoll | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | gnoll: базова 242–244; GIF E/S; 0 overflow (доклад). |
| 14 | `paket20-011-imp-walk.webp` | 11 | imp | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | imp: базова 222–236 (размах 14 > 2 — непокрит критерий); GIF E/S; 0 overflow (доклад). |
| 15 | `paket20-012-skeleton-walk.webp` | 12 | skeleton | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | skeleton: базова 242–244; GIF E/S; 0 overflow (доклад). |
| 16 | `paket20-012-zombie-walk.webp` | 12 | zombie | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | zombie: базова 243–244; GIF E/S; 0 overflow (доклад). |
| 17 | `paket20-013-cinderling-walk.webp` | 13 | cinderling | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | cinderling: базова 230–239 (размах 9 > 2); GIF E/S; 0 overflow (доклад). |
| 18 | `paket20-013-spore-matron-walk.webp` | 13 | spore-matron | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | spore-matron: базова 239; GIF E/S; 0 overflow (доклад). |
| 19 | `paket20-014-claw-viper-walk.webp` | 14 | claw-viper | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | claw-viper: базова 239; GIF E/S; 0 overflow (доклад). |
| 20 | `paket20-014-gloom-stag-walk.webp` | 14 | gloom-stag | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | gloom-stag: базова 239; GIF E/S; 0 overflow (доклад). |
| 21 | `paket20-015-fallen-shaman-walk.webp` | 15 | fallen-shaman | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | fallen-shaman: базова 239; GIF E/S; 0 overflow (доклад). |
| 22 | `paket20-015-quill-fiend-walk.webp` | 15 | quill-fiend | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | quill-fiend: базова 239; GIF E/S; 0 overflow (доклад). |
| 23 | `paket20-016-pale-burrower-walk.webp` | 16 | pale-burrower | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | pale-burrower: базова 239; височина варира силно (68.34%); GIF E/S; 0 overflow (доклад). |
| 24 | `paket20-016-rootbound-walk.webp` | 16 | rootbound | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | rootbound: базова 239; GIF E/S; 0 overflow (доклад). |
| 25 | `paket20-017-husk-knight-walk.webp` | 17 | husk-knight | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | husk-knight: базова 239; GIF E/S; 0 overflow (доклад). |
| 26 | `paket20-017-mire-wisp-walk.webp` | 17 | mire-wisp | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | mire-wisp: базова 230–239 (размах 9 > 2); GIF E/S; 0 overflow (доклад). |
| 27 | `paket20-018-bram-tolliver-walk.webp` | 18 | bram-tolliver | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | bram-tolliver (наемник): базова 239; GIF E/S; 0 overflow (доклад). |
| 28 | `paket20-018-sella-marrow-walk.webp` | 18 | sella-marrow | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | sella-marrow (наемник): базова 239; GIF E/S; 0 overflow (доклад). |
| 29 | `paket20-019-marta-quill-walk.webp` | 19 | marta-quill | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | marta-quill (наемник): базова 239; GIF E/S; 0 overflow (доклад). |
| 30 | `paket20-019-odo-fenwick-walk.webp` | 19 | odo-fenwick | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | odo-fenwick (наемник): базова 239; GIF E/S; 0 overflow (доклад). |
| 31 | `paket20-020-female-armor-walk.webp` | 20 | Героиня — броня (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само броня, без тяло; базова 300 (тяло 306 → +6px в код, задача 024); 0 overflow; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 32 | `paket20-020-female-armor-run.webp` | 20 | Героиня — броня (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само броня, без тяло; базова 300 (тяло 306 → +6px в код, задача 024); 0 overflow; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 33 | `paket20-021-male-armor-walk.webp` | 21 | Герой — броня (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само броня, без тяло; базова 300 (тяло 306 → +6px в код, задача 024); 0 overflow; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 34 | `paket20-021-male-armor-run.webp` | 21 | Герой — броня (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само броня, без тяло; базова 300 (тяло 306 → +6px в код, задача 024); 0 overflow; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 35 | `paket20-022-female-sword-walk.webp` | 22 | Героиня — меч (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 36 | `paket20-022-female-sword-run.webp` | 22 | Героиня — меч (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 37 | `paket20-022-female-sword-attack.webp` | 22 | Героиня — меч (слой) | attack | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 38 | `paket20-022-male-sword-walk.webp` | 22 | Герой — меч (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 39 | `paket20-022-male-sword-run.webp` | 22 | Герой — меч (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 40 | `paket20-022-male-sword-attack.webp` | 22 | Герой — меч (слой) | attack | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Само меч в дясната ръка; базова на тяло y=300; долен ръб на меча до 289 (не стъпва на базата); margin ≥8; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 41 | `paket20-023-female-shield-walk.webp` | 23 | Героиня — щит (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само щит на лявата ръка; базова на тяло y=300; margin ≥56; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 42 | `paket20-023-female-shield-run.webp` | 23 | Героиня — щит (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само щит на лявата ръка; базова на тяло y=300; margin ≥56; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 43 | `paket20-023-male-shield-walk.webp` | 23 | Герой — щит (слой) | walk | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само щит на лявата ръка; базова на тяло y=300; margin ≥56; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 44 | `paket20-023-male-shield-run.webp` | 23 | Герой — щит (слой) | run | 8×16 | 320 | 16 посоки × 8 кадъра (128) | Само щит на лявата ръка; базова на тяло y=300; margin ≥56; ред: S,SSE,SE,ESE,E,ENE,NE,NNE,N,NNW,NW,WNW,W,WSW,SW,SSW — различен от тялото! |
| 45 | `paket20-024-overlay-contact.webp` | 24 | Героиня + герой | overlay (контактен лист) | — | — | 4 реда × 8 кадъра = 32 клетки (S/E, двата пола) | Наслагване тяло (пакет 19) + броня + меч + щит без изместване; показва разминаване база тяло 308 / броня 300; не е анимационен грид. |
| 46 | `paket20-025-briar-hound-attack.webp` | 25 | briar-hound | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 237–239; margin ≥8; 0 overflow; без GIF. |
| 47 | `paket20-025-briar-hound-death.webp` | 25 | briar-hound | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 238–239; margin ≥10; 0 overflow; без GIF. |
| 48 | `paket20-025-briar-hound-hurt.webp` | 25 | briar-hound | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 238–239; margin ≥12; 0 overflow; без GIF. |
| 49 | `paket20-025-thorn-boar-attack.webp` | 25 | thorn-boar | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 238–239; margin ≥8; 0 overflow; без GIF. |
| 50 | `paket20-025-thorn-boar-death.webp` | 25 | thorn-boar | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 238–239; margin ≥8; 0 overflow; без GIF. |
| 51 | `paket20-025-thorn-boar-hurt.webp` | 25 | thorn-boar | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 238–239; margin ≥8; 0 overflow; без GIF. |
| 52 | `paket20-026-gnoll-attack.webp` | 26 | gnoll | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 53 | `paket20-026-gnoll-death.webp` | 26 | gnoll | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 54 | `paket20-026-gnoll-hurt.webp` | 26 | gnoll | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 55 | `paket20-026-imp-attack.webp` | 26 | imp | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 56 | `paket20-026-imp-death.webp` | 26 | imp | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 57 | `paket20-026-imp-hurt.webp` | 26 | imp | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 245–247; margin ≥8; 0 overflow; без GIF. |
| 58 | `paket20-027-skeleton-attack.webp` | 27 | skeleton | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 238–240; margin ≥8; 0 overflow; без GIF. |
| 59 | `paket20-027-skeleton-death.webp` | 27 | skeleton | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 238–240; margin ≥8; 0 overflow; без GIF. |
| 60 | `paket20-027-skeleton-hurt.webp` | 27 | skeleton | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 238–240; margin ≥8; 0 overflow; без GIF. |
| 61 | `paket20-027-zombie-attack.webp` | 27 | zombie | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239–240; margin ≥8; 0 overflow; без GIF. |
| 62 | `paket20-027-zombie-death.webp` | 27 | zombie | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239–240; margin ≥8; 0 overflow; без GIF. |
| 63 | `paket20-027-zombie-hurt.webp` | 27 | zombie | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 239–240; margin ≥8; 0 overflow; без GIF. |
| 64 | `paket20-028-cinderling-attack.webp` | 28 | cinderling | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 65 | `paket20-028-cinderling-death.webp` | 28 | cinderling | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 66 | `paket20-028-cinderling-hurt.webp` | 28 | cinderling | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 67 | `paket20-028-spore-matron-attack.webp` | 28 | spore-matron | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 68 | `paket20-028-spore-matron-death.webp` | 28 | spore-matron | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 69 | `paket20-028-spore-matron-hurt.webp` | 28 | spore-matron | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 239; margin ≥8; 0 overflow; без GIF. |
| 70 | `paket20-029-glasswing-walk.webp` | 29 | glasswing | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | Еталон намерен в clone-а (не BLOCKED); долна част/опашка са екстраполация за одобрение (еталонът е до кръста). GIF E/S (walk); базова 239; 16 посоки. |
| 71 | `paket20-029-glasswing-attack.webp` | 29 | glasswing | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон намерен в clone-а (не BLOCKED); долна част/опашка са екстраполация за одобрение (еталонът е до кръста). Базова 239; без GIF. |
| 72 | `paket20-029-glasswing-death.webp` | 29 | glasswing | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон намерен в clone-а (не BLOCKED); долна част/опашка са екстраполация за одобрение (еталонът е до кръста). Базова 239; без GIF. |
| 73 | `paket20-029-glasswing-hurt.webp` | 29 | glasswing | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Еталон намерен в clone-а (не BLOCKED); долна част/опашка са екстраполация за одобрение (еталонът е до кръста). Базова 239; без GIF. |
| 74 | `paket20-030-salt-crab-walk.webp` | 30 | salt-crab | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | Еталон намерен в clone-а (не BLOCKED); лявата щипка е по-голяма (канон); 0 overflow. GIF E/S (walk); базова 239; 16 посоки. |
| 75 | `paket20-030-salt-crab-attack.webp` | 30 | salt-crab | attack | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон намерен в clone-а (не BLOCKED); лявата щипка е по-голяма (канон); 0 overflow. Базова 239; без GIF. |
| 76 | `paket20-030-salt-crab-death.webp` | 30 | salt-crab | death | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон намерен в clone-а (не BLOCKED); лявата щипка е по-голяма (канон); 0 overflow. Базова 239; без GIF. |
| 77 | `paket20-030-salt-crab-hurt.webp` | 30 | salt-crab | hurt | 2×16 | 256 | 16 посоки × 2 кадъра (32) | Еталон намерен в clone-а (не BLOCKED); лявата щипка е по-голяма (канон); 0 overflow. Базова 239; без GIF. |
| 78 | `paket20-031-tull-walk.webp` | 31 | tull (Redmarsh NPC) | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | Еталон/описание в clone-а (не BLOCKED); GIF E/S; базова 239; 0 overflow. |
| 79 | `paket20-031-tull-idle.webp` | 31 | tull (Redmarsh NPC) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон/описание в clone-а (не BLOCKED); GIF E/S (4 кадъра); базова 239; 0 overflow. |
| 80 | `paket20-031-zahra-walk.webp` | 31 | zahra (Redmarsh NPC) | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | Еталон/описание в clone-а (не BLOCKED); GIF E/S; базова 239; 0 overflow. |
| 81 | `paket20-031-zahra-idle.webp` | 31 | zahra (Redmarsh NPC) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон/описание в clone-а (не BLOCKED); GIF E/S (4 кадъра); базова 239; 0 overflow. |
| 82 | `paket20-031-hale-walk.webp` | 31 | hale (Redmarsh NPC) | walk | 8×16 | 256 | 16 посоки × 8 кадъра (128) | Еталон/описание в clone-а (не BLOCKED); GIF E/S; базова 239; 0 overflow. |
| 83 | `paket20-031-hale-idle.webp` | 31 | hale (Redmarsh NPC) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Еталон/описание в clone-а (не BLOCKED); GIF E/S (4 кадъра); базова 239; 0 overflow. |
| 84 | `paket20-032-036-contact.webp` | 32 | Redmarsh / Ironheart / Act 2 (общ) | контактен лист (QA) | — | — | — | Общ контактен преглед на проп/иконните/теренните листове 032–036; не е анимационен грид. |
| 85 | `paket20-032-redmarsh-props.webp` | 32 | Redmarsh хъб пропове | props (изометрия) | 4×4 | 512 | 16 клетки (4×4); без посоки/кадри | Cistern на Tull, granary silos, palisade с catwalk, пазарни сергии, stilts къщи; 0 overflow; контактен лист 032-036-contact. |
| 86 | `paket20-033-ironheart-road-props.webp` | 33 | Път към Ironheart пропове | props (изометрия) | 4×4 | 512 | 16 клетки (4×4); без посоки/кадри | Boundary obelisks, sunken causeway, bone-pit outposts, cairns, alkali sinks; 0 overflow. |
| 87 | `paket20-034-ironheart-props.webp` | 34 | Ironheart пропове | props (изометрия) | 4×4 | 512 | 16 клетки (4×4); без посоки/кадри | Glacier cisterns, portcullis, culvert, assay vault, quarry terraces, megaliths, wardstones; 0 overflow. |
| 88 | `paket20-035-act2-items.webp` | 35 | Act 2 предмети/икони | items (икони) | 4×4 | 512 | 16 клетки (4×4); без посоки/кадри | Signet ring на Morvessa, water flask, dune charm, scale armor, iron audit tallies; клетка 8: шнурът е отрязан от генератора (честна слабост); 0 overflow. |
| 89 | `paket20-036-act2-terrain.webp` | 36 | Act 2 терен | terrain (тайлове) | 4×4 | 512 | 16 клетки (4×4); без посоки/кадри | Солени полета, rust-red salt pans, червена гранитна стена, Bracken Basin; плоските тайлове са 45° квадрати, не 2:1 изометрия; 0 overflow. |
| 90 | `paket20-037-matriarch-voss-attack.webp` | 37 | Matriarch Voss (бос) | attack | 4×16 | 400 | 16 посоки × 4 кадъра (64) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 91 | `paket20-037-matriarch-voss-death.webp` | 37 | Matriarch Voss (бос) | death | 4×16 | 400 | 16 посоки × 4 кадъра (64) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 92 | `paket20-037-matriarch-voss-hurt.webp` | 37 | Matriarch Voss (бос) | hurt | 2×16 | 400 | 16 посоки × 2 кадъра (32) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 93 | `paket20-037-gorrathul-attack.webp` | 37 | Gorrathul (бос) | attack | 4×16 | 400 | 16 посоки × 4 кадъра (64) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 94 | `paket20-037-gorrathul-death.webp` | 37 | Gorrathul (бос) | death | 4×16 | 400 | 16 посоки × 4 кадъра (64) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 95 | `paket20-037-gorrathul-hurt.webp` | 37 | Gorrathul (бос) | hurt | 2×16 | 400 | 16 посоки × 2 кадъра (32) | Корекция на пакет 19 (еталони p19-014/016); базова 391; margin ≥8; 0 overflow; макс. вариация на височина 2.46%; без GIF. |
| 96 | `paket20-043-female-attack.webp` | 43 | Героиня | attack | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: замах → удар → impact → recovery. Идентичност на лицето непроверена. |
| 97 | `paket20-043-female-cast.webp` | 43 | Героиня | cast | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: подготовка → зареждане → освобождаване → връщане. Идентичност на лицето непроверена. |
| 98 | `paket20-043-female-hurt.webp` | 43 | Героиня | hurt | 2×16 | 320 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 2 кадъра: потрепване → залитане. Идентичност на лицето непроверена. |
| 99 | `paket20-043-female-die.webp` | 43 | Героиня | die | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: залитане → падане → на земята → неподвижен. Идентичност на лицето непроверена. |
| 100 | `paket20-043-male-attack.webp` | 43 | Герой | attack | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: замах → удар → impact → recovery. |
| 101 | `paket20-043-male-cast.webp` | 43 | Герой | cast | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: подготовка → зареждане → освобождаване → връщане. |
| 102 | `paket20-043-male-hurt.webp` | 43 | Герой | hurt | 2×16 | 320 | 16 посоки × 2 кадъра (32) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 2 кадъра: потрепване → залитане. |
| 103 | `paket20-043-male-die.webp` | 43 | Герой | die | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Пълни 16 посоки; базова 306; 0 overflow; без GIF; 4 кадъра: залитане → падане → на земята → неподвижен. |
| 104 | `paket20-044-hero-female-idle.webp` | 44 | Героиня (idle) | idle | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 306; медиана 288px; 0 overflow; без GIF; Облекло по пакет 20 walk (кафяв топ/пола от листа); разминаване с p19-048 (кремава туника) — за одобрение. |
| 105 | `paket20-044-hero-male-idle.webp` | 44 | Герой (idle) | idle | 4×16 | 320 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 306; медиана 288px; 0 overflow; без GIF; Модел по пакет 20 walk. |
| 106 | `paket20-044-bram-tolliver-idle.webp` | 44 | Bram Tolliver (idle) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 239; медиана 204px; 0 overflow; без GIF; Наемник; модел по пакет 20 walk 018. |
| 107 | `paket20-044-sella-marrow-idle.webp` | 44 | Sella Marrow (idle) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 239; медиана 202px; 0 overflow; без GIF; Наемник; модел по пакет 20 walk 018. |
| 108 | `paket20-044-odo-fenwick-idle.webp` | 44 | Odo Fenwick (idle) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 239; медиана 204px; 0 overflow; без GIF; Наемник; модел по пакет 20 walk 019. |
| 109 | `paket20-044-marta-quill-idle.webp` | 44 | Marta Quill (idle) | idle | 4×16 | 256 | 16 посоки × 4 кадъра (64) | Idle 16 посоки × 4 кадъра; базова 239; медиана 204px; 0 overflow; без GIF; Наемник; модел по пакет 20 walk 019. |
| 110 | `paket20-048-contact-1.webp` | 48 | Всички арт листове (част 1) | контактен лист (QA) | — | — | — | Контактни листове към задача 48 (2 части); не са анимационни гридове. Докладът казва „всички 112 webp листа“, но в манифеста webp са 114 (107 арт + 7 контактни/overlay) — числеността не се връзва точно. |
| 111 | `paket20-048-contact-2.webp` | 48 | Всички арт листове (част 2) | контактен лист (QA) | — | — | — | Втора част на контактните листове от задача 48; не е анимационен грид. |
| 112 | `paket20-blockA-contact-1.webp` | — | Блок А (задачи 001–019) | контактен лист (QA) | — | — | — | Не е поименно описан в докладите (както в пакет 19); в манифеста е приложен към блок А; размери 1600×1328; преглед, не анимационен грид. |
| 113 | `paket20-blockA-contact-2.webp` | — | Блок А (задачи 001–019) | контактен лист (QA) | — | — | — | Не е поименно описан в докладите (както в пакет 19); в манифеста е приложен към блок А; размери 1600×1328; преглед, не анимационен грид. |
| 114 | `paket20-blockA-contact-3.webp` | — | Блок А (задачи 001–019) | контактен лист (QA) | — | — | — | Не е поименно описан в докладите (както в пакет 19); в манифеста е приложен към блок А; размери 1600×1328; преглед, не анимационен грид. |

## GIF файлове (76 = 38 листа × E/S)

Всички GIF-ове са производни от съответния лист: 8 кадъра × 100 ms за walk/run и 4 кадъра × 100 ms за idle, loop 0 (безкраен), размер = клетката на листа. Пътища: `D:\downloads\_paket20-orig\<име>`. Контактните ленти от реално декодираните GIF кадри са в `docs/screenshots/paket20-c0-walk-*.png`.

| # | Лист | Зад. | E GIF | S GIF | Кадри × delay | Клетка |
|---:|---|---:|---|---|---|---:|
| 1 | `paket20-001-female-walk.webp` | 1 | `paket20-001-female-walk-E.gif` | `paket20-001-female-walk-S.gif` | 8 × 100 ms | 320×320 |
| 2 | `paket20-002-male-walk.webp` | 2 | `paket20-002-male-walk-E.gif` | `paket20-002-male-walk-S.gif` | 8 × 100 ms | 320×320 |
| 3 | `paket20-003-female-run.webp` | 3 | `paket20-003-female-run-E.gif` | `paket20-003-female-run-S.gif` | 8 × 100 ms | 320×320 |
| 4 | `paket20-003-male-run.webp` | 3 | `paket20-003-male-run-E.gif` | `paket20-003-male-run-S.gif` | 8 × 100 ms | 320×320 |
| 5 | `paket20-004-morvessa-walk.webp` | 4 | `paket20-004-morvessa-walk-E.gif` | `paket20-004-morvessa-walk-S.gif` | 8 × 100 ms | 384×384 |
| 6 | `paket20-005-velen-walk.webp` | 5 | `paket20-005-velen-walk-E.gif` | `paket20-005-velen-walk-S.gif` | 8 × 100 ms | 384×384 |
| 7 | `paket20-006-voss-walk.webp` | 6 | `paket20-006-voss-walk-E.gif` | `paket20-006-voss-walk-S.gif` | 8 × 100 ms | 400×400 |
| 8 | `paket20-007-gorrathul-walk.webp` | 7 | `paket20-007-gorrathul-walk-E.gif` | `paket20-007-gorrathul-walk-S.gif` | 8 × 100 ms | 400×400 |
| 9 | `paket20-008-vesperion-walk.webp` | 8 | `paket20-008-vesperion-walk-E.gif` | `paket20-008-vesperion-walk-S.gif` | 8 × 100 ms | 384×384 |
| 10 | `paket20-009-ashkarath-walk.webp` | 9 | `paket20-009-ashkarath-walk-E.gif` | `paket20-009-ashkarath-walk-S.gif` | 8 × 100 ms | 400×400 |
| 11 | `paket20-010-briar-hound-walk.webp` | 10 | `paket20-010-briar-hound-walk-E.gif` | `paket20-010-briar-hound-walk-S.gif` | 8 × 100 ms | 256×256 |
| 12 | `paket20-010-thorn-boar-walk.webp` | 10 | `paket20-010-thorn-boar-walk-E.gif` | `paket20-010-thorn-boar-walk-S.gif` | 8 × 100 ms | 256×256 |
| 13 | `paket20-011-gnoll-walk.webp` | 11 | `paket20-011-gnoll-walk-E.gif` | `paket20-011-gnoll-walk-S.gif` | 8 × 100 ms | 256×256 |
| 14 | `paket20-011-imp-walk.webp` | 11 | `paket20-011-imp-walk-E.gif` | `paket20-011-imp-walk-S.gif` | 8 × 100 ms | 256×256 |
| 15 | `paket20-012-skeleton-walk.webp` | 12 | `paket20-012-skeleton-walk-E.gif` | `paket20-012-skeleton-walk-S.gif` | 8 × 100 ms | 256×256 |
| 16 | `paket20-012-zombie-walk.webp` | 12 | `paket20-012-zombie-walk-E.gif` | `paket20-012-zombie-walk-S.gif` | 8 × 100 ms | 256×256 |
| 17 | `paket20-013-cinderling-walk.webp` | 13 | `paket20-013-cinderling-walk-E.gif` | `paket20-013-cinderling-walk-S.gif` | 8 × 100 ms | 256×256 |
| 18 | `paket20-013-spore-matron-walk.webp` | 13 | `paket20-013-spore-matron-walk-E.gif` | `paket20-013-spore-matron-walk-S.gif` | 8 × 100 ms | 256×256 |
| 19 | `paket20-014-claw-viper-walk.webp` | 14 | `paket20-014-claw-viper-walk-E.gif` | `paket20-014-claw-viper-walk-S.gif` | 8 × 100 ms | 256×256 |
| 20 | `paket20-014-gloom-stag-walk.webp` | 14 | `paket20-014-gloom-stag-walk-E.gif` | `paket20-014-gloom-stag-walk-S.gif` | 8 × 100 ms | 256×256 |
| 21 | `paket20-015-fallen-shaman-walk.webp` | 15 | `paket20-015-fallen-shaman-walk-E.gif` | `paket20-015-fallen-shaman-walk-S.gif` | 8 × 100 ms | 256×256 |
| 22 | `paket20-015-quill-fiend-walk.webp` | 15 | `paket20-015-quill-fiend-walk-E.gif` | `paket20-015-quill-fiend-walk-S.gif` | 8 × 100 ms | 256×256 |
| 23 | `paket20-016-pale-burrower-walk.webp` | 16 | `paket20-016-pale-burrower-walk-E.gif` | `paket20-016-pale-burrower-walk-S.gif` | 8 × 100 ms | 256×256 |
| 24 | `paket20-016-rootbound-walk.webp` | 16 | `paket20-016-rootbound-walk-E.gif` | `paket20-016-rootbound-walk-S.gif` | 8 × 100 ms | 256×256 |
| 25 | `paket20-017-husk-knight-walk.webp` | 17 | `paket20-017-husk-knight-walk-E.gif` | `paket20-017-husk-knight-walk-S.gif` | 8 × 100 ms | 256×256 |
| 26 | `paket20-017-mire-wisp-walk.webp` | 17 | `paket20-017-mire-wisp-walk-E.gif` | `paket20-017-mire-wisp-walk-S.gif` | 8 × 100 ms | 256×256 |
| 27 | `paket20-018-bram-tolliver-walk.webp` | 18 | `paket20-018-bram-tolliver-walk-E.gif` | `paket20-018-bram-tolliver-walk-S.gif` | 8 × 100 ms | 256×256 |
| 28 | `paket20-018-sella-marrow-walk.webp` | 18 | `paket20-018-sella-marrow-walk-E.gif` | `paket20-018-sella-marrow-walk-S.gif` | 8 × 100 ms | 256×256 |
| 29 | `paket20-019-marta-quill-walk.webp` | 19 | `paket20-019-marta-quill-walk-E.gif` | `paket20-019-marta-quill-walk-S.gif` | 8 × 100 ms | 256×256 |
| 30 | `paket20-019-odo-fenwick-walk.webp` | 19 | `paket20-019-odo-fenwick-walk-E.gif` | `paket20-019-odo-fenwick-walk-S.gif` | 8 × 100 ms | 256×256 |
| 31 | `paket20-029-glasswing-walk.webp` | 29 | `paket20-029-glasswing-walk-E.gif` | `paket20-029-glasswing-walk-S.gif` | 8 × 100 ms | 256×256 |
| 32 | `paket20-030-salt-crab-walk.webp` | 30 | `paket20-030-salt-crab-walk-E.gif` | `paket20-030-salt-crab-walk-S.gif` | 8 × 100 ms | 256×256 |
| 33 | `paket20-031-tull-walk.webp` | 31 | `paket20-031-tull-walk-E.gif` | `paket20-031-tull-walk-S.gif` | 8 × 100 ms | 256×256 |
| 34 | `paket20-031-tull-idle.webp` | 31 | `paket20-031-tull-idle-E.gif` | `paket20-031-tull-idle-S.gif` | 4 × 100 ms | 256×256 |
| 35 | `paket20-031-zahra-walk.webp` | 31 | `paket20-031-zahra-walk-E.gif` | `paket20-031-zahra-walk-S.gif` | 8 × 100 ms | 256×256 |
| 36 | `paket20-031-zahra-idle.webp` | 31 | `paket20-031-zahra-idle-E.gif` | `paket20-031-zahra-idle-S.gif` | 4 × 100 ms | 256×256 |
| 37 | `paket20-031-hale-walk.webp` | 31 | `paket20-031-hale-walk-E.gif` | `paket20-031-hale-walk-S.gif` | 8 × 100 ms | 256×256 |
| 38 | `paket20-031-hale-idle.webp` | 31 | `paket20-031-hale-idle-E.gif` | `paket20-031-hale-idle-S.gif` | 4 × 100 ms | 256×256 |

## JPG файлове (12)

| # | Файл | Зад. | Екран | Размер | Роля |
|---:|---|---:|---|---|---|
| 1 | `paket20-039-combat.jpg` | 39 | combat | 1920×959 | скрийншот 21.12; самооценка 5,2/10 |
| 2 | `paket20-039-inventory.jpg` | 39 | inventory | 1920×959 | скрийншот 21.12; самооценка 7,2/10 |
| 3 | `paket20-039-select-hero.jpg` | 39 | select-hero | 1920×959 | скрийншот 21.12; самооценка 7,4/10 |
| 4 | `paket20-039-select-hero-alt.jpg` | 39 | select-hero-alt | 1920×959 | скрийншот 21.12; самооценка 7,4/10 |
| 5 | `paket20-039-champion-select.jpg` | 39 | champion-select | 1920×959 | скрийншот 21.12; самооценка 7,4/10 |
| 6 | `paket20-039-saves-menu.jpg` | 39 | saves-menu | 1920×959 | скрийншот 21.12; самооценка 6,2/10 |
| 7 | `paket20-042-after-combat.jpg` | 42 | combat | 1920×959 | after mockup (grade към стил-еталона); не е игра |
| 8 | `paket20-042-after-inventory.jpg` | 42 | inventory | 1920×959 | after mockup; не е игра |
| 9 | `paket20-042-after-select-hero.jpg` | 42 | select-hero | 1920×959 | after mockup; не е игра |
| 10 | `paket20-042-after-select-hero-alt.jpg` | 42 | select-hero-alt | 1920×959 | after mockup; не е игра |
| 11 | `paket20-042-after-champion-select.jpg` | 42 | champion-select | 1920×959 | after mockup; не е игра |
| 12 | `paket20-042-after-saves-menu.jpg` | 42 | saves-menu | 1920×959 | after mockup; не е игра |

## Неясноти, непълноти и важни бележки

- **Ред на посоките при слоевете 020–023 е различен от тялото.** Тялото (001–009 и др.) е с ред `S, SSW, SW, WSW, W, WNW, NW, NNW, N, NNE, NE, ENE, E, ESE, SE, SSE` (обратно на часовниковата стрелка от S). Слоевете броня/меч/щит (020–023) са с ред `S, SSE, SE, ESE, E, ENE, NE, NNE, N, NNW, NW, WNW, W, WSW, SW, SSW` (по часовниковата стрелка от S). При наслагване посоките трябва да се мапват по име/ъгъл, НЕ по номер на ред; иначе E ред 12 на тялото ще падне върху W ред 12 на слоя. Това не е поправено в Claim 0.
- **Контактни листове:** `paket20-048-contact-1/-2.webp` (1760×1540) не са описани поименно в `paket20-048.md`; докладът казва „всички 112 webp листа“, а в манифеста webp са 114 (107 арт + 7 контактни/overlay). `paket20-032-036-contact.webp` (1536×1024) е общ преглед на 032–036. `paket20-blockA-contact-1/-2/-3.webp` (1600×1328) не са поименно описани в докладите (както и в пакет 19), но са в манифеста като QA на блок А. Нито един от тези 7 листа не е анимационен грид.
- **Пропове/икони/терен:** `paket20-035-act2-items.webp` клетка 8 (dune charm с пискюл) е с отрязан от генератора шнур; `paket20-036-act2-terrain.webp` плоските тайлове са 45° квадрати, не 2:1 изометрични ромбове; `paket20-032-redmarsh-props.webp` catwalk-овете имат сламен навес, който не е изрично поискан. Това са честни слабости от докладите, не грешки в броенето.
- **Базова линия при враговете:** при `imp` (011), `cinderling` (013), `mire-wisp` (017) докладът/одитът 045 дава размах съответно 14, 9 и 9 px (>2 px). Те не влизат в 8-те персонажа за walk одита в Claim 0, но са бележка за следващите claim-ове.
- **BLOCKED задачи:** по докладите на Иван няма BLOCKED задачи (0 BLOCKED, 0 частични по файлове). Glasswing (029), salt-crab (030) и Redmarsh NPC (031) НЕ са BLOCKED: докладите им изрично казват „Еталон — намерен в clone-а (не BLOCKED)“ / „Еталони/описания — намерени в clone-а (не BLOCKED)“. Реално блокирани от генератора са само отделни генерации с референция: героиня (001/003: реф. за лице блокирана за част от редовете), Voss SE/SSE (006). Те са отбелязани като „идентичност непроверена“, не като липсващи файлове.
- **Voss нов vs пакет 19:** Voss walk (006) е нов лист с 0 overflow (в пакет 19 е имал 23 клетки до 22px overflow); пренормализираният Voss от пакет 19 не се ползва за новите листове. Въпросът за margin/базова линия на Voss/Gorrathul/Ashkarath е приключен в 006–009 (съответно базова 372 / 387–388 / 371–372 / 386–388, 0 overflow); в 037 Voss/Gorrathul attack/death/hurt са на базова 391 (виж PAKET20-CLAIM0 за междулистовите разлики).
- **Слоеве 020–023:** базова линия 300 (тяло 306) → при наслагване слоевете се изместват +6px надолу в кода (решение 24.12, задача 024); Claim 0 не пипа арта и не въвежда кода. Ред на посоките — виж първата точка.
