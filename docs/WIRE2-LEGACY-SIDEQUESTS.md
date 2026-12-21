# WIRE2 — Kokoro B legacy side-quests (21.12.2026)

## Обобщение

- **Одит на 56 legacy side-quest-а без `steps[]`:** 103 side-quest-а в `public/data/content/side-quests{,-2,-3,-4}.json` = **47 stepped** (влизат в `SteppedQuestAdapter`) + **56 legacy/declarative** (без `steps[]`). При 56/56 ключът `steps` **липсва изцяло** в източника; няма и скрита другаде дефиниция на стъпки: скан на всички JSON под `public/data/content/` и `src/data/` за обект с техен `id` и непразен `steps[]` дава **0 попадения** (само `side-quests*.json` ги описва, а `quest-specs.json` пази само старите mission-spec контракти). **Свързани към stepped адаптера: 0. Грешка в данните (липсващи `steps[]`): 56.**
- **Адаптерът не ги филтрира погрешно:** `src/sidequests-adapter.ts:84` пуска `defs.filter((d) => d.steps?.length)`; всички 47 със `steps[]` влизат (47/47), а 56-те нямат какво да влязат. `src/main.ts:6466` също филтрира `Array.isArray(d.steps)`.
- **Не са измислени стъпки/история.** 56-те остават извън адаптера до решение на Ивайло. Те продължават да имат само декларативните си полета (`objective`/`objectives`, `reward`, `briefing`/`summary`, част от тях `accept_line`/`complete_line`) и записи в `quest-specs.json` (99 spec-а, всички 56 id-та там). Честно: старият mission-spec път (`startSideQuests` в `src/sidequests.ts`) няма runtime извикване в `src/main.ts` (само в тестове `tests/q11-spec-pass.test.ts`), така че в живата игра те не са playable през stepped адаптера.
- **B.6/B.7 fallback достижимост:** в хъб градовете (Thornwick/Redmarsh/Oakhaven/Ironcamp + имената с техните slug-ове) всички 4×3 роли × 2 варианта имат authored greeting в `npcs.json` → greeting приоритетът е запазен, fallback не се влиза там (по дизайн). В **не-хъб мисийни градове** (напр. `Outer Bastion`, `Eastgate Post`, `Bracken Town`) `townNpcGreeting` връща `{}` → fallback клонът се влиза: `findNpcReaction` пуска B.6 реакция при съвпадащ kind/class/female/requires (пример: Shop + warrior мъж, act 1 → `react-001-smith-war-m-act1` → `react__001_smith_war_m_act1`). За комбинации без съвпадаща реакция (напр. Tavern + warrior, act 1) `townBark(townName)` връщаше `undefined`, защото `town-barks.json` е само за 4-те хъб града → **B.7 никога не се пускаше** (мъртъв fallback). Поправено с минимална промяна, без смяна на дизайна: `townBark(townName, act = 1)` при липса на градско съвпадение взима барковете на хъб-града за текущия акт (`ACT_HUB_SLUGS`: thornwick/redmarsh/oakhaven/ironcamp), а `townui.ts` подава `this.ctx.campaignAct?.() ?? 1`. Редът си остава authored greeting → reaction (B.6) → town bark (B.7), и трите озвучени през `resolveDialogueVoiceClip('Town', …)`.
- **Всички B.6/B.7 линии резолвват:** 106/106 `npc-reactions.json` реда → точните `react__*` клипове, 200/200 `town-barks.json` реда → точните `townbark__*` клипове; всички 306 id-та са в `VOICE_CLIP_IDS` и `.m4a` файловете съществуват на диск (>512 B).

## Поименен списък — 56 legacy side-quest-а без `steps[]` (грешка в данните, за Ивайло)

Формат: `id` — заглавие (файл, акт; какво има в записа). Всички 56: **няма `steps` ключ**. Първите 25 (side-quests/2) имат `objective: {type,target,count}` и **нямат** `accept_line`/`complete_line`; следващите 31 (side-quests-3/4) имат `objectives: string[]` + `accept_line`/`complete_line`, но **нямат** структурирани стъпки/тригери.

