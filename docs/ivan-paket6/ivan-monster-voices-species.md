# Thornvael — Гласове на чудовища по видове (задача 114, пакет 6)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за одобрение и прослушване. Нищо не е публикувано и нищо не е вкарано в играта.

## Направено

36 mp3 в `monster-voices/`, по един за вид от семействата в `public/data/monsters.json` на HEAD 9d1896a (44 семейства общо). Процедурно синтезирани (Python + numpy/scipy: хармоничен стек с форманти, pitch контур, growl AM, филтриран шум според елемента, tanh сатурация, конволюционен реверб), ffmpeg libmp3lame 192 kbps. Височината е вързана за baseHp: по-голямо чудовище, по-нисък глас. Проверка ffprobe + volumedetect: 36 файла, продължителност 1.10–1.30 s, mean_volume -19.4 до -16.4 dB, max_volume -1.8 до -1.6 dB, 44.1 kHz моно, mp3 192 kbps. Пикът е нормализиран на −1.5 dBFS преди mp3, измерено след mp3 max −1.6 до −1.7 dB, без клипване, никой файл не е тишина.

| Вид | id | Файл | s | f0 Hz | baseHp |
|---|---|---|---|---|---|
| Briar Hound | `briar-hound` | monster-voices/voice_briar-hound.mp3 | 1.10 | ~242 | 42 |
| Flintback | `flintback` | monster-voices/voice_flintback.mp3 | 1.14 | ~172 | 95 |
| Mire Wisp | `mire-wisp` | monster-voices/voice_mire-wisp.mp3 | 1.10 | ~354 | 32 |
| Thorn Boar | `thorn-boar` | monster-voices/voice_thorn-boar.mp3 | 1.10 | ~207 | 64 |
| Quill Fiend | `quill-fiend` | monster-voices/voice_quill-fiend.mp3 | 1.10 | ~250 | 38 |
| Cinder Shaman | `fallen-shaman` | monster-voices/voice_fallen-shaman.mp3 | 1.10 | ~235 | 46 |
| Rootbound | `rootbound` | monster-voices/voice_rootbound.mp3 | 1.17 | ~152 | 120 |
| Cinderling | `cinderling` | monster-voices/voice_cinderling.mp3 | 1.10 | ~360 | 30 |
| Gloom Stag | `gloom-stag` | monster-voices/voice_gloom-stag.mp3 | 1.11 | ~192 | 76 |
| Salt Crab | `salt-crab` | monster-voices/voice_salt-crab.mp3 | 1.13 | ~179 | 88 |
| Bog Dartblower | `fetish-blowdart` | monster-voices/voice_fetish-blowdart.mp3 | 1.10 | ~256 | 35 |
| Witch Doctor | `witch-doctor` | monster-voices/voice_witch-doctor.mp3 | 1.10 | ~200 | 70 |
| Hollow Knight | `hollow-knight` | monster-voices/voice_hollow-knight.mp3 | 1.13 | ~140 | 92 |
| Spore Matron | `spore-matron` | monster-voices/voice_spore-matron.mp3 | 1.10 | ~216 | 58 |
| Dune Lurker | `dune-lurker` | monster-voices/voice_dune-lurker.mp3 | 1.10 | ~222 | 54 |
| Basalt Brute | `basalt-brute` | monster-voices/voice_basalt-brute.mp3 | 1.21 | ~136 | 145 |
| Sand Raider | `sand-raider` | monster-voices/voice_sand-raider.mp3 | 1.12 | ~145 | 86 |
| Dune Scarab | `dune-scarab` | monster-voices/voice_dune-scarab.mp3 | 1.10 | ~273 | 68 |
| Scale Viper | `claw-viper` | monster-voices/voice_claw-viper.mp3 | 1.14 | ~170 | 98 |
| Dune Beast | `dune-beast` | monster-voices/voice_dune-beast.mp3 | 1.11 | ~193 | 75 |
| Maggot Swarm | `maggot-swarm` | monster-voices/voice_maggot-swarm.mp3 | 1.10 | ~228 | 50 |
| Lantern Eel | `lantern-eel` | monster-voices/voice_lantern-eel.mp3 | 1.10 | ~304 | 52 |
| Ash Weaver | `ash-weaver` | monster-voices/voice_ash-weaver.mp3 | 1.10 | ~213 | 60 |
| Pale Burrower | `pale-burrower` | monster-voices/voice_pale-burrower.mp3 | 1.10 | ~197 | 72 |
| Crypt Embalmer | `greater-mummy` | monster-voices/voice_greater-mummy.mp3 | 1.16 | ~160 | 110 |
| Hollow King | `hollow-king` | monster-voices/voice_hollow-king.mp3 | 1.24 | ~100 | 165 |
| Frosthorn Bruiser | `wendigo-bruiser` | monster-voices/voice_wendigo-bruiser.mp3 | 1.22 | ~130 | 155 |
| Crowned Maw | `crowned-maw` | monster-voices/voice_crowned-maw.mp3 | 1.16 | ~156 | 115 |
| Silt Colossus | `silt-colossus` | monster-voices/voice_silt-colossus.mp3 | 1.30 | ~106 | 210 |
| Redglass Drake | `redglass-drake` | monster-voices/voice_redglass-drake.mp3 | 1.18 | ~200 | 125 |
| Night Orchard | `night-orchard` | monster-voices/voice_night-orchard.mp3 | 1.14 | ~172 | 96 |
| Dread Knight | `doom-knight` | monster-voices/voice_doom-knight.mp3 | 1.19 | ~113 | 135 |
| Cinderhorn | `cinderhorn` | monster-voices/voice_cinderhorn.mp3 | 1.20 | ~187 | 140 |
| Anvilmaw Smith | `anvilmaw-smith` | monster-voices/voice_anvilmaw-smith.mp3 | 1.27 | ~114 | 190 |
| Cinder Warder | `cinder-shaman` | monster-voices/voice_cinder-shaman.mp3 | 1.10 | ~308 | 50 |
| Cultist Warden | `cultist-warden` | monster-voices/voice_cultist-warden.mp3 | 1.13 | ~179 | 88 |

## Липсва

8 от 44-те семейства нямат глас в тази партида: ruin-mite, glasswing, storm-kite, ironbark, rift-moth, frost-bell, stormtree, bog-leech. Избрани са като най-малки/атмосферни, но това е мое решение за бройката 36, не решение на екипа. Бос гласове тук няма; бос роарите са отделна по-ранна партида. Варианти по състояние (idle/attack/hit/death) няма, само един глас на вид.

## Чака решение

- Прослушване: това са синтезирани чернови, не животински записи и не студийна работа. Кои видове звучат грешно, прекалено еднакво или прекалено „синтезаторно" може да се каже само след слушане от човек; аз не съм ги слушал.
- Дали 8-те липсващи семейства да получат гласове, и дали трябват варианти по състояние.
- Ниво в играта: всички са на един пик, mean се различава; в играта вероятно трябва баланс по вид и разстояние.
