# Thornvael пакет 7, задача 15 — Аудио одит на пакет 6 (програмно измерване)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернова за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, оригиналите в `thornvael-paket6/` не са пипани.
- **Проверено:** всички **118 mp3** в `~/workspace/your_files/thornvael-paket6/` и подпапките му, декодирани и измерени програмно (ffmpeg/ffprobe + Python numpy/scipy): продължителност, sample rate, канали, bitrate, RMS/peak/crest, клипване, тишина в начало/край (праг −50 dBFS), DC offset, спектрален центроид/flatness/дял енергия над 8 kHz, ниво в първите/последните 5 ms и 250 ms, сходство между файлове (MFCC-подобни мел характеристики + спектрални ленти, envelope корелация и waveform корелация за най-сходните двойки), MD5 дубликати, loop шев на ambient-ите по ниво.
- **Непроверено / честно:** това **НЕ е човешко прослушване**. Изводите „слаб / еднакъв / шумен“ по-долу са от измервания, не от чуване. Не е мерено LUFS/true-peak по broadcast стандарт, не е проверено как runtime пуска звуците (сила по категория, разстояние, ducking, едновременни гласове), не е слушано в играта. „Шумов под“ е оценен косвено (flatness, HF дял, тихи кадри), защото при непрекъснати звуци (дъжд, cast) тихите кадри са самият звук, не шум.

## Направено

Покрити са всички 118 файла, не извадка: `fanfares/` 8, `monster-voices/` 36, `npc-voices/` 16, `sound-ambient/` 4, `sound-footsteps/` 8, `sound-hits/` 18, `sound-magic/` 16, `sound-ui/` 12. Прочетени са и `ivan-audio-audit.md` и звуковите доклади от пакет 6 (ambient, footsteps, hits, magic, ui, monster/npc voices, fanfares) за контекст; числата по-долу са нови измервания върху файловете, както са сега.

### Формат и клипване

- Всички 118 са **44.1 kHz, моно**, mp3 около 192 kbps (измерен bitrate на файла 192–295 kbps заради кратките файлове и mp3 padding). Забележка: ambient-ите в пакет 6 също са моно, за разлика от по-старите ambient чернови, описани като стерео в `ivan-audio-audit.md`.
- **Клипване няма:** 0 семпъла ≥0.999 във всички файлове. Най-висок пик: `sound-hits/hit2_armor_3.mp3` −0.99 dBFS; всички останали са ≤−1.12 dBFS.
- **MD5 дубликати няма:** 118 различни хеша. Waveform корелацията дори на най-сходните по характеристики двойки е близо до 0 (|r| ≤0.26 в топ двойките), т.е. няма копирани/идентични записи; „еднаквостта“ по-долу е сходен тембър/обвивка от една и съща процедурна рецепта, не същият файл.

### Нива: пикът е равен, силата не е

- RMS на 118-те: от **-24.44 dBFS** (`sound-footsteps/step_stone.mp3`) до **-10.24 dBFS** (`sound-magic/magic2_poison-cast.mp3`) — разброс **14.2 dB** при почти еднакви пикове. Това е главният проблем на комплекта: нормализирано е по пик, не по възприемана сила.
- 20-те най-слаби по RMS са изброени в задача 16 и там са поправени като чернови. Следващият след тях е `sound-magic/magic2_earth-impact.mp3` (−18.20 dBFS), т.е. границата не е рязка.
- Най-силните 5 по RMS (обратният проблем — ще заглушават останалите при еднакво пускане): `sound-magic/magic2_poison-cast.mp3` -10.24 dBFS; `sound-magic/magic2_dark-cast.mp3` -10.85 dBFS; `sound-ui/ui2_potion-drink.mp3` -10.86 dBFS; `sound-magic/magic2_lightning-cast.mp3` -10.95 dBFS; `sound-magic/magic2_earth-cast.mp3` -11.70 dBFS.
- Нисък пик (<−2.0 dBFS) имат само 4 файла: `sound-hits/hit2_flesh_3.mp3` (−2.87), `sound-ui/ui2_click.mp3` (−2.79), `sound-hits/hit2_wood_3.mp3` (−2.33), `sound-magic/magic2_ice-impact.mp3` (−2.32). Пиковете около −1.76 dBFS при гласовете и fanfare-ите са категорийна нормализация, не дефект.

| Категория | Файлове | Продължителност s | RMS dBFS (мин–макс) | RMS медиана | Пик dBFS (мин–макс) |
|---|---|---|---|---|---|
| `fanfares/` | 8 | 2.40–3.80 | -18.58 … -14.74 | -15.52 | -1.77 … -1.76 |
| `monster-voices/` | 36 | 1.10–1.30 | -19.41 … -16.36 | -17.04 | -1.83 … -1.58 |
| `npc-voices/` | 16 | 0.81–1.56 | -16.86 … -13.30 | -15.12 | -1.79 … -1.75 |
| `sound-ambient/` | 4 | 48.00–48.00 | -21.10 … -15.23 | -17.69 | -1.27 … -1.25 |
| `sound-footsteps/` | 8 | 2.00–2.00 | -24.44 … -14.59 | -18.52 | -1.31 … -1.12 |
| `sound-hits/` | 18 | 0.40–0.70 | -21.66 … -13.94 | -17.59 | -2.87 … -0.99 |
| `sound-magic/` | 16 | 0.65–1.20 | -21.47 … -10.24 | -15.36 | -2.32 … -1.25 |
| `sound-ui/` | 12 | 0.12–1.80 | -19.59 … -10.86 | -15.11 | -2.79 … -1.19 |

### Тишина, рязко начало/край, DC