### `public/data/content/side-quests.json` (12)

1. `sq13-the-triage-wagon` — The Triage Wagon (act 3, npc-sera-healer; objective defend m27-field-infirmary ×1)
2. `sq14-the-mountain-convoy` — The Mountain Convoy (act 3, npc-kors-shipwright; escort Ironbark Timber Sledge ×2)
3. `sq15-the-bell-tower-picket` — The Bell-Tower Picket (act 3, npc-lyra-warden; kill frost-bell ×3)
4. `sq16-low-tide-salvage` — Low-Tide Salvage (act 3, npc-pip-mudlark; collect Barnacle-Welded Strongbox ×5)
5. `sq17-silencing-the-orchard` — Silencing the Orchard (act 3, npc-sera-healer; kill night-orchard ×2)
6. `sq18-pitch-for-the-fire-ships` — Pitch for the Fire-Ships (act 3, npc-kors-shipwright; reach Moored Fire-Ships ×3)
7. `sq19-iron-on-the-wall` — Iron on the Wall (act 4, npc-rowan-commander; kill doom-knight ×5)
8. `sq20-the-unquenched-jaw` — The Unquenched Jaw (act 4, npc-vok-forgemaster; kill anvilmaw-smith ×2)
9. `sq21-the-burnt-syllabus` — The Burnt Syllabus (act 4, npc-elias-penitent; collect Lead-Bound Lecture Cylinder ×4)
10. `sq22-thunder-on-the-glacis` — Thunder on the Glacis (act 4, npc-rowan-commander; defend m42-outer-rampart ×2)
11. `sq23-slag-trench-convoy` — Slag-Trench Convoy (act 4, npc-vok-forgemaster; escort Iron-Plated Powder Dray ×1)
12. `sq24-the-choir-in-the-nave` — The Choir in the Nave (act 4, npc-elias-penitent; kill vesperion ×1)

### `public/data/content/side-quests-2.json` (13)

13. `sq36-caulking-oakum` — Caulking Oakum (act 3, npc-kors-shipwright; collect Tarred Hemp Bale ×4)
14. `sq37-fumarole-glass` — Fumarole Glass (act 3, npc-sera-healer; kill cinderling ×8)
15. `sq38-semaphore-codebooks` — Semaphore Codebooks (act 3, npc-lyra-warden; kill sand-raider ×10)
16. `sq39-undertow-chains` — Undertow Chains (act 3, field-harbor-pilot; reach Submerged Chain-Winch ×3)
17. `sq40-mill-wheel-grease` — Tallow for the Mill-Wheel (act 3, npc-pip-mudlark; escort Whale-Tallow Handcart ×1)
18. `sq41-lodestone-compasses` — Lodestone Compasses (act 3, field-harbor-pilot; collect Magnetic Lodestone Nodule ×4)
19. `sq42-barons-cellar-keys` — The Baron's Cellar Keys (act 3, npc-pip-mudlark; kill hollow-knight ×9)
20. `sq43-sulfur-crust-markers` — Yellow Crust Markers (act 4, field-ash-scout; reach Thin-Crust Sulfur Fissure ×4)
21. `sq44-prism-dust-for-the-anvil` — Prism Dust for the Anvil (act 4, npc-vok-forgemaster; collect Vitrified Prism-Sand Pouch ×5)
22. `sq45-pumice-mortar-breach` — Pumice Mortar (act 4, field-siege-sapper; defend m38-besieged-wall ×2)
23. `sq46-ashveil-cleft-wardens` — Ashveil Cleft-Wardens (act 4, npc-elias-penitent; kill silt-colossus ×3)
24. `sq47-magnetic-vein-spikes` — Magnetic Vein Spikes (act 4, npc-rowan-commander; escort Copper-Spike Sapper Cart ×1)
25. `sq48-ashes-of-the-first-watch` — Ashes of the First Watch (act 4, npc-elias-penitent; collect Charred Brass Warden-Plate ×5)

