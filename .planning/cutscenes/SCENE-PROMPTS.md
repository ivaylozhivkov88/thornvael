# Cutscene backdrops — prompts for Gemini (owner)

Цел: да подменим 9-те фонови картини на сюжетните сцени в `public/art/slides/` + 4-те
loading екрана в `public/loadscreens/`, без да се пипа код. Всяка картинка се записва със
**същото име** като сегашния файл, 16:9, JPG, поне 1920×1080. Играта ги чете по име от
`src/story.ts` и `src/loadingscreen.ts`.

## Как да ги генерираш (за да са еднакви по стил)

1. Ползвай **един и същ чат** за всички 14 и след първата кажи: „use the previous image as
   the style reference“ — така палитрата и полигоните остават еднакви.
2. Aspect ratio **16:9**, качество 2K, формат JPG.
3. След всяка: не добавяй текст, лога, UI, рамки, водни знаци.
4. Ако излезе прекалено фотореалистично — добави „more faceted polygons, flatter shading“.

## Общ стилов блок (сложи го в края на всеки промпт)

```
Style: flat-shaded low-poly stylized fantasy, chunky faceted geometry, visible polygon
edges, minimal texture detail, Quaternius-style asset look, painterly color grading
inspired by classic dark-fantasy cinematics. Deep violet-teal palette with warm orange accents,
hard directional rim light, cool shadows, cinematic 16:9 composition, mild depth of
field, thin atmospheric haze. No text, no logos, no UI, no watermark, no frame,
no photorealistic skin, no glossy CGI surfaces, no cartoon outlines.
```

## 1. `slide_intro_village.jpg` — интро (нова картинка)

```
Wide establishing shot of a small medieval village at dusk: clustered timber-and-thatch
cottages with warm lit windows, a wooden palisade gate, a dirt road leading toward a
dark pine forest, three moons in a deep violet-teal sky, low mist crawling over the
ground. In the mid-foreground a lone armored knight with sword and round shield stands
with his back to camera, looking toward the treeline.
```

## 2. `slide_act1_thornwick_rain.jpg`

```
Rain-soaked frontier fords at night: a broken timber bridge over gray rapids, burned
watchtower stumps still smoking, funeral pyres glowing orange through the downpour,
spears and shattered shields stuck in the mud, iron crows circling above. Cold blue
rain haze, low camera near the water, no people in focus.
```

## 3. `slide_act1_ashbrook_gate.jpg`

```
Soot-blackened stone gatehouse of a frontier keep at dawn: iron braziers burning before
the gate, sellswords and hooded rangers gathered in silhouette, a crimson-wax imperial
writ nailed to the gate timber, banners torn by wind, mist between the towers.
```

## 4. `slide_act2_redmarsh_stilts.jpg`

```
A bone causeway of calcified ribs cutting across cracked salt flats under a merciless
copper sun; bleached primeval ribcages half-buried in the silt, a forgotten imperial
highway with chipped runic mile-stones, stilt huts on the far shore, heat shimmer.
```

## 5. `slide_act2_dry_cistern.jpg`

```
A dry subterranean cistern turned to cracked red silt: colossal iron sluice gates open
onto an empty canyon, cyclopean basalt pillars, sulfur dust drifting in shafts of light
from above, weeping stone effigies of forgotten kings flanking a sunken pass.
```

## 6. `slide_act3_oakhaven_cliffs.jpg`

```
Storm-lit coastal cliffs above a harbor town: towering ironwood groves, half-built
evacuation caravels on the slipways, shipwright cranes, sea spray and dark waves far
below, a pale sun behind torn clouds. Wide cinematic view from the ridge.
```

## 7. `slide_act3_burning_harbor.jpg`

```
A harbor town under siege at dusk: riverlocks churning, sea-caves glowing faintly, a
colossal primeval juggernaut silhouette rising from the water beyond the breakwater,
burning piers and evacuation ships, defenders holding the final pier.
```

## 8. `slide_act4_highcrest_spire.jpg`

```
Empty slipways at dawn with the last white sails shrinking into the western mist, then
a cracked basalt highway winding east into an obsidian caldera; an infernal fortress of
black glass above rivers of white-hot slag, ash falling like snow, no people.
```

## 9. `slide_ending_a_purging.jpg`

```
The necrotic core shattering: molten fissures cooling into black basalt, clean mountain
wind sweeping the caldera, golden morning light spilling over emerald hills and healing
shallows far below, the returning white sails of a fleet on the horizon.
```

## 10. `slide_ending_b_sovereign.jpg`

```
A crown of thorns and cinder on an obsidian altar, a lone sovereign silhouette lifting
it as every leyline of the continent bends inward; crimson standards and smoking steel
rising over a black-glass fortress, terrified kneeling silhouettes, ember rain.
```

## БАТЧ 2 — Loading екрани (`public/loadscreens/`, същите имена)

Тези 4 се ползват от loading екрана, фона на главното меню и wiki страниците на
градовете и картите — подмяната им е най-голямата визуална печалба за 4 картинки.
Пак 16:9, JPG, 1920×1080.

### 11. `load-map1-fords.jpg` — The Border Fords

```
Rain-soaked frontier landscape at dusk: a broken timber bridge over gray rapids, a
wooden palisade village on the far bank with warm lit windows, peat marsh and willow
weirs, a ruined watchtower on the ridge, crows over the water, low fog.
```

### 12. `load-map2-redmarsh.jpg` — The Desiccated Marches

```
A limestone stilt outpost rising from cracked salt flats under a huge copper sun:
bleached primeval ribcages half-buried in the silt, a bone causeway of calcified ribs,
caravan tents and water barrels, distant basalt pillars, heat shimmer.
```

### 13. `load-map3-coast.jpg` — The Iron Coast

```
Storm-lashed coastal harbor beneath towering ironwood groves: tall cliffs, half-built
evacuation caravels on slipways, cranes and rope, a stone lighthouse, dark waves and
sea spray, torn clouds and pale light on the horizon.
```

### 14. `load-map4-caldera.jpg` — The Obsidian Caldera

```
A black-glass volcanic caldera at dusk: a cracked basalt highway winding toward an
infernal fortress above rivers of white-hot slag, ash falling like snow, ember light
under the crust, obsidian spires and a red sky.
```

## По желание (иска 1 ред код, кажи ако ги направиш)

- `slide_act4_threshold.jpg` — Threshold Chamber: Arch-Warden Korrath's petrified law
  срещу Ember Overlord Vorak's living kiln, две гигантски фигури в зала от обсидиан.
- `slide_ending_a_dawn.jpg` — Thornwick rebuilt at golden morning, notched swords above
  hearths.

## След като си готов

Сложи файловете в `public/art/slides/` и ми кажи — пускам проверка, че всички се четат,
и ако искаш правя втори проход: бавен pan/паралакс + letterbox върху тях.