- Най-много тишина в начало+край (праг −50 dBFS): `fanfares/fanfare_level-up-b.mp3` 0.536 s (начало 0.000, край 0.536); `sound-footsteps/step_stone.mp3` 0.407 s (начало 0.109, край 0.298); `sound-footsteps/step_wood.mp3` 0.357 s (начало 0.110, край 0.247); `sound-footsteps/step_snow.mp3` 0.343 s (начало 0.109, край 0.234); `sound-footsteps/step_mud.mp3` 0.280 s (начало 0.094, край 0.186); `sound-footsteps/step_ash.mp3` 0.254 s (начало 0.095, край 0.159); `sound-footsteps/step_grass.mp3` 0.242 s (начало 0.103, край 0.139); `sound-footsteps/step_water.mp3` 0.236 s (начало 0.109, край 0.127). Всичките 8 стъпки започват с ~0.09–0.11 s тишина — при пускане в такт с анимацията това е закъснение, не само загубено ниво.
- Рязък старт (ниво в първите 5 ms над −5 dBFS): 23 файла, предимно удари/UI/magic impact. При удар това вероятно е нарочен транзиент; щракване от самия първи семпъл не се вижда (нивото в първата 1 ms е ≤−24.9 dBFS навсякъде), но без слушане не може да се изключи.
- Рязък край (последните 5 ms над −40 dBFS, извън ambient): `sound-magic/magic2_lightning-cast.mp3` -25.3 dBFS; `sound-magic/magic2_fire-cast.mp3` -26.3 dBFS; `sound-magic/magic2_earth-cast.mp3` -30.3 dBFS; `sound-magic/magic2_dark-cast.mp3` -37.7 dBFS; `sound-hits/hit2_magic_3.mp3` -37.8 dBFS; `sound-hits/hit2_magic_2.mp3` -39.8 dBFS. Тези файлове свършват, докато звукът още е силен — най-вероятните кандидати за чуваемо отрязване; искат fade-out или по-дълга опашка. Не са сред 20-те най-слаби и не са поправяни в задача 16.
- DC offset над 0.0015: `sound-magic/magic2_fire-impact.mp3` 0.00476; `sound-magic/magic2_fire-cast.mp3` 0.00397; `sound-hits/hit2_flesh_1.mp3` -0.00397; `sound-magic/magic2_earth-cast.mp3` 0.00386; `sound-magic/magic2_dark-impact.mp3` 0.00262; `sound-hits/hit2_flesh_2.mp3` -0.00210; `sound-footsteps/step_ash.mp3` 0.00190. Малък е (под −46 dBFS), но при gain/compression в runtime може да яде headroom; лек highpass го маха.

### Шумни / остри (по измерване)

Критерий: спектрална flatness >0.008 или дял енергия над 8 kHz >3%. Това хваща hiss/острота, но и нарочно шумови звуци (сняг, пясък, лед) — затова е „кандидат за прослушване“, не присъда.
- Най-голям HF дял: `sound-magic/magic2_ice-impact.mp3` 76.5% над 8 kHz, центроид 12105 Hz, flatness 0.0553; `sound-footsteps/step_snow.mp3` 25.3% над 8 kHz, центроид 5924 Hz, flatness 0.0458; `sound-ui/ui2_click.mp3` 11.3% над 8 kHz, центроид 2964 Hz, flatness 0.0102; `sound-magic/magic2_ice-cast.mp3` 4.1% над 8 kHz, центроид 3604 Hz, flatness 0.0000; `monster-voices/voice_dune-scarab.mp3` 3.8% над 8 kHz, центроид 3085 Hz, flatness 0.0152; `monster-voices/voice_cinder-shaman.mp3` 3.5% над 8 kHz, центроид 3523 Hz, flatness 0.0209; `monster-voices/voice_cinderling.mp3` 3.5% над 8 kHz, центроид 3091 Hz, flatness 0.0204; `monster-voices/voice_lantern-eel.mp3` 3.4% над 8 kHz, центроид 2820 Hz, flatness 0.0148.
- Извън класа: `sound-magic/magic2_ice-impact.mp3` (76.5% от енергията над 8 kHz, центроид 12105 Hz) и `sound-footsteps/step_snow.mp3` (25.3%, 5924 Hz). При гласовете най-шумови по flatness са `voice_cinder-shaman` (0.0209), `voice_cinderling` (0.0204), `voice_dune-scarab` (0.0152), `voice_lantern-eel` (0.0148) — огнените/малките видове носят най-много шумов слой.

### Еднакви / почти еднакви

- 37 файла имат най-близък съсед с feature сходство ≥0.97, 57 — ≥0.95. Концентрацията е в `monster-voices/` (една рецепта, близки продължителности 1.10–1.30 s) и във вариантните тройки на ударите.
- Най-сходни двойки (feature sim / envelope корелация / waveform корелация):
  - `monster-voices/voice_ash-weaver.mp3` ↔ `monster-voices/voice_cinderhorn.mp3`: sim 0.992, envelope r=0.877, waveform r=0.041
  - `monster-voices/voice_hollow-knight.mp3` ↔ `monster-voices/voice_sand-raider.mp3`: sim 0.992, envelope r=0.797, waveform r=-0.054
  - `sound-hits/hit2_armor_2.mp3` ↔ `sound-hits/hit2_armor_3.mp3`: sim 0.990, envelope r=0.999, waveform r=-0.024
  - `sound-magic/magic2_wind-impact.mp3` ↔ `sound-ui/ui2_map-open.mp3`: sim 0.989, envelope r=-0.185, waveform r=0.03
  - `monster-voices/voice_cultist-warden.mp3` ↔ `monster-voices/voice_night-orchard.mp3`: sim 0.986, envelope r=0.819, waveform r=0.047
  - `monster-voices/voice_ash-weaver.mp3` ↔ `monster-voices/voice_fallen-shaman.mp3`: sim 0.986, envelope r=0.843, waveform r=0.047
  - `sound-hits/hit2_flesh_1.mp3` ↔ `sound-magic/magic2_fire-impact.mp3`: sim 0.984, envelope r=0.961, waveform r=—
  - `sound-magic/magic2_wind-impact.mp3` ↔ `sound-ui/ui2_page-turn.mp3`: sim 0.983, envelope r=-0.191, waveform r=-0.035
  - `npc-voices/npc_moneylender.mp3` ↔ `npc-voices/npc_tax-collector.mp3`: sim 0.982, envelope r=0.621, waveform r=-0.091
  - `sound-hits/hit2_flesh_2.mp3` ↔ `sound-hits/hit2_flesh_3.mp3`: sim 0.981, envelope r=0.966, waveform r=-0.255
  - `sound-ui/ui2_map-open.mp3` ↔ `sound-ui/ui2_open.mp3`: sim 0.980, envelope r=0.764, waveform r=—
  - `monster-voices/voice_ash-weaver.mp3` ↔ `monster-voices/voice_redglass-drake.mp3`: sim 0.979, envelope r=0.831, waveform r=0.036
