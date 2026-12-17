# Q80 — Липсващ арт: списък (Ember срез, 2026-12-17)

Обхват тук: актуалният **списък** на липсващия dedicated арт.
Генерирането е на Ивайло (по дизайн на задачата), doll слоевете са
повърхност на Antigravity — нито едното не е правено тук.

## Иконки на предмети (измерено, пиннато от Q98)

`tests/q98-item-icons-wiring.test.ts` (DeepSeek, зелен 8/8 с q28)
пини точните списъци във `tests/q98-item-icons-wiring.fixture.json` —
това е поддържаният списък, промяна изисква умишлена актуализация:

- **Уникати без dedicated иконка: 8** — Ash-Draft Greatbow,
  Gale-Rigging Composite, Redrock Misericorde, Ruptured Spire Lens,
  Tax-Collector's Recurve, Tollkeeper's Receipt, Warden's Seal-Wand,
  Whispering Dirk of the Fen-Strider. (Всички ползват base/shared
  иконка — работят, не са счупени.)
- **Set части без dedicated иконка: 44** (напр. Alder Vanguard и
  Astral Sovereign комплектите).
- **Обикновени gear бази без dedicated иконка: 197** — по дизайн
  споделят base иконки по слот/материал.
- **Dedicated png-та без кат. предмет: 67** — генериран арт, който
  още няма item (резерв за бъдещи предмети).

## Портрети

~62 portrait функции/употреби в `missionui.ts`; speaker без собствен
портрет получава `getFallbackPortraitSvg()` (fallback sentinel) —
работи по дизайн, не е липсващ файл. Пълен speaker→portrait мапинг
остатъкът е козметичен списък за собственика на портретите.

## Кукла слоеве

653+ измерени fit проблема (Q42/Q43: 682 failure-а) са списъкът за
Q81 при Antigravity/DeepSeek; Ember не генерира и не редактира слоеве.

Списъкът за генериране от Ивайло е точно fixture-ът по-горе (8 + 44
приоритетни имена); след генериране тестът (d) пада умишлено и
fixture-ът се актуализира — така липсите не растат тихомълком.
