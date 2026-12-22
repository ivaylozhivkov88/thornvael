# Thornvael пакет 7, задача 1: Поправени projectiles листове (16/16)

- **Дата:** 2026-12-22
- **HEAD:** 9d1896a
- **Статус:** чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта/репото, без GitHub/push. Снарядите за врагове без специална атака са предложения-чернови, не съществуваща механика.
- **Честно проверено / непроверено:** Проверено програмно (дял не-magenta по клетки, методът от `paket7-004.md`) и визуално с `muse.read` — и трите нови листа, цели. Празни клетки в новите листове: 0. Фонът е плътен magenta, но не е математически точно #FF00FF (замерени ъгли приблизително (219, 4, 193), (230, 4, 203), (226, 5, 189)) — при chroma-key ще трябва толеранс. Не е проверено: рязане на клетки, поведение и мащаб в играта, дали снарядите отговарят на реални умения в данните.

## Направено

По одита в `paket7-004.md`: `enemies-act1-projectiles.webp` от пакет 6 е пълен 16/16 (най-слаба клетка R2C1 skeleton bone shard, 8,92% не-magenta) и затова **не е прегенериран**. Генерирани са последователно, един по един, три нови листа 1600×1600, 4×4, плътно magenta, без градиент/сянка/рамка/текст, всяка клетка с голям видим снаряд/ефект в центъра:

| Нов файл | Заменя | Празни клетки преди → след | Най-слаба клетка след |
|---|---|---|---|
| `paket7-001a.webp` (665 732 B) | `enemies-act2-projectiles.webp` | 8 → 0 | R1C3 chitin shards, 15,96% |
| `paket7-001b.webp` (829 138 B) | `enemies-act3-special-projectiles.webp` | 6 → 0 | R4C1 arrow volley, 17,73% |
| `paket7-001c.webp` (753 092 B) | `enemies-act4-special-projectiles.webp` | 8 → 0 | R2C2 lava horn shard, 32,22% |

Имената на враговете и редът на клетките са от докладите в пакет 6 (`ivan-enemies-act2-anim-special.md`, `ivan-enemies-act3-anim-special.md`, `ivan-enemies-act4-anim-special.md`). Снаряд, отбелязан с †, е черново предложение за враг без специална атака в пакет 6 — не е потвърдена механика.

### `paket7-001a.webp` — Act 2 projectiles

| Клетка | Враг | Снаряд/ефект |
|---|---|---|
| R1C1 | Dune Lurker | sand burst |
| R1C2 | Sand Raider | † spinning curved throwing dagger |
| R1C3 | Dune Scarab | † chitin shard spray |
| R1C4 | Claw Viper | venom spit |
| R2C1 | Dune Beast | † sand shockwave ring |
| R2C2 | Maggot Swarm | † maggot glob |
| R2C3 | Basalt Brute | † basalt chunk |
| R2C4 | Pale Burrower | dirt clods |
| R3C1 | Salt Crab | † salt crystal shard |
| R3C2 | Fetish Blowdart | dart (визуално пак прилича повече на стрела с пера, отколкото на blowdart) |
| R3C3 | Witch Doctor | hex bolt |
| R3C4 | Spore Matron | spore puff |
| R4C1 | Mire Wisp | wisp orb |
| R4C2 | Flintback | † flint shard |
| R4C3 | Lantern Eel | electric orb |
| R4C4 | Silt Colossus | † silt boulder |

Визуална проверка: 16/16 запълнени, без текст/рамки; няколко ефекта докосват ръба на клетката (R1C1, R2C1, R2C4, R4C1) — при рязане 400×400 е възможно леко отрязване.

### `paket7-001b.webp` — Act 3 special projectiles

| Клетка | Враг | Снаряд/ефект |
|---|---|---|
| R1C1 | Hollow Knight | † spectral sword arc |
| R1C2 | Hollow King | ghostly scream rings |
| R1C3 | Greater Mummy | curse sphere с бинтове |
| R1C4 | Ruin Mite | † rubble shard spray |
| R2C1 | Night Orchard | spore cloud с корени |
| R2C2 | Rift Moth | violet rift dust с портал |
| R2C3 | Dread Knight | † dark lance shard |
| R2C4 | Ash Weaver | ash web |
| R3C1 | Tide Warden | wave crest |
| R3C2 | Corsair Raider | † spinning cutlass |
| R3C3 | Harbor Brute | † flying barrel |
| R3C4 | Brine Revenant | brine bolt |
| R4C1 | Seawall Archer | arrow volley (6 стрели, сочат надясно) |
| R4C2 | Drowned Bell-Keeper | golden bell rings (с малка камбана вляво) |
| R4C3 | Ash Corsair | ash bomb |
| R4C4 | Citadel Sentinel | † stone spear shard |

Визуална проверка: 16/16 запълнени, без текст/рамки/руни; R1C4 има релефен знак върху камъка, който прилича на декоративна резба, не четим текст. Няколко ефекта стигат до ръба на клетката (R2C2, R3C1, R4C1).

### `paket7-001c.webp` — Act 4 special projectiles

| Клетка | Враг | Снаряд/ефект |
|---|---|---|
| R1C1 | Cinderling | † ember glob |
| R1C2 | Ash Weaver | ash threads |
| R1C3 | Redglass Drake | fire breath cone |
| R1C4 | Night Orchard | spore cloud с корени |
| R2C1 | Dread Knight | † dark sword arc |
| R2C2 | Cinderhorn | † lava horn shard |
| R2C3 | Anvilmaw Smith | † spinning hammer |
| R2C4 | Cinder Shaman | fireball |
| R3C1 | Cinder Warder | magic shield disc |
| R3C2 | Basalt Brute | † basalt chunk |
| R3C3 | Magma Hound † (име-чернова от пакет 6) | † magma glob |
| R3C4 | Ash Revenant † (име-чернова от пакет 6) | ash wave |
| R4C1 | Slag Golem † (име-чернова от пакет 6) | † slag chunk |
| R4C2 | Ember Wraith † (име-чернова от пакет 6) | ember flame orb |
| R4C3 | Obsidian Stalker † (име-чернова от пакет 6) | † obsidian shard |
| R4C4 | Pyre Cultist † (име-чернова от пакет 6) | ritual flame orb |

Визуална проверка: 16/16 запълнени, без текст/рамки; R4C2 пламъкът има две светещи точки като очи — четимо като wraith ефект, за одобрение. R2C4 и R3C4 докосват ръба на клетката.

Служебните media-generation json файлове от тези три генерации са изтрити от папката на пакет 7.

## Липсва

- Act 1 projectiles не е прегенериран, защото листът от пакет 6 е пълен; най-слабата му клетка (R2C1, 8,92%) остава каквато е — ако екипът иска по-голям bone shard, това е отделна генерация.
- Не е нарязано на отделни спрайтове, не е тествано в играта, мащаб/pivot спрямо живата игра не са калибрирани.

## Чака решение

- Одобрение на трите листа и на † снарядите-чернови за враговете без специална атака — дали изобщо да имат проектил, или клетките да се ползват само като арт резерв.
- Fetish Blowdart dart-ът (001a R3C2) пак чете като стрела — прегенерация на клетката или приемане.
- Дали фонът да се преоцвети до точно #FF00FF от екипа при вкарване, или chroma-key с толеранс е достатъчен.