- Практически най-важно: `hit2_armor_2` ↔ `hit2_armor_3` (sim 0.990, envelope r=0.999, еднаква продължителност 0.70 s) и тройките flesh/wood/bone варианти — вариантите се различават повече по ниво, отколкото по характер. При чудовищата `voice_ash-weaver` ↔ `voice_cinderhorn` и `voice_hollow-knight` ↔ `voice_sand-raider` са на sim 0.992.
- Кръстосано: `sound-ui/ui2_map-open.mp3` ↔ `sound-magic/magic2_wind-impact.mp3` sim 0.989 — UI звук и магически удар с почти същ тембър; в играта може да се бъркат.

### Loop точки (ambient)

| Файл | RMS dBFS | Първи 250 ms | Последни 250 ms | Разлика | Скок първи↔последен семпъл |
|---|---|---|---|---|---|
| `sound-ambient/ambient2_night.mp3` | -21.10 | -22.61 dBFS | -22.67 dBFS | 0.06 dB | 0.0002 |
| `sound-ambient/ambient2_rain.mp3` | -15.23 | -15.69 dBFS | -15.49 dBFS | 0.20 dB | 0.0017 |
| `sound-ambient/ambient2_town.mp3` | -17.46 | -17.71 dBFS | -16.88 dBFS | 0.83 dB | 0.0000 |
| `sound-ambient/ambient2_wind.mp3` | -17.91 | -16.08 dBFS | -15.34 dBFS | 0.74 dB | 0.0001 |

Шев по ниво не се очаква (разлика 0.06–0.83 dB, скок на семпъла ≤0.0017), съвпада с crossfade конструкцията от пакет 6. Не е слушано на повторение. `ambient2_night` е с 3.5–5.9 dB по-тих RMS от другите три ambient-а — ако четирите се пускат с една сила, нощта ще изчезва; поправена чернова има в задача 16.

### Пълна таблица — всички 118 файла

Измерване: продължителност / RMS / пик / тишина начало+край (праг −50 dBFS) / спектрален центроид / най-близък съсед по feature сходство. Флагове: слаб RMS <−18 dBFS; много силен RMS >−12; нисък пик <−2.0; тишина начало >0.05 s или край >0.08 s; шумен/остър flatness >0.008 или HF >3%; |DC| >0.0015; рязък старт/край по ниво в първите/последните 5 ms; сходство ≥0.97.

