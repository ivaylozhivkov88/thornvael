# VEL4 — Показване с доказателство (чернова за одобрение)

> [!IMPORTANT]
> **Одобрено от Ивайло (2026-12-23). НЯМА линк и НЯМА playable твърдение.**

## Избран жив кадър

- **Файл:** `docs/screenshots/paket6-c-boss-malakor-fight.png`
- **Build commit:** `a456949d` (отчет/зелен CI+Deploy чифт записани в `5eabefc0`)
- **Тип:** Реален скрийншот от живата игра (не AI видео, не мокъп).
- **Алтернатива, отхвърлена при преглед:** `docs/screenshots/paket6-c-boss-krag-ironhide-fight.png` показва бос битка с damage numbers, но има видим магента chroma-key ореол около боса и припокриване на quest банера с името на боса — не е подходящ за публично доказателство.

## Защо този кадър показва системи (а не само модел)

- **Мрежа и терен (grid & fog of war):** Ясно се виждат 32×32 ортогоналната плочкова мрежа, руините/препятствията и локалният радиус на осветяване (мъгла на войната).
- **Управление и движение:** Кръговете за селекция и цел под героя, панелът за отряда (`Squad (1)` — `Hold` / `Guard` / `Aggro` / `Regroup`) и лентата с команди (`ATK`, магии, отвари) показват реално-времеви RTS контрол.
- **Вражески AI и бос механики:** Босът **Lord Varakh, the Seal Keeper** е активен в битка със собствена лента за здраве и модификатори (`Cursed · Blessed Aura · Extra Strong`).
- **Бойни ефекти и обратна връзка:** В кадъра е уловен реален боен тик (`miss` плаващ текст, пръстени около целта) и жив HUD (Gold, Foes count, Life/Mana orbs, quest tracker).

*(Бележка: кадърът е от `paket6-c` жива проверка; не е правен нов скрийншот за VEL4, за да се спази правилото за честно цитиране на съществуващи доказателства.)*

## Чернова на пост (3–5 реда, с честно AI разкриване)

### Вариант 1 — Български

> Поредният кадър от живия билд на Thornvael: реално-времеви бой с боса Lord Varakh върху 32×32 ортогонална мрежа, мъгла на войната, squad команди (`Hold`/`Guard`/`Aggro`) и бос модификатори.
> Фокусът ни е системите да работят и да се усещат правилно преди да полираме визията.
> Как използваме AI в този етап (кратко и честно): част от спрайтовете и текстурите са генерирани с AI и после рязани/оправяни по наш пайплайн; кодът, тестовете и автоматичните проверки се пишат с AI асистенти под човешки контрол и преглед.
> Все още е в разработка — споделям само реален кадър от играта като devlog прогрес.

### Вариант 2 — English

> Real frame from a live build of Thornvael: real-time boss combat against Lord Varakh on a 32×32 orthogonal grid, with fog of war, squad stances (`Hold`/`Guard`/`Aggro`), and active boss modifiers.
> We're focusing on getting the core systems solid and readable before visual polish.
> Honest AI disclosure: some sprites and terrain assets are AI-generated and cleaned up through our asset pipeline; code, tests, and automated checks are written with AI coding assistants under human review.
> Still in active development — sharing a raw live screenshot as a devlog snapshot.

## Одобрение

- [x] Ивайло одобрява кадъра (`docs/screenshots/paket6-c-boss-malakor-fight.png`) — **2026-12-23**.
- [x] Ивайло одобрява текста (BG и/или EN) и евентуална публикация — **2026-12-23**.
- [x] Нищо не е публикувано и няма добавен линк или „playable“ твърдение.