### `public/data/content/side-quests-3.json` (20)

26. `sq69-salt-crab-carapaces` — Brine-Shield Pavises (act 3, npc-kors-shipwright; objectives strings ×2)
27. `sq70-fumarole-sulfur-cakes` — Yellow Cakes from the Vents (act 3, npc-sera-healer; objectives ×2)
28. `sq71-split-tooth-cages` — Chains of the Split Tooth (act 3, npc-lyra-warden; objectives ×2)
29. `sq72-chapel-linen-bales` — Boiled Linen for the Nave (act 3, field-oakhaven-surgeon; objectives ×2)
30. `sq73-lighthouse-fresnel-lens` — The Drowned Prism (act 3, field-harbor-pilot; objectives ×2)
31. `sq74-shingle-spit-beacons` — Tide-Stakes on the Spit (act 3, field-salt-corporal; objectives ×2)
32. `sq75-orchard-gallows-axes` — Felling the Night Orchard (act 3, npc-pip-mudlark; objectives ×2)
33. `sq76-capstan-grease-drums` — Bronze Gears of Twin-Lock (act 3, field-riverlock-keeper; objectives ×2)
34. `sq77-vane-ledger-strongbox` — The Baron's Smuggler Ledgers (act 3, npc-lyra-warden; objectives ×2)
35. `sq78-culverin-sponge-rods` — Ramrods for the Culverin Wall (act 3, field-harbor-firewarden; objectives ×2)
36. `sq79-obsidian-glass-blades` — Razor-Glass of the Coves (act 4, field-ash-scout; objectives ×2)
37. `sq80-highcrest-trench-stakes` — Iron Chevaux-de-Frise (act 4, npc-rowan-commander; objectives ×2)
38. `sq81-capacitor-ground-wires` — Grounding the West Spire (act 4, field-siege-sapper; objectives ×2)
39. `sq82-sallyport-slag-craters` — Filling the Glacis Craters (act 4, field-greystone-sentry; objectives ×2)
40. `sq83-ashveil-charred-grimoires` — Grimoires of the Summit Stair (act 4, npc-elias-penitent; objectives ×2)
41. `sq84-unquenched-slag-billets` — Billets from the Unquenched Jaw (act 4, field-foundry-stoker; objectives ×2)
42. `sq85-portcullis-counterweights` — Jamming the Magnetic Narrows (act 4, npc-rowan-commander; objectives ×2)
43. `sq86-drawbridge-chain-oil` — Chains Over the Magma Moat (act 4, field-siege-sapper; objectives ×2)
44. `sq87-three-roads-signal-horns` — Horns of Three-Roads Watch (act 4, npc-rowan-commander; objectives ×2)
45. `sq88-anchor-seal-censers` — Ash for the Anchor Seals (act 4, field-threshold-penitent; objectives ×2)

### `public/data/content/side-quests-4.json` (11)

46. `sq-m25-aquifer-valves` — Relief Valves on the Cliff (act 3, npc-wellwright-maren; objectives ×3)
47. `sq-m26-spotter-mirrors` — Break the Signal Mirrors (act 3, npc-corin-scout; objectives ×3)
48. `sq-m27-laudanum-crates` — Salvage the Apothecary Cart (act 3, npc-sera-healer; objectives ×3)
49. `sq-m28-harbor-charts` — Drowned Chart-Room (act 3, npc-venn-pilot; objectives ×3)
50. `sq-m29-dropped-quivers` — Quivers on the Canyon Trail (act 3, npc-lyra-warden; objectives ×3)
51. `sq-m30-orchard-well` — Cap the Hidden Spring (act 3, npc-tobb-sapper; objectives ×3)
52. `sq-m31-toll-strongbox` — The Bridge-Warden's Ledger (act 3, npc-bram-quartermaster; objectives ×3)
53. `sq-m32-binding-anchors` — Shatter the Anchor Pylons (act 3, npc-orin-artificer; objectives ×3)
54. `sq-m33-blackmail-writs` — Burn Vane's Debt Writs (act 3, npc-mara-captain; objectives ×3)
55. `sq-m34-salvage-manifest` — Reclaim the Stolen Cannon-Parts (act 3, npc-rolf-gunner; objectives ×3)
56. `sq-m35-drydock-winches` — Save the Unfinished Brig (act 3, npc-odo-shipwright; objectives ×3)

