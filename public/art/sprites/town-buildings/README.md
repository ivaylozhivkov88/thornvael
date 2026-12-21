# Town buildings — 16 сгради за Thornwick Market и града

Muse поема визуалното; каквото Muse направи се маха от опашката и се
пише направено от Muse. Листът е генериран от Ивайло в Gemini
(`Gemini_Generated_Image_9848d01bcca01f46.jpeg`), нарязан 4×4 от Muse,
magenta #FF00FF махната с despill, 0 magenta пиксела в непрозрачната
част, проверено визуално на тъмен фон.

## Файлове

Файловете са base64 текст в `b64/*.b64` (конекторът качва само UTF-8).
Декодирай веднъж:

```text
python public/art/sprites/town-buildings/decode_sprites.py
```

16 прозрачни trimmed PNG: inn, forge, general-store, cottage,
timber-house, guard-tower, chapel, apothecary, bakery, stable,
warehouse, mayor-house, ruined-house, watchtower, mill, gatehouse
(всеки `<name>-trimmed.png`), оригинална клетка 512×512.
`manifest.json` дава bbox в оригиналната клетка — възстанови
равномерен кадър/pivot преди връзване, без преоразмеряване по сграда,
което чупи относителния мащаб.

Честни забележки, както е генерирано: димът над ковачницата (forge)
е запазен при рязането, но върхът му избледнява към горния ръб на
клетката; подът вътре в ковачницата и земята около ruined-house имат
лек розов оттенък от генерацията. Никоя сграда не опира в ръбовете на
клетката.

## Промпт за DeepSeek

```text
Thornvael: town buildings are in main,
public/art/sprites/town-buildings/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/town-buildings/decode_sprites.py
16 transparent trimmed PNG: inn, forge, general-store, cottage,
timber-house, guard-tower, chapel, apothecary, bakery, stable,
warehouse, mayor-house, ruined-house, watchtower, mill, gatehouse.
manifest.json gives bbox in the original 512x512 cell - restore
uniform frame/pivot before wiring, no per-building rescale that
breaks relative scale. Note: the forge chimney smoke fades toward
the top edge of its cell as generated; forge floor and the ground
around ruined-house carry a slight pink tint as generated.
Muse owns the visuals; what Muse does is removed from the queue
and marked done by Muse. Wire the 16 buildings into Thornwick
Market and the town so the town reads as a real town, not an empty
test map. Bottom anchor at the base of each building, scale relative
to the hero: buildings large, door about hero height and up, hero
clearly readable in front of them. Do not jump the wiring slices
A-F order or RDY8 -> Q10 -> TP1 without Ivaylo ordering; this set
belongs with the slice A look fixes.
When wiring: live build, real screenshot of the town with the
buildings in place, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit
include decoded PNG and remove .b64 files.
```