| Файл | Проблем | Измерване | Препоръка |
|---|---|---|---|
| `fanfares/fanfare_boss-defeated-a.mp3` | няма измерен флаг | 3.80 s; RMS -15.39; пик -1.76; тишина 0.000+0.032 s; центроид 347 Hz; HF 0.0%; sim 0.854 → `fanfare_level-up-a.mp3` | остава както е; само човешко прослушване |
| `fanfares/fanfare_boss-defeated-b.mp3` | няма измерен флаг | 3.60 s; RMS -15.19; пик -1.76; тишина 0.000+0.007 s; центроид 370 Hz; HF 0.0%; sim 0.849 → `fanfare_victory-a.mp3` | остава както е; само човешко прослушване |
| `fanfares/fanfare_level-up-a.mp3` | няма измерен флаг | 3.20 s; RMS -16.25; пик -1.77; тишина 0.000+0.022 s; центроид 438 Hz; HF 0.0%; sim 0.957 → `fanfare_victory-a.mp3` | остава както е; само човешко прослушване |
| `fanfares/fanfare_level-up-b.mp3` | слаб (нисък RMS); тишина в начало/край | 2.60 s; RMS -18.58; пик -1.77; тишина 0.000+0.536 s; центроид 579 Hz; HF 0.0%; sim 0.765 → `ui2_levelup.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `fanfares/fanfare_quest-complete-a.mp3` | няма измерен флаг | 2.60 s; RMS -14.74; пик -1.76; тишина 0.000+0.026 s; центроид 270 Hz; HF 0.0%; sim 0.867 → `fanfare_victory-a.mp3` | остава както е; само човешко прослушване |
| `fanfares/fanfare_quest-complete-b.mp3` | тишина в начало/край | 2.40 s; RMS -16.23; пик -1.76; тишина 0.000+0.187 s; центроид 311 Hz; HF 0.0%; sim 0.854 → `fanfare_victory-b.mp3` | trim на тишината с малък pad + fade |
| `fanfares/fanfare_victory-a.mp3` | няма измерен флаг | 2.80 s; RMS -15.64; пик -1.76; тишина 0.000+0.023 s; центроид 385 Hz; HF 0.0%; sim 0.957 → `fanfare_level-up-a.mp3` | остава както е; само човешко прослушване |
| `fanfares/fanfare_victory-b.mp3` | тишина в начало/край | 2.40 s; RMS -15.14; пик -1.77; тишина 0.000+0.122 s; центроид 322 Hz; HF 0.0%; sim 0.854 → `fanfare_quest-complete-b.mp3` | trim на тишината с малък pad + fade |
| `monster-voices/voice_anvilmaw-smith.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.27 s; RMS -17.07; пик -1.68; тишина 0.003+0.006 s; центроид 1998 Hz; HF 1.5%; sim 0.979 → `voice_ash-weaver.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_ash-weaver.mp3` | шумен/остър (HF); почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -17.22; пик -1.74; тишина 0.004+0.007 s; центроид 2497 Hz; HF 1.6%; sim 0.992 → `voice_cinderhorn.mp3` | HF shelf надолу / lowpass и прослушване за hiss; вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_basalt-brute.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.21 s; RMS -16.44; пик -1.76; тишина 0.004+0.008 s; центроид 1036 Hz; HF 0.0%; sim 0.975 → `voice_doom-knight.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_briar-hound.mp3` | няма измерен флаг | 1.10 s; RMS -16.73; пик -1.68; тишина 0.004+0.006 s; центроид 1870 Hz; HF 0.3%; sim 0.952 → `voice_spore-matron.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_cinder-shaman.mp3` | шумен/остър (HF) | 1.10 s; RMS -16.92; пик -1.67; тишина 0.003+0.005 s; центроид 3523 Hz; HF 3.5%; sim 0.963 → `voice_cinderling.mp3` | HF shelf надолу / lowpass и прослушване за hiss |
| `monster-voices/voice_cinderhorn.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.20 s; RMS -17.29; пик -1.74; тишина 0.004+0.007 s; центроид 2413 Hz; HF 1.6%; sim 0.992 → `voice_ash-weaver.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_cinderling.mp3` | шумен/остър (HF) | 1.10 s; RMS -17.06; пик -1.58; тишина 0.003+0.007 s; центроид 3091 Hz; HF 3.5%; sim 0.963 → `voice_cinder-shaman.mp3` | HF shelf надолу / lowpass и прослушване за hiss |
| `monster-voices/voice_claw-viper.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.14 s; RMS -17.21; пик -1.71; тишина 0.005+0.010 s; центроид 1551 Hz; HF 0.1%; sim 0.976 → `voice_witch-doctor.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_crowned-maw.mp3` | няма измерен флаг | 1.16 s; RMS -16.77; пик -1.77; тишина 0.004+0.009 s; центроид 1324 Hz; HF 0.1%; sim 0.959 → `voice_witch-doctor.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_cultist-warden.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.13 s; RMS -17.04; пик -1.72; тишина 0.004+0.005 s; центроид 1844 Hz; HF 0.3%; sim 0.986 → `voice_night-orchard.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_doom-knight.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.19 s; RMS -16.41; пик -1.75; тишина 0.004+0.006 s; центроид 1151 Hz; HF 0.1%; sim 0.979 → `voice_sand-raider.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_dune-beast.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.11 s; RMS -16.97; пик -1.76; тишина 0.004+0.009 s; центроид 1585 Hz; HF 0.2%; sim 0.974 → `voice_flintback.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_dune-lurker.mp3` | няма измерен флаг | 1.10 s; RMS -17.06; пик -1.78; тишина 0.005+0.006 s; центроид 1952 Hz; HF 0.3%; sim 0.968 → `voice_thorn-boar.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_dune-scarab.mp3` | слаб (нисък RMS); шумен/остър (HF); почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -19.41; пик -1.75; тишина 0.004+0.008 s; центроид 3085 Hz; HF 3.8%; sim 0.979 → `voice_lantern-eel.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `monster-voices/voice_fallen-shaman.mp3` | шумен/остър (HF); почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -17.53; пик -1.70; тишина 0.004+0.006 s; центроид 2646 Hz; HF 1.6%; sim 0.986 → `voice_ash-weaver.mp3` | HF shelf надолу / lowpass и прослушване за hiss; вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_fetish-blowdart.mp3` | няма измерен флаг | 1.10 s; RMS -17.19; пик -1.82; тишина 0.004+0.004 s; центроид 2069 Hz; HF 0.4%; sim 0.957 → `voice_quill-fiend.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_flintback.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.14 s; RMS -16.64; пик -1.77; тишина 0.004+0.008 s; центроид 1477 Hz; HF 0.1%; sim 0.974 → `voice_dune-beast.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_gloom-stag.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.11 s; RMS -17.31; пик -1.74; тишина 0.004+0.007 s; центроид 2080 Hz; HF 0.4%; sim 0.978 → `voice_thorn-boar.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_greater-mummy.mp3` | няма измерен флаг | 1.16 s; RMS -17.52; пик -1.74; тишина 0.004+0.007 s; центроид 1502 Hz; HF 0.1%; sim 0.965 → `voice_flintback.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_hollow-king.mp3` | няма измерен флаг | 1.24 s; RMS -16.94; пик -1.72; тишина 0.004+0.006 s; центроид 823 Hz; HF 0.0%; sim 0.940 → `voice_basalt-brute.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_hollow-knight.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.13 s; RMS -17.43; пик -1.76; тишина 0.003+0.007 s; центроид 1366 Hz; HF 0.1%; sim 0.992 → `voice_sand-raider.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_lantern-eel.mp3` | шумен/остър (HF); почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -16.73; пик -1.80; тишина 0.003+0.004 s; центроид 2820 Hz; HF 3.4%; sim 0.979 → `voice_dune-scarab.mp3` | HF shelf надолу / lowpass и прослушване за hiss; вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_maggot-swarm.mp3` | слаб (нисък RMS) | 1.10 s; RMS -19.13; пик -1.72; тишина 0.004+0.007 s; центроид 1784 Hz; HF 0.2%; sim 0.950 → `voice_dune-lurker.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `monster-voices/voice_mire-wisp.mp3` | шумен/остър (HF) | 1.10 s; RMS -17.37; пик -1.71; тишина 0.003+0.007 s; центроид 2216 Hz; HF 1.3%; sim 0.951 → `voice_cinderling.mp3` | HF shelf надолу / lowpass и прослушване за hiss |
| `monster-voices/voice_night-orchard.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.14 s; RMS -17.41; пик -1.82; тишина 0.004+0.008 s; центроид 1748 Hz; HF 0.3%; sim 0.986 → `voice_cultist-warden.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_pale-burrower.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -16.89; пик -1.76; тишина 0.005+0.005 s; центроид 1658 Hz; HF 0.2%; sim 0.974 → `voice_thorn-boar.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_quill-fiend.mp3` | няма измерен флаг | 1.10 s; RMS -16.88; пик -1.77; тишина 0.004+0.008 s; центроид 1846 Hz; HF 0.3%; sim 0.957 → `voice_thorn-boar.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_redglass-drake.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.18 s; RMS -16.87; пик -1.70; тишина 0.005+0.010 s; центроид 2102 Hz; HF 1.2%; sim 0.979 → `voice_ash-weaver.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_rootbound.mp3` | няма измерен флаг | 1.17 s; RMS -16.79; пик -1.71; тишина 0.003+0.009 s; центроид 1302 Hz; HF 0.1%; sim 0.963 → `voice_witch-doctor.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_salt-crab.mp3` | няма измерен флаг | 1.13 s; RMS -17.04; пик -1.76; тишина 0.005+0.006 s; центроид 1290 Hz; HF 0.1%; sim 0.887 → `voice_pale-burrower.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_sand-raider.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.12 s; RMS -17.34; пик -1.76; тишина 0.005+0.009 s; центроид 1299 Hz; HF 0.1%; sim 0.992 → `voice_hollow-knight.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_silt-colossus.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.30 s; RMS -16.52; пик -1.76; тишина 0.004+0.009 s; центроид 1030 Hz; HF 0.0%; sim 0.971 → `voice_basalt-brute.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_spore-matron.mp3` | няма измерен флаг | 1.10 s; RMS -16.65; пик -1.83; тишина 0.004+0.007 s; центроид 1750 Hz; HF 0.2%; sim 0.962 → `voice_pale-burrower.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_thorn-boar.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -17.37; пик -1.83; тишина 0.004+0.007 s; центроид 1739 Hz; HF 0.2%; sim 0.978 → `voice_gloom-stag.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `monster-voices/voice_wendigo-bruiser.mp3` | няма измерен флаг | 1.22 s; RMS -16.74; пик -1.72; тишина 0.004+0.007 s; центроид 939 Hz; HF 0.0%; sim 0.938 → `voice_silt-colossus.mp3` | остава както е; само човешко прослушване |
| `monster-voices/voice_witch-doctor.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.10 s; RMS -16.36; пик -1.81; тишина 0.004+0.008 s; центроид 1361 Hz; HF 0.1%; sim 0.976 → `voice_claw-viper.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_baker.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.56 s; RMS -13.46; пик -1.75; тишина 0.004+0.008 s; центроид 598 Hz; HF 0.0%; sim 0.974 → `npc_stablehand.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_beggar.mp3` | няма измерен флаг | 0.81 s; RMS -16.69; пик -1.76; тишина 0.006+0.009 s; центроид 738 Hz; HF 0.0%; sim 0.930 → `npc_guard.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_blacksmith.mp3` | няма измерен флаг | 0.92 s; RMS -16.86; пик -1.77; тишина 0.007+0.009 s; центроид 672 Hz; HF 0.0%; sim 0.945 → `npc_butcher.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_butcher.mp3` | няма измерен флаг | 1.03 s; RMS -16.28; пик -1.76; тишина 0.007+0.004 s; центроид 588 Hz; HF 0.0%; sim 0.945 → `npc_blacksmith.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_fortune-teller.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.92 s; RMS -13.90; пик -1.75; тишина 0.005+0.008 s; центроид 665 Hz; HF 0.0%; sim 0.974 → `npc_scribe.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_guard.mp3` | няма измерен флаг | 1.47 s; RMS -15.90; пик -1.78; тишина 0.006+0.007 s; центроид 669 Hz; HF 0.0%; sim 0.930 → `npc_beggar.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_herbalist.mp3` | няма измерен флаг | 1.54 s; RMS -13.37; пик -1.76; тишина 0.005+0.008 s; центроид 723 Hz; HF 0.0%; sim 0.821 → `npc_fortune-teller.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_innkeeper.mp3` | няма измерен флаг | 1.00 s; RMS -16.37; пик -1.79; тишина 0.006+0.006 s; центроид 767 Hz; HF 0.0%; sim 0.747 → `npc_scribe.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_merchant.mp3` | няма измерен флаг | 1.25 s; RMS -15.13; пик -1.76; тишина 0.005+0.006 s; центроид 499 Hz; HF 0.0%; sim 0.930 → `npc_moneylender.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_moneylender.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.86 s; RMS -14.61; пик -1.78; тишина 0.005+0.006 s; центроид 580 Hz; HF 0.0%; sim 0.982 → `npc_tax-collector.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_priest.mp3` | няма измерен флаг | 1.01 s; RMS -16.39; пик -1.77; тишина 0.006+0.007 s; центроид 879 Hz; HF 0.0%; sim 0.721 → `npc_veteran.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_scribe.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.82 s; RMS -15.11; пик -1.77; тишина 0.005+0.006 s; центроид 670 Hz; HF 0.0%; sim 0.974 → `npc_fortune-teller.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_stablehand.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 1.47 s; RMS -13.30; пик -1.76; тишина 0.004+0.004 s; центроид 654 Hz; HF 0.0%; sim 0.974 → `npc_baker.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_tax-collector.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.95 s; RMS -13.33; пик -1.76; тишина 0.005+0.006 s; центроид 532 Hz; HF 0.0%; sim 0.982 → `npc_moneylender.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `npc-voices/npc_thief.mp3` | няма измерен флаг | 1.51 s; RMS -13.87; пик -1.75; тишина 0.005+0.004 s; центроид 648 Hz; HF 0.0%; sim 0.933 → `npc_baker.mp3` | остава както е; само човешко прослушване |
| `npc-voices/npc_veteran.mp3` | няма измерен флаг | 0.90 s; RMS -15.86; пик -1.77; тишина 0.008+0.008 s; центроид 794 Hz; HF 0.0%; sim 0.721 → `npc_priest.mp3` | остава както е; само човешко прослушване |
| `sound-ambient/ambient2_night.mp3` | слаб (нисък RMS) | 48.00 s; RMS -21.10; пик -1.27; тишина 0.000+0.002 s; центроид 1063 Hz; HF 0.0%; sim 0.323 → `npc_merchant.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-ambient/ambient2_rain.mp3` | няма измерен флаг | 48.00 s; RMS -15.23; пик -1.25; тишина 0.000+0.000 s; центроид 3702 Hz; HF 1.0%; sim 0.800 → `voice_cinderhorn.mp3` | остава както е; само човешко прослушване |
| `sound-ambient/ambient2_town.mp3` | няма измерен флаг | 48.00 s; RMS -17.46; пик -1.27; тишина 0.000+0.000 s; центроид 1034 Hz; HF 0.0%; sim 0.849 → `ambient2_wind.mp3` | остава както е; само човешко прослушване |
| `sound-ambient/ambient2_wind.mp3` | няма измерен флаг | 48.00 s; RMS -17.91; пик -1.27; тишина 0.000+0.001 s; центроид 967 Hz; HF 0.0%; sim 0.849 → `ambient2_town.mp3` | остава както е; само човешко прослушване |
| `sound-footsteps/step_ash.mp3` | тишина в начало/край; DC offset | 2.00 s; RMS -17.60; пик -1.26; тишина 0.095+0.159 s; центроид 705 Hz; HF 0.0%; sim 0.792 → `step_wood.mp3` | trim на тишината с малък pad + fade; highpass 25–40 Hz |
| `sound-footsteps/step_grass.mp3` | слаб (нисък RMS); тишина в начало/край | 2.00 s; RMS -19.16; пик -1.27; тишина 0.103+0.139 s; центроид 1456 Hz; HF 0.0%; sim 0.723 → `step_ash.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-footsteps/step_mud.mp3` | тишина в начало/край | 2.00 s; RMS -14.59; пик -1.27; тишина 0.094+0.186 s; центроид 210 Hz; HF 0.0%; sim 0.861 → `step_wood.mp3` | trim на тишината с малък pad + fade |
| `sound-footsteps/step_sand.mp3` | тишина в начало/край; шумен/остър (HF) | 2.00 s; RMS -17.64; пик -1.27; тишина 0.112+0.090 s; центроид 3570 Hz; HF 1.1%; sim 0.516 → `hit2_bone_1.mp3` | trim на тишината с малък pad + fade; HF shelf надолу / lowpass и прослушване за hiss |
| `sound-footsteps/step_snow.mp3` | слаб (нисък RMS); тишина в начало/край; шумен/остър (HF) | 2.00 s; RMS -21.67; пик -1.12; тишина 0.109+0.234 s; центроид 5924 Hz; HF 25.3%; sim 0.725 → `voice_mire-wisp.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-footsteps/step_stone.mp3` | слаб (нисък RMS); тишина в начало/край; шумен/остър (HF) | 2.00 s; RMS -24.44; пик -1.26; тишина 0.109+0.298 s; центроид 2653 Hz; HF 2.3%; sim 0.631 → `step_snow.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-footsteps/step_water.mp3` | слаб (нисък RMS); тишина в начало/край | 2.00 s; RMS -19.93; пик -1.31; тишина 0.109+0.127 s; центроид 1735 Hz; HF 0.1%; sim 0.708 → `magic2_lightning-cast.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-footsteps/step_wood.mp3` | тишина в начало/край | 2.00 s; RMS -17.88; пик -1.26; тишина 0.110+0.247 s; центроид 202 Hz; HF 0.0%; sim 0.861 → `step_mud.mp3` | trim на тишината с малък pad + fade |
| `sound-hits/hit2_armor_1.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик) | 0.70 s; RMS -21.18; пик -1.78; тишина 0.000+0.016 s; центроид 1813 Hz; HF 1.1%; sim 0.784 → `hit2_armor_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_armor_2.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик); почти еднакъв с друг файл (feature sim ≥0.97) | 0.70 s; RMS -20.24; пик -1.30; тишина 0.000+0.019 s; центроид 1961 Hz; HF 1.2%; sim 0.990 → `hit2_armor_3.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_armor_3.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик); почти еднакъв с друг файл (feature sim ≥0.97) | 0.70 s; RMS -21.66; пик -0.99; тишина 0.000+0.018 s; центроид 2071 Hz; HF 1.2%; sim 0.990 → `hit2_armor_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_bone_1.mp3` | слаб (нисък RMS); тишина в начало/край; рязък старт (<5 ms до почти пик) | 0.40 s; RMS -20.44; пик -1.25; тишина 0.000+0.101 s; центроид 3179 Hz; HF 0.1%; sim 0.934 → `hit2_bone_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_bone_2.mp3` | слаб (нисък RMS) | 0.40 s; RMS -19.57; пик -1.28; тишина 0.010+0.075 s; центроид 3445 Hz; HF 0.0%; sim 0.952 → `hit2_bone_3.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_bone_3.mp3` | слаб (нисък RMS) | 0.40 s; RMS -19.73; пик -1.27; тишина 0.020+0.047 s; центроид 3603 Hz; HF 0.0%; sim 0.952 → `hit2_bone_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_flesh_1.mp3` | DC offset; рязък старт (<5 ms до почти пик); почти еднакъв с друг файл (feature sim ≥0.97) | 0.45 s; RMS -14.93; пик -1.27; тишина 0.001+0.019 s; центроид 97 Hz; HF 0.0%; sim 0.984 → `magic2_fire-impact.mp3` | highpass 25–40 Hz; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент); вариация pitch/tempo/EQ на единия от двойката |
| `sound-hits/hit2_flesh_2.mp3` | DC offset; рязък старт (<5 ms до почти пик); почти еднакъв с друг файл (feature sim ≥0.97) | 0.45 s; RMS -15.77; пик -1.27; тишина 0.000+0.011 s; центроид 118 Hz; HF 0.0%; sim 0.981 → `hit2_flesh_3.mp3` | highpass 25–40 Hz; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент); вариация pitch/tempo/EQ на единия от двойката |
| `sound-hits/hit2_flesh_3.mp3` | нисък пик; почти еднакъв с друг файл (feature sim ≥0.97) | 0.45 s; RMS -16.30; пик -2.87; тишина 0.000+0.015 s; центроид 147 Hz; HF 0.0%; sim 0.981 → `hit2_flesh_2.mp3` | gain до общ пик около −1.2 dBFS; вариация pitch/tempo/EQ на единия от двойката |
| `sound-hits/hit2_magic_1.mp3` | няма измерен флаг | 0.55 s; RMS -13.94; пик -1.27; тишина 0.001+0.001 s; центроид 1385 Hz; HF 0.0%; sim 0.648 → `ui2_success.mp3` | остава както е; само човешко прослушване |
| `sound-hits/hit2_magic_2.mp3` | рязък край (звукът е силен в последните 5 ms) | 0.55 s; RMS -13.99; пик -1.27; тишина 0.000+0.002 s; центроид 1654 Hz; HF 0.0%; sim 0.698 → `hit2_magic_3.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); fade-out 40–80 ms или по-дълга опашка |
| `sound-hits/hit2_magic_3.mp3` | рязък край (звукът е силен в последните 5 ms) | 0.55 s; RMS -14.15; пик -1.27; тишина 0.000+0.001 s; центроид 1946 Hz; HF 0.0%; sim 0.698 → `hit2_magic_2.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); fade-out 40–80 ms или по-дълга опашка |
| `sound-hits/hit2_stone_1.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик) | 0.50 s; RMS -18.83; пик -1.67; тишина 0.000+0.017 s; центроид 871 Hz; HF 0.0%; sim 0.940 → `hit2_stone_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-hits/hit2_stone_2.mp3` | рязък старт (<5 ms до почти пик) | 0.50 s; RMS -17.93; пик -1.28; тишина 0.000+0.018 s; центроид 770 Hz; HF 0.0%; sim 0.940 → `hit2_stone_1.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-hits/hit2_stone_3.mp3` | рязък старт (<5 ms до почти пик) | 0.50 s; RMS -17.97; пик -1.27; тишина 0.000+0.019 s; центроид 968 Hz; HF 0.0%; sim 0.898 → `hit2_stone_2.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-hits/hit2_wood_1.mp3` | рязък старт (<5 ms до почти пик) | 0.40 s; RMS -17.24; пик -1.27; тишина 0.000+0.010 s; центроид 219 Hz; HF 0.0%; sim 0.968 → `hit2_wood_2.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-hits/hit2_wood_2.mp3` | рязък старт (<5 ms до почти пик) | 0.40 s; RMS -15.96; пик -1.31; тишина 0.000+0.008 s; центроид 278 Hz; HF 0.0%; sim 0.968 → `hit2_wood_1.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-hits/hit2_wood_3.mp3` | нисък пик; рязък старт (<5 ms до почти пик) | 0.40 s; RMS -16.16; пик -2.33; тишина 0.000+0.011 s; центроид 323 Hz; HF 0.0%; sim 0.707 → `fanfare_victory-b.mp3` | gain до общ пик около −1.2 dBFS; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-magic/magic2_dark-cast.mp3` | много силен (висок RMS); рязък край (звукът е силен в последните 5 ms) | 1.10 s; RMS -10.85; пик -1.27; тишина 0.000+0.002 s; центроид 113 Hz; HF 0.0%; sim 0.668 → `magic2_earth-cast.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); fade-out 40–80 ms или по-дълга опашка |
| `sound-magic/magic2_dark-impact.mp3` | DC offset; рязък старт (<5 ms до почти пик) | 0.85 s; RMS -15.71; пик -1.27; тишина 0.001+0.012 s; центроид 72 Hz; HF 0.0%; sim 0.864 → `magic2_fire-impact.mp3` | highpass 25–40 Hz; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-magic/magic2_earth-cast.mp3` | много силен (висок RMS); DC offset; рязък край (звукът е силен в последните 5 ms) | 1.00 s; RMS -11.70; пик -1.27; тишина 0.002+0.002 s; центроид 90 Hz; HF 0.0%; sim 0.954 → `hit2_flesh_1.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); highpass 25–40 Hz; fade-out 40–80 ms или по-дълга опашка |
| `sound-magic/magic2_earth-impact.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик) | 0.90 s; RMS -18.20; пик -1.27; тишина 0.001+0.066 s; центроид 136 Hz; HF 0.0%; sim 0.580 → `magic2_dark-impact.mp3` | вдигане на RMS с компресия+makeup или по-силно пускане в runtime; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-magic/magic2_fire-cast.mp3` | DC offset; рязък край (звукът е силен в последните 5 ms) | 1.00 s; RMS -15.00; пик -1.28; тишина 0.002+0.000 s; центроид 2161 Hz; HF 0.0%; sim 0.643 → `voice_crowned-maw.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); highpass 25–40 Hz; fade-out 40–80 ms или по-дълга опашка |
| `sound-magic/magic2_fire-impact.mp3` | DC offset; рязък старт (<5 ms до почти пик); почти еднакъв с друг файл (feature sim ≥0.97) | 0.80 s; RMS -14.33; пик -1.29; тишина 0.001+0.009 s; центроид 80 Hz; HF 0.0%; sim 0.984 → `hit2_flesh_1.mp3` | highpass 25–40 Hz; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент); вариация pitch/tempo/EQ на единия от двойката |
| `sound-magic/magic2_holy-cast.mp3` | няма измерен флаг | 1.20 s; RMS -13.44; пик -1.27; тишина 0.000+0.003 s; центроид 844 Hz; HF 0.0%; sim 0.726 → `ui2_potion-drink.mp3` | остава както е; само човешко прослушване |
| `sound-magic/magic2_holy-impact.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик) | 0.85 s; RMS -18.02; пик -1.27; тишина 0.000+0.005 s; центроид 1243 Hz; HF 0.0%; sim 0.489 → `hit2_armor_3.mp3` | вдигане на RMS с компресия+makeup или по-силно пускане в runtime; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-magic/magic2_ice-cast.mp3` | шумен/остър (HF); рязък старт (<5 ms до почти пик) | 1.00 s; RMS -13.87; пик -1.27; тишина 0.000+0.007 s; центроид 3604 Hz; HF 4.1%; sim 0.695 → `magic2_lightning-cast.mp3` | HF shelf надолу / lowpass и прослушване за hiss; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-magic/magic2_ice-impact.mp3` | слаб (нисък RMS); нисък пик; тишина в начало/край; шумен/остър (HF) | 0.70 s; RMS -21.13; пик -2.32; тишина 0.000+0.173 s; центроид 12105 Hz; HF 76.5%; sim 0.668 → `step_snow.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-magic/magic2_lightning-cast.mp3` | много силен (висок RMS); рязък край (звукът е силен в последните 5 ms) | 0.85 s; RMS -10.95; пик -1.25; тишина 0.001+0.000 s; центроид 1285 Hz; HF 0.2%; sim 0.823 → `magic2_poison-cast.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); fade-out 40–80 ms или по-дълга опашка |
| `sound-magic/magic2_lightning-impact.mp3` | слаб (нисък RMS) | 0.90 s; RMS -21.47; пик -1.26; тишина 0.000+0.026 s; центроид 1394 Hz; HF 2.0%; sim 0.812 → `hit2_stone_1.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-magic/magic2_poison-cast.mp3` | много силен (висок RMS) | 1.10 s; RMS -10.24; пик -1.27; тишина 0.001+0.006 s; центроид 813 Hz; HF 0.0%; sim 0.823 → `magic2_lightning-cast.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране) |
| `sound-magic/magic2_poison-impact.mp3` | слаб (нисък RMS) | 0.70 s; RMS -18.81; пик -1.27; тишина 0.000+0.013 s; центроид 1096 Hz; HF 0.0%; sim 0.724 → `ui2_potion-drink.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-magic/magic2_wind-cast.mp3` | няма измерен флаг | 0.95 s; RMS -17.05; пик -1.26; тишина 0.027+0.009 s; центроид 1501 Hz; HF 0.0%; sim 0.960 → `ui2_open.mp3` | остава както е; само човешко прослушване |
| `sound-magic/magic2_wind-impact.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.65 s; RMS -17.68; пик -1.26; тишина 0.001+0.004 s; центроид 2297 Hz; HF 0.0%; sim 0.989 → `ui2_map-open.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `sound-ui/ui2_click.mp3` | нисък пик; шумен/остър (HF); рязък старт (<5 ms до почти пик) | 0.12 s; RMS -17.22; пик -2.79; тишина 0.000+0.004 s; центроид 2964 Hz; HF 11.3%; sim 0.555 → `hit2_bone_2.mp3` | gain до общ пик около −1.2 dBFS; HF shelf надолу / lowpass и прослушване за hiss; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-ui/ui2_close.mp3` | рязък старт (<5 ms до почти пик) | 0.32 s; RMS -16.64; пик -1.27; тишина 0.000+0.002 s; центроид 958 Hz; HF 0.0%; sim 0.715 → `ambient2_wind.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-ui/ui2_coin.mp3` | рязък старт (<5 ms до почти пик) | 0.50 s; RMS -15.33; пик -1.27; тишина 0.000+0.015 s; центроид 2980 Hz; HF 0.0%; sim 0.670 → `magic2_ice-cast.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-ui/ui2_equip.mp3` | слаб (нисък RMS); рязък старт (<5 ms до почти пик) | 0.55 s; RMS -19.59; пик -1.19; тишина 0.000+0.015 s; центроид 1580 Hz; HF 1.3%; sim 0.436 → `hit2_armor_2.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-ui/ui2_error.mp3` | няма измерен флаг | 0.45 s; RMS -14.80; пик -1.27; тишина 0.000+0.002 s; центроид 188 Hz; HF 0.0%; sim 0.781 → `magic2_earth-cast.mp3` | остава както е; само човешко прослушване |
| `sound-ui/ui2_levelup.mp3` | тишина в начало/край | 1.80 s; RMS -13.82; пик -1.27; тишина 0.000+0.160 s; центроид 473 Hz; HF 0.0%; sim 0.790 → `ui2_potion-drink.mp3` | trim на тишината с малък pad + fade |
| `sound-ui/ui2_map-open.mp3` | слаб (нисък RMS); почти еднакъв с друг файл (feature sim ≥0.97) | 0.75 s; RMS -18.40; пик -1.27; тишина 0.022+0.015 s; центроид 2003 Hz; HF 0.0%; sim 0.989 → `magic2_wind-impact.mp3` | поправена чернова в задача 16 (`paket7-016/`), чака прослушване/одобрение |
| `sound-ui/ui2_open.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.45 s; RMS -14.31; пик -1.27; тишина 0.001+0.004 s; центроид 1733 Hz; HF 0.0%; sim 0.980 → `ui2_map-open.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `sound-ui/ui2_page-turn.mp3` | почти еднакъв с друг файл (feature sim ≥0.97) | 0.55 s; RMS -16.80; пик -1.24; тишина 0.008+0.009 s; центроид 2594 Hz; HF 0.0%; sim 0.983 → `magic2_wind-impact.mp3` | вариация pitch/tempo/EQ на единия от двойката |
| `sound-ui/ui2_potion-drink.mp3` | много силен (висок RMS); тишина в начало/край | 0.95 s; RMS -10.86; пик -1.27; тишина 0.001+0.100 s; центроид 523 Hz; HF 0.0%; sim 0.798 → `magic2_poison-cast.mp3` | сваляне спрямо останалите (runtime gain надолу или ренормализиране); trim на тишината с малък pad + fade |
| `sound-ui/ui2_quest-complete.mp3` | тишина в начало/край; рязък старт (<5 ms до почти пик) | 1.60 s; RMS -14.88; пик -1.27; тишина 0.000+0.201 s; центроид 586 Hz; HF 0.0%; sim 0.815 → `fanfare_victory-a.mp3` | trim на тишината с малък pad + fade; 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |
| `sound-ui/ui2_success.mp3` | рязък старт (<5 ms до почти пик) | 0.70 s; RMS -13.91; пик -1.27; тишина 0.000+0.010 s; центроид 1091 Hz; HF 0.0%; sim 0.701 → `magic2_holy-cast.mp3` | 2–4 ms fade-in, ако щракне при прослушване (при удар може да е нарочен транзиент) |

