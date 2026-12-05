# Музикални промптове — Thornvael (за Gemini / Lyria)

43 трака, всеки с готов за копиране промпт. Твоят трак `music_main_theme` („The Anvil's Last Chord“, 66 s) вече е в играта и е **стиловият еталон** — всичко останало трябва да звучи като от същия свят.

---

## Как да ползваш файла

1. Копирай **целия** текст от кода на трака (той е самостоятелен — съдържа и общите правила).
2. Генерирай **2 варианта** на всеки трак (take1, take2) — от двата правим един дълъг loop.
3. Запиши файловете с id-то като име: `music_explore_act1_fords.m4a` (име на файла = id от заглавието).
4. Формат: **M4A/AAC 160 kbps, стерео, ≈ −16 LUFS**, без клипинг, **без fade in/out**.
5. Сложи ги в `D:\thornvael-assets\music\` — аз ги кодирам, закръглям дължините и ги вграждам.

**Защо два варианта:** Gemini дава ~30 s. Двата take-а в еднакъв темпо/тона се кръстосват в 60–90 s безшевен loop. Затова всеки промпт изисква **фиксиран BPM и тоналност** — те са дадени за всеки трак.

## Общи правила (всеки промпт ги съдържа)

- Без вокали и без думи (изключение: безсловесен хор, където е указано).
- Без fades, без завършващ акорд — фразата се повтаря.
- Никакви разпознаваеми чужди теми или песни.
- Смесен и мастериран тихо: −16 LUFS, без клипинг, широк стерео образ.
- Никакъв съвременен звук: без синтезаторни баси, trap/EDM ритми, рок китари.
- Светът е суров, студен, прашен — музиката е сдържана, никога „щастлива“.

## Стилов гръбнак по актове

| Акт | Свят | Инструменти | Тоналност/темпо |
|---|---|---|---|
| I | Ford, блато, пещи, дъжд | виолончело, хурди-гурди дрон, чукани цимбали, далечни барабани, църковна камбана | D minor/dorian, 60–76 |
| II | Червена кал, сол, кварц | нисък брass, дудук/тръстикова флейта, рамкови барабани, костни тракалки | E phrygian, 76–92 |
| III | Пристанище, мъгла, удавен храм | мъжки/женски хор, ниски рогове, орган, приливни барабани, стъклена хармоника | A/G minor, 66–84 |
| IV | Калдера, наковални, пепел | индустриална перкусия (наковални, вериги), нисък брass, изкривена хурди-гурди, мъжки хор | C minor, 84–100 |

---

# Менюта

## `music_main_menu` — главно меню
Първият екран преди избор на герой. Темата трябва да е същата вселена като `music_main_theme`, но по-тиха и по-въздържана — фон, не концерт.

```
Dark fantasy strategy-RPG main menu theme, 30-second loopable cue, same musical world as a 66-second title theme built around a struck anvil as percussion. Mood: rain on cold stone, a frontier town at dusk, quiet dread, no triumph. Instrumentation: solo cello melody over a low hurdy-gurdy drone, sparse hammered-dulcimer notes, a distant single church bell every 8 bars, a very soft low drum pulse. Tempo 64 BPM, D minor, 4/4. No vocals, no lyrics, no fade-in or fade-out, no final resolving chord; repeat the same 8-bar phrase so it can loop seamlessly. Intimate dry mix, wide stereo, mastered at -16 LUFS, no clipping. Restrained, cold, never heroic or cheerful.
```

## `music_char_select` — избор на герой
Екранът за клас/пол/име. Леко по-любопитно, но също тихо — играчът чете опции.

```
Dark fantasy strategy-RPG character-select theme, 30-second loopable cue. Mood: weighing four lives before a long campaign, quiet anticipation, candlelight on parchment. Instrumentation: plucked lute and hammered dulcimer arpeggio, soft cello counter-line, single sustained viola note as a bed, tiny hand-drum heartbeat. Tempo 72 BPM, D dorian, 3/4 for a slightly unsettled lilt. No vocals, no lyrics, no fades, no final resolving chord; the 8-bar phrase repeats so it loops seamlessly. Close, intimate mix, wide stereo, -16 LUFS, no clipping. Curious but sombre, never upbeat.
```

---

# Градове (hub)

## `music_town` — град по подразбиране
Резервен градски трак за всяко селище извън четирите акта (странични мисии, тестове).

```
Dark fantasy strategy-RPG town hub theme, 30-second loopable cue, generic medieval market town. Mood: wet wool smoke, sharpened stakes, tired people doing business, warm but not happy. Instrumentation: fingerpicked lute and gittern, walking cello bass line, hurdy-gurdy pad, faint anvil tapping in the distance, one wooden flute phrase. Tempo 76 BPM, G dorian, 4/4. No vocals, no lyrics, no fades, no resolving final chord; the same 8-bar phrase repeats for a seamless loop. Warm-ish intimate mix, wide stereo, -16 LUFS, no clipping. Homely, worn, slightly melancholy.
```

## `music_town_thornwick` — Акт I, Торнуик
Последният пазарен град преди блатата. По-студен и по-беден от generic града.

```
Dark fantasy strategy-RPG town theme for a frontier market town on the edge of a fen, 30-second loopable cue. Mood: cold drizzle, damp wool, the last safe walls before the marsh, stubborn endurance. Instrumentation: low hurdy-gurdy drone, plucked lute, lamenting solo violin, distant church bell, soft leather-and-wood percussion, faint blacksmith hammer. Tempo 68 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Cold, narrow-street mix with wide reverb tail, -16 LUFS, no clipping. Melancholy, stoic, no cheer.
```

## `music_town_redmarsh` — Акт II, Редмарш
Изоставен форт върху ръждясала кал; водата се продава на гил.

```
Dark fantasy strategy-RPG town theme for a sinking palisade outpost above rust-red silt, 30-second loopable cue. Mood: humid heat, salt and iron, clean water sold by the gill, resentful survival. Instrumentation: low brass drone, reedy duduk melody, frame drum with a slow limp, bone rattles, dripping-water texture, a single detuned zither. Tempo 80 BPM, E phrygian, 4/4 with a limp accent on beat 3. No vocals, no lyrics, no fades, no resolving final chord; the 8-bar phrase repeats for a seamless loop. Humid, close mix with a wide slap reverb, -16 LUFS, no clipping. Exotic, tense, exhausted.
```

## `music_town_oakhaven` — Акт III, Оукхейвън
Пристанищен град под блокада; тераси, дъбови колове, мъгла.

```
Dark fantasy strategy-RPG harbor town theme, 30-second loopable cue. Mood: fog over a besieged bay, salt-crusted timber, sailors waiting for news, grief held politely. Instrumentation: low horns, wordless mixed choir pad (no words, no syllables), pipe-organ low pedal, slow tide drum, a lone nickelharpa or nyckelharpa melody, gull cries far away. Tempo 70 BPM, A minor, 6/8. No lyrics or sung words; wordless choir only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Wide, cool, sea-air reverb, -16 LUFS, no clipping. Noble, mournful, restrained.
```

## `music_town_ironcamp` — Акт IV, Айрънкамп
Ковашки холд до открити калдерни пукнатини; трип-хамъри денонощно.

```
Dark fantasy strategy-RPG forge-hold town theme, 30-second loopable cue. Mood: white-hot fissures, trip-hammers never stopping, ash on everything, a people who chose to work instead of flee. Instrumentation: industrial percussion built from anvils, chains and iron bars, low brass, distorted hurdy-gurdy, male wordless chant (no words), deep war-drum. Tempo 88 BPM, C minor, 4/4 with a heavy half-time feel. No lyrics or sung words; wordless male chant only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Hot, dense, wide mix, -16 LUFS, no clipping. Grim, proud, industrial.
```

---

# Изследване на света (explore)

## `music_explore` — generic
Резервен трак за открити терени извън актовете.

```
Dark fantasy strategy-RPG exploration theme, 30-second loopable cue, generic wilderness. Mood: long walk through unknown country, quiet watchfulness, distant threat. Instrumentation: sparse cello ostinato, hurdy-gurdy drone, occasional hammered dulcimer, soft wind texture, very distant drum. Tempo 66 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Open, airy mix with long reverb, -16 LUFS, no clipping. Patient, cold, never melodic enough to distract.
```

## `music_explore_act1_fords` — Акт I, бродове
Речен брод, потънали каруци, студена вода. Първите стъпки на играча.

```
Dark fantasy strategy-RPG exploration theme for a shallow river crossing in cold drizzle, 30-second loopable cue. Mood: sunken wagon axles in moving water, the border watch that died here, grey sky, no shelter. Instrumentation: low cello ostinato in steady eighth notes, hurdy-gurdy drone, water and reed texture, a single mournful violin line entering every other phrase, distant low war drum. Tempo 64 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Wet, open-air mix, wide stereo, -16 LUFS, no clipping. Bleak, patient, quietly ominous.
```

## `music_explore_act1_fen` — Акт I, блато
Черна вода, тръстики, гниещи дъски. Най-опасното място в акта.

```
Dark fantasy strategy-RPG exploration theme for a black-water peat fen, 30-second loopable cue. Mood: reeds swallowing every path, rotten corduroy planks, something breathing under the surface, claustrophobic dread. Instrumentation: bowed double bass drone, low breathy reed flute, wet percussive drips, scraped metal texture, a wordless female hum far in the distance (no words, no syllables). Tempo 58 BPM, D minor with a flat second, free-flowing 4/4. No lyrics or sung words; distant wordless hum only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Murky, close, damp reverb, -16 LUFS, no clipping. Oppressive, sickly, slow.
```

## `music_explore_act1_kilns` — Акт I, пещите
Обърнати каруци, натрупан дъб, овъглени корони. Индустриален, но запустял.

```
Dark fantasy strategy-RPG exploration theme for abandoned charcoal kilns under tangled ash trees, 30-second loopable cue. Mood: vitrified clay, overturned timber wagons, cold ash where a fire burned for years, uneasy silence. Instrumentation: low struck-metal pulse (dull, not ringing), cello pizzicato ostinato, hurdy-gurdy drone, dry wooden percussion, faint creaking timber. Tempo 72 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Dry, smoky, mid-wide mix, -16 LUFS, no clipping. Sparse, mechanical, watchful.
```

## `music_explore_act2_canyon` — Акт II, каньон
Паралелни пясъчникови пътеки над бездна, снайперисти по скалите.

```
Dark fantasy strategy-RPG exploration theme for parallel sandstone tracks above a sheer sinkhole chasm, 30-second loopable cue. Mood: exposed ground, rifles on the crags, dust in the throat, every step watched. Instrumentation: low brass swell, duduk melody, frame drum with sparse accents, wind through stone, distant single rifle-like crack used as rhythm, low string tremolo. Tempo 78 BPM, E phrygian, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Wide canyon reverb, -16 LUFS, no clipping. Dry heat, tension, no release.
```

## `music_explore_act2_marsh` — Акт II, солено блато
Ръждясала кал, солни кори, удавени пътеки.

```
Dark fantasy strategy-RPG exploration theme for a salt marsh of rust-red silt and sunken causeways, 30-second loopable cue. Mood: sucking bog, skull-hung willow poles, heat haze, slow decay. Instrumentation: bowed dulcimer drone, breathy reed pipes, frame drum with a dragging shuffle, bone rattles, low brass pedal, insect texture. Tempo 74 BPM, E phrygian, 6/8. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Humid, thick mix, -16 LUFS, no clipping. Sluggish, feverish, threatening.
```

## `music_explore_act2_vaults` — Акт II, солните хранилища
Варовикови стълбове над вода, плъхове, последното сухо зърно.

```
Dark fantasy strategy-RPG exploration theme for a flooded limestone grain vault, 30-second loopable cue. Mood: cold stone pillars, black water at knee height, rats, the province's last dry barley, sacred emptiness. Instrumentation: low pipe-organ pedal, wordless male choir pad (no words), cello harmonics, slow stone-hall reverb, dripping water, distant low drum. Tempo 62 BPM, E phrygian, 4/4. No lyrics or sung words; wordless choir only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Cathedral-like reverb, wide, -16 LUFS, no clipping. Austere, ancient, reverent dread.
```

## `music_explore_act3_coast` — Акт III, бряг
Замръзващ прилив по тесен чакълест насип.

```
Dark fantasy strategy-RPG exploration theme for a freezing gravel spit between a tower and the shore, 30-second loopable cue. Mood: tide climbing, wind off grey water, no cover, cold that gets into the bones. Instrumentation: low strings with slow tremolo, wordless choir pad (no words), sea-wind texture, distant buoy bell, sparse piano-like hammered dulcimer notes. Tempo 68 BPM, A minor, 4/4. No lyrics or sung words; wordless choir only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Wide, cold, salt-air reverb, -16 LUFS, no clipping. Exposed, lonely, steady.
```

## `music_explore_act3_citadel` — Акт III, удавената цитадела
Атлантически вълни в наводнените зали на потъваща крепост.

```
Dark fantasy strategy-RPG exploration theme for flooded lower halls of a sinking First-Empire keep, 30-second loopable cue. Mood: breakers inside stone corridors, drowned choir stalls, bronze doors under water, holy ruin. Instrumentation: pipe organ with a slow dark progression, wordless mixed choir (no words), low horns, tide-driven drum, submerged bell tolls, deep water movement. Tempo 66 BPM, G minor, 4/4. No lyrics or sung words; wordless choir only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Cavernous reverb, wide, -16 LUFS, no clipping. Sacred, drowned, immense.
```

## `music_explore_act3_spit` — Акт III, пясъчната коса и контрабандистките пещери
Тесен чакъл между кула и бряг, скрити тунели в скалата.

```
Dark fantasy strategy-RPG exploration theme for smuggler caves beneath a narrow tidal gravel spit, 30-second loopable cue. Mood: freezing seawater, contraband crates, hidden passages, patient criminal dread. Instrumentation: plucked bass ostinato, muted low brass, wood-and-metal percussion, breathy flute, distant wave boom, occasional chain rattle. Tempo 76 BPM, A minor, 4/4. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Tight cave mix with a wide outside layer, -16 LUFS, no clipping. Coiled, secretive, cold.
```

## `music_explore_act4_heartland` — Акт IV, сърцето на империята
Прав имперски път към калдерата, изгорели овошки, съборени милни камъни.

```
Dark fantasy strategy-RPG exploration theme for a straight imperial highway toward a caldera, 30-second loopable cue. Mood: blistered orchards, toppled milestones, ash plains, the certainty of a long siege ahead. Instrumentation: low brass chorale, heavy war drum, male wordless chant (no words), distorted hurdy-gurdy drone, distant trip-hammer. Tempo 84 BPM, C minor, 4/4. No lyrics or sung words; wordless chant only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Big, hot, wide mix, -16 LUFS, no clipping. Resolute, grim, marching.
```

## `music_explore_act4_rampart` — Акт IV, обсадената стена
Базалтови стени под слag-камъни и сапьорски кирки.

```
Dark fantasy strategy-RPG exploration theme for a cracked basalt rampart under siege, 30-second loopable cue. Mood: glowing slag stones, sappers' picks in the dark, murder-holes, held breath before the assault. Instrumentation: metallic percussion from iron bars and stone hits, low brass pulses, cello tremolo, deep drum heartbeat, distant collapsing masonry. Tempo 80 BPM, C minor, 4/4 with a half-time pulse. No vocals, no lyrics, no fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Stone-close mix, wide, -16 LUFS, no clipping. Siege tension, controlled fear.
```

## `music_explore_act4_caldera` — Акт IV, калдерата
Бяла жега, пукнатини, пепел; финалният път към Обсидиановия трон.

```
Dark fantasy strategy-RPG exploration theme for open caldera fissures glowing white-hot, 30-second loopable cue. Mood: ash falling like snow, heat that hurts to breathe, the last march before the end, awe and dread together. Instrumentation: deep sub drone, wordless mixed choir (no words), low brass, slow anvil strikes as heartbeat, glassy high string harmonics, ember crackle texture. Tempo 60 BPM, C minor, 4/4. No lyrics or sung words; wordless choir only. No fades, no resolving final chord; repeat the same 8-bar phrase so it loops seamlessly. Vast, hot, cathedral-wide reverb, -16 LUFS, no clipping. Apocalyptic calm.
```

---

# Бой (battle)

## `music_battle` — generic
Резервен боен трак извън актовете.

```
Dark fantasy strategy-RPG combat theme, 30-second loopable cue, generic skirmish. Mood: steel meeting steel, orders shouted across mud, no time to think. Instrumentation: driving low strings in sixteenths, war drums and frame drums, low brass stabs, hurdy-gurdy drone, sword-on-shield accents. Tempo 118 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Punchy, wide, -16 LUFS, no clipping. Aggressive but never triumphant.
```

## `music_battle_act1` — бой в Акт I
Речна кал, дъжд, гладни глутници.

```
Dark fantasy strategy-RPG combat theme for a rain-soaked riverbank fight against a gnoll horde, 30-second loopable cue. Mood: mud to the ankle, cold rain, snarling packs, disciplined shield wall answering. Instrumentation: driving cello and viola sixteenths, heavy war drum, hurdy-gurdy drone, low brass stabs, animal snarl texture used rhythmically, wet percussive slaps. Tempo 124 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Wet, punchy, wide mix, -16 LUFS, no clipping. Brutal, fast, muddy.
```

## `music_battle_act2` — бой в Акт II
Солни блата, снайперисти, ръждясало желязо.

```
Dark fantasy strategy-RPG combat theme in a rust-red salt bog, 30-second loopable cue. Mood: heat, sucking mud, rifle cracks from the crags, a line of spears holding. Instrumentation: frame drums in a limping war pattern, low brass ostinato in phrygian, duduk shriek, low string tremolo, rifle-crack percussion accents, bone rattles. Tempo 112 BPM, E phrygian, 6/8. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Hot, thick, wide mix, -16 LUFS, no clipping. Frenzied, disorienting, relentless.
```

## `music_battle_act3` — бой в Акт III
Мъгла, сол, удавени коридори; хорът на боя.

```
Dark fantasy strategy-RPG combat theme for a fog-bound harbor and flooded keep, 30-second loopable cue. Mood: cold sea spray, bronze doors forced open, disciplined ranks in knee-deep water. Instrumentation: wordless mixed choir chanting rhythmically (no words), low horns, orchestral drums, low strings in driving eighths, crashing-wave percussion. Tempo 116 BPM, A minor, 4/4. No lyrics or sung words; rhythmic wordless choir only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Big, wet, wide reverb, -16 LUFS, no clipping. Epic but cold.
```

## `music_battle_act4` — бой в Акт IV
Калдера, пепел, наковални, обсадни машини.

```
Dark fantasy strategy-RPG combat theme for an assault across a caldera's ash plains, 30-second loopable cue. Mood: slag-stones, sappers, trip-hammers as war drums, everything burning. Instrumentation: industrial percussion from anvils, chains and iron bars, low brass in unison, distorted hurdy-gurdy, male wordless chant (no words), deep war drums. Tempo 128 BPM, C minor, 4/4 with a half-time drop every 8 bars. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Massive, hot, wide mix, -16 LUFS, no clipping. Cataclysmic.
```

## `music_battle_elite` — бой с елитна пачка
По-тежко и по-бавно от обикновения бой — показва, че това е опасно.

```
Dark fantasy strategy-RPG elite-enemy combat theme, 30-second loopable cue. Mood: the pack stops and turns, something in armor that has killed many, the player realizes this will hurt. Instrumentation: huge low drums in half-time, contrabass drone, low brass clusters, dissonant string tremolo, anvil strikes, a single wordless male chant figure (no words). Tempo 92 BPM (felt as 46), D minor with a flat fifth, 4/4. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Enormous, close, wide, -16 LUFS, no clipping. Heavy, menacing, patient.
```

---

# Босове

## `music_boss_morvessa` — Морвеса, Копринената вдовица (Акт I финал)
Гробницата на плача: отрова, шипове, люпила на потомство.

```
Dark fantasy strategy-RPG boss theme for Morvessa, the Silk Widow, in a weeping ossuary, 30-second loopable cue. Mood: silk in the dark, acid dripping, a mother breeding an army from bones, elegant and vile. Instrumentation: high solo female voice used as an instrument (wordless, no words), low cello ostinato, prepared piano plucks, insect and chitin textures, deep drum, acidic hiss used rhythmically. Tempo 96 BPM, D minor with augmented second, 4/4. No lyrics or sung words; wordless voice only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Wide, cold, close-mic'd voice, -16 LUFS, no clipping. Beautiful and horrifying.
```

## `music_boss_gorrathul` — Горатул, Пясъчният гълтач (Акт II финал)
Гърлото на дюните: ледена аура, заравяне, киселинно сечене.

```
Dark fantasy strategy-RPG boss theme for Gorrathul, the Sand Glutton, in a dune gullet, 30-second loopable cue. Mood: a mountain of appetite under the sand, freezing aura against desert heat, acid and stone. Instrumentation: massed frame drums and taiko-like drums in a slow war pattern, low brass cluster, duduk shriek, bone rattles, sand-shift texture, wordless male chant (no words). Tempo 100 BPM, E phrygian, 6/8 with a dragging half-time feel. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Huge, hot, wide, -16 LUFS, no clipping. Primordial, gluttonous, overwhelming.
```

## `music_boss_vesperion` — Весперион, Кухият хор (Акт III финал)
Удавеният хор: топчеста мълния, изсмукване на мана, ледена нова.

```
Dark fantasy strategy-RPG boss theme for Vesperion, the Hollow Choir, in a flooded cathedral, 30-second loopable cue. Mood: a hundred drowned throats singing one note, freezing water rising, holy horror. Instrumentation: large wordless mixed choir in dissonant clusters (no words), pipe organ, low horns, slow deep drums, glass harmonica, submerged bell. Tempo 84 BPM, G minor, 4/4. No lyrics or sung words; wordless choir only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Cathedral-wide reverb, huge stereo, -16 LUFS, no clipping. Sacred, drowned, terrifying.
```

## `music_boss_ashkarath` — Ашхарат, Пепелният крал (Акт IV финал, фаза 1)
Обсидиановият трон; огнен дъх, огнен пръстен, костен затвор, червена мълния.

```
Dark fantasy strategy-RPG final boss theme, phase one, for Ashkarath the Cinder King on an obsidian throne, 30-second loopable cue. Mood: a crowned tyrant made of heat, hellfire breath, red lightning over black marble, the last fight of the campaign. Instrumentation: massive low brass in unison, industrial anvil and chain percussion, male wordless chant (no words), distorted hurdy-gurdy, deep sub drum, high dissonant string tremolo. Tempo 104 BPM, C minor, 4/4. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Colossal, hot, wide, -16 LUFS, no clipping. Regal, furious, inevitable.
```

## `music_boss_ashkarath_phase2` — Ашхарат, фаза 2
Счупените стълбове, последната ярост — същият материал, но разкъсан.

```
Dark fantasy strategy-RPG final boss theme, phase two, same boss as phase one but transformed: the conduits shatter, the king stops pretending to be a ruler, 30-second loopable cue. Mood: armor cracking, magma venting, everything the player has left against everything the king has left. Instrumentation: the same low brass unison and anvil percussion as phase one, now doubled on distorted low strings, faster war drums, screaming high strings, male wordless chant pushed to shouting (no words), dissonant brass clusters. Tempo 132 BPM, C minor, 4/4 with abrupt half-time breaks. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Overwhelming, hot, wide, -16 LUFS, no clipping. Desperate, monstrous, climactic.
```

---

# Сблъсъци по биом (skirmish)

## `music_skirmish_forest` — гора
Ловни сблъсъци в гъста гора. По-лек, по-бърз, по-малко „бос“.

```
Dark fantasy strategy-RPG skirmish combat theme in dense forest, 30-second loopable cue. Mood: ambush between trunks, bowstrings, snapped branches, short vicious fights. Instrumentation: plucked low strings, hand drums, hunting horn, wooden flute, bow-release and branch-crack percussion, hurdy-gurdy drone. Tempo 120 BPM, D dorian, 4/4. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Close forest mix, wide, -16 LUFS, no clipping. Swift, alert, dangerous.
```

## `music_skirmish_marsh` — блато
Бой в мъгла и вода.

```
Dark fantasy strategy-RPG skirmish combat theme in a foggy marsh, 30-second loopable cue. Mood: knee-deep water, shapes in the mist, short brutal exchanges, retreat into reeds. Instrumentation: low string ostinato, muddy war drum, wet percussive slaps, low reed flute, bone rattles, distant wading splashes used as rhythm. Tempo 108 BPM, D minor, 4/4. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Murky, wide, -16 LUFS, no clipping. Sluggish, tense, ugly.
```

## `music_skirmish_desert` — пустиня/сол
Суха жега, далечни снайперисти.

```
Dark fantasy strategy-RPG skirmish combat theme in a dry desert, 30-second loopable cue. Mood: white sun, dust, long sightlines, quick raids and retreats. Instrumentation: fast frame drum, duduk, plucked oud-like low strings, sand texture, single rifle-crack accents, low brass swell. Tempo 124 BPM, E phrygian, 6/8. No vocals, no lyrics, no fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Dry, wide, -16 LUFS, no clipping. Sharp, mobile, hostile.
```

## `music_skirmish_crypt` — крипта
Тесни коридори, кости, студен камък.

```
Dark fantasy strategy-RPG skirmish combat theme in a stone crypt, 30-second loopable cue. Mood: narrow corridors, bone dust, torchlight on wet walls, something moving between the tombs. Instrumentation: low pipe-organ pedal, muted strings in fast sixteenths, stone-hall drum, chain rattles, whispered wordless male choir (no words). Tempo 112 BPM, A minor with a flat second, 4/4. No lyrics or sung words; wordless whisper choir only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Reverberant, close, -16 LUFS, no clipping. Claustrophobic, cold, relentless.
```

## `music_skirmish_volcanic` — вулканично
Пепел, жега, пукнатини.

```
Dark fantasy strategy-RPG skirmish combat theme on volcanic ground, 30-second loopable cue. Mood: cracking crust, ember wind, hot ash in armor joints, short savage fights. Instrumentation: anvil and iron percussion, distorted low brass, low strings in driving eighths, deep sub drum, ember crackle texture, male wordless grunt-chant (no words). Tempo 126 BPM, C minor, 4/4. No lyrics or sung words; wordless chant only. No fades, no melodic resolution; repeat the same 8-bar phrase so it loops seamlessly. Hot, dense, wide, -16 LUFS, no clipping. Savage, urgent, scorching.
```

---

# Изходи, катсцени, стингери, финали

## `music_victory` — победа (кратък, НЕ цикъл)
След изчистена зона/мисия. 8–12 s, завършва, не се луупва.

```
Dark fantasy strategy-RPG victory sting, 10 seconds, NOT a loop, must end cleanly. Mood: the fight is over, the field is quiet, exhaustion rather than glory. Instrumentation: low brass chorale resolving once, single war drum hit, cello line coming to rest, distant bell. No vocals, no lyrics. Slight fade only in the last 0.5 seconds is acceptable; no fade-in. Warm low mix, -16 LUFS, no clipping. Restrained, weary, earned.
```

## `music_defeat` — поражение (кратък, НЕ цикъл)
Смърт/провал. 10–14 s, тъмно, без драматизъм.

```
Dark fantasy strategy-RPG defeat sting, 12 seconds, NOT a loop, must end cleanly. Mood: the line broke, the hero falls, cold ground, silence coming. Instrumentation: solo cello descending line, low hurdy-gurdy drone, one deep drum, faint bell. No vocals, no lyrics. Slight fade only in the last 0.5 seconds is acceptable; no fade-in. Close, dark mix, -16 LUFS, no clipping. Sparse, final, hopeless.
```

## `music_cutscene_crown` — катсцена: короната
Имперска/кралска катсцена — власт, тържественост, студ.

```
Dark fantasy strategy-RPG cutscene score, 30-second cue, NOT a loop, ends on a stable but unresolved chord. Mood: a crown set on a head in a cold hall, ceremony as threat, the weight of rule. Instrumentation: low brass chorale, wordless male choir (no words), pipe organ, slow ceremonial drum, high string harmonics. No lyrics or sung words; wordless choir only. No fade-out, no fade-in; the cue simply ends. Wide hall reverb, -16 LUFS, no clipping. Solemn, imperial, cold.
```

## `music_cutscene_omen` — катсцена: поличбата
Пророчество/заплаха. Напрежение, което не се разрешава.

```
Dark fantasy strategy-RPG cutscene score for a dark omen, 30-second cue, NOT a loop, ends abruptly on unresolved dissonance. Mood: a warning spoken in a cold room, ink on a map, something enormous moving in the distance. Instrumentation: sustained low string cluster, distant male wordless chant (no words), single bell toll, sub drone, sparse high violin. No lyrics or sung words; wordless chant only. No fade-out, no fade-in. Wide, dark, -16 LUFS, no clipping. Dread, prophecy, no comfort.
```

## `music_stinger_low_hp` — нисък живот (стингер, ~4 s)
Кратък сигнал, че героят е близо до смърт. Не е музика, а удар.

```
Dark fantasy strategy-RPG low-health warning stinger, 4 seconds, NOT a loop. Mood: heartbeat in the ears, vision narrowing, immediate danger. Instrumentation: single deep sub-boom, sharp dissonant string stab, fast heartbeat double-thump, short silence tail. No vocals, no lyrics, no melody. Ends by itself, no fade-in, tiny fade-out only at the very end. Close, loud but unclipped, -16 LUFS. Urgent, alarming, short.
```

## `music_ending_crown` — финал „Короната“
Единият от двата финала: властта е взета, но цената е платена.

```
Dark fantasy strategy-RPG ending credits theme, ending A "The Crown", 30-second loopable cue. Mood: a hard-won throne, dead friends behind it, a cold dawn, dignity rather than joy. Instrumentation: full low strings, wordless mixed choir (no words), horn melody, pipe organ, slow ceremonial drums, distant bell. Tempo 72 BPM, C minor, 4/4. No lyrics or sung words; wordless choir only. No fades, no final resolving chord; repeat the same 8-bar phrase so it loops seamlessly. Wide, warm-but-cold mix, -16 LUFS, no clipping. Bittersweet, stately, final.
```

## `music_ending_ember` — финал „Жаравата“
Другият финал: всичко е изгоряло, но нещо живо остава.

```
Dark fantasy strategy-RPG ending credits theme, ending B "The Ember", 30-second loopable cue. Mood: the world burned, survivors walking out of ash, a small flame kept alive, hope without triumph. Instrumentation: solo violin over a low drone, wordless female voice (no words), gentle frame drum, hurdy-gurdy, faint ember crackle, distant choir entering late. Tempo 66 BPM, A minor, 6/8. No lyrics or sung words; wordless voice only. No fades, no final resolving chord; repeat the same 8-bar phrase so it loops seamlessly. Intimate, wide, -16 LUFS, no clipping. Sad, tender, stubborn.
```

---

## Какво да правиш след генерирането

1. Сложи файловете в `D:\thornvael-assets\music\` с точното id за име.
2. Кажи ми когато са там — аз ги кодирам (AAC 160 kbps), нормализирам до −16 LUFS, кръстосвам двата take-а в 60–90 s loop, записвам дължините в каталога и пускам `npm run manifest` + `check:repo`.
3. Първите, които реално се чуват в Акт I: `music_explore_act1_fords`, `music_explore_act1_fen`, `music_explore_act1_kilns`, `music_town_thornwick`, `music_battle_act1`, `music_battle_elite`, `music_boss_morvessa`. Тези 7 са приоритетът.
