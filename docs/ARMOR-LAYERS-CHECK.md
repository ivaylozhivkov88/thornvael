# Armor слоеве 004–007 (Paket 24) — проверка (02.01.2027)

## Констатирано

- **Файлове:** `public/art/paket20/hero-armor-walk-p24.webp` (1.40 MB), `hero-armor-run-p24.webp` (1.61 MB), `heroine-armor-walk-p24.webp`, `heroine-armor-run-p24.webp` — 4 WebP, общо ~5.11 MB, налични в репото и в `dist/art/paket20/`.
- **Манифест:** `public/art/paket22/hero-layers-anim.json` съдържа записите `p24-004` (heroine walk), `p24-005` (heroine run), `p24-006` (hero walk), `p24-007` (hero run) с файловете `art/paket20/*-p24.webp`.
- **Код:** `src/sprites/paket21-hero-layers.ts` импортира манифеста (`PAKET21_HERO_LAYERS`), `selectHeroLayerSlots` избира слот `armor` при `hasArmor` за walk/run кадри; слоят се рисува в класическия Pixi hero рендер (`src/sprites/units.ts`, `heroOpts.hasArmor` и за двата пола).

## Визуална проверка в реален браузър (production dist, preview :5355)

Проверка на production build на `8e0fac9d` (същият dist, който ползва Deploy; живият GitHub Pages от тази машина се throttl-ва и не зарежда пълния арт навреме, затова снимките са от локалния production dist на същия commit), Chrome 1280x720, GPU d3d11, **0 console/page грешки**:

- **Act 2 world, Warrior Male Easy** (`?mission=act2-world&hero=warrior%2Cm%2Ceasy&playtest=1`), героят е с екипиран `Padded Jerkin` (slot 3, id 19), `iso: false` (класически Pixi рендер):
  - **Walk S:** `unitArt(0).paket20 = { clip: "walk", sector: 0, layers: ["armor", "sword"] }`; на екрана героят носи armor overlay (Padded Jerkin) и върви на юг. Снимка `docs/screenshots/2027-01-02-p24-armor-male-S-walk.png`.
  - **Run S:** след реален клик на `#btn-run` (`sim.hero.running = true`), `clip: "run", sector: 0, layers: ["armor", "sword"]`; armor overlay е активен в run кадъра. Снимка `docs/screenshots/2027-01-02-p24-armor-male-S-run.png`.
- **Act 2 world, Warrior Female Easy**, същият `Padded Jerkin`:
  - **Walk SE:** `clip: "walk", sector: 2, layers: ["armor", "sword"]`; armor overlay (004) се вижда върху женския герой. Снимка `docs/screenshots/2027-01-02-p24-armor-female-SE-walk.png`.
  - **Run SE:** `clip: "run", sector: 3, layers: ["armor", "sword"]`; armor overlay (005) активен в run кадъра. Снимка `docs/screenshots/2027-01-02-p24-armor-female-SE-run.png`.
- Камерата е приближена с реални wheel събития; всички снимки са без road-event модал върху героя (старата `p24-armor-female-SE.png` беше закрита от такъв модал и не се използва като доказателство).
- Забележка: в Акт 1 (изометричния слой `iso-main`) героят се рисува от изометричния арт (`archer-f` placeholder), а armor слоевете 004–007 са част от класическия Pixi hero рендер и се виждат в него (Акт 2+ / класически мисии). Това не е промяна по арт/баланс.

## Тестове

- `npx tsc --noEmit` → 0; `node tools/check-repo.mjs` → pass; `@biomejs/biome@2.6.8 lint` по пипнатите файлове → 0 errors.
- `npx vitest run tests/paket21-23-guard.test.ts` (заедно с останалите unit тестове от Q33: 12 файла / 99 теста) → зелени; `playwright e2e/iso-main.spec.ts` 4/4.

## Статус

**DONE DeepSeek 02.01.2027 13:38 Sofia** — файловете, манифестът, wiring-ът и реалният визуален рендер на armor слоеве 004–007 (male/female, walk/run) са потвърдени в production dist; 4 нови скрийншота в `docs/screenshots/2027-01-02-p24-armor-*.png`.