## Липсва

- Човешко прослушване на всички 118 — измерванията не казват дали звукът е „добър“, само дали е слаб/остър/сходен/отрязан по числа.
- LUFS/true-peak и проверка в играта (микс, едновременни звуци, разстояние, ducking). RMS тук е груб заместител на възприемана сила.
- Поправки извън 20-те най-слаби: рязък край при cast/magic hit файловете, DC offset при 7 файла, сходство при повечето monster voices, силните 5 файла над −12 dBFS RMS. Изброени са горе с препоръки, но не са пипани.
- Стерео ambient/music от по-ранни пакети не са в обхвата на тази задача (само пакет 6 папката); `ivan-audio-audit.md` ги покрива отделно.

## Чака решение

1. Целеви RMS/LUFS по категория за целия комплект (предложение в задача 16: удари/magic/стъпки/гласове ≈−16 dBFS RMS, UI ≈−15.5, fanfare ≈−15, ambient по-тихо), или баланс само чрез runtime gain без пререндиране.
2. Дали силните 5 файла (poison/dark/lightning/earth cast, potion-drink) да се свалят, или останалите да се вдигат към тях.
3. Дали сходните monster voices да се разнообразяват процедурно (pitch/EQ/tempo), или да се пресинтезират с различни рецепти по семейство.
4. Прослушване и одобрение на 20-те поправени чернови от задача 16, преди каквото и да е влизане в играта.
