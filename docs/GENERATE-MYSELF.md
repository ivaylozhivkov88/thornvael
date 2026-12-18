# GENERATE-MYSELF — всичко не-Kokoro за ръчно генериране (с индивидуален промпт за всяка единица)

Дата: **18.12.2026** (Sofia). Kokoro говорните клипове (1655 липсващи реплики) се генерират локално с `tools/generate-missing-voices.py` и **НЕ са в този файл** — виж §8 на [`docs/MISSING-TO-GENERATE.md`](MISSING-TO-GENERATE.md) и [`docs/KOKORO-VOICE-AUDIT.md`](KOKORO-VOICE-AUDIT.md).

**Общо единици в този файл: 462 · индивидуални промпта: 462.** Всяка единица има: име, дестинация (файл/папка), кратко обяснение (какво е, защо/къде се ползва, формат) и **отделен готов за копиране промпт** точно за нея.

| # | Категория | Единици | Промпти |
|---|---|---:|---:|
| 1.1 | Отвари / еликсири (non-gear, P1) — 8 | 8 | 8 |
| 1.2 | Томове (non-gear, P2) — 10 | 10 | 10 |
| 1.3 | Свитъци (non-gear, P1/P2) — 40 | 40 | 40 |
| 1.4 | Пръстени (rings без dedicated арт, P2) — 16 | 16 | 16 |
| 1.5 | Амулети (amulets без dedicated арт, P2) — 16 | 16 | 16 |
| 1.6 | Unique оръжия без dedicated PNG (P2) — 8 | 8 | 8 |
| 1.7 | Set/unique части извън базовите 118 (P2) — 29 | 29 | 29 |
| 2. | Музика — 12 липсващи бос теми | 12 | 12 |
| 3.1 | Бос роари — 12 | 12 | 12 |
| 3.2 | Видови чудовищни гласове — 60 вида × 3 варианта (aggro/hit/death) = 180 | 180 | 180 |
| 3.3 | Различни замахи за оръжия — 5 | 5 | 5 |
| 3.4 | Удари mace/hammer/bow/dagger — 8 | 8 | 8 |
| 4. | Ефекти / VFX — 36 умения без bespoke VFX (P2) | 36 | 36 |
| 5.1 | Unique оръжия без собствен paperdoll слой (P0/P1) — 3 | 3 | 3 |
| 5.2 | Базови оръжия с generic модели — 6 типа | 6 | 6 |
| 5.3 | P0 — 42 melee оръжия без anchored Dual-Z слоеве (336 item×тяло) | 42 | 42 |
| 5.4 | P2 — козметични / опционални (не блокират) — 25 helm + 6 offhand | 31 | 31 |
| | **ОБЩО** | **462** | **462** |

Правила за всички арт икони: **128×128 PNG (RGBA)**, прозрачен фон; ако генерираш на плътен фон — чисто магента `#FF00FF` (или `#00FF00` ако предметът е магента/лилав/розов), без градиент, без сянка на пода, без рамка; flood-fill от 4-те ъгъла + despill на ръба; тъмен контур, топъл/студен key light, четим силует на 32–48 px, без текст върху иконата. Стил: D2-стил dark fantasy. Нов public файл → запис в `assets.json` (`license: "own"`) и `npm run manifest`. В markdown/промпти не се ползват забранени имена на игри.

Свързване на item икони (общо): `public/itemicons/<slug>.png` + slug в `src/own-item-icons.json`; slug-ът НЕ трябва да е в `src/data/bad-itemicons.json`; за базови/non-gear предмети — alias в `src/data/item-icon-aliases.json` (напр. `"Healing Draught": "healing-draught"`); после `npm run wiki:data` и тестовете `tests/q98-item-icons-wiring.test.ts`, `tests/q150-item-icons-shop-doll.test.ts`, `tests/generated-item-icons.test.ts`, `tests/cb7-icon-doll-wiring.test.ts`.

---

## 1.1 Отвари / еликсири (non-gear, P1) — 8

Всички в `public/data/items.json` (`kind: potion`); сега показват общия `sh-material.png`.

### 1. Healing Draught — `public/itemicons/healing-draught.png`

Item икона за Healing Draught (potion, t1); предложение: червена стъклена фласка с корк. В момента показва общия `sh-material.png`. Свързване: alias `"Healing Draught": "healing-draught"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, round glass healing potion with bright red liquid and cork stopper, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 2. Greater Healing Draught — `public/itemicons/greater-healing-draught.png`

Item икона за Greater Healing Draught (potion, t3); предложение: по-голяма червена фласка със златен обков. В момента показва общия `sh-material.png`. Свързване: alias `"Greater Healing Draught": "greater-healing-draught"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, large ornate greater healing flask, crimson liquid, gold filigree bands and heavy cork, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 3. Mana Draught — `public/itemicons/mana-draught.png`

Item икона за Mana Draught (potion, t1); предложение: синя стъклена фласка с корк. В момента показва общия `sh-material.png`. Свързване: alias `"Mana Draught": "mana-draught"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, round glass mana potion with glowing azure blue liquid and cork stopper, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 4. Greater Mana Draught — `public/itemicons/greater-mana-draught.png`

Item икона за Greater Mana Draught (potion, t3); предложение: по-голяма синя фласка със златен обков. В момента показва общия `sh-material.png`. Свързване: alias `"Greater Mana Draught": "greater-mana-draught"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, large faceted greater mana vial, deep sapphire liquid, gold filigree bands, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 5. Elixir of Body — `public/itemicons/elixir-of-body.png`

Item икона за Elixir of Body (potion, t4); предложение: кехлибарен еликсир, мускулест/каменен мотив. В момента показва общия `sh-material.png`. Свързване: alias `"Elixir of Body": "elixir-of-body"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, amber stat elixir in a corked vial with a carved stone-heart and muscular arm motif on the label, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 6. Elixir of Agility — `public/itemicons/elixir-of-agility.png`

Item икона за Elixir of Agility (potion, t4); предложение: зелено-жълт еликсир, перо/стъпка мотив. В момента показва общия `sh-material.png`. Свързване: alias `"Elixir of Agility": "elixir-of-agility"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, green-gold stat elixir in a corked vial with a floating feather and swift footprint motif, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 7. Elixir of Mind — `public/itemicons/elixir-of-mind.png`

Item икона за Elixir of Mind (potion, t4); предложение: виолетов еликсир, око/звезда мотив. В момента показва общия `sh-material.png`. Свързване: alias `"Elixir of Mind": "elixir-of-mind"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, violet stat elixir in a corked vial with a glowing third-eye and star motif, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 8. Elixir of Spirit — `public/itemicons/elixir-of-spirit.png`

Item икона за Elixir of Spirit (potion, t4); предложение: бяло-златист еликсир, пламък/слънце мотив. В момента показва общия `sh-material.png`. Свързване: alias `"Elixir of Spirit": "elixir-of-spirit"` в `src/data/item-icon-aliases.json` → `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, white-gold stat elixir in a corked vial with a rising flame and sunburst motif, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.2 Томове (non-gear, P2) — 10

Кожена корица, метални ъгли, school-ен символ/цвят; сега `sh-material.png`.

### 9. Tome of Ice Storm — `public/itemicons/tome-of-ice-storm.png`

Spell tome икона: Tome of Ice Storm (школа water, тиър 4; лед/синьо). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, ice crystal storm emblem, icy blue gem, frost-rime on corners, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 10. Tome of Healing Rain — `public/itemicons/tome-of-healing-rain.png`

Spell tome икона: Tome of Healing Rain (школа water, тиър 4; капки/светло синьо). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, three falling water droplets over a crescent, pale blue gem, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 11. Tome of Chain Lightning — `public/itemicons/tome-of-chain-lightning.png`

Spell tome икона: Tome of Chain Lightning (школа air, тиър 4; мълния/жълто-бяло). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, forked lightning bolt emblem, yellow-white gem, storm-blue leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 12. Tome of Stone Curse — `public/itemicons/tome-of-stone-curse.png`

Spell tome икона: Tome of Stone Curse (школа earth, тиър 4; пукнат камък/сиво-кафяво). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, cracked stone skull emblem, grey-brown gem, dusty leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 13. Tome of Quake — `public/itemicons/tome-of-quake.png`

Spell tome икона: Tome of Quake (школа earth, тиър 5; разцепена земя/кехлибар). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, splitting earth fissure emblem, amber gem, heavy iron corners, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 14. Tome of Resurrect — `public/itemicons/tome-of-resurrect.png`

Spell tome икона: Tome of Resurrect (школа astral, тиър 5; слънце/злато). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, radiant golden sun emblem, gold gem, white-gold leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 15. Tome of Meteor — `public/itemicons/tome-of-meteor.png`

Spell tome икона: Tome of Meteor (школа fire, тиър 5; огнено кълбо/оранжево). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, falling meteor with ember trail emblem, orange gem, scorched leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 16. Tome of Blizzard — `public/itemicons/tome-of-blizzard.png`

Spell tome икона: Tome of Blizzard (школа water, тиър 5; снежинка/ледено синьо). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, six-armed snowflake emblem, pale ice-blue gem, silver corners, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 17. Tome of Thunderstorm — `public/itemicons/tome-of-thunderstorm.png`

Spell tome икона: Tome of Thunderstorm (школа air, тиър 5; буря/виолетово-жълто). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, storm cloud with lightning emblem, violet gem, dark storm leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 18. Tome of Time Warp — `public/itemicons/tome-of-time-warp.png`

Spell tome икона: Tome of Time Warp (школа astral, тиър 5; пясъчен часовник/злато). Голям том с кожена корица, метални ъгли. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick leather-bound spell tome, golden hourglass emblem with orbiting stars, gold gem, worn astral leather, metal corner caps, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.3 Свитъци (non-gear, P1/P2) — 40

Навит пергамент с восъчен печат и school цвят; сега `sh-material.png`.

### 19. Fire Bolt — `public/itemicons/fire-bolt.png`

Spell scroll икона: Fire Bolt (школа fire, тиър 3). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a single dart of flame drawn on the ribbon on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 20. Fireball — `public/itemicons/fireball.png`

Spell scroll икона: Fireball (школа fire, тиър 4). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a rising fireball scorch mark on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 21. Flame Burst — `public/itemicons/flame-burst.png`

Spell scroll икона: Flame Burst (школа fire, тиър 3). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a radial flame-burst emblem on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 22. Ignite — `public/itemicons/ignite.png`

Spell scroll икона: Ignite (школа fire, тиър 3). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a lit match-flame glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 23. Inferno — `public/itemicons/inferno.png`

Spell scroll икона: Inferno (школа fire, тиър 4). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a roaring wall of fire glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 24. Cinder Lance — `public/itemicons/cinder-lance.png`

Spell scroll икона: Cinder Lance (школа fire, тиър 2). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a long spear of embers on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 25. Peat-Gas Blast — `public/itemicons/peat-gas-blast.png`

Spell scroll икона: Peat-Gas Blast (школа fire, тиър 3). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, a green-orange gas explosion glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 26. Vitrify — `public/itemicons/vitrify.png`

Spell scroll икона: Vitrify (школа fire, тиър 4). Навит пергамент с восъчен печат, warm red-orange wax seal with a flame sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, charred parchment with glowing ember edges, warm red-orange wax seal with a flame sigil, glass-crystalized flame glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 27. Frost Bolt — `public/itemicons/frost-bolt.png`

Spell scroll икона: Frost Bolt (школа water, тиър 3). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, a shard of ice glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 28. Chain Frost — `public/itemicons/chain-frost.png`

Spell scroll икона: Chain Frost (школа water, тиър 4). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, linked frost crystals in a chain on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 29. Healing — `public/itemicons/healing.png`

Spell scroll икона: Healing (школа water, тиър 3). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, a soft water-drop with a plus sign on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 30. Grit Through Pain — `public/itemicons/grit-through-pain.png`

Spell scroll икона: Grit Through Pain (школа water, тиър 2). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, a clenched fist over water drops on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 31. Brine Frost — `public/itemicons/brine-frost.png`

Spell scroll икона: Brine Frost (школа water, тиър 3). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, a salt-crusted ice crystal on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 32. Grave Chill — `public/itemicons/grave-chill.png`

Spell scroll икона: Grave Chill (школа water, тиър 2). Навит пергамент с восъчен печат, pale blue wax seal with a frost rune. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, damp blue-tinted parchment with rime crystals, pale blue wax seal with a frost rune, a snowflake over a grave stone on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 33. Lightning — `public/itemicons/lightning.png`

Spell scroll икона: Lightning (школа air, тиър 3). Навит пергамент с восъчен печат, yellow-white wax seal with a lightning sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, storm-grey parchment tied with a wind-charm ribbon, yellow-white wax seal with a lightning sigil, a jagged lightning bolt on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 34. Haste — `public/itemicons/haste.png`

Spell scroll икона: Haste (школа air, тиър 3). Навит пергамент с восъчен печат, yellow-white wax seal with a lightning sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, storm-grey parchment tied with a wind-charm ribbon, yellow-white wax seal with a lightning sigil, a winged hourglass rune on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 35. Gale — `public/itemicons/gale.png`

Spell scroll икона: Gale (школа air, тиър 3). Навит пергамент с восъчен печат, yellow-white wax seal with a lightning sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, storm-grey parchment tied with a wind-charm ribbon, yellow-white wax seal with a lightning sigil, a swirling wind spiral on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 36. Wind Ward — `public/itemicons/wind-ward.png`

Spell scroll икона: Wind Ward (школа air, тиър 3). Навит пергамент с восъчен печат, yellow-white wax seal with a lightning sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, storm-grey parchment tied with a wind-charm ribbon, yellow-white wax seal with a lightning sigil, a circular wind-shield rune on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 37. Static Arc — `public/itemicons/static-arc.png`

Spell scroll икона: Static Arc (школа air, тиър 2). Навит пергамент с восъчен печат, yellow-white wax seal with a lightning sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, storm-grey parchment tied with a wind-charm ribbon, yellow-white wax seal with a lightning sigil, a crackling arc of sparks on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 38. Rock Throw — `public/itemicons/rock-throw.png`

Spell scroll икона: Rock Throw (школа earth, тиър 3). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a flying boulder glyph on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 39. Stone Skin — `public/itemicons/stone-skin.png`

Spell scroll икона: Stone Skin (школа earth, тиър 3). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a granite slab with rune cracks on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 40. Poison Cloud — `public/itemicons/poison-cloud.png`

Spell scroll икона: Poison Cloud (школа earth, тиър 3). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a bubbling green cloud with skull hint on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 41. Iron Skin — `public/itemicons/iron-skin.png`

Spell scroll икона: Iron Skin (школа earth, тиър 4). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a riveted iron plate with rune on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 42. Acid Rain — `public/itemicons/acid-rain.png`

Spell scroll икона: Acid Rain (школа earth, тиър 4). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, falling acid droplets with corrosion on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 43. Shield Bash — `public/itemicons/shield-bash.png`

Spell scroll икона: Shield Bash (школа earth, тиър 2). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a shield striking forward with impact lines on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 44. Cleave Arc — `public/itemicons/cleave-arc.png`

Spell scroll икона: Cleave Arc (школа earth, тиър 2). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a wide crescent blade arc on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 45. Hamstring Cut — `public/itemicons/hamstring-cut.png`

Spell scroll икона: Hamstring Cut (школа earth, тиър 2). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a curved blade slashing a tendon line on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 46. Sunder Plate — `public/itemicons/sunder-plate.png`

Spell scroll икона: Sunder Plate (школа earth, тиър 3). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a splitting breastplate on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 47. Whirlwind Maul — `public/itemicons/whirlwind-maul.png`

Spell scroll икона: Whirlwind Maul (школа earth, тиър 4). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a spinning war-maul with cyclone trail on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 48. Executioner's Blow — `public/itemicons/executioners-blow.png`

Spell scroll икона: Executioner's Blow (школа earth, тиър 4). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a headsman axe with a falling verdict mark on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 49. Bodkin Shot — `public/itemicons/bodkin-shot.png`

Spell scroll икона: Bodkin Shot (школа earth, тиър 2). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a bodkin arrow piercing a plate on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 50. Volley of Reeds — `public/itemicons/volley-of-reeds.png`

Spell scroll икона: Volley of Reeds (школа earth, тиър 3). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, a fan of reed arrows in flight on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 51. Heartseeker — `public/itemicons/heartseeker.png`

Spell scroll икона: Heartseeker (школа earth, тиър 4). Навит пергамент с восъчен печат, green-brown wax seal with a cracked stone sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, rough ochre parchment with a pebble-weight seal, green-brown wax seal with a cracked stone sigil, an arrow piercing a heart outline on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 52. Blessing — `public/itemicons/blessing.png`

Spell scroll икона: Blessing (школа astral, тиър 3). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a radiant sunburst with a hand on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 53. Weaken — `public/itemicons/weaken.png`

Spell scroll икона: Weaken (школа astral, тиър 3). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a cracked downward chevron on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 54. Corpse Burst — `public/itemicons/corpse-burst.png`

Spell scroll икона: Corpse Burst (школа astral, тиър 4). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a bursting skull with green-violet wisps on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 55. Meditation — `public/itemicons/meditation.png`