## Промени

- `src/missioncontent.ts` — `townBark(townName, act = 1)`: при липса на съвпадение за име на мисиен град ползва барковете на хъб-града за акта (`ACT_HUB_SLUGS`), без промяна на точното съвпадение за хъб имената.
- `src/townui.ts` — подава `this.ctx.campaignAct?.() ?? 1` към `townBark`; приоритетът greeting → reaction (B.6) → town bark (B.7) и озвучаването са непокътнати.
- `tests/wire2-legacy-sidequests.test.ts` — нов guard (8 теста): точен inventory 103 = 47 + 56, поименен списък на 56-те, проверка, че никой няма `steps`/`steps[]` в нито един JSON източник, че 56-те са извън `SteppedQuestAdapter` и че всички 47 stepped влизат; всички 106 B.6 + 200 B.7 линии резолвват до точните клипове и файловете са на диск; хъб ролите пазят authored greeting; мисийните градове влизат в fallback — B.6 reaction при съвпадение, иначе B.7 town bark по акт; wiring guard за реда и подаването на акта.

## Тестове и проверки

- `node node_modules/vitest/vitest.mjs run tests/wire2-legacy-sidequests.test.ts tests/cb8-kokoro-b-wiring.test.ts tests/q11-adapter-pass.test.ts tests/q11-sidequest-sweep.test.ts tests/q11-spec-pass.test.ts` → **5 files / 27 tests passed**.
- `node node_modules/typescript/bin/tsc --noEmit` → **0 грешки**.
- `node tools/check-repo.mjs` → **Repo check passed (9172 files)**.

## Commit-и и CI/Deploy

- Claim: `002c6b3a` (`docs/AGENT-QUEUE.md` ред WIRE2 → IN PROGRESS).
- Код+тест: `bb6820b7` (`src/missioncontent.ts`, `src/townui.ts`, `tests/wire2-legacy-sidequests.test.ts`).
- Документи: следващ docs commit (този доклад, DONE реда в `docs/AGENT-QUEUE.md`, запис в `docs/DEEPSEEK-STATUS.md`).
- CI `50700808273` success на `bb6820b7`; Deploy `50700808286` на `bb6820b7` — build success, e2e в ход при 03:01 Sofia (пик: потвърждаване и финален DONE ред при продължаване). Run ID-тата и точката за продължаване са в реда WIRE2 в `docs/AGENT-QUEUE.md` и в записа в `docs/DEEPSEEK-STATUS.md`.

## Остатък (честно)

1. 56 legacy side-quest-а остават без `steps[]` — нужно е Ивайло да реши дали да се author-нат стъпки (тригери/journal/next) за тях; нищо не е измисляно и не е влизало в stepped адаптера.
2. B.6/B.7: достижимостта е доказана с unit тестове върху реалните данни и loaders/matcher; жив Playwright кадър на fallback bark в мисиен град не е заснет в този прозорец (пробен dev boot през Playwright на `?mission=glade&hero=warrior,m,medium` не зареди под 240 s — студен vite transform; задачата беше основно одит; fallback кодът е същият, който `townui.enter` вика, и е покрит с wiring guard). Живият проход е остатък за следващ playtest.
3. Не са пипани `HANDOFF.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, UI стилове, арт, нито други задачи (RDY6/7/8, Q10, TP1).
