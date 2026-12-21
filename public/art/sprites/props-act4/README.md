# Act 4 props — 16 вулканични и пепелни пропове

Muse поема визуалното; каквото Muse направи се маха от опашката и се
пише направено от Muse. Листът е генериран от Иван, препратен от
Ивайло (`Gemini_Generated_Image_462cbb0523de8ce0.jpeg`), нарязан 4×4
от Muse, magenta #FF00FF махната с despill, 0 magenta пиксела в
непрозрачната част, проверено визуално на тъмен фон.

## Файлове

Файловете са base64 текст в `b64/*.b64` (конекторът качва само UTF-8).
Декодирай веднъж:

```text
python public/art/sprites/props-act4/decode_sprites.py
```

16 прозрачни trimmed PNG: lava-rock, obsidian, ash-tree,
ember-brazier, basalt-columns, sulfur-vent, charred-house,
molten-forge, volcanic-crystal, ash-bones, chain-bridge, magma-pool,
scorched-banner, black-altar, cinder-nest, broken-siege (всеки
`<name>-trimmed.png`), оригинална клетка 512×512. `manifest.json`
дава bbox в оригиналната клетка — възстанови равномерен кадър/pivot
преди връзване, без преоразмеряване по проп, което чупи относителния
мащаб.

Честни забележки, както е генерирано: земята в основата на няколко
пропа има лек виолетов оттенък от генерацията; никой проп не опира в
ръбовете на клетката.

## Промпт за DeepSeek

```text
Thornvael: Act 4 props are in main,
public/art/sprites/props-act4/. Read README.md there first.
Files are base64 text in b64/*.b64. Run once:
python public/art/sprites/props-act4/decode_sprites.py
16 transparent trimmed PNG: lava-rock, obsidian, ash-tree,
ember-brazier, basalt-columns, sulfur-vent, charred-house,
molten-forge, volcanic-crystal, ash-bones, chain-bridge, magma-pool,
scorched-banner, black-altar, cinder-nest, broken-siege.
manifest.json gives bbox in the original 512x512 cell - restore
uniform frame/pivot before wiring, no per-prop rescale that breaks
relative scale. Note: the ground at the base of a few props carries
a slight violet tint as generated.
Muse owns the visuals; what Muse does is removed from the queue
and marked done by Muse. Wire the 16 volcanic/ash props into the
Act 4 zones (caldera, heartland, rampart) so they read as real
places, not empty maps. Bottom anchor at the base of each prop,
scale relative to the hero. Do not jump the wiring slices A-F order
or RDY8 -> Q10 -> TP1 without Ivaylo ordering.
When wiring: live build, real screenshot from an Act 4 zone with
the props in place, targeted tests, commit + green CI/Deploy pair
with run IDs, otherwise honest BLOCKED. In the wiring commit
include decoded PNG and remove .b64 files.
```