Spell scroll икона: Meditation (школа astral, тиър 2). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a lotus-like glowing rune circle on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 56. Mana Burn — `public/itemicons/mana-burn.png`

Spell scroll икона: Mana Burn (школа astral, тиър 4). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a blue orb burning in violet fire on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 57. Siphon Ley — `public/itemicons/siphon-ley.png`

Spell scroll икона: Siphon Ley (школа astral, тиър 2). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a swirling ley-line thread drawn into a star on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 58. Marrow Dart — `public/itemicons/marrow-dart.png`

Spell scroll икона: Marrow Dart (школа astral, тиър 2). Навит пергамент с восъчен печат, gold-violet wax seal with an eye-and-star sigil. В момента `sh-material.png`. Свързване: alias в `src/data/item-icon-aliases.json`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rolled parchment spell scroll, deep violet parchment with gold ink glyphs, gold-violet wax seal with an eye-and-star sigil, a bone needle dart with violet glow on the ribbon, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.4 Пръстени (rings без dedicated арт, P2) — 16

Нямат doll слой и собствена икона; споделят `tvitem-boreal-frost-weavers-band`.

### 59. Ring of Might — `public/itemicons/ring-of-might.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-might.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, heavy iron ring with a lion-crest ruby, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 60. Ring of Grace — `public/itemicons/ring-of-grace.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-grace.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, slender silver ring with a swan-feather sapphire, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 61. Ring of Insight — `public/itemicons/ring-of-insight.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-insight.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thin gold ring with a clear seeing-eye gem, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 62. Ring of Calm — `public/itemicons/ring-of-calm.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-calm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, smooth jade ring with a still-water rune, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 63. Great Ring of Might — `public/itemicons/great-ring-of-might.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/great-ring-of-might.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, massive bronze war-ring with a crimson fist gem, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 64. Great Ring of Grace — `public/itemicons/great-ring-of-grace.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/great-ring-of-grace.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, wide mithril ring with wing-shaped filigree and aquamarine, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 65. Great Ring of Insight — `public/itemicons/great-ring-of-insight.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/great-ring-of-insight.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, broad gold ring with a star-sapphire eye, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 66. Great Ring of Calm — `public/itemicons/great-ring-of-calm.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/great-ring-of-calm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, thick pale-jade ring with a lotus engraving, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 67. Copper Band — `public/itemicons/copper-band.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/copper-band.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, simple hammered copper band with verdigris, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 68. Bone Ring — `public/itemicons/bone-ring.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/bone-ring.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, carved ivory ring shaped from a finger bone, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 69. Ring of Valor — `public/itemicons/ring-of-valor.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-valor.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, steel ring with crossed-swords crest and garnet, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 70. Ring of the Scribe — `public/itemicons/ring-of-the-scribe.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-the-scribe.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, brass ring with miniature quill and inkpot seal, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 71. Ring of the Champions — `public/itemicons/ring-of-the-champions.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-the-champions.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, ornate gold ring with laurel wreath and emerald, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 72. Ring of the High Archon — `public/itemicons/ring-of-the-high-archon.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ring-of-the-high-archon.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, heavy sun-gold ring with a radiant sunstone, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 73. Signet of Unbroken Vigor — `public/itemicons/signet-of-unbroken-vigor.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/signet-of-unbroken-vigor.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, blocky iron signet with an oak-heart seal, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 74. Boreal Frost-Weaver's Band — `public/itemicons/boreal-frost-weavers-band.png`

