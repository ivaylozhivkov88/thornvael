# Q28 — Връзване на арта в runtime: инвентаризация (2026-12-17)

Метод: скрипт инвентаризация на всички 2627 арт файла под
`public/` (png/jpg/webp/gif/svg/mp3/ogg/wav) спрямо (а) git tracked множеството,
(б) HEAD манифеста, (в) runtime корпуса (`src/**`, `public/data/**`,
`public/wiki`, `index.html`). Класификация: wired-exact (пълен път в корпуса),
wired-pattern-dir (loader ползва шаблона на директорията, напр. itemicons/,
sprites/, townart/mon/), basename-ref, manifest-only, unreferenced.
Doll директориите са изключени от редакция по границата (собственик
Antigravity) — само броени и маркирани.

## Резултат (tracked, не-doll)

| Клас | Брой |
|---|---|
| wired-exact | 691 |
| wired-pattern-dir | 660 |
| basename-ref | 8 |
| manifest-only | 0 |
| unreferenced | 0 (след корекцията по-долу) |
| **общо tracked не-doll** | **1367** |

Doll клас (изключен от обхвата): 1260 файла общо — 905 tracked (doll-anchored,
doll-new, doll, townart/doll-test по Q9 линията) + 355 untracked WIP
(doll-probe-limbs, robe PNG-ове и подобни; чужди потребителски файлове, не са
пипани и не са връзвани). Untracked не-doll арт: 0.

## Единствената аномалия и разрешението ѝ

Скриптът първоначално маркира 8 файла като unreferenced:
`boss-telegraphs/{morvessa,gorrathul,vesperion,ashkarath}/{cone,glyph}.png`
(останалите ring/line бяха basename-ref). Проверка на източника показа, че
групата е вързана през `public/boss-telegraphs/index.json` +
`src/sprites/boss-telegraphs.ts` (fetch на индекса → `<img>` по
`entry.image`), а рендърът минава през `src/render/atlas-overlays.ts`
(`bossTelegraphArt`) — т.е. корпусът на скрипта просто не включваше тази
папка. След корекцията: 1367/1367 tracked не-doll арт файла са вързани.
Нямаше какво да се „връзва“ с код — липсващият wiring беше в измерителния
инструмент, не в играта.

Guard: `tests/q28-art-wiring.test.ts` пинира групата boss-telegraphs в двете
посоки (всеки index запис съществува на диск; всеки PNG под бос директория е
в индекса; loader-ът консумира индекса) — следващ осиротял telegraph файл ще
падне на тест.

## Жива проверка (нов build, preview 4174)

- `boss-telegraphs/index.json` → HTTP 200; `morvessa/cone.png` → 200;
  `ashkarath/glyph.png` → 200 (fetch от страницата на живата игра).
- Telegraph текстурите не са preload-нати в менюто (0 в performance
  resources) — loader-ът ги тегли лениво при нужда (бос битки); визуално
  показно на telegraph в битка не е уловено (иска пълен проход до акт бос) —
  не се твърди такова.
- Pattern-връзаният арт (itemicons, sprites, terrain skins, townart/mon
  портрети) е видян рендиран в Q27 живия проход на същия build —
  `docs/screenshots/q27/` (инвентарни иконки, спрайтове, терен, меню сцена).
- Снимка от този проход: `docs/screenshots/q28/01-menu-live.png`.

## Граници

Doll слоевете (905 tracked + 355 untracked WIP) не са инвентаризирани по
връзване и не са редактирани — собственост на Antigravity (Q9 линия; fit
проверките са Q29 на DeepSeek). Чудите untracked файлове не са пипани.
`src/render.ts` не е пипан (Ember-забранен); telegraph рендър веригата е само
четена.

## Промени

- `tests/q28-art-wiring.test.ts` — guard за telegraph групата.
- Този доклад + `docs/screenshots/q28/01-menu-live.png`.
- Нула runtime промяна: инвентаризацията не намери истински осиротял tracked
  не-doll арт, който да се връзва.
