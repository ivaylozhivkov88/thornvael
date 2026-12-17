# Q78 — Стари спрайтове и звуци, изчистване: проверка (2026-12-17)

Скан на всички 4984 tracked файла под `public/` спрямо критерия
„legacy/дубликат/мъртъв" (надгражда Q41 инвентаризацията):

- **Формати**: само `.m4a` (2512), `.png` (2121), `.jpg` (158),
  `.webp` (1). Legacy аудио (mp3/ogg/wav/aac/flac): **0**.
  Legacy изображения (bmp/tga/tif): **0**.
- **Нулеви файлове**: **0**.
- **Дублирани basename-и** (извън doll): гласови клипове по
  клас/пол (608 hero clips — различни записи за същия слот, вързани
  през index, Q41 608/608), boss telegraphs cone/glyph/line/ring ×4
  боса (вариации по бос, вързани през index), и `spells.json` в
  `public/data/` (sim числа, 7 KB) срещу `public/vfx/spells.json`
  (VFX atlas метаданни, 56 KB, чете се от `extra-atlases.ts`) —
  различни роли, не дубликат.
- **Guard-ове**: q28-art-wiring + q31-audio + q41-art-audit = **11/11**.

**Изтривано: нищо.** Няма доказан мъртъв tracked не-doll файл — всяко
триене би счупило guard-овете по-горе. Doll legacy групите (355
untracked WIP + стари слоеве) остават при собственика Antigravity,
както в Q41.