Пръстен без собствен арт (споделя `tvitem-boreal-frost-weavers-band`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/boreal-frost-weavers-band.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, frost-etched silver band with a pale ice-blue crystal, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.5 Амулети (amulets без dedicated арт, P2) — 16

Нямат doll слой и собствена икона; споделят `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`.

### 75. Ember Charm — `public/itemicons/ember-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ember-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, glowing ember-stone amulet on a dark leather cord, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 76. Storm Charm — `public/itemicons/storm-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/storm-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, storm-glass pendant crackling with tiny lightning, silver chain, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 77. Stone Charm — `public/itemicons/stone-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/stone-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, rough carved granite talisman on a hemp cord, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 78. Clay Talisman — `public/itemicons/clay-talisman.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/clay-talisman.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, painted clay tablet pendant with earth runes, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 79. Bronze Locket — `public/itemicons/bronze-locket.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/bronze-locket.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, tarnished bronze locket with embossed sunburst, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 80. Astral Medallion — `public/itemicons/astral-medallion.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/astral-medallion.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, gold astral medallion with orbiting star discs, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 81. Prismatic Choker — `public/itemicons/prismatic-choker.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/prismatic-choker.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, choker of seven small prism gems refracting rainbow light, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 82. Astral Sovereign's Eye — `public/itemicons/astral-sovereigns-eye.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/astral-sovereigns-eye.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, ornate teal eye-gem amulet in a golden star setting, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 83. Frost Charm — `public/itemicons/frost-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/frost-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, icicle-shaped frost charm on a silver chain, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 84. Life Charm — `public/itemicons/life-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/life-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, green leaf-and-drop charm on a living vine cord, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 85. Mind Charm — `public/itemicons/mind-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/mind-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, violet crystal charm shaped like an open eye, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 86. Ward Charm — `public/itemicons/ward-charm.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/ward-charm.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, iron shield-rune charm with amber inlay, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 87. Bloodstone Pendant — `public/itemicons/bloodstone-pendant.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/bloodstone-pendant.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, faceted bloodstone pendant in dark bronze claw setting, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 88. Heart of the Colossus — `public/itemicons/heart-of-the-colossus.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/heart-of-the-colossus.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, carved stone heart pendant with glowing amber cracks, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 89. Medallion of the Celestial Spire — `public/itemicons/medallion-of-the-celestial-spire.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/medallion-of-the-celestial-spire.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, silver medallion with a tall spire and stars, moonstone tip, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 90. Heart of Cinders — `public/itemicons/heart-of-cinders.png`

Амулет без собствен арт (споделя `tvitem-astral-sovereigns-eye` / `tvitem-heart-of-cinders`). Икона 128×128, отделен PNG. Свързване: `public/itemicons/heart-of-cinders.png` + slug в `src/own-item-icons.json`, alias в `item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, blackened iron heart pendant with a smoldering ember core, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.6 Unique оръжия без dedicated PNG (P2) — 8

От Q98 фикстура `uniqueMissing`; сега ползват базова икона.

### 91. Tollkeeper's Receipt — `public/itemicons/tollkeepers-receipt.png`

Уникат без dedicated PNG (в момента ползва `cleaver (base handaxe)`). P2 — собствена икона 128×128. Свързване: `public/itemicons/tollkeepers-receipt.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: brutal tollkeeper cleaver whose blade is a jagged tax ledger page with a red wax seal, iron-wrapped handle, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 92. Tax-Collector's Recurve — `public/itemicons/tax-collectors-recurve.png`

Уникат без dedicated PNG (в момента ползва `ash-shortbow.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/tax-collectors-recurve.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: recurve shortbow of blackened ash wood with brass coin-tokens hanging from the string, tax-mark brand on the limb, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 93. Ash-Draft Greatbow — `public/itemicons/ash-draft-greatbow.png`

Уникат без dedicated PNG (в момента ползва `windpiercer-greatbow.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/ash-draft-greatbow.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: tall greatbow of pale ash wood with brass draft-hooks and an ember-red string, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 94. Redrock Misericorde — `public/itemicons/redrock-misericorde.png`

Уникат без dedicated PNG (в момента ползва `canva-dirk.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/redrock-misericorde.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: slim misericorde dagger chipped from red sandstone flint, crimson-wrapped grip and a narrow needle blade, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 95. Gale-Rigging Composite — `public/itemicons/gale-rigging-composite.png`

Уникат без dedicated PNG (в момента ползва `composite-war-bow.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/gale-rigging-composite.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: composite war bow rigged with ship-rigging cables and brass pulleys, small sailcloth charms, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 96. Whispering Dirk of the Fen-Strider — `public/itemicons/whispering-dirk-of-the-fen-strider.png`

Уникат без dedicated PNG (в момента ползва `canva-dirk.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/whispering-dirk-of-the-fen-strider.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: rusted fen-green dirk trailing wisps of marsh mist, reed-wrapped hilt with a pale ghostlight gem, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 97. Warden's Seal-Wand — `public/itemicons/wardens-seal-wand.png`

Уникат без dedicated PNG (в момента ползва `astral-archon-wand.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/wardens-seal-wand.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: short warden wand tipped with a golden blood-stamped seal disc, rune-etched oak shaft, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 98. Ruptured Spire Lens — `public/itemicons/ruptured-spire-lens.png`

Уникат без dedicated PNG (в момента ползва `orb.png`). P2 — собствена икона 128×128. Свързване: `public/itemicons/ruptured-spire-lens.png` + slug в `src/own-item-icons.json` и alias/override в `src/data/item-icon-aliases.json`, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, unique weapon icon: cracked crystal focus orb leaking violet astral light from a spiral fissure, held in a broken bronze cradle, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 1.7 Set/unique части извън базовите 118 (P2) — 29

По CB7 решение gear икони НЕ се генерират отделно — иконата се реже от одобрен doll модел. Промптите по-долу са САМО опционални, ако решиш standalone икона; част от тях (пръстени/амулети/кама) вече са в §1.4–§1.6.

### 99. Iron Warden's Visor — `public/itemicons/iron-wardens-visor.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: weathered blue-steel plate with iron rivets and a faint amber ward glow, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 100. Iron Warden's Tower — `public/itemicons/iron-wardens-tower.png`

Set/unique част (shield) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching shield icon of the set: weathered blue-steel plate with iron rivets and a faint amber ward glow, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 101. Iron Warden's Hauberk — `public/itemicons/iron-wardens-hauberk.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: weathered blue-steel plate with iron rivets and a faint amber ward glow, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 102. Iron Warden's Greaves — `public/itemicons/iron-wardens-greaves.png`

Set/unique част (boots) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching pair of boots icon of the set: weathered blue-steel plate with iron rivets and a faint amber ward glow, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 103. Ember-Weaver's Focus — `public/itemicons/ember-weavers-focus.png`

Set/unique част (wand) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching wand icon of the set: charcoal leather and blackened steel with ember-orange glowing seams, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 104. Robe of the Blazing Core — `public/itemicons/robe-of-the-blazing-core.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: charcoal leather and blackened steel with ember-orange glowing seams, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 105. Heart of Cinders — `public/itemicons/heart-of-cinders.png`

Set/unique част (amulet) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching amulet icon of the set: blackened iron with a smoldering ember core, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 106. Shadow-Stalker's Cowl — `public/itemicons/shadow-stalkers-cowl.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: dark moss-grey cloth and studded leather with faint green mist, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 107. Boots of the Mist-Strider — `public/itemicons/boots-of-the-mist-strider.png`

Set/unique част (boots) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching pair of boots icon of the set: weathered steel and dark leather with a faint ward glow, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 108. Alder Vanguard's Sallet — `public/itemicons/alder-vanguards-sallet.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: burnished bronze-trimmed olive steel with a white alder-leaf crest, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 109. Alder Vanguard's Brigandine — `public/itemicons/alder-vanguards-brigandine.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: burnished bronze-trimmed olive steel with a white alder-leaf crest, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 110. Alder Vanguard's Striders — `public/itemicons/alder-vanguards-striders.png`

Set/unique част (boots) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching pair of boots icon of the set: burnished bronze-trimmed olive steel with a white alder-leaf crest, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 111. Redmarsh Reaver's Cleaver — `public/itemicons/redmarsh-reavers-cleaver.png`

Set/unique част (axe) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching battleaxe icon of the set: bog-stained rusted iron, bone charms and patches of red marsh cloth, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 112. Redmarsh Reaver's Visage — `public/itemicons/redmarsh-reavers-visage.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: bog-stained rusted iron, bone charms and patches of red marsh cloth, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 113. Redmarsh Reaver's Hauberk — `public/itemicons/redmarsh-reavers-hauberk.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: bog-stained rusted iron, bone charms and patches of red marsh cloth, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 114. Boreal Frost-Weaver's Wand — `public/itemicons/boreal-frost-weavers-wand.png`

Set/unique част (wand) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching wand icon of the set: pale silver and frost-white crystal with icy blue runes, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 115. Boreal Frost-Weaver's Circlet — `public/itemicons/boreal-frost-weavers-circlet.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: pale silver and frost-white crystal with icy blue runes, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 116. Boreal Frost-Weaver's Robe — `public/itemicons/boreal-frost-weavers-robe.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: pale silver and frost-white crystal with icy blue runes, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 117. Boreal Frost-Weaver's Band — `public/itemicons/boreal-frost-weavers-band.png`

Set/unique част (ring) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching signet ring icon of the set: pale silver and frost-white crystal with icy blue runes, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 118. Crown-Forged Greatmaul — `public/itemicons/crown-forged-greatmaul.png`

Set/unique част (mace) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching two-handed maul icon of the set: regal gold-inlaid royal steel with a crown engraving and crimson enamel, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 119. Crown-Forged Great-Helm — `public/itemicons/crown-forged-great-helm.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: regal gold-inlaid royal steel with a crown engraving and crimson enamel, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 120. Crown-Forged Full Plate — `public/itemicons/crown-forged-full-plate.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: regal gold-inlaid royal steel with a crown engraving and crimson enamel, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 121. Crown-Forged Greaves — `public/itemicons/crown-forged-greaves.png`

Set/unique част (boots) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching pair of boots icon of the set: regal gold-inlaid royal steel with a crown engraving and crimson enamel, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 122. Astral Sovereign's Spire — `public/itemicons/astral-sovereigns-spire.png`

Set/unique част (wand) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching wand icon of the set: violet-black metal with golden astral star filigree and glowing amethyst, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 123. Astral Sovereign's Diadem — `public/itemicons/astral-sovereigns-diadem.png`

Set/unique част (helm) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching helm icon of the set: violet-black metal with golden astral star filigree and glowing amethyst, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 124. Astral Sovereign's Robes — `public/itemicons/astral-sovereigns-robes.png`

Set/unique част (armor) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching chest armor icon of the set: violet-black metal with golden astral star filigree and glowing amethyst, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 125. Astral Sovereign's Eye — `public/itemicons/astral-sovereigns-eye.png`

Set/unique част (amulet) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching amulet icon of the set: violet-black metal with golden astral star filigree and glowing amethyst, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 126. Mirror of the Astral Veil — `public/itemicons/mirror-of-the-astral-veil.png`

Set/unique част (offhand-mirror) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching ornate hand mirror icon of the set: ornate silver mirror frame holding a starry violet astral reflection, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

### 127. Whispering Dirk of the Fen-Strider — `public/itemicons/whispering-dirk-of-the-fen-strider.png`

Set/unique част (dagger) извън базовите 118 — P2, в момента на споделен `tvitem-*`/огледален файл. По CB7 иконата на gear се реже от одобрен doll модел; този промпт е САМО ако решиш да има отделна standalone икона. Свързване: `own-item-icons.json` + alias, `npm run wiki:data`.

**Prompt:**
```text
dark fantasy RPG item icon, hand-painted, thick dark outline, warm rim light, matching dagger icon of the set: fen-green rusted dagger with reed-wrapped hilt and ghostlight gem, isolated on solid magenta #FF00FF background, 128x128, RGBA transparent, no text
```

---

## 2. Музика — 12 липсващи бос теми

Формат: .m4a AAC (или .ogg/.mp3), loop-safe (без fade към тишина в края), 128–192 kbps, 60–150 s; мрачно фентъзи, оркестрално-синтезирано, без вокали. Свързване: `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестове.

### 128. Velen — boss theme — `public/audio/music_boss_velen.m4a`

Липсваща музикална тема за боса Velen (Siege Commander of the Ashbrook Host); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Velen — Siege Commander of the Ashbrook Host, battering-ram war drums, low brass ostinato, groaning timber gates, grim male-less martial cadence, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 129. Grok'tar — boss theme — `public/audio/music_boss_grok-tar.m4a`

Липсваща музикална тема за боса Grok'tar (Chieftain of the River Horde); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Grok'tar — Chieftain of the River Horde, tribal river war-drums, guttural bone war-horns, stomping percussion, snare-like gnoll howl motif, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 130. Mordred the Ashen — boss theme — `public/audio/music_boss_mordred-the-ashen.m4a`

Липсваща музикална тема за боса Mordred the Ashen (Renegade Warlord of the Sunken Sanctum); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Mordred the Ashen — Renegade Warlord of the Sunken Sanctum, drowned crypt bells, ash-choked strings, slow bowed bass, distant tolling anvil, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 131. Krag Ironhide — boss theme — `public/audio/music_boss_krag-ironhide.m4a`

Липсваща музикална тема за боса Krag Ironhide (The Stonehide Colossus); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Krag Ironhide — The Stonehide Colossus, granite anvil strikes, crushing slow percussion, colossal low tuba and trombone, earth-shudder bass, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 132. Lady Selene — boss theme — `public/audio/music_boss_lady-selene.m4a`

Липсваща музикална тема за боса Lady Selene (Warden of the Bleeding Wardstone); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Lady Selene — Warden of the Bleeding Wardstone, eerie glass harmonica and solo violin, pulsing blood-rhythm bass drum, swelling dissonant strings, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 133. Matriarch Voss — boss theme — `public/audio/music_boss_matriarch-voss.m4a`

Липсваща музикална тема за боса Matriarch Voss (Mother of the Rotting Hollow); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Matriarch Voss — Mother of the Rotting Hollow, bog-hollow woodwinds, bowed rusted metal, swampy brood-pulse drums, sickly creeping strings, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 134. Elder Juggernaut — boss theme — `public/audio/music_boss_elder-juggernaut.m4a`

Липсваща музикална тема за боса Elder Juggernaut (Primeval Titan of the Highland Cairn); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Elder Juggernaut — Primeval Titan of the Highland Cairn, cavernous war pipes, stone-on-stone giant footfalls, deep operatic brass chorale without voices, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 135. Lord-Captain Korvus — boss theme — `public/audio/music_boss_lord-captain-korvus.m4a`

Липсваща музикална тема за боса Lord-Captain Korvus (The Iron Anchor, Warlord of the Eastern War Pier); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Lord-Captain Korvus — The Iron Anchor, Warlord of the Eastern War Pier, clanging iron anchor and ship bells, minor-key sea-shanty brass, rolling dock drums, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 136. Arch-Mage Malrik — boss theme — `public/audio/music_boss_arch-mage-malrik.m4a`

Липсваща музикална тема за боса Arch-Mage Malrik (Grand Conspirator of the Iron Pact); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Arch-Mage Malrik — Grand Conspirator of the Iron Pact, arcane choir pad, ticking clockwork, cold glassy synth arpeggios, conspiratorial minor cello ostinato, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 137. Arch-Warden Korrath — boss theme — `public/audio/music_boss_arch-warden-korrath.m4a`

Липсваща музикална тема за боса Arch-Warden Korrath (The Living Law, Eternal Sentinel of the Crown Vault); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Arch-Warden Korrath — The Living Law, Eternal Sentinel of the Crown Vault, regal cathedral organ, bronze bell strikes, marble-hall reverb, unyielding stately brass, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 138. Ember Overlord Vorak — boss theme — `public/audio/music_boss_ember-overlord-vorak.m4a`

Липсваща музикална тема за боса Ember Overlord Vorak (The Living Kiln, Overlord of the Furnace Heart); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Ember Overlord Vorak — The Living Kiln, Overlord of the Furnace Heart, volcanic forge percussion, furnace-bellows drone, magma-roar brass, relentless blast-beat drums, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

### 139. Baron Vane — boss theme — `public/audio/music_boss_baron-vane.m4a`

Липсваща музикална тема за боса Baron Vane (Baron of the Hollow Treasury); в момента ползва `music_battle_elite`. Формат: .m4a AAC 128–192 kbps, 60–150 s, seamless loop. Свързване: добави id в `MUSIC_BOSS`/`getBossMusic` в `src/audio-catalog.ts`, `npm run manifest`, audio тестовете.

**Prompt:**
```text
dark fantasy orchestral boss battle theme for Baron Vane — Baron of the Hollow Treasury, ornate harpsichord, clinking coins and silver scales percussion, sly minor-key waltz strings, smug brass, minor key, ~150 bpm with a 2/3 dynamic swell, 90-120s seamless loop, no fade to silence at the end, 192 kbps, no vocals
```

---

## 3.1 Бос роари — 12

Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz. Свързване: `SFX_BOSS_ROARS` + `ALL_ON_DEMAND_SFX_IDS` в `src/audio-catalog.ts`; файл `public/audio/boss_roar_<id>.m4a`.

### 140. Velen — boss roar — `public/audio/boss_roar_velen.m4a`

Липсващ бос роар за Velen (Siege Commander of the Ashbrook Host). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
hoarse armored commander war-bellow with a metallic helm resonance and rising battle-cry, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 141. Grok'tar — boss roar — `public/audio/boss_roar_grok-tar.m4a`

Липсващ бос роар за Grok'tar (Chieftain of the River Horde). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
hyena-like gnoll chieftain roar with snapping jaws and nasal snarl, fierce and cruel, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 142. Mordred the Ashen — boss roar — `public/audio/boss_roar_mordred-the-ashen.m4a`

Липсващ бос роар за Mordred the Ashen (Renegade Warlord of the Sunken Sanctum). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
hollow undead warlord roar, airy ash-choked echo with a dry rattling undertone, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 143. Krag Ironhide — boss roar — `public/audio/boss_roar_krag-ironhide.m4a`

Липсващ бос роар за Krag Ironhide (The Stonehide Colossus). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
cavernous stone-plated colossus bellow, grinding granite timbre, ground-shaking low end, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 144. Lady Selene — boss roar — `public/audio/boss_roar_lady-selene.m4a`

Липсващ бос роар за Lady Selene (Warden of the Bleeding Wardstone). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
eerie high sorceress shriek layered with a ghostly glass chime and echoing whisper, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 145. Matriarch Voss — boss roar — `public/audio/boss_roar_matriarch-voss.m4a`

Липсващ бос роар за Matriarch Voss (Mother of the Rotting Hollow). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
wet bog-hag roar, multiple layered voices, bubbling swamp echo and chitinous click, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 146. Elder Juggernaut — boss roar — `public/audio/boss_roar_elder-juggernaut.m4a`

Липсващ бос роар за Elder Juggernaut (Primeval Titan of the Highland Cairn). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
immense primal titan roar, ancient rune echo, bone-deep rumbling with stone crackle, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 147. Lord-Captain Korvus — boss roar — `public/audio/boss_roar_lord-captain-korvus.m4a`

Липсващ бос роар за Lord-Captain Korvus (The Iron Anchor, Warlord of the Eastern War Pier). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
barking sea-warlord roar over clanging anchor iron and crashing waves, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 148. Arch-Mage Malrik — boss roar — `public/audio/boss_roar_arch-mage-malrik.m4a`

Липсващ бос роар за Arch-Mage Malrik (Grand Conspirator of the Iron Pact). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
cold arcane archmage roar, reverb-drenched with crackling violet energy, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 149. Arch-Warden Korrath — boss roar — `public/audio/boss_roar_arch-warden-korrath.m4a`

Липсващ бос роар за Arch-Warden Korrath (The Living Law, Eternal Sentinel of the Crown Vault). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
regal hollow sentinel roar, echoing cathedral bronze and stern metallic edge, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 150. Ember Overlord Vorak — boss roar — `public/audio/boss_roar_ember-overlord-vorak.m4a`

Липсващ бос роар за Ember Overlord Vorak (The Living Kiln, Overlord of the Furnace Heart). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
volcanic overlord roar like a blast furnace igniting, molten crackle and deep magma rumble, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

### 151. Baron Vane — boss roar — `public/audio/boss_roar_baron-vane.m4a`

Липсващ бос роар за Baron Vane (Baron of the Hollow Treasury). В момента `playBossRoar`/`getBossRoarSfx` падат към null (има само 4: morvessa/gorrathul/vesperion/ashkarath). Формат: .m4a/.ogg, 1.5–3 s, mono, 44.1/48 kHz, без дълъг reverb опашка. Свързване: id в `SFX_BOSS_ROARS` в `src/audio-catalog.ts` + `ALL_ON_DEMAND_SFX_IDS`, `npm run manifest`.

**Prompt:**
```text
greedy aristocrat stagemad roar with a sneering hiss and metallic coin-rattle resonance, single short boss monster roar, 2s, dark fantasy game SFX, punchy attack with clean tail, no reverb wash, 48kHz mono
```

---

## 3.2 Видови чудовищни гласове — 60 вида × 3 варианта (aggro/hit/death) = 180

Всички 60 вида от `public/data/content/bestiary-extra.json`; сега 52 вида ползват семейния fallback (`mon_aggro_<family>`, `mon_hit_<family>`, `death_<family>` за beast/undead/skeleton/caster/construct/insect). Приоритет: босове-чудовища, mimics, drakes, eater/colossus, после по-чести. Формат: .m4a/.ogg, 0.25–2 s, mono, 44.1/48 kHz. Свързване: `getMonster*Sfx` в `src/audio-catalog.ts`.

### 152. Peat-Leech Matron — aggro — `public/audio/mon_aggro_peat_leech_matron.m4a`

Видов чудовищен глас (aggro) за Peat-Leech Matron (vermin): Ambushes waders from black bog-pools, latching on to drain stamina and spawn smaller bloodsuckers. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Peat-Leech Matron" (vermin creature), clicking chittering insectoid skitter with thin hiss, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 153. Peat-Leech Matron — hit — `public/audio/mon_hit_peat_leech_matron.m4a`

Видов чудовищен глас (hit/болка) за Peat-Leech Matron (vermin): Ambushes waders from black bog-pools, latching on to drain stamina and spawn smaller bloodsuckers. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Peat-Leech Matron" (vermin creature), clicking chittering insectoid skitter with thin hiss, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 154. Peat-Leech Matron — death — `public/audio/death_peat_leech_matron.m4a`

Видов чудовищен глас (death) за Peat-Leech Matron (vermin): Ambushes waders from black bog-pools, latching on to drain stamina and spawn smaller bloodsuckers. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Peat-Leech Matron" (vermin creature), clicking chittering insectoid skitter with thin hiss, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 155. Alder-Gnoll Skirmisher — aggro — `public/audio/mon_aggro_alder_gnoll_skirmisher.m4a`

Видов чудовищен глас (aggro) за Alder-Gnoll Skirmisher (humanoid): Flanks shield-walls using short curved hatchets and stolen Border Levy bucklers, retreating when outnumbered. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Alder-Gnoll Skirmisher" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 156. Alder-Gnoll Skirmisher — hit — `public/audio/mon_hit_alder_gnoll_skirmisher.m4a`

Видов чудовищен глас (hit/болка) за Alder-Gnoll Skirmisher (humanoid): Flanks shield-walls using short curved hatchets and stolen Border Levy bucklers, retreating when outnumbered. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Alder-Gnoll Skirmisher" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 157. Alder-Gnoll Skirmisher — death — `public/audio/death_alder_gnoll_skirmisher.m4a`

Видов чудовищен глас (death) за Alder-Gnoll Skirmisher (humanoid): Flanks shield-walls using short curved hatchets and stolen Border Levy bucklers, retreating when outnumbered. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Alder-Gnoll Skirmisher" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 158. Tollhouse Ghoul — aggro — `public/audio/mon_aggro_tollhouse_ghoul.m4a`

Видов чудовищен глас (aggro) за Tollhouse Ghoul (undead): Lurks beneath collapsed bridge piers, lunging at wounded stragglers with ragged iron-stained claws. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Tollhouse Ghoul" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 159. Tollhouse Ghoul — hit — `public/audio/mon_hit_tollhouse_ghoul.m4a`

Видов чудовищен глас (hit/болка) за Tollhouse Ghoul (undead): Lurks beneath collapsed bridge piers, lunging at wounded stragglers with ragged iron-stained claws. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Tollhouse Ghoul" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 160. Tollhouse Ghoul — death — `public/audio/death_tollhouse_ghoul.m4a`

Видов чудовищен глас (death) за Tollhouse Ghoul (undead): Lurks beneath collapsed bridge piers, lunging at wounded stragglers with ragged iron-stained claws. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Tollhouse Ghoul" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 161. Weir-Pike Stalker — aggro — `public/audio/mon_aggro_weir_pike_stalker.m4a`

Видов чудовищен глас (aggro) за Weir-Pike Stalker (beast): Darts out from submerged wicker fish-traps to snap at ankles and drag light infantry into deep channels. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Weir-Pike Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 162. Weir-Pike Stalker — hit — `public/audio/mon_hit_weir_pike_stalker.m4a`

Видов чудовищен глас (hit/болка) за Weir-Pike Stalker (beast): Darts out from submerged wicker fish-traps to snap at ankles and drag light infantry into deep channels. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Weir-Pike Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 163. Weir-Pike Stalker — death — `public/audio/death_weir_pike_stalker.m4a`

Видов чудовищен глас (death) за Weir-Pike Stalker (beast): Darts out from submerged wicker fish-traps to snap at ankles and drag light infantry into deep channels. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Weir-Pike Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 164. Bog-Tallow Wight — aggro — `public/audio/mon_aggro_bog_tallow_wight.m4a`

Видов чудовищен глас (aggro) за Bog-Tallow Wight (undead): Advances steadily through knee-deep water, radiating a corpse-chill that stiffens bowstrings and joints. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Bog-Tallow Wight" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 165. Bog-Tallow Wight — hit — `public/audio/mon_hit_bog_tallow_wight.m4a`

Видов чудовищен глас (hit/болка) за Bog-Tallow Wight (undead): Advances steadily through knee-deep water, radiating a corpse-chill that stiffens bowstrings and joints. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Bog-Tallow Wight" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 166. Bog-Tallow Wight — death — `public/audio/death_bog_tallow_wight.m4a`

Видов чудовищен глас (death) за Bog-Tallow Wight (undead): Advances steadily through knee-deep water, radiating a corpse-chill that stiffens bowstrings and joints. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Bog-Tallow Wight" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 167. Slate-Cliff Harpy — aggro — `public/audio/mon_aggro_slate_cliff_harpy.m4a`

Видов чудовищен глас (aggro) за Slate-Cliff Harpy (beast): Swoops down canyon walls in Lantern Passage to snatch helmets and drop loose scree onto casters. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Slate-Cliff Harpy" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 168. Slate-Cliff Harpy — hit — `public/audio/mon_hit_slate_cliff_harpy.m4a`

Видов чудовищен глас (hit/болка) за Slate-Cliff Harpy (beast): Swoops down canyon walls in Lantern Passage to snatch helmets and drop loose scree onto casters. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Slate-Cliff Harpy" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 169. Slate-Cliff Harpy — death — `public/audio/death_slate_cliff_harpy.m4a`

Видов чудовищен глас (death) за Slate-Cliff Harpy (beast): Swoops down canyon walls in Lantern Passage to snatch helmets and drop loose scree onto casters. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Slate-Cliff Harpy" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 170. Charcoal Imp — aggro — `public/audio/mon_aggro_charcoal_imp.m4a`

Видов чудовищен глас (aggro) за Charcoal Imp (construct): Scampers around abandoned quarry kilns hurling hot cinders and igniting oil-soaked brush. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Charcoal Imp" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 171. Charcoal Imp — hit — `public/audio/mon_hit_charcoal_imp.m4a`

Видов чудовищен глас (hit/болка) за Charcoal Imp (construct): Scampers around abandoned quarry kilns hurling hot cinders and igniting oil-soaked brush. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Charcoal Imp" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 172. Charcoal Imp — death — `public/audio/death_charcoal_imp.m4a`

Видов чудовищен глас (death) за Charcoal Imp (construct): Scampers around abandoned quarry kilns hurling hot cinders and igniting oil-soaked brush. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Charcoal Imp" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 173. Bramble Stag — aggro — `public/audio/mon_aggro_bramble_stag.m4a`

Видов чудовищен глас (aggro) за Bramble Stag (beast): Charges down forest trails with iron-hard thorns tangled in its velvet rack, impaling frontline scouts. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Bramble Stag" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 174. Bramble Stag — hit — `public/audio/mon_hit_bramble_stag.m4a`

Видов чудовищен глас (hit/болка) за Bramble Stag (beast): Charges down forest trails with iron-hard thorns tangled in its velvet rack, impaling frontline scouts. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Bramble Stag" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 175. Bramble Stag — death — `public/audio/death_bramble_stag.m4a`

Видов чудовищен глас (death) за Bramble Stag (beast): Charges down forest trails with iron-hard thorns tangled in its velvet rack, impaling frontline scouts. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Bramble Stag" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 176. Ditch-Rat Pack — aggro — `public/audio/mon_aggro_ditch_rat_pack.m4a`

Видов чудовищен глас (aggro) за Ditch-Rat Pack (vermin): Swarms isolated archers in tight cellars, inflicting festering bites that halve potion effectiveness. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Ditch-Rat Pack" (vermin creature), clicking chittering insectoid skitter with thin hiss, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 177. Ditch-Rat Pack — hit — `public/audio/mon_hit_ditch_rat_pack.m4a`

Видов чудовищен глас (hit/болка) за Ditch-Rat Pack (vermin): Swarms isolated archers in tight cellars, inflicting festering bites that halve potion effectiveness. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Ditch-Rat Pack" (vermin creature), clicking chittering insectoid skitter with thin hiss, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 178. Ditch-Rat Pack — death — `public/audio/death_ditch_rat_pack.m4a`

Видов чудовищен глас (death) за Ditch-Rat Pack (vermin): Swarms isolated archers in tight cellars, inflicting festering bites that halve potion effectiveness. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Ditch-Rat Pack" (vermin creature), clicking chittering insectoid skitter with thin hiss, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 179. Parish Debt-Shade — aggro — `public/audio/mon_aggro_parish_debt_shade.m4a`

Видов чудовищен глас (aggro) за Parish Debt-Shade (undead): Phases through wooden barricades to chill targets and drain mana with spectral tally-chains. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Parish Debt-Shade" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 180. Parish Debt-Shade — hit — `public/audio/mon_hit_parish_debt_shade.m4a`

Видов чудовищен глас (hit/болка) за Parish Debt-Shade (undead): Phases through wooden barricades to chill targets and drain mana with spectral tally-chains. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Parish Debt-Shade" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 181. Parish Debt-Shade — death — `public/audio/death_parish_debt_shade.m4a`

Видов чудовищен глас (death) за Parish Debt-Shade (undead): Phases through wooden barricades to chill targets and drain mana with spectral tally-chains. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Parish Debt-Shade" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 182. Quarry Chert-Crawler — aggro — `public/audio/mon_aggro_quarry_chert_crawler.m4a`

Видов чудовищен глас (aggro) за Quarry Chert-Crawler (beast): Clings motionless to grey stone walls until prey passes beneath, then drops with crushing pincers. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Quarry Chert-Crawler" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 183. Quarry Chert-Crawler — hit — `public/audio/mon_hit_quarry_chert_crawler.m4a`

Видов чудовищен глас (hit/болка) за Quarry Chert-Crawler (beast): Clings motionless to grey stone walls until prey passes beneath, then drops with crushing pincers. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Quarry Chert-Crawler" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 184. Quarry Chert-Crawler — death — `public/audio/death_quarry_chert_crawler.m4a`

Видов чудовищен глас (death) за Quarry Chert-Crawler (beast): Clings motionless to grey stone walls until prey passes beneath, then drops with crushing pincers. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Quarry Chert-Crawler" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 185. Ashbrook Scarecrow — aggro — `public/audio/mon_aggro_ashbrook_scarecrow.m4a`

Видов чудовищен глас (aggro) за Ashbrook Scarecrow (construct): Stands immobile in burned turnip rows before lashing out with rusted scythe-blades when flanked. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Ashbrook Scarecrow" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 186. Ashbrook Scarecrow — hit — `public/audio/mon_hit_ashbrook_scarecrow.m4a`

Видов чудовищен глас (hit/болка) за Ashbrook Scarecrow (construct): Stands immobile in burned turnip rows before lashing out with rusted scythe-blades when flanked. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Ashbrook Scarecrow" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 187. Ashbrook Scarecrow — death — `public/audio/death_ashbrook_scarecrow.m4a`

Видов чудовищен глас (death) за Ashbrook Scarecrow (construct): Stands immobile in burned turnip rows before lashing out with rusted scythe-blades when flanked. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Ashbrook Scarecrow" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 188. Mire-Toad Bloater — aggro — `public/audio/mon_aggro_mire_toad_bloater.m4a`

Видов чудовищен глас (aggro) за Mire-Toad Bloater (beast): Puffs its throat sac to belch clouds of stinging marsh-bile across narrow boardwalks. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Mire-Toad Bloater" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 189. Mire-Toad Bloater — hit — `public/audio/mon_hit_mire_toad_bloater.m4a`

Видов чудовищен глас (hit/болка) за Mire-Toad Bloater (beast): Puffs its throat sac to belch clouds of stinging marsh-bile across narrow boardwalks. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Mire-Toad Bloater" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 190. Mire-Toad Bloater — death — `public/audio/death_mire_toad_bloater.m4a`

Видов чудовищен глас (death) за Mire-Toad Bloater (beast): Puffs its throat sac to belch clouds of stinging marsh-bile across narrow boardwalks. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Mire-Toad Bloater" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 191. Undervault Rust-Slug — aggro — `public/audio/mon_aggro_undervault_rust_slug.m4a`

Видов чудовищен глас (aggro) за Undervault Rust-Slug (vermin): Crawls slowly along damp brick arches, secreting an enzyme that pits iron weapons on contact. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Undervault Rust-Slug" (vermin creature), clicking chittering insectoid skitter with thin hiss, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 192. Undervault Rust-Slug — hit — `public/audio/mon_hit_undervault_rust_slug.m4a`

Видов чудовищен глас (hit/болка) за Undervault Rust-Slug (vermin): Crawls slowly along damp brick arches, secreting an enzyme that pits iron weapons on contact. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Undervault Rust-Slug" (vermin creature), clicking chittering insectoid skitter with thin hiss, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 193. Undervault Rust-Slug — death — `public/audio/death_undervault_rust_slug.m4a`

Видов чудовищен глас (death) за Undervault Rust-Slug (vermin): Crawls slowly along damp brick arches, secreting an enzyme that pits iron weapons on contact. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Undervault Rust-Slug" (vermin creature), clicking chittering insectoid skitter with thin hiss, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 194. Gnoll Torchbearer — aggro — `public/audio/mon_aggro_gnoll_torchbearer.m4a`

Видов чудовищен глас (aggro) за Gnoll Torchbearer (humanoid): Hurls pitch-soaked firebrands at wooden palisades and buffs nearby raiders with howling war-chants. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Gnoll Torchbearer" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 195. Gnoll Torchbearer — hit — `public/audio/mon_hit_gnoll_torchbearer.m4a`

Видов чудовищен глас (hit/болка) за Gnoll Torchbearer (humanoid): Hurls pitch-soaked firebrands at wooden palisades and buffs nearby raiders with howling war-chants. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Gnoll Torchbearer" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 196. Gnoll Torchbearer — death — `public/audio/death_gnoll_torchbearer.m4a`

Видов чудовищен глас (death) за Gnoll Torchbearer (humanoid): Hurls pitch-soaked firebrands at wooden palisades and buffs nearby raiders with howling war-chants. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Gnoll Torchbearer" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 197. Alkali Dust-Devil — aggro — `public/audio/mon_aggro_alkali_dust_devil.m4a`

Видов чудовищен глас (aggro) за Alkali Dust-Devil (elemental): Spins rapidly across salt-pans, blinding archers with stinging white grit and deflecting arrows. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Alkali Dust-Devil" (elemental creature), elemental surge burst with crackling energy and airy roar, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 198. Alkali Dust-Devil — hit — `public/audio/mon_hit_alkali_dust_devil.m4a`

Видов чудовищен глас (hit/болка) за Alkali Dust-Devil (elemental): Spins rapidly across salt-pans, blinding archers with stinging white grit and deflecting arrows. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Alkali Dust-Devil" (elemental creature), elemental surge burst with crackling energy and airy roar, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 199. Alkali Dust-Devil — death — `public/audio/death_alkali_dust_devil.m4a`

Видов чудовищен глас (death) за Alkali Dust-Devil (elemental): Spins rapidly across salt-pans, blinding archers with stinging white grit and deflecting arrows. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Alkali Dust-Devil" (elemental creature), elemental surge burst with crackling energy and airy roar, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 200. Salt-Viper Spitter — aggro — `public/audio/mon_aggro_salt_viper_spitter.m4a`

Видов чудовищен глас (aggro) за Salt-Viper Spitter (beast): Coils behind red sandstone hoodoos, spitting blinding venom at casters from medium range. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Salt-Viper Spitter" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 201. Salt-Viper Spitter — hit — `public/audio/mon_hit_salt_viper_spitter.m4a`

Видов чудовищен глас (hit/болка) за Salt-Viper Spitter (beast): Coils behind red sandstone hoodoos, spitting blinding venom at casters from medium range. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Salt-Viper Spitter" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 202. Salt-Viper Spitter — death — `public/audio/death_salt_viper_spitter.m4a`

Видов чудовищен глас (death) за Salt-Viper Spitter (beast): Coils behind red sandstone hoodoos, spitting blinding venom at casters from medium range. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Salt-Viper Spitter" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 203. Quarry Chain-Revenant — aggro — `public/audio/mon_aggro_quarry_chain_revenant.m4a`

Видов чудовищен глас (aggro) за Quarry Chain-Revenant (undead): Swings twenty-foot lengths of rusted ironstone shackles in wide arcs to trip and drag infantry. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Quarry Chain-Revenant" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 204. Quarry Chain-Revenant — hit — `public/audio/mon_hit_quarry_chain_revenant.m4a`

Видов чудовищен глас (hit/болка) за Quarry Chain-Revenant (undead): Swings twenty-foot lengths of rusted ironstone shackles in wide arcs to trip and drag infantry. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Quarry Chain-Revenant" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 205. Quarry Chain-Revenant — death — `public/audio/death_quarry_chain_revenant.m4a`

Видов чудовищен глас (death) за Quarry Chain-Revenant (undead): Swings twenty-foot lengths of rusted ironstone shackles in wide arcs to trip and drag infantry. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Quarry Chain-Revenant" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 206. Wardstone Spark-Wisp — aggro — `public/audio/mon_aggro_wardstone_spark_wisp.m4a`

Видов чудовищен глас (aggro) за Wardstone Spark-Wisp (elemental): Orbits fractured quartz monoliths, discharging sudden arcs of static lightning into armored targets. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Wardstone Spark-Wisp" (elemental creature), elemental surge burst with crackling energy and airy roar, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 207. Wardstone Spark-Wisp — hit — `public/audio/mon_hit_wardstone_spark_wisp.m4a`

Видов чудовищен глас (hit/болка) за Wardstone Spark-Wisp (elemental): Orbits fractured quartz monoliths, discharging sudden arcs of static lightning into armored targets. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Wardstone Spark-Wisp" (elemental creature), elemental surge burst with crackling energy and airy roar, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 208. Wardstone Spark-Wisp — death — `public/audio/death_wardstone_spark_wisp.m4a`

Видов чудовищен глас (death) за Wardstone Spark-Wisp (elemental): Orbits fractured quartz monoliths, discharging sudden arcs of static lightning into armored targets. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Wardstone Spark-Wisp" (elemental creature), elemental surge burst with crackling energy and airy roar, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 209. Sand-Clan Outrider — aggro — `public/audio/mon_aggro_sand_clan_outrider.m4a`

Видов чудовищен глас (aggro) за Sand-Clan Outrider (humanoid): Circles slow infantry columns, firing barbed horn-bow volleys before darting behind dunes. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Sand-Clan Outrider" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 210. Sand-Clan Outrider — hit — `public/audio/mon_hit_sand_clan_outrider.m4a`

Видов чудовищен глас (hit/болка) за Sand-Clan Outrider (humanoid): Circles slow infantry columns, firing barbed horn-bow volleys before darting behind dunes. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Sand-Clan Outrider" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 211. Sand-Clan Outrider — death — `public/audio/death_sand_clan_outrider.m4a`

Видов чудовищен глас (death) за Sand-Clan Outrider (humanoid): Circles slow infantry columns, firing barbed horn-bow volleys before darting behind dunes. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Sand-Clan Outrider" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 212. Canopic Jackal-Guard — aggro — `public/audio/mon_aggro_canopic_jackal_guard.m4a`

Видов чудовищен глас (aggro) за Canopic Jackal-Guard (construct): Stands rigid beside sandstone vault doors until seals are broken, then strikes with bronze khopeshes. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Canopic Jackal-Guard" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 213. Canopic Jackal-Guard — hit — `public/audio/mon_hit_canopic_jackal_guard.m4a`

Видов чудовищен глас (hit/болка) за Canopic Jackal-Guard (construct): Stands rigid beside sandstone vault doors until seals are broken, then strikes with bronze khopeshes. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Canopic Jackal-Guard" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 214. Canopic Jackal-Guard — death — `public/audio/death_canopic_jackal_guard.m4a`

Видов чудовищен глас (death) за Canopic Jackal-Guard (construct): Stands rigid beside sandstone vault doors until seals are broken, then strikes with bronze khopeshes. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Canopic Jackal-Guard" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 215. Brine-Scale Basilisk — aggro — `public/audio/mon_aggro_brine_scale_basilisk.m4a`

Видов чудовищен глас (aggro) за Brine-Scale Basilisk (beast): Fixes a single target with a calcifying glare that slows movement before lunging with crushing jaws. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Brine-Scale Basilisk" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 216. Brine-Scale Basilisk — hit — `public/audio/mon_hit_brine_scale_basilisk.m4a`

Видов чудовищен глас (hit/болка) за Brine-Scale Basilisk (beast): Fixes a single target with a calcifying glare that slows movement before lunging with crushing jaws. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Brine-Scale Basilisk" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 217. Brine-Scale Basilisk — death — `public/audio/death_brine_scale_basilisk.m4a`

Видов чудовищен глас (death) за Brine-Scale Basilisk (beast): Fixes a single target with a calcifying glare that slows movement before lunging with crushing jaws. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Brine-Scale Basilisk" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 218. Redrock Sling-Bandit — aggro — `public/audio/mon_aggro_redrock_sling_bandit.m4a`

Видов чудовищен глас (aggro) за Redrock Sling-Bandit (humanoid): Perches high on canyon ledges, pelting exposed heads with leaden bullets that stun through light caps. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Redrock Sling-Bandit" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 219. Redrock Sling-Bandit — hit — `public/audio/mon_hit_redrock_sling_bandit.m4a`

Видов чудовищен глас (hit/болка) за Redrock Sling-Bandit (humanoid): Perches high on canyon ledges, pelting exposed heads with leaden bullets that stun through light caps. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Redrock Sling-Bandit" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 220. Redrock Sling-Bandit — death — `public/audio/death_redrock_sling_bandit.m4a`

Видов чудовищен глас (death) за Redrock Sling-Bandit (humanoid): Perches high on canyon ledges, pelting exposed heads with leaden bullets that stun through light caps. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Redrock Sling-Bandit" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 221. Silt-Leech Colony — aggro — `public/audio/mon_aggro_silt_leech_colony.m4a`

Видов чудовищен глас (aggro) за Silt-Leech Colony (vermin): Burrows beneath muddy causeways, erupting around stationary tanks to sap health and slow retreats. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Silt-Leech Colony" (vermin creature), clicking chittering insectoid skitter with thin hiss, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 222. Silt-Leech Colony — hit — `public/audio/mon_hit_silt_leech_colony.m4a`

Видов чудовищен глас (hit/болка) за Silt-Leech Colony (vermin): Burrows beneath muddy causeways, erupting around stationary tanks to sap health and slow retreats. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Silt-Leech Colony" (vermin creature), clicking chittering insectoid skitter with thin hiss, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 223. Silt-Leech Colony — death — `public/audio/death_silt_leech_colony.m4a`

Видов чудовищен глас (death) за Silt-Leech Colony (vermin): Burrows beneath muddy causeways, erupting around stationary tanks to sap health and slow retreats. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Silt-Leech Colony" (vermin creature), clicking chittering insectoid skitter with thin hiss, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 224. Hex-Cairn Sentinel — aggro — `public/audio/mon_aggro_hex_cairn_sentinel.m4a`

Видов чудовищен глас (aggro) за Hex-Cairn Sentinel (construct): Pulses necrotic waves every few seconds, weakening nearby healing spells until shattered. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Hex-Cairn Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 225. Hex-Cairn Sentinel — hit — `public/audio/mon_hit_hex_cairn_sentinel.m4a`

Видов чудовищен глас (hit/болка) за Hex-Cairn Sentinel (construct): Pulses necrotic waves every few seconds, weakening nearby healing spells until shattered. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Hex-Cairn Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 226. Hex-Cairn Sentinel — death — `public/audio/death_hex_cairn_sentinel.m4a`

Видов чудовищен глас (death) за Hex-Cairn Sentinel (construct): Pulses necrotic waves every few seconds, weakening nearby healing spells until shattered. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Hex-Cairn Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 227. Dune Scorpion Stalker — aggro — `public/audio/mon_aggro_dune_scorpion_stalker.m4a`

Видов чудовищен глас (aggro) за Dune Scorpion Stalker (beast): Clamps frontline warriors in heavy pincers while striking over its back with a paralyzing stinger. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Dune Scorpion Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 228. Dune Scorpion Stalker — hit — `public/audio/mon_hit_dune_scorpion_stalker.m4a`

Видов чудовищен глас (hit/болка) за Dune Scorpion Stalker (beast): Clamps frontline warriors in heavy pincers while striking over its back with a paralyzing stinger. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Dune Scorpion Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 229. Dune Scorpion Stalker — death — `public/audio/death_dune_scorpion_stalker.m4a`

Видов чудовищен глас (death) за Dune Scorpion Stalker (beast): Clamps frontline warriors in heavy pincers while striking over its back with a paralyzing stinger. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Dune Scorpion Stalker" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 230. Embalmed Scribe — aggro — `public/audio/mon_aggro_embalmed_scribe.m4a`

Видов чудовищен глас (aggro) за Embalmed Scribe (undead): Hangs back behind tomb guards, casting hexes that increase mana costs and rot leather armor. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Embalmed Scribe" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 231. Embalmed Scribe — hit — `public/audio/mon_hit_embalmed_scribe.m4a`

Видов чудовищен глас (hit/болка) за Embalmed Scribe (undead): Hangs back behind tomb guards, casting hexes that increase mana costs and rot leather armor. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Embalmed Scribe" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 232. Embalmed Scribe — death — `public/audio/death_embalmed_scribe.m4a`

Видов чудовищен глас (death) за Embalmed Scribe (undead): Hangs back behind tomb guards, casting hexes that increase mana costs and rot leather armor. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Embalmed Scribe" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 233. Ironheart Crossbowman — aggro — `public/audio/mon_aggro_ironheart_crossbowman.m4a`

Видов чудовищен глас (aggro) за Ironheart Crossbowman (humanoid): Fires heavy steel-tipped quarrels from behind tower pavises, retreating to reload between volleys. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Ironheart Crossbowman" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 234. Ironheart Crossbowman — hit — `public/audio/mon_hit_ironheart_crossbowman.m4a`

Видов чудовищен глас (hit/болка) за Ironheart Crossbowman (humanoid): Fires heavy steel-tipped quarrels from behind tower pavises, retreating to reload between volleys. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Ironheart Crossbowman" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 235. Ironheart Crossbowman — death — `public/audio/death_ironheart_crossbowman.m4a`

Видов чудовищен глас (death) за Ironheart Crossbowman (humanoid): Fires heavy steel-tipped quarrels from behind tower pavises, retreating to reload between volleys. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Ironheart Crossbowman" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 236. Mirage-Weaver Jackal — aggro — `public/audio/mon_aggro_mirage_weaver_jackal.m4a`

Видов чудовищен глас (aggro) за Mirage-Weaver Jackal (beast): Projects shimmering heat-decoys ahead of itself to draw fire while flanking isolated healers. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Mirage-Weaver Jackal" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 237. Mirage-Weaver Jackal — hit — `public/audio/mon_hit_mirage_weaver_jackal.m4a`

Видов чудовищен глас (hit/болка) за Mirage-Weaver Jackal (beast): Projects shimmering heat-decoys ahead of itself to draw fire while flanking isolated healers. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Mirage-Weaver Jackal" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 238. Mirage-Weaver Jackal — death — `public/audio/death_mirage_weaver_jackal.m4a`

Видов чудовищен глас (death) за Mirage-Weaver Jackal (beast): Projects shimmering heat-decoys ahead of itself to draw fire while flanking isolated healers. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Mirage-Weaver Jackal" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 239. Tar-Pit Crawler — aggro — `public/audio/mon_aggro_tar_pit_crawler.m4a`

Видов чудовищен глас (aggro) за Tar-Pit Crawler (elemental): Slouches out of bubbling bitumen seeps, slinging sticky pitch globs that root units and amplify fire damage. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Tar-Pit Crawler" (elemental creature), elemental surge burst with crackling energy and airy roar, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 240. Tar-Pit Crawler — hit — `public/audio/mon_hit_tar_pit_crawler.m4a`

Видов чудовищен глас (hit/болка) за Tar-Pit Crawler (elemental): Slouches out of bubbling bitumen seeps, slinging sticky pitch globs that root units and amplify fire damage. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Tar-Pit Crawler" (elemental creature), elemental surge burst with crackling energy and airy roar, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 241. Tar-Pit Crawler — death — `public/audio/death_tar_pit_crawler.m4a`

Видов чудовищен глас (death) за Tar-Pit Crawler (elemental): Slouches out of bubbling bitumen seeps, slinging sticky pitch globs that root units and amplify fire damage. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Tar-Pit Crawler" (elemental creature), elemental surge burst with crackling energy and airy roar, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 242. Kelp-Wrapped Drowned — aggro — `public/audio/mon_aggro_kelp_wrapped_drowned.m4a`

Видов чудовищен глас (aggro) за Kelp-Wrapped Drowned (undead): Wades ashore with the rising tide, entangling melee fighters in wet, strangling sea-wrack. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Kelp-Wrapped Drowned" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 243. Kelp-Wrapped Drowned — hit — `public/audio/mon_hit_kelp_wrapped_drowned.m4a`

Видов чудовищен глас (hit/болка) за Kelp-Wrapped Drowned (undead): Wades ashore with the rising tide, entangling melee fighters in wet, strangling sea-wrack. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Kelp-Wrapped Drowned" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 244. Kelp-Wrapped Drowned — death — `public/audio/death_kelp_wrapped_drowned.m4a`

Видов чудовищен глас (death) за Kelp-Wrapped Drowned (undead): Wades ashore with the rising tide, entangling melee fighters in wet, strangling sea-wrack. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Kelp-Wrapped Drowned" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 245. Harbor Privateer — aggro — `public/audio/mon_aggro_harbor_privateer.m4a`

Видов чудовищен глас (aggro) за Harbor Privateer (humanoid): Uses boarding hooks to pull casters out of formation before slashing with heavy cutlasses. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Harbor Privateer" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 246. Harbor Privateer — hit — `public/audio/mon_hit_harbor_privateer.m4a`

Видов чудовищен глас (hit/болка) за Harbor Privateer (humanoid): Uses boarding hooks to pull casters out of formation before slashing with heavy cutlasses. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Harbor Privateer" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 247. Harbor Privateer — death — `public/audio/death_harbor_privateer.m4a`

Видов чудовищен глас (death) за Harbor Privateer (humanoid): Uses boarding hooks to pull casters out of formation before slashing with heavy cutlasses. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Harbor Privateer" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 248. Razor-Gull Flock — aggro — `public/audio/mon_aggro_razor_gull_flock.m4a`

Видов чудовищен глас (aggro) за Razor-Gull Flock (beast): Dives relentlessly on wounded targets, inflicting bleeding scratches and disrupting spellcasting. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Razor-Gull Flock" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 249. Razor-Gull Flock — hit — `public/audio/mon_hit_razor_gull_flock.m4a`

Видов чудовищен глас (hit/болка) за Razor-Gull Flock (beast): Dives relentlessly on wounded targets, inflicting bleeding scratches and disrupting spellcasting. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Razor-Gull Flock" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 250. Razor-Gull Flock — death — `public/audio/death_razor_gull_flock.m4a`

Видов чудовищен глас (death) за Razor-Gull Flock (beast): Dives relentlessly on wounded targets, inflicting bleeding scratches and disrupting spellcasting. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Razor-Gull Flock" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 251. Barnacle-Shell Golem — aggro — `public/audio/mon_aggro_barnacle_shell_golem.m4a`

Видов чудовищен глас (aggro) за Barnacle-Shell Golem (construct): Advances slowly with high physical resistance, periodically venting scalding steam from chest cracks. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Barnacle-Shell Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 252. Barnacle-Shell Golem — hit — `public/audio/mon_hit_barnacle_shell_golem.m4a`

Видов чудовищен глас (hit/болка) за Barnacle-Shell Golem (construct): Advances slowly with high physical resistance, periodically venting scalding steam from chest cracks. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Barnacle-Shell Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 253. Barnacle-Shell Golem — death — `public/audio/death_barnacle_shell_golem.m4a`

Видов чудовищен глас (death) за Barnacle-Shell Golem (construct): Advances slowly with high physical resistance, periodically venting scalding steam from chest cracks. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Barnacle-Shell Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 254. Sea-Cave Lurker — aggro — `public/audio/mon_aggro_sea_cave_lurker.m4a`

Видов чудовищен глас (aggro) за Sea-Cave Lurker (beast): Clings to wet cavern ceilings above tidal causeways, dropping onto stragglers with paralyzing tentacles. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Sea-Cave Lurker" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 255. Sea-Cave Lurker — hit — `public/audio/mon_hit_sea_cave_lurker.m4a`

Видов чудовищен глас (hit/болка) за Sea-Cave Lurker (beast): Clings to wet cavern ceilings above tidal causeways, dropping onto stragglers with paralyzing tentacles. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Sea-Cave Lurker" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 256. Sea-Cave Lurker — death — `public/audio/death_sea_cave_lurker.m4a`

Видов чудовищен глас (death) за Sea-Cave Lurker (beast): Clings to wet cavern ceilings above tidal causeways, dropping onto stragglers with paralyzing tentacles. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Sea-Cave Lurker" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 257. Oakhaven Turncoat Adept — aggro — `public/audio/mon_aggro_oakhaven_turncoat_adept.m4a`

Видов чудовищен глас (aggro) за Oakhaven Turncoat Adept (humanoid): Channels arcing lightning bolts between metal-armored units and erects static barriers. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Oakhaven Turncoat Adept" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 258. Oakhaven Turncoat Adept — hit — `public/audio/mon_hit_oakhaven_turncoat_adept.m4a`

Видов чудовищен глас (hit/болка) за Oakhaven Turncoat Adept (humanoid): Channels arcing lightning bolts between metal-armored units and erects static barriers. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Oakhaven Turncoat Adept" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 259. Oakhaven Turncoat Adept — death — `public/audio/death_oakhaven_turncoat_adept.m4a`

Видов чудовищен глас (death) за Oakhaven Turncoat Adept (humanoid): Channels arcing lightning bolts between metal-armored units and erects static barriers. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Oakhaven Turncoat Adept" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 260. Wreck-Hull Mimic — aggro — `public/audio/mon_aggro_wreck_hull_mimic.m4a`

Видов чудовищен глас (aggro) за Wreck-Hull Mimic (construct): Disguises itself as a washed-up sea-chest or pitched cargo barrel before snapping shut on looters. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Wreck-Hull Mimic" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 261. Wreck-Hull Mimic — hit — `public/audio/mon_hit_wreck_hull_mimic.m4a`

Видов чудовищен глас (hit/болка) за Wreck-Hull Mimic (construct): Disguises itself as a washed-up sea-chest or pitched cargo barrel before snapping shut on looters. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Wreck-Hull Mimic" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 262. Wreck-Hull Mimic — death — `public/audio/death_wreck_hull_mimic.m4a`

Видов чудовищен глас (death) за Wreck-Hull Mimic (construct): Disguises itself as a washed-up sea-chest or pitched cargo barrel before snapping shut on looters. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Wreck-Hull Mimic" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 263. Brine-Phantom — aggro — `public/audio/mon_aggro_brine_phantom.m4a`

Видов чудовищен глас (aggro) за Brine-Phantom (undead): Floats above deep water ignoring terrain obstacles, chilling targets with ghostly fog-touch. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Brine-Phantom" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 264. Brine-Phantom — hit — `public/audio/mon_hit_brine_phantom.m4a`

Видов чудовищен глас (hit/болка) за Brine-Phantom (undead): Floats above deep water ignoring terrain obstacles, chilling targets with ghostly fog-touch. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Brine-Phantom" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 265. Brine-Phantom — death — `public/audio/death_brine_phantom.m4a`

Видов чудовищен глас (death) за Brine-Phantom (undead): Floats above deep water ignoring terrain obstacles, chilling targets with ghostly fog-touch. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Brine-Phantom" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 266. Fumarole Cinder-Crab — aggro — `public/audio/mon_aggro_fumarole_cinder_crab.m4a`

Видов чудовищен глас (aggro) за Fumarole Cinder-Crab (beast): Scuttles out of steaming basalt vents above Oakhaven, spitting boiling seawater at close range. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Fumarole Cinder-Crab" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 267. Fumarole Cinder-Crab — hit — `public/audio/mon_hit_fumarole_cinder_crab.m4a`

Видов чудовищен глас (hit/болка) за Fumarole Cinder-Crab (beast): Scuttles out of steaming basalt vents above Oakhaven, spitting boiling seawater at close range. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Fumarole Cinder-Crab" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 268. Fumarole Cinder-Crab — death — `public/audio/death_fumarole_cinder_crab.m4a`

Видов чудовищен глас (death) за Fumarole Cinder-Crab (beast): Scuttles out of steaming basalt vents above Oakhaven, spitting boiling seawater at close range. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Fumarole Cinder-Crab" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 269. Black-Fleet Marine — aggro — `public/audio/mon_aggro_black_fleet_marine.m4a`

Видов чудовищен глас (aggro) за Black-Fleet Marine (humanoid): Advances behind copper-plated boarding shields while hurling glass incendiary flasks. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Black-Fleet Marine" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 270. Black-Fleet Marine — hit — `public/audio/mon_hit_black_fleet_marine.m4a`

Видов чудовищен глас (hit/болка) за Black-Fleet Marine (humanoid): Advances behind copper-plated boarding shields while hurling glass incendiary flasks. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Black-Fleet Marine" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 271. Black-Fleet Marine — death — `public/audio/death_black_fleet_marine.m4a`

Видов чудовищен глас (death) за Black-Fleet Marine (humanoid): Advances behind copper-plated boarding shields while hurling glass incendiary flasks. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Black-Fleet Marine" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 272. Siren Buoy-Bell — aggro — `public/audio/mon_aggro_siren_buoy_bell.m4a`

Видов чудовищен глас (aggro) за Siren Buoy-Bell (construct): Tolls a hypnotic maritime chime that pulls nearby units toward deep water hazards. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Siren Buoy-Bell" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 273. Siren Buoy-Bell — hit — `public/audio/mon_hit_siren_buoy_bell.m4a`

Видов чудовищен глас (hit/болка) за Siren Buoy-Bell (construct): Tolls a hypnotic maritime chime that pulls nearby units toward deep water hazards. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Siren Buoy-Bell" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 274. Siren Buoy-Bell — death — `public/audio/death_siren_buoy_bell.m4a`

Видов чудовищен глас (death) за Siren Buoy-Bell (construct): Tolls a hypnotic maritime chime that pulls nearby units toward deep water hazards. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Siren Buoy-Bell" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 275. Gallows-Crow Matriarch — aggro — `public/audio/mon_aggro_gallows_crow_matriarch.m4a`

Видов чудовищен глас (aggro) за Gallows-Crow Matriarch (beast): Circles above Night Orchards, screeching to buff undead minions and peck at blinded foes. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Gallows-Crow Matriarch" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 276. Gallows-Crow Matriarch — hit — `public/audio/mon_hit_gallows_crow_matriarch.m4a`

Видов чудовищен глас (hit/болка) за Gallows-Crow Matriarch (beast): Circles above Night Orchards, screeching to buff undead minions and peck at blinded foes. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Gallows-Crow Matriarch" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 277. Gallows-Crow Matriarch — death — `public/audio/death_gallows_crow_matriarch.m4a`

Видов чудовищен глас (death) за Gallows-Crow Matriarch (beast): Circles above Night Orchards, screeching to buff undead minions and peck at blinded foes. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Gallows-Crow Matriarch" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 278. Floodgate Rust-Hound — aggro — `public/audio/mon_aggro_floodgate_rust_hound.m4a`

Видов чудовищен глас (aggro) за Floodgate Rust-Hound (construct): Sprints along narrow iron catwalks, biting through shields and shredding armor. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Floodgate Rust-Hound" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 279. Floodgate Rust-Hound — hit — `public/audio/mon_hit_floodgate_rust_hound.m4a`

Видов чудовищен глас (hit/болка) за Floodgate Rust-Hound (construct): Sprints along narrow iron catwalks, biting through shields and shredding armor. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Floodgate Rust-Hound" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 280. Floodgate Rust-Hound — death — `public/audio/death_floodgate_rust_hound.m4a`

Видов чудовищен глас (death) за Floodgate Rust-Hound (construct): Sprints along narrow iron catwalks, biting through shields and shredding armor. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Floodgate Rust-Hound" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 281. Tidal Undine-Wraith — aggro — `public/audio/mon_aggro_tidal_undine_wraith.m4a`

Видов чудовищен глас (aggro) за Tidal Undine-Wraith (elemental): Surges forward in a wave of freezing surf that knocks back frontline pikemen. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Tidal Undine-Wraith" (elemental creature), elemental surge burst with crackling energy and airy roar, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 282. Tidal Undine-Wraith — hit — `public/audio/mon_hit_tidal_undine_wraith.m4a`

Видов чудовищен глас (hit/болка) за Tidal Undine-Wraith (elemental): Surges forward in a wave of freezing surf that knocks back frontline pikemen. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Tidal Undine-Wraith" (elemental creature), elemental surge burst with crackling energy and airy roar, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 283. Tidal Undine-Wraith — death — `public/audio/death_tidal_undine_wraith.m4a`

Видов чудовищен глас (death) за Tidal Undine-Wraith (elemental): Surges forward in a wave of freezing surf that knocks back frontline pikemen. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Tidal Undine-Wraith" (elemental creature), elemental surge burst with crackling energy and airy roar, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 284. Catacomb Ghast — aggro — `public/audio/mon_aggro_catacomb_ghast.m4a`

Видов чудовищен глас (aggro) за Catacomb Ghast (undead): Exhales a grave-stench aura that saps stamina regeneration while clawing ferociously. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Catacomb Ghast" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 285. Catacomb Ghast — hit — `public/audio/mon_hit_catacomb_ghast.m4a`

Видов чудовищен глас (hit/болка) за Catacomb Ghast (undead): Exhales a grave-stench aura that saps stamina regeneration while clawing ferociously. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Catacomb Ghast" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 286. Catacomb Ghast — death — `public/audio/death_catacomb_ghast.m4a`

Видов чудовищен глас (death) за Catacomb Ghast (undead): Exhales a grave-stench aura that saps stamina regeneration while clawing ferociously. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Catacomb Ghast" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 287. Slag-Vein Hound — aggro — `public/audio/mon_aggro_slag_vein_hound.m4a`

Видов чудовищен глас (aggro) за Slag-Vein Hound (elemental): Leaps across magma cracks, leaving burning paw-prints and biting with white-hot obsidian fangs. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Slag-Vein Hound" (elemental creature), elemental surge burst with crackling energy and airy roar, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 288. Slag-Vein Hound — hit — `public/audio/mon_hit_slag_vein_hound.m4a`

Видов чудовищен глас (hit/болка) за Slag-Vein Hound (elemental): Leaps across magma cracks, leaving burning paw-prints and biting with white-hot obsidian fangs. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Slag-Vein Hound" (elemental creature), elemental surge burst with crackling energy and airy roar, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 289. Slag-Vein Hound — death — `public/audio/death_slag_vein_hound.m4a`

Видов чудовищен глас (death) за Slag-Vein Hound (elemental): Leaps across magma cracks, leaving burning paw-prints and biting with white-hot obsidian fangs. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Slag-Vein Hound" (elemental creature), elemental surge burst with crackling energy and airy roar, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 290. Ember-Court Inquisitor — aggro — `public/audio/mon_aggro_ember_court_inquisitor.m4a`

Видов чудовищен глас (aggro) за Ember-Court Inquisitor (humanoid): Brands targets with searing runes that detonate if the victim casts a spell within four seconds. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Ember-Court Inquisitor" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 291. Ember-Court Inquisitor — hit — `public/audio/mon_hit_ember_court_inquisitor.m4a`

Видов чудовищен глас (hit/болка) за Ember-Court Inquisitor (humanoid): Brands targets with searing runes that detonate if the victim casts a spell within four seconds. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Ember-Court Inquisitor" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 292. Ember-Court Inquisitor — death — `public/audio/death_ember_court_inquisitor.m4a`

Видов чудовищен глас (death) за Ember-Court Inquisitor (humanoid): Brands targets with searing runes that detonate if the victim casts a spell within four seconds. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Ember-Court Inquisitor" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 293. Obsidian Gargoyle — aggro — `public/audio/mon_aggro_obsidian_gargoyle.m4a`

Видов чудовищен глас (aggro) за Obsidian Gargoyle (construct): Perches motionless on basalt battlements until enemies pass, then dives with razor-sharp wings. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Obsidian Gargoyle" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 294. Obsidian Gargoyle — hit — `public/audio/mon_hit_obsidian_gargoyle.m4a`

Видов чудовищен глас (hit/болка) за Obsidian Gargoyle (construct): Perches motionless on basalt battlements until enemies pass, then dives with razor-sharp wings. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Obsidian Gargoyle" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 295. Obsidian Gargoyle — death — `public/audio/death_obsidian_gargoyle.m4a`

Видов чудовищен глас (death) за Obsidian Gargoyle (construct): Perches motionless on basalt battlements until enemies pass, then dives with razor-sharp wings. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Obsidian Gargoyle" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 296. Caldera Ash-Wraith — aggro — `public/audio/mon_aggro_caldera_ash_wraith.m4a`

Видов чудовищен глас (aggro) за Caldera Ash-Wraith (undead): Reforms from drifting cinders unless slain with cold or astral magic, choking lungs with soot. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Caldera Ash-Wraith" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 297. Caldera Ash-Wraith — hit — `public/audio/mon_hit_caldera_ash_wraith.m4a`

Видов чудовищен глас (hit/болка) за Caldera Ash-Wraith (undead): Reforms from drifting cinders unless slain with cold or astral magic, choking lungs with soot. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Caldera Ash-Wraith" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 298. Caldera Ash-Wraith — death — `public/audio/death_caldera_ash_wraith.m4a`

Видов чудовищен глас (death) за Caldera Ash-Wraith (undead): Reforms from drifting cinders unless slain with cold or astral magic, choking lungs with soot. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Caldera Ash-Wraith" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 299. Magnetic Iron-Golem — aggro — `public/audio/mon_aggro_magnetic_iron_golem.m4a`

Видов чудовищен глас (aggro) за Magnetic Iron-Golem (construct): Pulls metal-armored warriors inward every few seconds while slamming the ground with lodestone fists. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Magnetic Iron-Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 300. Magnetic Iron-Golem — hit — `public/audio/mon_hit_magnetic_iron_golem.m4a`

Видов чудовищен глас (hit/болка) за Magnetic Iron-Golem (construct): Pulls metal-armored warriors inward every few seconds while slamming the ground with lodestone fists. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Magnetic Iron-Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 301. Magnetic Iron-Golem — death — `public/audio/death_magnetic_iron_golem.m4a`

Видов чудовищен глас (death) за Magnetic Iron-Golem (construct): Pulls metal-armored warriors inward every few seconds while slamming the ground with lodestone fists. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Magnetic Iron-Golem" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 302. Cinder-Vanguard Halberdier — aggro — `public/audio/mon_aggro_cinder_vanguard_halberdier.m4a`

Видов чудовищен глас (aggro) за Cinder-Vanguard Halberdier (humanoid): Holds narrow obsidian bridges in tight formation, hooking shields and thrusting with burning polearms. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Cinder-Vanguard Halberdier" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 303. Cinder-Vanguard Halberdier — hit — `public/audio/mon_hit_cinder_vanguard_halberdier.m4a`

Видов чудовищен глас (hit/болка) за Cinder-Vanguard Halberdier (humanoid): Holds narrow obsidian bridges in tight formation, hooking shields and thrusting with burning polearms. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Cinder-Vanguard Halberdier" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 304. Cinder-Vanguard Halberdier — death — `public/audio/death_cinder_vanguard_halberdier.m4a`

Видов чудовищен глас (death) за Cinder-Vanguard Halberdier (humanoid): Holds narrow obsidian bridges in tight formation, hooking shields and thrusting with burning polearms. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Cinder-Vanguard Halberdier" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 305. Fissure Wyvern — aggro — `public/audio/mon_aggro_fissure_wyvern.m4a`

Видов чудовищен глас (aggro) за Fissure Wyvern (beast): Straifes battlements with toxic sulfur-spit and lashes tails tipped with glowing slag-barbs. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Fissure Wyvern" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 306. Fissure Wyvern — hit — `public/audio/mon_hit_fissure_wyvern.m4a`

Видов чудовищен глас (hit/болка) за Fissure Wyvern (beast): Straifes battlements with toxic sulfur-spit and lashes tails tipped with glowing slag-barbs. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Fissure Wyvern" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 307. Fissure Wyvern — death — `public/audio/death_fissure_wyvern.m4a`

Видов чудовищен глас (death) за Fissure Wyvern (beast): Straifes battlements with toxic sulfur-spit and lashes tails tipped with glowing slag-barbs. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Fissure Wyvern" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 308. Penitent Flagellant — aggro — `public/audio/mon_aggro_penitent_flagellant.m4a`

Видов чудовищен глас (aggro) за Penitent Flagellant (humanoid): Charges recklessly swinging red-hot censer chains, growing faster and deadlier as its health drops. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Penitent Flagellant" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 309. Penitent Flagellant — hit — `public/audio/mon_hit_penitent_flagellant.m4a`

Видов чудовищен глас (hit/болка) за Penitent Flagellant (humanoid): Charges recklessly swinging red-hot censer chains, growing faster and deadlier as its health drops. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Penitent Flagellant" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 310. Penitent Flagellant — death — `public/audio/death_penitent_flagellant.m4a`

Видов чудовищен глас (death) за Penitent Flagellant (humanoid): Charges recklessly swinging red-hot censer chains, growing faster and deadlier as its health drops. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Penitent Flagellant" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 311. Void-Rift Stalker — aggro — `public/audio/mon_aggro_void_rift_stalker.m4a`

Видов чудовищен глас (aggro) за Void-Rift Stalker (astral): Teleports behind backline casters from shimmering air-cracks, slashing with silver-edged claws. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Void-Rift Stalker" (astral creature), uncanny astral wail with reverse-echo shimmer, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 312. Void-Rift Stalker — hit — `public/audio/mon_hit_void_rift_stalker.m4a`

Видов чудовищен глас (hit/болка) за Void-Rift Stalker (astral): Teleports behind backline casters from shimmering air-cracks, slashing with silver-edged claws. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Void-Rift Stalker" (astral creature), uncanny astral wail with reverse-echo shimmer, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 313. Void-Rift Stalker — death — `public/audio/death_void_rift_stalker.m4a`

Видов чудовищен глас (death) за Void-Rift Stalker (astral): Teleports behind backline casters from shimmering air-cracks, slashing with silver-edged claws. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Void-Rift Stalker" (astral creature), uncanny astral wail with reverse-echo shimmer, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 314. Magma-Slug Behemoth — aggro — `public/audio/mon_aggro_magma_slug_behemoth.m4a`

Видов чудовищен глас (aggro) за Magma-Slug Behemoth (beast): Crawls slowly across basalt bridges, leaving wide trails of molten slag that block infantry advances. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Magma-Slug Behemoth" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 315. Magma-Slug Behemoth — hit — `public/audio/mon_hit_magma_slug_behemoth.m4a`

Видов чудовищен глас (hit/болка) за Magma-Slug Behemoth (beast): Crawls slowly across basalt bridges, leaving wide trails of molten slag that block infantry advances. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Magma-Slug Behemoth" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 316. Magma-Slug Behemoth — death — `public/audio/death_magma_slug_behemoth.m4a`

Видов чудовищен глас (death) за Magma-Slug Behemoth (beast): Crawls slowly across basalt bridges, leaving wide trails of molten slag that block infantry advances. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Magma-Slug Behemoth" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 317. Threshold Sentinel — aggro — `public/audio/mon_aggro_threshold_sentinel.m4a`

Видов чудовищен глас (aggro) за Threshold Sentinel (construct): Projects a rotating arcane shield that reflects frontal projectiles while firing astral beams. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Threshold Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 318. Threshold Sentinel — hit — `public/audio/mon_hit_threshold_sentinel.m4a`

Видов чудовищен глас (hit/болка) за Threshold Sentinel (construct): Projects a rotating arcane shield that reflects frontal projectiles while firing astral beams. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Threshold Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 319. Threshold Sentinel — death — `public/audio/death_threshold_sentinel.m4a`

Видов чудовищен глас (death) за Threshold Sentinel (construct): Projects a rotating arcane shield that reflects frontal projectiles while firing astral beams. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Threshold Sentinel" (construct creature), grinding stone-and-metal groan with hollow resonance, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 320. Soot-Lung Leech — aggro — `public/audio/mon_aggro_soot_lung_leech.m4a`

Видов чудовищен глас (aggro) за Soot-Lung Leech (vermin): Drops from ash-choked rafters onto distracted archers, draining mana and inflicting coughing stuns. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Soot-Lung Leech" (vermin creature), clicking chittering insectoid skitter with thin hiss, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 321. Soot-Lung Leech — hit — `public/audio/mon_hit_soot_lung_leech.m4a`

Видов чудовищен глас (hit/болка) за Soot-Lung Leech (vermin): Drops from ash-choked rafters onto distracted archers, draining mana and inflicting coughing stuns. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Soot-Lung Leech" (vermin creature), clicking chittering insectoid skitter with thin hiss, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 322. Soot-Lung Leech — death — `public/audio/death_soot_lung_leech.m4a`

Видов чудовищен глас (death) за Soot-Lung Leech (vermin): Drops from ash-choked rafters onto distracted archers, draining mana and inflicting coughing stuns. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Soot-Lung Leech" (vermin creature), clicking chittering insectoid skitter with thin hiss, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 323. Balefire Pyromancer — aggro — `public/audio/mon_aggro_balefire_pyromancer.m4a`

Видов чудовищен глас (aggro) за Balefire Pyromancer (humanoid): Calls down delayed pillars of white caldera flame on clustered companies while shielded by ember-wards. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Balefire Pyromancer" (humanoid creature), harsh humanoid monster cry with guttural grit, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 324. Balefire Pyromancer — hit — `public/audio/mon_hit_balefire_pyromancer.m4a`

Видов чудовищен глас (hit/болка) за Balefire Pyromancer (humanoid): Calls down delayed pillars of white caldera flame on clustered companies while shielded by ember-wards. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Balefire Pyromancer" (humanoid creature), harsh humanoid monster cry with guttural grit, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 325. Balefire Pyromancer — death — `public/audio/death_balefire_pyromancer.m4a`

Видов чудовищен глас (death) за Balefire Pyromancer (humanoid): Calls down delayed pillars of white caldera flame on clustered companies while shielded by ember-wards. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Balefire Pyromancer" (humanoid creature), harsh humanoid monster cry with guttural grit, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 326. Anchor-Chain Specter — aggro — `public/audio/mon_aggro_anchor_chain_specter.m4a`

Видов чудовищен глас (aggro) за Anchor-Chain Specter (undead): Tethers itself to a party member, transferring half of all damage it takes to the bound victim. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Anchor-Chain Specter" (undead creature), dry hollow undead moan with rattling breath, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 327. Anchor-Chain Specter — hit — `public/audio/mon_hit_anchor_chain_specter.m4a`

Видов чудовищен глас (hit/болка) за Anchor-Chain Specter (undead): Tethers itself to a party member, transferring half of all damage it takes to the bound victim. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Anchor-Chain Specter" (undead creature), dry hollow undead moan with rattling breath, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 328. Anchor-Chain Specter — death — `public/audio/death_anchor_chain_specter.m4a`

Видов чудовищен глас (death) за Anchor-Chain Specter (undead): Tethers itself to a party member, transferring half of all damage it takes to the bound victim. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Anchor-Chain Specter" (undead creature), dry hollow undead moan with rattling breath, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

### 329. Redglass Hatchling — aggro — `public/audio/mon_aggro_redglass_hatchling.m4a`

Видов чудовищен глас (aggro) за Redglass Hatchling (beast): Darts swiftly in packs around elder drakes, snapping with molten-glass jaws that inflict heavy bleed. В момента по-голямата част от видовете ползват семейния fallback (`mon_aggro_<family>`). Формат: .m4a/.ogg, 0.6–1.5 s, mono. Свързване: `getMonsterAggroSfx`/family mapping в `src/audio-catalog.ts`.

**Prompt:**
```text
short aggro monster voice for a "Redglass Hatchling" (beast creature), feral animal growl with wet snarl and throaty rasp, menacing rising bark, 0.9s, mono, 48kHz, dark fantasy game SFX, clean start and tail
```

### 330. Redglass Hatchling — hit — `public/audio/mon_hit_redglass_hatchling.m4a`

Видов чудовищен глас (hit/болка) за Redglass Hatchling (beast): Darts swiftly in packs around elder drakes, snapping with molten-glass jaws that inflict heavy bleed. Формат: .m4a/.ogg, 0.25–0.8 s, mono. Свързване: `getMonsterHitSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
short pained hit grunt for a "Redglass Hatchling" (beast creature), feral animal growl with wet snarl and throaty rasp, sharp cut-off yelp, 0.4s, mono, 48kHz, game SFX
```

### 331. Redglass Hatchling — death — `public/audio/death_redglass_hatchling.m4a`

Видов чудовищен глас (death) за Redglass Hatchling (beast): Darts swiftly in packs around elder drakes, snapping with molten-glass jaws that inflict heavy bleed. Формат: .m4a/.ogg, 0.8–2 s, mono. Свързване: `getMonsterDeathSfx` в `src/audio-catalog.ts`.

**Prompt:**
```text
death cry for a "Redglass Hatchling" (beast creature), feral animal growl with wet snarl and throaty rasp, descending gurgle fading into a final wheeze, 1.3s, mono, 48kHz, dark fantasy game SFX
```

---

## 3.3 Различни замахи за оръжия — 5

В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono. Свързване: `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

### 332. swing_axe_2 — `public/audio/swing_axe_2.m4a`

Липсващ вариант замах за оръжие (леко/бързо замах с брадва). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
fast light axe swing whoosh with a short metallic air-slice, 0.4s, mono, 48kHz, crisp dark fantasy melee game SFX, no music
```

### 333. swing_blunt_1 — `public/audio/swing_blunt_1.m4a`

Липсващ вариант замах за оръжие (тежък замах с тъпо оръжие). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
heavy blunt weapon swing whoosh, broad low air sweep with a faint wooden creak, 0.5s, mono, 48kHz, crisp dark fantasy melee game SFX, no music
```

### 334. swing_blunt_2 — `public/audio/swing_blunt_2.m4a`

Липсващ вариант замах за оръжие (втори вариант тежък тъп замах). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
second heavier blunt swing whoosh, slower wind-up and weighty push of air, 0.5s, mono, 48kHz, crisp dark fantasy melee game SFX, no music
```

### 335. swing_mace_1 — `public/audio/swing_mace_1.m4a`

Липсващ вариант замах за оръжие (замах с боздуган). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
mace swing whoosh with a whistling head and subtle chain-rattle edge, 0.5s, mono, 48kHz, crisp dark fantasy melee game SFX, no music
```

### 336. swing_hammer_1 — `public/audio/swing_hammer_1.m4a`

Липсващ вариант замах за оръжие (замах с чук). В `WEAPON_SWINGS` (`src/audiologic.ts`) axe/blunt/mace/hammer споделят `swing_axe_1`. Формат: .m4a/.ogg, 0.25–0.6 s, mono, 44.1/48 kHz. Свързване: добави id в `WEAPON_SWINGS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
warhammer swing whoosh, thick dense air cut with a low end thump, 0.5s, mono, 48kHz, crisp dark fantasy melee game SFX, no music
```

---

## 3.4 Удари mace/hammer/bow/dagger — 8

В `WEAPON_HITS`: mace/hammer → `hit_blunt_*`, bow/arrow → `hit_pierce_*`, dagger → `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: `WEAPON_HITS`/`CORE_SFX_SET` + `npm run manifest`.

### 337. hit_mace_1 — `public/audio/hit_mace_1.m4a`

Липсващ вариант удар (удар с боздуган). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
heavy mace crush impact, dull metal crunch with a short bone crack, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 338. hit_mace_2 — `public/audio/hit_mace_2.m4a`

Липсващ вариант удар (втори удар с боздуган). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
mace glancing blow, ringing steel dent with softer thud, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 339. hit_hammer_1 — `public/audio/hit_hammer_1.m4a`

Липсващ вариант удар (удар с чук). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
warhammer hammering impact, deep metallic clang and wood-splinter bite, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 340. hit_hammer_2 — `public/audio/hit_hammer_2.m4a`

Липсващ вариант удар (втори удар с чук). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
hammer crushing hit, compressed low boom with a ringing rivet, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 341. hit_bow_1 — `public/audio/hit_bow_1.m4a`

Липсващ вариант удар (попадание на стрела). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
arrow piercing flesh and leather, short woody thwack with a sharp hiss, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 342. hit_bow_2 — `public/audio/hit_bow_2.m4a`

Липсващ вариант удар (второ попадание на стрела). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
arrow striking a shield/plate, crisp metallic ping with splintering wood, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 343. hit_dagger_2 — `public/audio/hit_dagger_2.m4a`

Липсващ вариант удар (втори удар с кама). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
quick dagger stab, wet short puncture and leather tear, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

### 344. hit_dagger_3 — `public/audio/hit_dagger_3.m4a`

Липсващ вариант удар (трети удар с кама). В `WEAPON_HITS` (`src/audiologic.ts`) mace/hammer ползват `hit_blunt_*`, bow/arrow — `hit_pierce_*`, dagger — `hit_pierce`. Формат: .m4a/.ogg, 0.15–0.5 s, mono. Свързване: id в `WEAPON_HITS`/`CORE_SFX_SET` при нужда + `npm run manifest`.

**Prompt:**
```text
dagger glancing slash, sharp airy rip with thin metallic scrape, 0.35s, mono, 48kHz, punchy dark fantasy combat game SFX, tight transient, no reverb
```

---

## 4. Ефекти / VFX — 36 умения без bespoke VFX (P2)

Има 18 bespoke spell ефекта (144 кадъра, `public/vfx/spells.json` + `spells.png`) и 16 static VFX. Уменията тук ползват общ school projectile/impact. Спец: 8-кадров sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: `public/vfx/spells.{json,png}` + mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

### 345. Shield Bash — `public/vfx/spells/shield_bash.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Shield Bash (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a round shield slamming forward, golden impact ring and dust burst, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 346. Cleave Arc — `public/vfx/spells/cleave_arc.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Cleave Arc (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a wide crescent steel slash arc with ember sparks and dust, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 347. Hamstring Cut — `public/vfx/spells/hamstring_cut.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Hamstring Cut (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a low curved blade slash sweeping at leg height with a red-gold trail, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 348. Sunder Plate — `public/vfx/spells/sunder_plate.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Sunder Plate (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a breastplate cracking apart with flying rivets and orange fracture lines, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 349. Grit Through Pain — `public/vfx/spells/grit_through_pain.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Grit Through Pain (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a blue-green restorative pulse with droplets rising and a clenched resolve glyph, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 350. Whirlwind Maul — `public/vfx/spells/whirlwind_maul.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Whirlwind Maul (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a spinning cyclone of dust around a heavy maul head with debris, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 351. Executioner's Blow — `public/vfx/spells/executioner_s_blow.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Executioner's Blow (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a heavy overhead axe drop with a dark impact cross and dust shockwave, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 352. Bodkin Shot — `public/vfx/spells/bodkin_shot.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Bodkin Shot (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a bodkin arrow piercing forward with a sharp white-gold puncture line, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 353. Volley of Reeds — `public/vfx/spells/volley_of_reeds.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Volley of Reeds (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a fan of reed arrows streaking down with green-gold trails, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 354. Heartseeker — `public/vfx/spells/heartseeker.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Heartseeker (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a glowing arrow homing into a crimson heart pulse with spark burst, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 355. Cinder Lance — `public/vfx/spells/cinder_lance.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Cinder Lance (школа fire); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a long spear of embers thrusting forward with trailing sparks, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 356. Brine Frost — `public/vfx/spells/brine_frost.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Brine Frost (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a wave of salt-crusted ice crystals bursting from the ground, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 357. Peat-Gas Blast — `public/vfx/spells/peat_gas_blast.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Peat-Gas Blast (школа fire); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a green-orange gas pocket igniting into a rolling fireball, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 358. Siphon Ley — `public/vfx/spells/siphon_ley.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Siphon Ley (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a swirling ley-line thread pulled into a glowing violet star core, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 359. Vitrify — `public/vfx/spells/vitrify.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Vitrify (школа fire); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, flame turning into radiant glass shards bursting outward, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 360. Marrow Dart — `public/vfx/spells/marrow_dart.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Marrow Dart (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a bone needle dart streaking forward with violet-green necrotic trail, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 361. Grave Chill — `public/vfx/spells/grave_chill.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Grave Chill (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a frosty mist rising from a grave mound with blue snowflakes, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 362. Healing Rain — `public/vfx/spells/healing_rain.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Healing Rain (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, soft luminous raindrops falling through a pale blue healing ring, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 363. Chain Frost — `public/vfx/spells/chain_frost.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Chain Frost (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, icy frost bolts arcing between targets in a chain with crystal shards, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 364. Lightning — `public/vfx/spells/lightning.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Lightning (школа air); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a jagged white-yellow lightning bolt striking down with crackling forks, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 365. Haste — `public/vfx/spells/haste.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Haste (школа air); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a wind-winged hourglass aura with accelerating blue-white speed lines, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 366. Gale — `public/vfx/spells/gale.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Gale (школа air); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a swirling green-white wind vortex pushing dust and leaves outward, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 367. Wind Ward — `public/vfx/spells/wind_ward.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Wind Ward (школа air); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a transparent circular barrier of rotating wind rings deflecting sparks, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 368. Rock Throw — `public/vfx/spells/rock_throw.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Rock Throw (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a hurled boulder with dust trail smashing into the ground, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 369. Stone Curse — `public/vfx/spells/stone_curse.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Stone Curse (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a target turning to cracking grey stone with dark earth runes, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 370. Stone Skin — `public/vfx/spells/stone_skin.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Stone Skin (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, granite plates assembling around the caster with dust puffs and amber rune glow, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 371. Poison Cloud — `public/vfx/spells/poison_cloud.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Poison Cloud (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a billowing green-violet toxic cloud with bubbling blisters, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 372. Quake — `public/vfx/spells/quake.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Quake (школа earth); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, ground fissures splitting open with amber cracks, dust and rolling stones, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 373. Blessing — `public/vfx/spells/blessing.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Blessing (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a warm golden sunburst descending with soft rising motes, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 374. Weaken — `public/vfx/spells/weaken.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Weaken (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a target slumping under a cracking violet downward aura with dimming light, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 375. Resurrect — `public/vfx/spells/resurrect.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Resurrect (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a radiant golden pillar rising from a fallen ally with rising ash motes, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 376. Corpse Burst — `public/vfx/spells/corpse_burst.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Corpse Burst (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a corpse exploding in violet-green necrotic wisps and bone fragments, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 377. Meditation — `public/vfx/spells/meditation.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Meditation (школа astral); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a calm glowing lotus-like rune circle with floating blue motes, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 378. Inferno — `public/vfx/spells/inferno.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Inferno (школа fire); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a roaring circular wall of fire with rising black smoke and embers, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 379. Blizzard — `public/vfx/spells/blizzard.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Blizzard (школа water); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a howling snowstorm vortex with ice shards and pale blue frost streaks, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

### 380. Thunderstorm — `public/vfx/spells/thunderstorm.png (8-кадров sheet 8×64×64 в 512×512)`

Няма bespoke VFX за умение Thunderstorm (школа air); в момента ползва общ school projectile/impact. P2. Спец: 8-кадров хоризонтален/вертикален sprite sheet 512×512 (64×64 клетка), прозрачен фон, additive-safe, ярък core + тъмен rim. Свързване: нов запис в `public/vfx/spells.json` + atlas `spells.png` (144 кадъра) и mapping в `src/fx/spell-vfx.ts` / `src/render/spell-vfx-layer.ts`.

**Prompt:**
```text
2D game spell VFX sprite sheet, 8 frames in a row, each cell 64x64 on a 512x512 transparent PNG, a dark storm cloud dropping multiple violet-yellow lightning bolts, bright glowing core with dark rim, additive-safe, crisp silhouettes, dark fantasy, no text
```

---

## 5.1 Unique оръжия без собствен paperdoll слой (P0/P1) — 3

Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината, grip в дланта; 8 тела × (`--arm.png`, `--front.png`, combined `<slug>.png`); mapping в `src/doll-layers.json` (z: arm 15/41, front 60, gloves 65); anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.

### 381. Voss's Marrow-Needle — `public/townart/doll-anchored/{m,f}/vosss-marrow-needle--arm.png + --front.png + vosss-marrow-needle.png`

Уникатно оръжие без собствен doll слой в `src/doll-layers.json` (липсва ключ). Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината на тялото, grip в дланта; по един set за 8-те тела (`warrior/mage/archer/necromancer` × m/f) + mapping в `src/doll-layers.json` (arm z=15/41, front z=60, gloves z=65), anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a long bone-thin needle rapier carved from yellowed marrow with a needle point and wrapped sinew grip, full weapon drawn upright with the grip anchored at the lower-middle of the canvas, left arm layer + front layer separated, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no character body, no text
```

### 382. Horn of the Broken Ford — `public/townart/doll-anchored/{m,f}/horn-of-the-broken-ford--arm.png + --front.png + horn-of-the-broken-ford.png`

Уникатно оръжие без собствен doll слой в `src/doll-layers.json` (липсва ключ). Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината на тялото, grip в дланта; по един set за 8-те тела (`warrior/mage/archer/necromancer` × m/f) + mapping в `src/doll-layers.json` (arm z=15/41, front z=60, gloves z=65), anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a curved war-horn made from a river-beast tusk bound in rusted iron and ford-reed cord, full weapon drawn upright with the grip anchored at the lower-middle of the canvas, left arm layer + front layer separated, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no character body, no text
```

### 383. Ashbrook Breaker — `public/townart/doll-anchored/{m,f}/ashbrook-breaker--arm.png + --front.png + ashbrook-breaker.png`

Уникатно оръжие без собствен doll слой в `src/doll-layers.json` (липсва ключ). Canvas 597×800 RGBA PNG, прозрачен фон (генерирай на #FF00FF), мащаб melee ~35–50% от височината на тялото, grip в дланта; по един set за 8-те тела (`warrior/mage/archer/necromancer` × m/f) + mapping в `src/doll-layers.json` (arm z=15/41, front z=60, gloves z=65), anchor по `docs/PAPERDOLL-ANCHOR-CONTRACT.md`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a brutal two-handed siege maul of charred ash timber and cracked gate-iron, ash-grey stone head, full weapon drawn upright with the grip anchored at the lower-middle of the canvas, left arm layer + front layer separated, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no character body, no text
```

---

## 5.2 Базови оръжия с generic модели — 6 типа

Q29b покри лъковете/арбалетите (33 ключа × 8 тела). За меч/брадва/маса/кама/копие/пръчка: по 1 базов модел на тип (не на предмет), за 8-те тела в `public/townart/doll-anchored/{m,f}/`, mapping в `src/doll-layers.json`.

### 384. Base sword — `public/townart/doll-anchored/{m,f}/weapon--base-sword--arm.png + --front.png + weapon--base-sword.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a plain but well-made single-handed army sword with a crossguard and wrapped leather grip, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

### 385. Base axe — `public/townart/doll-anchored/{m,f}/weapon--base-axe--arm.png + --front.png + weapon--base-axe.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a plain woodcutter-style battle axe with a bearded iron head and birch haft, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

### 386. Base mace — `public/townart/doll-anchored/{m,f}/weapon--base-mace--arm.png + --front.png + weapon--base-mace.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a simple flanged iron mace on an oak shaft with a leather-wrapped grip, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

### 387. Base dagger — `public/townart/doll-anchored/{m,f}/weapon--base-dagger--arm.png + --front.png + weapon--base-dagger.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a short workmanlike stiletto dagger with a guardless grip and narrow blade, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

### 388. Base spear — `public/townart/doll-anchored/{m,f}/weapon--base-spear--arm.png + --front.png + weapon--base-spear.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a straight ash-wood infantry spear with a leaf-shaped iron head and leather wrap, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

### 389. Base staff — `public/townart/doll-anchored/{m,f}/weapon--base-staff--arm.png + --front.png + weapon--base-staff.png`

Базов тип оръжие с generic модел (по ARTL-AUDIT §3; покрити са само лъковете/арбалетите по Q29b). Един базов модел на тип (не на предмет), за 8-те тела. Canvas 597×800 RGBA, grip в дланта, прозрачен/магента фон, mapping в `src/doll-layers.json` (z arm 15/41, front 60).

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a plain gnarled ash-wood wizard staff with a wrapped grip and iron-shod foot, weapon drawn upright with the grip anchored in the hand position, separate arm and front layers, hand-painted, dark outline, isolated on solid magenta #FF00FF background, no body, no text
```

---

## 5.3 P0 — 42 melee оръжия без anchored Dual-Z слоеве (336 item×тяло)

В момента legacy `doll-new` hanging спрайтове. За всяко оръжие: 8 тела × (`<slug>--arm.png`, `<slug>--front.png`, combined `<slug>.png`, cutout/eraser при нужда) в `public/townart/doll-anchored/{m,f}/`; blend с anchor ръка (handL/handR), grip ≥ 50 px в hand rect, мащаб 140–660 px; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

### 390. Rusty Sword (weapon) — `public/townart/doll-anchored/{m,f}/rusty-sword--arm.png + --front.png + rusty-sword.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a pitted rust-eaten arming sword with a notched blade and fraying leather grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 391. Iron Sword (weapon) — `public/townart/doll-anchored/{m,f}/iron-sword--arm.png + --front.png + iron-sword.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a reliable plain iron broadsword with a simple crossguard and iron pommel, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 392. Steel Sword (weapon) — `public/townart/doll-anchored/{m,f}/steel-sword--arm.png + --front.png + steel-sword.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a well-balanced polished steel longsword with a fuller and steel wheel pommel, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 393. Knight Sword (weapon) — `public/townart/doll-anchored/{m,f}/knight-sword--arm.png + --front.png + knight-sword.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a noble knightly sword with an ornate brass crossguard and blue leather grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 394. Thorn Blade (weapon) — `public/townart/doll-anchored/{m,f}/thorn-blade--arm.png + --front.png + thorn-blade.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a jagged blade shaped from a black briar-thorn with bark-like guard and pale green sap sheen, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 395. Two-Handed Claymore (weapon) — `public/townart/doll-anchored/{m,f}/two-handed-claymore--arm.png + --front.png + two-handed-claymore.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a tall two-handed claymore with a downward-angled quatrefoil guard and long wrapped grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 396. Bastard Greatsword (weapon) — `public/townart/doll-anchored/{m,f}/bastard-greatsword--arm.png + --front.png + bastard-greatsword.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a hand-and-a-half bastard sword with a strapped forward grip and heavy steel pommel, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 397. Flamberge (weapon) — `public/townart/doll-anchored/{m,f}/flamberge--arm.png + --front.png + flamberge.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a wavy-bladed flamberge greatsword with rippling flame-shaped edges and wide guard, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 398. Executioner Blade (weapon) — `public/townart/doll-anchored/{m,f}/executioner-blade--arm.png + --front.png + executioner-blade.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a wide cleaver-like executioner's sword with a blunt-tipped heavy blade and worn binding, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 399. Dreadnought Zweihander (weapon) — `public/townart/doll-anchored/{m,f}/dreadnought-zweihander--arm.png + --front.png + dreadnought-zweihander.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a massive zweihander with oversized parrying hooks and blackened riveted steel, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 400. Ember-Weaver's Focus (weapon) — `public/townart/doll-anchored/{m,f}/ember-weavers-focus--arm.png + --front.png + ember-weavers-focus.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a slender ritual sword-wand with ember-orange glowing runes along the blade and charcoal grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 401. Boreal Frost-Weaver's Wand (weapon) — `public/townart/doll-anchored/{m,f}/boreal-frost-weavers-wand--arm.png + --front.png + boreal-frost-weavers-wand.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a pale frost-crystal wand shaped like a long icicle blade with silver frost filigree, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 402. Astral Sovereign's Spire (weapon) — `public/townart/doll-anchored/{m,f}/astral-sovereigns-spire--arm.png + --front.png + astral-sovereigns-spire.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a tall violet-black spire staff with golden astral star rings and amethyst tip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 403. Zephyr-Bough of the Tempest (weapon) — `public/townart/doll-anchored/{m,f}/zephyr-bough-of-the-tempest--arm.png + --front.png + zephyr-bough-of-the-tempest.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a curved storm-bough wand of pale wind-bleached wood with tiny brass lightning vanes, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 404. Colossus of the Fallen Dynasty (weapon) — `public/townart/doll-anchored/{m,f}/colossus-of-the-fallen-dynasty--arm.png + --front.png + colossus-of-the-fallen-dynasty.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a colossal ancient stone-and-bronze great sword etched with fallen-dynasty sigils, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 405. Glacial Shard of the First Frost (weapon) — `public/townart/doll-anchored/{m,f}/glacial-shard-of-the-first-frost--arm.png + --front.png + glacial-shard-of-the-first-frost.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a long blade of ancient blue glacial ice held in a silver frost-wrought hilt, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 406. Caduceus of the Dawn-Bearer (weapon) — `public/townart/doll-anchored/{m,f}/caduceus-of-the-dawn-bearer--arm.png + --front.png + caduceus-of-the-dawn-bearer.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a tall golden staff-wand with twin serpents and a small radiant dawn-disc finial, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 407. Blood-Drinker's Crescent (weapon) — `public/townart/doll-anchored/{m,f}/blood-drinkers-crescent--arm.png + --front.png + blood-drinkers-crescent.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a crescent-hooked ritual blade of dark blood-steel with a red-wrapped grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 408. Pyre-Branch of the Ash-Witch (weapon) — `public/townart/doll-anchored/{m,f}/pyre-branch-of-the-ash-witch--arm.png + --front.png + pyre-branch-of-the-ash-witch.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a blackened branch-wand with glowing ash-orange embers at its forked tip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 409. Scepter of the Howling Void (weapon) — `public/townart/doll-anchored/{m,f}/scepter-of-the-howling-void--arm.png + --front.png + scepter-of-the-howling-void.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a dark violet scepter with a hollow void-ring finial and howling silver runes, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 410. Woodcutter Handaxe (weapon-axe) — `public/townart/doll-anchored/{m,f}/woodcutter-handaxe--arm.png + --front.png + woodcutter-handaxe.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a compact woodcutter handaxe with a dented iron head and birch haft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 411. Bearded Battleaxe (weapon-axe) — `public/townart/doll-anchored/{m,f}/bearded-battleaxe--arm.png + --front.png + bearded-battleaxe.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a bearded battleaxe with a long hooked lower edge and leather-bound oak haft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 412. Tempered War Axe (weapon-axe) — `public/townart/doll-anchored/{m,f}/tempered-war-axe--arm.png + --front.png + tempered-war-axe.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a war axe with a dark tempered steel head, reinforced cheek and iron langets, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 413. Crescent Broadaxe (weapon-axe) — `public/townart/doll-anchored/{m,f}/crescent-broadaxe--arm.png + --front.png + crescent-broadaxe.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a wide crescent-bladed broadaxe with a polished gleaming edge and long haft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 414. Berserker Decapitator (weapon-axe) — `public/townart/doll-anchored/{m,f}/berserker-decapitator--arm.png + --front.png + berserker-decapitator.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a huge double-bit berserker axe with jagged edges and red cloth wrappings, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 415. Redmarsh Reaver's Cleaver (weapon-axe) — `public/townart/doll-anchored/{m,f}/redmarsh-reavers-cleaver--arm.png + --front.png + redmarsh-reavers-cleaver.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a rusted bog-iron cleaver-axe with rope-bound haft and red marsh cloth scraps, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 416. Cleaver of the Bog Troll (weapon-axe) — `public/townart/doll-anchored/{m,f}/cleaver-of-the-bog-troll--arm.png + --front.png + cleaver-of-the-bog-troll.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a crude huge cleaver hacked from green-black bog iron with a troll-tooth charm, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 417. Spiked Cudgel (weapon-mace) — `public/townart/doll-anchored/{m,f}/spiked-cudgel--arm.png + --front.png + spiked-cudgel.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a short heavy spiked cudgel of ironwood with a crude studded iron head, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 418. Flanged Mace (weapon-mace) — `public/townart/doll-anchored/{m,f}/flanged-mace--arm.png + --front.png + flanged-mace.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a steel flanged mace with four raised flanges and a grip-wrapped shaft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 419. Heavy Morningstar (weapon-mace) — `public/townart/doll-anchored/{m,f}/heavy-morningstar--arm.png + --front.png + heavy-morningstar.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a heavy morningstar with a spiked iron ball and long two-hand oak haft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 420. Steel Warhammer (weapon-mace) — `public/townart/doll-anchored/{m,f}/steel-warhammer--arm.png + --front.png + steel-warhammer.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a warhammer with a squared steel head, a rear spike and metal langets, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 421. Obsidian Greatmaul (weapon-mace) — `public/townart/doll-anchored/{m,f}/obsidian-greatmaul--arm.png + --front.png + obsidian-greatmaul.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a two-handed greatmaul with a huge jagged volcanic obsidian head, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 422. Crown-Forged Greatmaul (weapon-mace) — `public/townart/doll-anchored/{m,f}/crown-forged-greatmaul--arm.png + --front.png + crown-forged-greatmaul.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a royal greatmaul with a gold-inlaid crown-engraved head and crimson-wrapped haft, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 423. Hammer of the Earth-Breaker (weapon-mace) — `public/townart/doll-anchored/{m,f}/hammer-of-the-earth-breaker--arm.png + --front.png + hammer-of-the-earth-breaker.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a colossal stone-headed warhammer bound with bronze bands and earth runes, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 424. Obsidian Doom-Maul (weapon-mace) — `public/townart/doll-anchored/{m,f}/obsidian-doom-maul--arm.png + --front.png + obsidian-doom-maul.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a black obsidian doom-maul with a skull-shaped block and smoldering cracks, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 425. Adamantium Needle (weapon-dagger) — `public/townart/doll-anchored/{m,f}/adamantium-needle--arm.png + --front.png + adamantium-needle.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a thin adamantium needle dagger with a silvery sheen and wire-wrapped grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 426. Flint Stiletto (weapon-dagger) — `public/townart/doll-anchored/{m,f}/flint-stiletto--arm.png + --front.png + flint-stiletto.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a stiletto with a knapped dark flint blade and rawhide-wrapped hilt, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 427. Steel Rondel (weapon-dagger) — `public/townart/doll-anchored/{m,f}/steel-rondel--arm.png + --front.png + steel-rondel.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a rondel dagger with a stiff triangular blade and disc-shaped steel guard and pommel, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 428. Duelist Poignard (weapon-dagger) — `public/townart/doll-anchored/{m,f}/duelist-poignard--arm.png + --front.png + duelist-poignard.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a swept-guard parrying poignard with a long slender blade and wire grip, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 429. Main-Gauche (weapon-dagger) — `public/townart/doll-anchored/{m,f}/main-gauche--arm.png + --front.png + main-gauche.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a left-hand parrying dagger with an S-curved quillons guard and broad tapering blade, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 430. Shadow Dirk (weapon-dagger) — `public/townart/doll-anchored/{m,f}/shadow-dirk--arm.png + --front.png + shadow-dirk.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a slim blackened shadow dirk with a wrapped hilt and a dull violet sheen, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

### 431. Whispering Dirk of the Fen-Strider (weapon-dagger) — `public/townart/doll-anchored/{m,f}/whispering-dirk-of-the-fen-strider--arm.png + --front.png + whispering-dirk-of-the-fen-strider.png`

P0 Q151: melee оръжие с legacy `doll-new` hanging спрайт (дръжката не е в ръката). Нужен anchored Dual-Z арт за 8-те тела (`public/townart/doll-anchored/{m,f}/`), пълна canvas 597×800 RGBA, grip в дланта (hand rect), мащаб melee ~35–50% от височината, separate `--arm` (z=15/41) + `--front` (z=60) + combined `<slug>.png`, cutout/eraser ако е нужно; mapping в `src/doll-layers.json`; guard в `tests/q151-seamless-paperdoll.test.ts`.

**Prompt:**
```text
2D dark fantasy paperdoll weapon layer for a 597x800 RGBA canvas, a rusted fen-green dirk trailing a faint mist, reed-wrapped hilt and pale ghostlight gem, weapon drawn upright with the grip anchored at the hand position (lower-middle of canvas), separate over-arm layer and front layer, hand-painted, thick dark outline, warm key light, isolated on solid magenta #FF00FF background, no body, no text
```

---

## 5.4 P2 — козметични / опционални (не блокират) — 25 helm + 6 offhand

Legacy pct-box слоеве (визуално OK). Опционални anchored слоеве 597×800 RGBA; боots подметка/класов hue tint са отделни решения, не арт.

### 432. Leather Cap (Helm) — `public/townart/doll-anchored/{m,f}/leather-cap--helm.png`

P2 козметично (не блокира): Leather Cap е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive leather cap shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 433. Iron Helm (Helm) — `public/townart/doll-anchored/{m,f}/iron-helm--helm.png`

P2 козметично (не блокира): Iron Helm е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive iron helm shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 434. Steel Helm (Helm) — `public/townart/doll-anchored/{m,f}/steel-helm--helm.png`

P2 козметично (не блокира): Steel Helm е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive steel helm shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 435. Scholar Hat (Helm) — `public/townart/doll-anchored/{m,f}/scholar-hat--helm.png`

P2 козметично (не блокира): Scholar Hat е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive scholar hat shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 436. Wizard Hat (Helm) — `public/townart/doll-anchored/{m,f}/wizard-hat--helm.png`

P2 козметично (не блокира): Wizard Hat е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive wizard hat shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 437. Steel Basinet (Helm) — `public/townart/doll-anchored/{m,f}/steel-basinet--helm.png`

P2 козметично (не блокира): Steel Basinet е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive steel basinet shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 438. Dread Crest Helm (Helm) — `public/townart/doll-anchored/{m,f}/dread-crest-helm--helm.png`

P2 козметично (не блокира): Dread Crest Helm е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive dread crest helm shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 439. Apprentice Circlet (Helm) — `public/townart/doll-anchored/{m,f}/apprentice-circlet--helm.png`

P2 козметично (не блокира): Apprentice Circlet е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive apprentice circlet shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 440. Sage Cowl (Helm) — `public/townart/doll-anchored/{m,f}/sage-cowl--helm.png`

P2 козметично (не блокира): Sage Cowl е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive sage cowl shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 441. Archmage Diadem (Helm) — `public/townart/doll-anchored/{m,f}/archmage-diadem--helm.png`

P2 козметично (не блокира): Archmage Diadem е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive archmage diadem shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 442. Stalker Hood (Helm) — `public/townart/doll-anchored/{m,f}/stalker-hood--helm.png`

P2 козметично (не блокира): Stalker Hood е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive stalker hood shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 443. Shadow Mask (Helm) — `public/townart/doll-anchored/{m,f}/shadow-mask--helm.png`

P2 козметично (не блокира): Shadow Mask е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive shadow mask shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 444. Iron Warden's Visor (Helm) — `public/townart/doll-anchored/{m,f}/iron-wardens-visor--helm.png`

P2 козметично (не блокира): Iron Warden's Visor е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive iron warden's visor shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 445. Shadow-Stalker's Cowl (Helm) — `public/townart/doll-anchored/{m,f}/shadow-stalkers-cowl--helm.png`

P2 козметично (не блокира): Shadow-Stalker's Cowl е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive shadow-stalker's cowl shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 446. Alder Vanguard's Sallet (Helm) — `public/townart/doll-anchored/{m,f}/alder-vanguards-sallet--helm.png`

P2 козметично (не блокира): Alder Vanguard's Sallet е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive alder vanguard's sallet shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 447. Redmarsh Reaver's Visage (Helm) — `public/townart/doll-anchored/{m,f}/redmarsh-reavers-visage--helm.png`

P2 козметично (не блокира): Redmarsh Reaver's Visage е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive redmarsh reaver's visage shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 448. Boreal Frost-Weaver's Circlet (Helm) — `public/townart/doll-anchored/{m,f}/boreal-frost-weavers-circlet--helm.png`

P2 козметично (не блокира): Boreal Frost-Weaver's Circlet е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive boreal frost-weaver's circlet shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 449. Crown-Forged Great-Helm (Helm) — `public/townart/doll-anchored/{m,f}/crown-forged-great-helm--helm.png`

P2 козметично (не блокира): Crown-Forged Great-Helm е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive crown-forged great-helm shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 450. Astral Sovereign's Diadem (Helm) — `public/townart/doll-anchored/{m,f}/astral-sovereigns-diadem--helm.png`

P2 козметично (не блокира): Astral Sovereign's Diadem е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive astral sovereign's diadem shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 451. Sovereign's Gilded Crest (Helm) — `public/townart/doll-anchored/{m,f}/sovereigns-gilded-crest--helm.png`

P2 козметично (не блокира): Sovereign's Gilded Crest е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive sovereign's gilded crest shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 452. Cowl of the Pale Stalker (Helm) — `public/townart/doll-anchored/{m,f}/cowl-of-the-pale-stalker--helm.png`

P2 козметично (не блокира): Cowl of the Pale Stalker е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive cowl of the pale stalker shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 453. Crown of the Primordial Ages (Helm) — `public/townart/doll-anchored/{m,f}/crown-of-the-primordial-ages--helm.png`

P2 козметично (не блокира): Crown of the Primordial Ages е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive crown of the primordial ages shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 454. Hood of the Raven Scout (Helm) — `public/townart/doll-anchored/{m,f}/hood-of-the-raven-scout--helm.png`

P2 козметично (не блокира): Hood of the Raven Scout е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive hood of the raven scout shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 455. Visor of the Ashen Vanguard (Helm) — `public/townart/doll-anchored/{m,f}/visor-of-the-ashen-vanguard--helm.png`

P2 козметично (не блокира): Visor of the Ashen Vanguard е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive visor of the ashen vanguard shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 456. Diadem of the Tempest Eye (Helm) — `public/townart/doll-anchored/{m,f}/diadem-of-the-tempest-eye--helm.png`

P2 козметично (не блокира): Diadem of the Tempest Eye е legacy pct-box helm слой (200 occ за 25 helm item-а; визуално OK). Опционален anchored helm слой 597×800 RGBA, content 30–210 px, top ≥ 0, център +30% от head width; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll helm layer for a 597x800 RGBA canvas, a distinctive diadem of the tempest eye shaped to fit a humanoid head at the top-center of the canvas, side view facing right, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no head, no body, no text
```

### 457. Novice Glass Focus (Shield) — `public/townart/doll-anchored/{m,f}/novice-glass-focus--offhand.png`

P2 козметично (не блокира): Novice Glass Focus е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate novice glass focus held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

### 458. Chiseled Quartz Focus (Shield) — `public/townart/doll-anchored/{m,f}/chiseled-quartz-focus--offhand.png`

P2 козметично (не блокира): Chiseled Quartz Focus е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate chiseled quartz focus held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

### 459. Astral Sphere (Shield) — `public/townart/doll-anchored/{m,f}/astral-sphere--offhand.png`

P2 козметично (не блокира): Astral Sphere е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate astral sphere held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

### 460. Radiant Spell-Mirror (Shield) — `public/townart/doll-anchored/{m,f}/radiant-spell-mirror--offhand.png`

P2 козметично (не блокира): Radiant Spell-Mirror е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate radiant spell-mirror held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

### 461. Eye of the Cosmos (Shield) — `public/townart/doll-anchored/{m,f}/eye-of-the-cosmos--offhand.png`

P2 козметично (не блокира): Eye of the Cosmos е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate eye of the cosmos held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

### 462. Mirror of the Astral Veil (Shield) — `public/townart/doll-anchored/{m,f}/mirror-of-the-astral-veil--offhand.png`

P2 козметично (не блокира): Mirror of the Astral Veil е legacy pct-box offhand (focus/orb/mirror; 48 occ за 6 item-а). Опционален anchored offhand слой 597×800 RGBA, grip в дланта, z=41; mapping в `src/doll-layers.json`.

**Prompt:**
```text
2D dark fantasy paperdoll offhand mage focus layer for a 597x800 RGBA canvas, an ornate mirror of the astral veil held upright at the left-hand position, glowing centerpiece, hand-painted, thick dark outline, isolated on solid magenta #FF00FF background, no hand, no body, no text
```

---

## 6. Какво НЕ е в този файл (и защо)

- **Kokoro говорни клипове (1655)** — генерирани локално с `tools/generate-missing-voices.py` от `tools/kokoro-missing-voices.json`; не се генерират ръчно.
- **57 нови item икони от PDF-а** — в процес по отделна задача (не са част от този списък).
- **60 gear missing-model предмета** (30 оръжия + 11 helm + 8 щит/offhand + 7 брони + 4 ботуши; пълният списък е в §1.2 на `MISSING-TO-GENERATE.md`) — по CB7 решение НЕ се генерира отделна икона; чакат одобрен/нов doll модел (повечето от оръжията са в §5.3 горе).
- **32 одобрени, но невключени икони** (27 ръкавици от премахнатия gloves слот + 5 chronicle икони) — готови PNG-та; чакат решение за слот/предмети, не са за генериране.
- **Портрети, loading slides, skill/spell икони, map/town/atlas арт, UI skin** — 0 липси (одит 18.12).
- **Съществуващи невключени SFX** (`sfx_chest_open`, `sfx_door_heavy`, `sfx_trap_trigger`, `step_snow_*`, `ui_menu_open` и др.) — готови файлове; чакат wiring, не се генерират наново.
- **21 дублирани spell impact файла** — работят; евентуален polish, не задължително.
- **Нови варианти на стъпки (0–10)** — по избор само ако искаш 4+ варианта на терен; съществуващите 10 невключени стъпки чакат wiring в `TERRAIN_STEPS` (`src/audiologic.ts`).
