# ZONE-3 … ZONE-16 — Акт 1 зони по зона (изометричен слой, само готови Muse спрайтове)

Дата: 02.01.2027 (Sofia) · DeepSeek · всички промени са в `src/iso-main.ts` (+ e2e), без промяна по карта/куестове/логика/баланс и без нов арт.

| Зона | Commit | Какво е добавено |
|---|---|---|
| ZONE-3 River Crossing (`m01-ford`, `m08`) | `2a458dc9` | Фериботни къщички с докове (`swampDock`), фенери със светлина, тръстики, бъчви/щайги около 4-те сгради; речен пясък по бреговете (клетки до вода), дъсчени мостове (`woodenPlanks` при път до вода), `nearWater` helper, повече докове/тръстики в гората |
| ZONE-4 Burned Granary (`m01-granary`) | `721ede7f` | Около всяка ферма: овъглени греди, големи/малки пепелни купчини, счупени огради, изгоряла каруца, бъчви, изгоряло дърво; носен от вятъра пепел (`drawAshWind`) в granary/ashbrook; `state().ashWind` + e2e |
| ZONE-5 Bluff Ridge (`m01-bluff`, `m05`) | `5cb606ba` | Скални рафтове, каменна арка, върхове, хребети, валуни, криви и прави борове около двата пост-а; планинска мъгла с 2 паралакс слоя (20 кълба, по-хладен цвят); `mist: true` + e2e |
| ZONE-6 War-Camp (`m01-warcamp`) | `3e7a0b8b` | До всяка от 7-те сгради: крила от колова ограда, лагерен огън (топла светлина), знаме, оръжейна стойка, щайги — пълен военен лагер |
| ZONE-7 Fen (`m02`) | `778b3c53` | Около фен-хижата: 4 фенера с топла светлина, 2 дъсчени пътеки, 2 върби, тръстики, лилии, труп; по-висок дял фенери в `m02` генерацията |
| ZONE-8 Ravenwatch (`m03`) | `294d00c3` | 3H наблюдателна кула с 2 топли прозореца, руинирана ложа, фенер, 4 мъртви дървета, криви/прави борове, валуни, хребет; тъмен горски терен |
| ZONE-9 Sunken Sanctum (`m04`) | `967ac0f3` | Потопен храм: арка, 2 статуи, 4 колони (сред вода), счупена колона, саркофаг, олтарен леген, 2 бразиера + факла (светлина), плочи, руини |
| ZONE-10 Lantern Passage (`m05`) | `54abe17f` | Верига от 9 фенерни стълба с топла светлина, криволичеща през прохода, рамкирана от върхове/хребети |
| ZONE-11 Greywood Supply (`m06`) | `5136c094` | Дърварски лагер около 3-те хижи: купчини трупи, огън (светлина), малка шатра, щайги, бъчви, високи борове |
| ZONE-12 Split Vanguard (`m07`) | `5c5a7f58` | Преден лагер: 2 големи павилиона, 3 малки шатри, колова ограда, 3 барикади, 2 знамена, 2 огъня (светлина), оръжейна стойка, бъчви/щайги |
| ZONE-13 Alder Bridge (`m08`) | `4bc3c269` | При мостовите къщи: табели, фенери (светлина), дъсчени мостчета, тръстики, върби, бъчви/щайги |
| ZONE-14 Ironhide Hunt (`m09`) | `1f5195e8` | Ловна ложа, шатра, огън, фенер, оръжейна стойка, ловни прегради, висока трева, труп, барикада, бъчви/щайги, валун, крив бор, мъртво дърво |
| ZONE-15 Undervault Links (`m10`) | `f7acd61b` | Вход към подземието: голяма арка, чифт факли, редица колони, статуя, саркофаг, бразиер, плочи, руини |
| ZONE-16 Ashbrook Retreat (`m11`) | `d45518d3` | Пепелни руини около 3-те къщи (греди, огради, пепел, изгорели дървета, руини) + арената на Morvessa: пръстен от 8 стоящи камъка/колони и 4 бразиера със светлина |

## Проверки (локално, production build, реален Chrome)

- `npx tsc --noEmit` — 0; `npx @biomejs/biome@2.6.8 lint src/iso-main.ts e2e/iso-main.spec.ts` — 0 грешки; `node tools/check-repo.mjs` — passed; `npx vite build` — OK.
- `e2e/iso-main.spec.ts` — **4/4 passed** (~1.0 min): проверява Thornwick (вкл. градска обстановка/дим/softEdges), класически Mouse режим, Outskirts (вкл. ферми/полета), Muse 01.01 sheets + willows/granary/temple/camp/bluff/ford (вкл. `mist` за willows/bluff и `ashWind` за granary).
- Локална обиколка на всички зони през реалната изо камера (production build): 0 console/page грешки; Props/Lights: granary 30/0, bluff 12/2, warcamp 17/2, fen 32/12, ravenwatch 68/3, sanctum 53/10, passage 22/9, greywood 78/9, vanguard 60/7, alder 79/6, hunt 86/2, undervault 24/4, ashbrook 68/4.

## Живи скрийншоти (Deploy)

- `docs/screenshots/2027-01-02-zone0-thornwick.png`
- `docs/screenshots/2027-01-02-zone1-outskirts.png`
- `docs/screenshots/2027-01-02-zone2-willows.png`
- `docs/screenshots/2027-01-02-zone3-river-crossing.png`
- `docs/screenshots/2027-01-02-zone4-burned-granary.png`
- `docs/screenshots/2027-01-02-zone5-bluff-ridge.png`
- `docs/screenshots/2027-01-02-zone6-war-camp.png`
- `docs/screenshots/2027-01-02-zone7-fen.png`
- `docs/screenshots/2027-01-02-zone8-ravenwatch.png`
- `docs/screenshots/2027-01-02-zone9-sunken-sanctum.png`
- `docs/screenshots/2027-01-02-zone10-lantern-passage.png`
- `docs/screenshots/2027-01-02-zone11-greywood.png`
- `docs/screenshots/2027-01-02-zone12-split-vanguard.png`
- `docs/screenshots/2027-01-02-zone13-alder-bridge.png`
- `docs/screenshots/2027-01-02-zone14-ironhide-hunt.png`
- `docs/screenshots/2027-01-02-zone15-undervault.png`
- `docs/screenshots/2027-01-02-zone16-ashbrook.png`

## CI / Deploy

- Код commits: `8d07ce7e` (ZONE-0), `0b03ccb3` (ZONE-1), `f547f08c` (ZONE-2), `2a458dc9` (ZONE-3), `721ede7f` (ZONE-4), `5cb606ba` (ZONE-5), `3e7a0b8b` (ZONE-6), `778b3c53` (ZONE-7), `294d00c3` (ZONE-8), `967ac0f3` (ZONE-9), `54abe17f` (ZONE-10), `5136c094` (ZONE-11), `5c5a7f58` (ZONE-12), `4bc3c269` (ZONE-13), `1f5195e8` (ZONE-14), `f7acd61b` (ZONE-15), `d45518d3` (ZONE-16)
- CI: **53217294391** green
- Deploy: **53217294460** green (02.01.2027 ~02:12 Sofia)
