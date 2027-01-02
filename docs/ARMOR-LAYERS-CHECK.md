# Armor слоеве 004–007 (Paket 24) — проверка на състоянието (02.01.2027)

## Констатирано

- **Файлове:** `public/art/paket20/hero-armor-walk-p24.webp` (1.40 MB), `hero-armor-run-p24.webp` (1.61 MB), `heroine-armor-walk-p24.webp`, `heroine-armor-run-p24.webp` — 4 WebP, общо ~5.11 MB, налични в репото.
- **Манифест:** `public/art/paket22/hero-layers-anim.json` съдържа записите `p24-004` (heroine walk), `p24-005` (heroine run), `p24-006` (hero walk), `p24-007` (hero run) с файловете `art/paket20/*-p24.webp`.
- **Код:** `src/sprites/paket21-hero-layers.ts` импортира манифеста (`PAKET21_HERO_LAYERS`), `selectHeroLayerSlots` избира слот `armor` при `hasArmor` за walk/run кадри; слоят се рисува в класическия Pixi hero рендер.
- **Ограничение днес:** GitHub Pages от тази машина не зарежда пълния арт навреме (10+ мин), затова визуален **live** скрийншот на героя с armor слой 004–007 не е заснет днес; проверката е файлова/манифест/код + unit тестовете на paket21/22 (рани по-рано, 45/45).

## Статус

Файловете, манифестът и wiring са налице; липсва само жива визуална снимка от live за потвърждение на Ивайло. Затова задачата в `docs/MUSE-QUEUE.md` остава `[ ]` с бележка IN PROGRESS (проверено локално; live снимка чака мрежата).
