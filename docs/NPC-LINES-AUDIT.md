# NEW-2 — NPC реплики по зони: преглед на authored репликите и реакциите (02.01.2027)

## Какво има в данните

| Източник | Запис | Брой | Съдържание |
|---|---|---:|---|
| `public/data/content/npcs.json` | Именувани NPC по градове (всички актове) | 29 | `greeting` + `lines[]` при **29/29**; Act 1 градски NPC: Marlow, Edda, Garrick, Marta, Hobb, Fenwick, Dunstan, Vaelen (8) |
| `public/data/content/field-npcs.json` | Field NPC по актове | 46 (Act 1: **13**) | `line_first` + `line_return` при всичките 13 Act 1 |
| `public/data/content/npc-reactions.json` | Реакции по `npc_kind` × клас × пол × условия | 106 | 22 вида NPC (smith, guard, alchemist, priest, innkeeper, merchant, ferryman, dockworker, quartermaster, scout, scholar, water_seller, miner, shipwright, harbor_pilot, healer, mudlark, forgemaster, ash_scout, penitent, commander, sapper) |
| `public/data/content/npc-routines.json` | Дневни разписания | 6 фази (night, dawn, morning, midday, afternoon, evening) | talks/changes по NPC |
| `src/worlds/act1-world.map.json` → `towns[0].npcs` | Реално поставени NPC в Акт 1 | **21** (8 именувани + 13 field) | всичките 21 са с непразна реплика; липсващи: **0** |

## Покритие по зони

- **Thornwick (zone 0):** 21 NPC (именувани + field), всички с greeting/line_first/line_return; 33 слота в `towns[0].npcs` (12 празни слота без id).
- **Зони 1–16 (Outskirts … Ashbrook):** в `act1-world.map.json` няма поставени NPC (units са само врагове; BUG-HUNT-2 също показва `npcs = 0` извън града). Тоест в дивите зони няма NPC реплики за преглед — всички authored NPC стоят в Thornwick и пътуват към зоните само чрез куестовете (field NPC дават/приемат куестове от града).
- **Реакции:** 106 бр. в `npc-reactions.json`; `tests/voice-coverage.test.ts` → **4/4** теста зелени (има voice clip покритие за репликите).

## Констатации / за решение (без измисляне на lore)

- **0 липсващи реплики** при 21-те поставени Act 1 NPC и при 13-те field NPC.
- **0 NPC в 16-те полеви зони** — ако Ивайло иска живи NPC реплики по време на обикаляне на зоните (не само в Thornwick), това са нови authored NPC/сцени, а не попълване на липсващи текстове; изисква негово решение и lore текст.
- Реакциите покриват 22 `npc_kind`, но не всички възможни комбинации клас×пол×условия за всеки вид (няма изискване за пълна матрица в данните); липсващи authored редове не са установени.
- Куест репликите/диалозите на giver-ите са в `side-quests-3.json` и минават през `q11-adapter-pass` (виж `docs/TEST-4-SIDEQUESTS.md`).

Без промяна по данни/код (само одит).

**Статус: DONE DeepSeek 02.01.2027 15:28 Sofia** — одит на NPC репликите: 21/21 поставени Act 1 NPC с реплики (8 градски + 13 field), 106 реакции, 6 рутинни фази, 0 липсващи; 16 полеви зони без NPC (само в Thornwick); `voice-coverage` 4/4.
