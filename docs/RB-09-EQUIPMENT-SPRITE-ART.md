# RB-09 — екипировка по спрайта: проверка наличността на арт (без нова генерация)

- Дата: 15.12.2026 · База: `c60da94` (T-016)
- Обхват: само проверка и доклад; **нищо не е генерирано**, `src/doll*`,
  `public/townart/doll/**`, `src/paperdoll.ts`, `assets.json` не са пипани.

## Присъда

**Артът за RB-09 вече е наличен в repo — нова генерация не е нужна.**

1. Трите форми шлем (kettle / great / horned) са готови, опаковани и вече вързани в
   render pass-а на героя (от `b3f655b`, 06.12.2026).
2. Палетата на бронята по самия предмет (`equipmentArmourTint`) е готова и се прилага
   върху слоевете на героя и върху шлема.
3. Paperdoll артът е наличен за всички 604 слоя (4 тела × 148–154 слоя); **но** 76 от
   записите в `src/doll-layers.json` имат остарял `male/`/`female/` префикс в пътя,
   който не съществува в `public/townart/doll/` — виж „Намерен проблем“ по-долу.

## Какво има в repo

### Шлемове (3 форми)

| Файл | Размер | Кадри | Съдържание |
|---|---|---|---|
| `public/sprites/helmets/helmet-kettle.{json,png}` + `-mask.png` | PNG 384×624 | 416 | 16 посоки × 26 кадъра (stand 4, walk 8, attack 4, cast 4, hurt 2, die 4) |
| `public/sprites/helmets/helmet-great.{json,png}` + `-mask.png` | PNG 384×624 | 416 | същото |
| `public/sprites/helmets/helmet-horned.{json,png}` + `-mask.png` | PNG 384×624 | 416 | същото |

- Отрязани са от 96 px клетката на тялото (`heroCell: 96`), самите плочки са 24×24 px,
  с измерени offsets по кадър (`meta.thornvael.offsets`) — 16×26 = 416 записа на форма.
- Произход: `tools/render-mixamo.py --helmet` + `tools/pack-helmet-atlas.mjs`
  (`b3f655b`); `public/chapter1-manifest.json` включва 9-те helmet файла.
- Код: `src/sprites/helmets.ts` — `helmetFormForItem()` (kettle за леки, great за metal
  думи, horned за tier ≥ 4 / set / unique+ рядкост), `HelmetAtlas.load()`,
  `HelmetSprite`; в `src/render.ts` (ред ~2185–2194) се вика `setHelmet(form, tint)` за
  героя, в `src/sprites/units.ts` `UnitSprite.setHelmet()` / `HelmetSprite.update()`
  върви в синхрон с клипа, посоката и кадъра на тялото.
- Активният герой е `hero-warrior-mixamo` (96×96 клетка, `heroArtForClassVariant`), но
  всички hero листове (`hero-warrior`, `mage`, `archer`, `necromancer`) са 96×96.

### Палитра на бронята по предмет

- `src/sprites/units.ts`: `HERO_ARMOUR_TINTS` — 6 tier цвята (0 steel, 1 polished steel,
  2 bronze, 3 gothic steel, 4 gilded, 5 astral cobalt).
- `equipmentArmourTint(item, tier)` — стабилен FNV-1a хеш на
  `name|slot|rarity|set|affixes` (без RNG, еднакъв между reload/save), hue ±30° около
  tier цвята, sat 0.20–0.50, lightness 0.34–0.62.
- Прилага се в `src/render.ts`: `armourItemTint` за слой 2 на героя (fallback към tier
  цвята) и `helmetTint` за шлема; `units.ts` `update()` пази `paletteKey` и `layers[2].tint`.
- Тестове: `tests/equipment-palette.test.ts` (стабилност, range, разлики между предмети).

### Paperdoll слоеве

- `src/doll-layers.json`: 4 тела (`warrior-m`, `warrior-f`, `mage-m`, `mage-f`) ×
  154/154/148/148 = **604** слоя, сочещи 291 уникални файла; всичките 291 съществуват в
  `public/townart/doll/` (общо 409 записа в папката: слоеве, 4 base тела
  `*-base.jpg`, torso варианти и др.).
- По слотове на тяло: armor 19, helm 15, gloves 17 (8 ляви + 8 десни + 1), boots 17,
  weapon 50–55, shield 8–9, offhand-mage 14 (+4 варианта). Всички 604 реферирани файла
  съществуват по име на файл в `public/townart/doll/`.

## Намерен проблем (за следваща задача, не е пипан тук)

`src/doll-layers.json` (в HEAD и в работното дърво, от `c6f5e35`):

- 528 от 604 записа сочат `file` без директория → `townart/doll/<file>` (точен път, ОК).
- **76 записа** (19 armor предмета × 4 тела) сочат `male/armor--…png` или
  `female/armor--…png`, но в `public/townart/doll/` няма `male/` или `female/`
  поддиректория — файловете са плоски в `public/townart/doll/`. Пример:
  `armor:Apothecary's Oilcloth` → `male/armor--apothecarys-oilcloth--warrior-m.png`.
- `src/doll.ts` `buildDoll()` прави `img.src = ${base}townart/doll/${l.file}` без
  нормализация → при Vite preview заявката връща `text/html` (index.html) вместо PNG,
  тоест тези 19 брони няма да се покажат в paperdoll-а. Проверено срещу preview на
  `http://localhost:4173/`: `male/…png` → `200 text/html 15195 B`, плоският файл →
  `200 image/png 202226 B`.
- `src/doll*` е в забранения списък без изрично одобрение (T-050), затова тук не е
  поправяно. Поправката е тривиална (strip на `male/`/`female/` в `buildDoll` или
  re-path на 76 записа в JSON) — чака решение на собственика.

## Проверки

- `npx vitest run tests/helmets.test.ts tests/equipment-palette.test.ts tests/doll.test.ts`
  → **3 files / 26 passed**.
- `tests/helmets.test.ts` покрива: `helmetFormForItem` за всички базови шлемове в
  `ITEMS` (Leather Cap, Scholar Hat, Iron Helm, Steel Basinet, Steel Helm, Archmage
  Diadem; меч → null) и contract-валидност на 3-те атласа (16 посоки, 416 кадъра,
  offsets в 96 px клетка, размери ≤ 2048).
- `npx vitest run` за T-016: `tests/boss-telegraphs.test.ts tests/town-hub-npc-env-anims.test.ts`
  → 2 files / 11 passed (отделна задача).

## Рискове / непроверено

- Шлемовете са рендерирани от Mixamo warrior рига; `setHelmet` се вика за всеки клас
  герой (`hero-warrior-mixamo`, `mage`, `archer`, `necromancer`), но подравняването върху
  не-warrior 96 px листове не е проверявано визуално в тази задача (нова генерация не е
  правена, няма нов smoke).
- 76-те prefixed armor слоя в paperdoll-а са реален дефект, описан горе; извън обхвата
  на RB-09 (проверка/доклад) и в забранен файл.
- Не е пипана собственост на собственика: `assets.json`, `public/townart/doll/**`,
  `src/doll*`, `.planning/**`.
