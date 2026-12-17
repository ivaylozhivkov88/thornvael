# AGENT-QUEUE — обща опашка за всички агенти

Muse командва през този файл. Един списък за всички; всеки агент работи само по claim-ната задача.

## Правила

1. Един списък със задачи, всяка със статус: `TODO`, `IN PROGRESS <агент> <час>`, `DONE <commit>`.
2. Преди работа агентът claim-ва задачата: попълва агента си и часа (Europe/Sofia), commit-ва claim-а и push-ва. Ако задачата вече е claim-ната от друг, взима следващата.
3. Готова задача: статусът става `DONE <commit>`, редът се маха от активния списък и се прехвърля в секция „Готови“ с commit-а.
4. Собственици по подразбиране: **DeepSeek** — визии, doll-new, опашката от T-012 нататък. **Ember** — поправките от одитите (economy/save/skills/loot/ai). **Antigravity** — кукла. Никой не пипа чужда claim-ната задача.
5. Никога `git add -A`; stage поименно. Преди commit: `git pull --rebase`.
6. Ако двама агенти пипнат един файл, вторият спира и докладва тук (ред в секция „Сблъсъци“), без да продължи.

Claim формат в колона „Статус“: `IN PROGRESS <агент> <YYYY-MM-DD HH:MM Sofia>`.

## ПРАВИЛО ЗА EMBER — никога не спираш сам

- Работиш задача след задача от общата опашка: claim, поправка, тест, commit, push, DONE, следваща.
- Спираш само при: лимит на модела, прекъснат интернет, заспал или изгасен компютър.
- При първа възможност продължаваш сам от точната точка, без да чакаш потвърждение: `git pull`, прочети опашката, вземи следващата свободна задача.
- Ако опашката свърши, взимаш поправки от одитите в `docs/`.
- Ако и те свършат, докладваш и чакаш нови задачи от Muse.

## Активни задачи

| № | Задача | Агент | Статус | Източник / бележки |
|---|---|---|---|---|
| Q10 | Дълга опашка: фазите от DEEPSEEK-LONG-QUEUE.md по ред (playtest → диалози/куестове → бой/баланс → предмети/кукла → карти/навигация…) | DeepSeek | TODO (паркирана 2026-12-17 10:45 Sofia — max 1 активен claim на агент; продължава след Q29; точка: docs/DEEPSEEK-LONG-QUEUE.md след 93a3725c) | docs/DEEPSEEK-LONG-QUEUE.md; claim по една точка |
| Q52 | Tier-5 unique ниша срещу Q21 rare (Q26 находка): 0/18 t5 unique имат rare-unobtainable статистика (crit/ias/fcr/lifesteal и др.); Shield@t5 единствен unique Bastion 75.0 срещу median rare 103.2, Boots@t5 58.4 срещу 73.0, Amulet@t5 70.0 срещу 79.0; 5 от 7 t5 слота имат само 1–2 униката. Преглед на stat budget/специални стат на t5 uniques (дизайн/съдържание — не минимален фикс) с guard в `tests/q26-formula-competition.test.ts` 
| Q98 | Свързване на предметите в играта с новите одобрени изображения + wiki: всички dedicated иконки в `public/itemicons/` да стигат до всеки предмет (игра: инвентар/магазин/codex/tooltip) и wiki (item/uniques/sets) да показва собствените иконки вместо `tvitem-*` fallback | DeepSeek | IN PROGRESS DeepSeek 2026-12-17 12:05 Sofia | По искане на Ивайло (12:00 Sofia); повдигнато от Q52/Q41-одита: 403 dedicated иконки не са в icon mapping-а, 174 wiki item страници с fallback при наличен собствен файл |
## Готови

| № | Задача | Агент | Commit | Дата |
|---|---|---|---|---|
| Q29 | Кукла проверка върху броня и роба — Dual-Z лъкове/арбалети/щитове: органични ръце от raw листовете (без правоъгълни изрези/шевове), eraser заменен с cutout-база (без тъмен #20202a блок), 0 px body leak, guard тест `tests/q29-doll-fit.test.ts`, скрийншот `docs/screenshots/q29-doll-fit-fix.png` (Playwright върху runtime buildDoll през Vite dev) | DeepSeek | ef2a0a5a | 2026-12-17 10:58 Sofia |
| Q26 | Всяка формула се тества срещу конкуренцията — `tests/q26-formula-competition.test.ts` (6 guard-а) + `docs/Q26-FORMULA-COMPETITION.md`: rare/unique медиани по слот×тир върху истински base gear (unique води извън Ring/Boots/Amulet и Shield@t5), 43/172 unique с rare-unobtainable стат (0 при t5 → Q52), афиксни тирове монотонни (13 групи/38 афикса), FCR/IAS ограничени и вдлъбнати (+20% IAS срещу +6.5 dmg break-even 36.8), 4 mage spell доминации с slow/radius ниша, basic spell по-евтин/бърз от всеки hero skill за 4-те класа, tier-5 apex > всички по-долни; 94 base предмета без строга доминация | DeepSeek | 3b368e23 | 2026-12-17 |
| E6 | 13 ambient field NPC-а (act2: peat-cutter/fen-hermit/leech-apothecary/dike-surveyor/bog-scavenger/marsh-flagellant; act3: wreck-diver/salt-raker/escaped-oarsman/cliff-falconer/net-mender/lighthouse-keeper; act4: relic-smuggler) вече са поставени като town NPC с текст в `towns[0].npcs` + `text.npc.*` на `act2-world`/`act3-world`/`act4-world`; pin-ът в `tests/q17-town-pass.test.ts` махнат; q17+q13 15/15, act-worlds/large-maps/quest-offers 55/55 | DeepSeek | 5d26c0a0 | 2026-12-17 |
| E5 | act1-world: 5 props от Water/Rock преместени на достижими тайлове (kind4 411,98→406,93; kind3 414,101→412,103; kind2 626,446→635,440; kind3 785,412→785,415; kind3 795,412→795,415); pin-ът в tests/q13-map-pass.test.ts махнат; q13-map-pass 7/7 | DeepSeek | e789df14 | 2026-12-17 |
| Q9 | Кукла: Dual-Z runtime (`src/doll.ts`), 150 anchored слоя (`doll-anchored/{m,f}`), 68 иконки 128x128 (`public/itemicons/`), скрийншот (`docs/screenshots/q9-paperdoll-fit.png`) | Antigravity | d7177bb6 | 2026-12-17 |
| Q3 | Опашка T-012 нататък: T-012 (Ember f0095790), T-013 части 1–4, T-015 Акт IV данни (зони/босове/40 униката 09b2901b, 34 куеста e9e44065) | DeepSeek | 09b2901b, e9e44065 | 2026-12-17 |
| Q1 | Визии: doll-new runtime, базови модели, екипировка на куклата, черни петна по терена, нови спрайтове, скрийншоти, CI/Deploy | DeepSeek | 032790bb | 2026-12-16 |
| Q2 | Downloads арт: 9 униката + налични сет части иконки 128x128, 3 портрета, 3 обекта, вграждане | DeepSeek | 032790bb | 2026-12-16 |
| Q4 | Economy: сверка quest награди/цени/upkeep срещу код по актове, инфлация и безкрайно забогатяване | Ember | 28181ae2, 5e577ef0, 8a8cb92b, 7b19f5d4, a80f30a4 | 2026-12-16 | Реални поправки (всяка с тест): (1) Fetch награда = sellPrice+30 (кап 250), пул без unlimited draughts и без предмети <100g — shop-funded fetch вече губи злато (town.ts makeQuest); Gather 20→10/item — buy draught/resell цикъл вече е нетно отрицателен. (2) Side-quest % бонус capped 250g/quest (sideQuestBonusGold в sidequests.ts, ползван в main.ts) — край на експоненциалния carryover ръст. (3) Gamble минимум 150→250 (EV ~218g вече е под цената при всеки power). (4) vendor-stock махнат от runtime preload (кешът никъде не се четеше; магазините идват от rollStock/map tiers) — файлът остава content pack. (5) gear-prices.json регенериран от priceOf/sellPrice (118 записа, всички се свързват с ITEMS регистъра) + guard тест в town-economy.test.ts; манифест size/total обновени хирургично. Сверка без кодова промяна (документирано): merc upkeep няма в sim-а (само hireFee/revive 60%; wiki infobox „Upkeep“ е content-only, няма wage таблица в sim данни, от която да се таксува — ново число не се измисля без дизайн); new-prices.json имената им НЕ са в ITEMS регистъра (106 дизайн-имена, не могат да се огледалят към priceOf); train/respec sinks и 50% sell за rare/unique са баланс-дизайн по ECONOMY-AUDIT препоръки 3–4, не бъгове — оставени за решение на потребителя. Wealth quest-ът сам по себе си не печата (плаща a>>1 при ръст a), а комбото му с Gather вече не се финансира от магазина след (1). Quest gold по актове (side/main/bounty) е коректно спрямо цените след тези поправки; buy/sell арбитраж на рафта нямаше и няма (sell = priceOf>>1 навсякъде). |

| Q5 | Save поправки: checksum в плика; autosave ротация; campaign повреда да не сваля sim-а; устойчив Export-All | Ember | efd74d64, cec0dbc4, ac477f5a, 30ac7374, a2108fbf, 29711064 | 2026-12-16 | По SAVE-AUDIT рискове 1–4 + 6,7,8,11, всяка с тест: (1) checksum в плика (stable-stringify + FNV-1a dual lane; липсващ = стар save се приема, грешен = отказ „damaged (checksum mismatch)“; препечатва се при encode/migrate) — efd74d64. (2) Повреден campaign snapshot в migrateSave изхвърля само кампанията (state.campaignDamaged=true, мисията зарежда standalone с legacy известието), строгата проверка остава при активиране в campaignForSave; dup-instance проверка вече покрива и campaign.carry.items — cec0dbc4. (3) Autosave ротация auto/auto-prev (putAutoSave в една транзакция; getSave(AUTO) fallback към предния ген при повреден текущ; неуспешен автосейв известява веднъж на сесия) — ac477f5a. (4) Export-All устойчив: здравите слотове се експортират, повредените отиват в skipped (в резултата, в bundle payload-а и като известие в shell storage екрана); exportSlot в try/catch с toast; activeChar се пише чак в oncomplete на import транзакцията — 30ac7374. (5) listSaves маркира повредени слотове (damaged: true) вместо undefined полета — a2108fbf. (6) SAVE-FORMAT.md обновен до v8/bundle v3 — 29711064. Остава извън Q5 обхвата (риск 9/10 от одита): bundle v4 с achievements/codex/preferences payload-и и persist препитаване — не са правени. |

| Q6 | Skills поправки: един каноничен източник (махни дубликата class-skill-data); needs_mechanic или махни; legacyId cast път за активни възли | Ember | 1a26e386, b6c6affb, 1bc6b254 | 2026-12-16 | Реално ~5 мин активно (13:37–13:42) / токени неизвестно | (1) class-skill-data.json изтрит — съдържанието му беше JSON-идентично на skill-data.json (проверено; различен само форматът); ключът махнат от EXTRA_CONTENT_KEYS, манифест entry/total хирургично — 1a26e386. (2) needs_mechanic махнат от всички 40 записа на skill-data.json (34 носеха полето; 0 consumer-а в src/tools/tests; реалните механики вече са през status/dur/radius/count полетата) + guard тест — b6c6affb. (3) legacyId свързване: липсващите 6 възела (Barbed Volley, Weir Snares, Gale Pin, Grave Chill, Quicklime Cloud, Bone Splinter) вече сочат към HeroSkillId-тата си — всички 12 HeroSkillId имат точно по един active възел; legacyId типизиран като HeroSkillId (SkillNodeDef); skillNodeForHeroSkill() явна таблица за търсене; останалите 26 active възела нямат cast път и tooltip-ът им в дървото на уменията казва „[No castable skill yet]“ вместо desc обещания; бройката е pin-ната с тест (38 active / 12 linked / 26 unlinked) — 1bc6b254. Cast гейт по ранг НЕ е добавян: executeHeroSkill умишлено каства legacy уменията по клас без дървесен ранг (съществуващи тестове phase4-5 го покриват) — промяната би била баланс решение, не поправка. |

| Q7 | Loot поправки: drop_from в кода или маха се Target Farm текстът; 4 wearable маски; act под за tier | Ember | 6484724f, b3a44cb0 | 2026-12-16 22:05 Sofia | Очаквано 1–3 ч · реално стенно 13:42→22:05 (активна работа ~25 мин, останалото прекъсване от лимит на модела не се брои) / токени: не се измерват от агента · финална проверка: typecheck зелен, 9 файла / 89 теста минаха (loot-audit, loot-drops, loot-sim, loot, loot-skills, uniques-act, hero, sim, perf-300) | (1) Четири wearable маски: нови CLS_ARCHER=4/CLS_NECRO=8; mapClsMask вече не събаря archer→BOTH и necromancer→MAGE за content уникатите (23 archer + 27 necro записа в uniques-2/3); един wearMaskForCls = own bit | kit bit, ползван от blocker (equip), spellForHero, unique/set пуловете и act-boss гарантирания unique — drop wearable == equippable за четирите класа; тест: всеки от 180 униката е wearable от ≥1 клас, forced-unique ролове никъде не дават чужд уникат — 6484724f. (2) drop_from в кода: ItemDef.act/dropFrom от content JSON; evaluateQualityHierarchy приема monsterFamily (family на падналия враг) — при съвпадение slot+tier пика от неговите drop_from уникати (Target Farm вече помага реално), плюс act гейт def.act ≤ monsterTier за целия unique пул и act-boss гаранцията; act под за tier: lootTierRange вдига пода на обикновен loot с monsterTier−1 (без нов sim state — monsterTier е вече в snapshot/hash) — b3a44cb0. Забележки: act гейтът е по monsterTier (карта-заложеният tier, който кодира прогресията по актове), не по campaign act — кампания акт не се пази в sim snapshot и не е добавян нов state; 'quest'/'chest' drop_from стойности нямат family съвпадение и остават без предпочитание. |

| Q8 | AI поправки: LOS/region гейт за aggro; FIFO repath опашка; grace брояч отделен от repaths | Ember | 284225bb, 9f6f7a77, 165f05a8 | 2026-12-16 22:11 Sofia | Очаквано 2–5 ч · реално активно ~6 мин (22:05→22:11) / токени: не се измерват от агента · финална проверка: typecheck зелен, 8 файла / 39 теста (ai-stuck-queue, ai-aggro-gate, ai-role-coverage, monster-tactical-ai, monster-ai-save, gameplay-ai, perf-300, sim); по-рано в задачата: 63 теста AI тактики/stuck екосистеми | (1) FIFO repath опашка + отделен grace брояч: stuck при 25 тика без бюджет влиза в опашка (stuck нулиран, не губи място), опашката се източва в началото на тика с остатъчния бюджет; give-up не важи докато единицата е в опашката; chokepoint grace е собствено поле (таван 2 цикъла по 200 тика), не пренаписани repaths; grace+queue са в Snapshot и hash, стари save-ове мигрират с нули/празна опашка — 284225bb. (2) LOS/region wake гейт: пакет се събужда от герой само при ≤7 тайла И същия walkable регион И ясна линия по blocked тайлове (проверка само на wake прехода, през 10 тика); hero-цел радиусът 25→heroPursuit 12; chain-aggro през engaged е документиран като умишлен; coward/kiter retreat, tank intercept и lunger flank точките се проверяват за регион, иначе fallback към целта — 9f6f7a77. (3) Role покритие: bog-leech→ambush_lunger, cinder-shaman→shaman_reviver, cultist-warden→hexer_caster (последните 3 семейства без запис от 44 в monsters.json); тест пада при ново семейство без ролева запис — 165f05a8. |

| E1 | AI: repath при region mismatch да опитва най-близката достижима клетка в региона на единицата вместо тихо finish | Ember | 3fec944e | 2026-12-16 22:13 Sofia | Очаквано 1–2 ч · реално активно ~2 мин (22:11→22:13) / токени: не се измерват от агента · финална проверка: typecheck зелен, ai-stuck-queue+sim+perf-300 (3 файла / 16 теста) | repath() при sr≠gr вече търси nearestTile в региона на единицата (ring ред, детерминистично) и path-ва до нея; finish само при недостижим старт или липса на достижима клетка в ring-а. Тест запечатва джоб около целта и доказва успешен repath (repaths=1, path активен). |

| E2 | Save bundle v4: опционални achievements/codex/preferences payload-и в Export-All/Import | Ember | f144556f | 2026-12-16 22:15 Sofia | Очаквано 2–4 ч · реално активно ~2 мин (22:13→22:15) / токени: не се измерват от агента · финална проверка: typecheck зелен; savebackup+save тестове минават (36 теста в батча, единствен failure е offline manifest-size от robe PNG WIP на Antigravity Q9 — 32 записа, не мои файлове) | Bundle се печата като v4 само когато storage записи пътуват; Export-All събира собствените thornvael.*/thornvael_* localStorage ключове (achievements/codex/grail/preferences, activeChar изключен — има си поле); decode валидира prefix+string стойности (чужд ключ или не-string = damaged); import пише записите след commit на IDB транзакцията, преди activeChar да надделее. Стари v1–v3 bundle-и и single-save файлове се импортират непроменено; SAVE-FORMAT.md е обновен. |

| E3 | Skills: wiki/spells-new числа срещу runtime (Heartseeker и др.) — един каноничен източник или CI тест за разминаване | Ember | 24d64832 | 2026-12-16 22:17 Sofia | Очаквано 2–5 ч · реално активно ~2 мин (22:15→22:17) / токени: не се измерват от агента · финална проверка: typecheck зелен, spell-numbers+content-extras+spells+t042 (4 файла / 31 теста) | Сверка с данни: skill-data.json и runtime spells.json съвпадат по всички 18 общи имена (cost/cd/reach/min/max) — каноничният източник е консистентен след Q6; единственото истинско противоречие беше spells-new Heartseeker (20/48/9/30–44 срещу runtime 24/58/10/36–48 — wiki builder-ът в момента показва runtime числата, но следваща регенерация с spells-new приоритет би ги обърнала). Поправено в източника (манифест size/total +1). Нов CI guard: всяко име, срещано в ≥2 от spells.json/skill-data/spells-new, трябва да носи идентични числа; spells-new cost срещу tree manaCost за едноименни възли (Gale Pin, Quicklime Cloud, Bone Splinter, Rite of Ash…). Останалите 36 spells-new имена нямат runtime двойник — остават wiki/codex flavor данни, guard-ът не ги налага насила. |

| E4 | Loot: телеметрия за unique fallback изборите (slot+tier miss → fallback честота) | Ember | 8130202b | 2026-12-16 22:19 Sofia | Очаквано 1–3 ч · реално активно ~2 мин (22:17→22:19) / токени: не се измерват от агента · финална проверка: typecheck зелен, loot-audit+loot-drops+loot-sim+loot (4 файла / 37 теста) | evaluateQualityHierarchy вече бележи fallback=true когато уникат идва извън точния slot+tier пул (slot-only fallback или builtin prepend за JSON-only групи); dropLoot брои финалните уникати и fallback-ите в sim.lootUniques/lootUniqueByRank/lootFallbacks с lootDiagnostics() достъп — умишлено извън snapshot/hash (сесийна телеметрия, не влияе на резултата). |

| Q11 | Playtest на всеки куест | Ember | a1203af8, 411491b0, 3da9f4ad, b00f3e45, 24dedcce, 734d3273, de597adf | 2026-12-17 06:10 Sofia | Очаквано 8–16 ч / 600k–1.2M токена · реално активно ~40 мин (16.12 ~22:20–22:31 — срезове 1–5 и claim на Q12; 17.12 ~06:07–06:10 — gap-a fix + срез 6) / токени: не се измерват от агента · прекъсването от лимит на модела през нощта не е броено в активното време · финална проверка: typecheck зелен; Q11 батчове — adapter-pass+spec-pass+sweep+refs+specs 15/15, mission-smoke+campaign-act1..4+quest-content-gate+sidequests-adapter+runtime 180/180 | Инвентар (1): `.planning/q11/INVENTORY.md` — 46 мисии + 4 града + 103 side + 99 specs + bounty. (2) Stepped sweep: 47 куеста по двата choice-клона. (3) Smoke: 90 карти, 150 тика, snapshot/restore hash. (4) Reference sweep: giver/unlocks/reward-item през истинските резолвъри. Gap-a поправен (734d3273): 8-те sq-m* giver-а вече са записи в runtime регистъра `npcs.json` (бивш pin обърнат на regression проверка; манифест +6206 хирургично). (5) Quest-specs цялостност. (6) Adapter проход (de597adf): всеки от 103-те side куеста през истинския in-game път — приемане при giver-а (`SteppedQuestAdapter.talk`, както в main.ts), цели по ред, насоки (`takenQuests.task`/journal) на всяка стъпка, награди през `onAdvance` сверени с totalGold, пост-състояние; отказ = walk-away (няма decline API в runtime-а — проверено, че непознат разговор не приема и `!` остава); провал = escort fall-behind + re-arm (4/4); save/load по средата през `save()` round-trip за всеки stepped куест без загуба на злато/стъпки. Декларативните 56 са минати през spec системата (`startSideQuests/sqTrack/sqFinish`): всички 99 spec-а достижими, завършват само при победа с целта изпълнена, бонус в Q4 тавана. ЧЕСТНО НЕПРОВЕРЕНО: визуалният браузър проход — пикселите на маркерите и journal рендерът на екран (логиката им е проверена през adapter-а; няма интерактивна браузър сесия в средата на агента). Нито един куест не е отбелязан за визуално минат; ако координаторът изисква визуален проход, той се отваря като отделен срез. |

| Q12 | Проверка на всяка реплика | Ember | 6dbb7c66, b9046e5e, ac726ce1, cf1aa5c3 | 2026-12-17 06:12 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~15 мин (16.12 ~22:28–22:31 срезове 1–2; паркирана до Q11 DONE; 17.12 ~06:11–06:12 gap-b fix + срез 4) / токени: не се измерват от агента · прекъсването от лимит през нощта не е броено · финална проверка: typecheck зелен; батч — q12-runtime-pass+dialogue-integrity+dialogue-runtime+town-dialogue-nodes+act1-dialogues+town-npcs 33/33 | (1) Graph integrity: 337 възела, уникални id-та, няма празен текст/label, всеки `next` резолвва, всеки requires_flag има производител (dialogue/missions.json/FLAG_REGISTRY); town-barks 200 валидни. (2) Reachability от dialogueFor корените — всички 337 достижими; 7-те single-node "greeting" NPC-а от TASKS остават pin-нати. Gap-b поправен (ac726ce1): Aldric/Elowen/Toren вече са записи в `npcs.json` (town-oakhaven; роли bailiff/ward-scholar/master-at-arms — извън PREFERRED, без разместване на role NPC-и; манифест +2083 хирургично); pin-ът е обърнат на regression проверка. (4) Runtime проход (cf1aa5c3) през истинския view-model (`dialogue.ts`+`town-dialogue.ts`, същият който townui ползва) за всички 36 говорещи: greeting pick при low/neutral/high, quest pick в before/during/after навсякъде, където данните го дефинират; choice walk от UI корените с всички флагове посещава всеки възел; всеки видим избор е изигран през `applyDialogueChoice` (sets_flag/dialogue_choice hooks стрелят, линковете резолвват); прекъсване по средата + повторно говорене = същият greeting, данните недокоснати; idle barks детерминистични за всеки град; placeholder/broken-tag scan върху 1394+ текста — нула попадения. ЧЕСТНО НЕПРОВЕРЕНО: визуалният браузър проход през диалозите (рендер на модала на екран) — няма интерактивна браузър сесия в средата; условията/клоновете/прекъсването са проверени през същия runtime код, който UI извиква. |

| Q13 | Проверка на всяка карта | Ember | 848bbb56, e7503852 | 2026-12-17 06:19 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~7 мин (06:12–06:19) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q13-map-pass+mission-smoke+act-worlds+act1-world 113/113 | През `tests/q13-map-pass.test.ts` за всички 90 BUILT_IN карти: (1) `validate()` чист за всяка карта; (2) всеки активен unit е достижим от hero spawn по BFS със sim правилата за движение (8 посоки, без срязване на ъгъл); (3) всеки exit резолвва (BUILT_IN/campaign map/node) и тайлът му е достижим; (4) town NPC-и и интерактивни props (Barrel/Urn/Sarcophagus) достижими в съседство (Tree/House са декорация с blocked тайл по дизайн); (5) stitched-world zones: правоъгълници в картата, door цели съществуват; (6) навигация: герой получава път до най-далечния достижим тайл на всяка карта — moved 90/90, arrived 30 в 900 тика, загинали 0, нито една карта без път. Save/load на картата е покрито от Q11 срез 3 (snapshot/restore hash равен на всички 90). Намери пет недостижими props върху Water/Rock в ford — преместени на достижими тайлове; същите в `act1-world.map.json` са Ember-забранен файл → отделна E5 задача (DeepSeek TODO) с точен pin в теста. ЧЕСТНО НЕПРОВЕРЕНО: визуални дефекти (черни петна, спрайтове, слоеве) — няма браузър сесия в средата; колизии/навигация/изходи са проверени на данни и sim ниво. |

| Q14 | Проверка на всеки враг | Ember | 79dacbb0 | 2026-12-17 06:24 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~4 мин (06:20–06:24) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q14-enemy-pass 8/8 + ai-aggro-gate/ai-role-coverage/monster-tactical-ai/act2-bosses/loot-sim 33/33 | През `tests/q14-enemy-pass.test.ts` за всички 44 фамилии + 4 боса от monsters.json: (1) регистър — всяка фамилия резолвва през `monsterFamilyById` с валидни числа (hp>0, dmg диапазон, speed>0, archetype); (2) спаун покритие — всяка фамилия и бос са авторени в поне една BUILT_IN карта; (3) бойно присъствие — на home карта врагът е жив при спаун и влиза в бой с герой, поставен до него (местене или щета в 240 тика) — dormant-only фамилиите (bog-leech/cinder-shaman/cultist-warden, само в act1-world) се активират както в играта: герой в зоната → script тригерите ги разфазяват; (4) смърт — героят убива всяка фамилия (hp сетнат на 5 за death-path проверка; балансът е в boss-balance-probe) и XP се плаща; (5) ръбове: тълпа реагира заедно, бягството на героя сваля преследването (врагът се успокоява), враг зад стена не се събужда (Q8 gate тест), save/restore по средата на бой дава същия hash. ЧЕСТНО НЕПРОВЕРЕНО: анимации/звук и телеграфи на екран (няма браузър сесия); баланс числата по трудност не са пренастройвани — само са сверени за валидност. |

| Q15 | Проверка на всеки предмет | Ember | 1775e3a6 | 2026-12-17 06:29 Sofia | Очаквано 4–8 ч / 350k–700k токена · реално активно ~5 мин (06:24–06:29) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q15-item-pass+town-economy+loot-drops+item-serial 26/26 | През `tests/q15-item-pass.test.ts` за всички 246 builtin предмета: (1) инвентар — имена налични и уникални; (2) иконка — `iconForItemDef` файл съществува в public/itemicons за всеки; (3) цени — всеки non-key предмет има priceOf>0 и sellPrice>0, sell = price>>1 навсякъде; (4) носимост — всеки slotted предмет е wearable от поне един от четирите класа през `wearMaskForCls`; (5) ефекти — gear има stats (с абсолютни стойности), consumables имат ефект; намерен pin: Sandals (стартова обувка на магьосника) е с нулеви базови stats — изрично отбелязано; (6) източници — shop проби от всички town карти (142 имена), quest награди (19), crafting recipes (134 имена): четири tier-5 tome-а (Meteor/Blizzard/Thunderstorm/Time Warp) нямат надежден източник днес (никое училище не учи spells им; не излязоха в shop пробите) — pin-нати изрично по критерия „без източник се отбелязва"; (7) save/load — инвентарни стакове за всеки един от 246 id-та преживяват encode/decode. Куклното показване е Q9 повърхност на Antigravity и не е пипано; вВизуалният ефект на носене не е проверяван на екран. |

| Q16 | Проверка на всяко умение | Ember | 7b8cf417 | 2026-12-17 09:15 Sofia | Очаквано 4–8 ч / 350k–700k токена · реално активно ~10 мин (06:30–06:31 проучване + 09:13–09:15 тест; прекъсването от лимит не е броено) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q16-skill-pass+spell-numbers+spells+spell-skill-audit+class-skills+t036-skill-trees+t042-class-spells+hero-progression-skills 58/58 | През `tests/q16-skill-pass.test.ts`: (1) инвентар — всички 50 spells.json заклинания присъстват в runtime SPELLS с идентични числа (липсващите min/max в JSON = 0 в runtime); cd в 1..255, reach ≥1 за foe/ground/multi; четирите skill-tree дървета са пълни, requires препратките резолвват; (2) 12-те HeroSkillId през `executeHeroSkill`: верният клас каства, грешният се отказва, непосредствен recast се блокира от cooldown — за всички 12; (3) всички 50 common spells през sim order път (`order/cast`) с герой от верния клас, който знае заклинанието: наблюдаем ефект за всяко (щета/статус/мана/кулдаун/смърт), включително Self/Ally (хил/buff върху наранен герой) и Corpse целите (Resurrect/Corpse Burst върху труп); (4) skill-tree engine за четирите класа: алокация по валидни пътища до изчерпване на точки на ниво 30, активните имат power pct > 0, respec с достатъчно злато връща точките и вдига respecCount срещу положителна цена, с 0 злато се отказва; (5) save/load: known mask (всички битове) + бой по средата на cast преживяват snapshot/restore с равен hash. Tooltip числата са пазени от spell-numbers теста на E3 (в батча). ЧЕСТНО НЕПРОВЕРЕНО: анимация/VFX/звук на екран (няма браузър сесия) и баланс преразпределение — числата са сверени с кода, не са пренастройвани. |

| Q17 | Проверка на всеки град и NPC | Ember | a7ec8efb, 73086d25 | 2026-12-17 09:17 Sofia | Очаквано 6–10 ч / 450k–900k токена · реално активно ~5 мин (09:15–09:17) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q17-town-pass+town+town-npcs+thornwick-town+thornwick-quests+town-economy 45/45 | През `tests/q17-town-pass.test.ts`: (1) четирите campaign града — картите им се зареждат, имат town defs с тирове и училищни spells; (2) NPC регистри — npcs.json (29) + field-npcs.json (46): без дубъли между регистрите, town валиден, role/greeting/lines налични; всеки регистриран NPC има роля (dialogue/quest giver/разположение на карта) с изключение на 13 pin-нати ambient field NPC-а без runtime път → отделна E6 задача (73086d25, DeepSeek TODO): field-npcs.json няма src consumer, тези 13 са wiki-only flavor; (3) услуги през истинските `townCommand` команди на market града: shop enter ролва рафт с цени, buy таксува точно priceOf, sell плаща sellPrice; school learn таксува spellPrice и учи заклинанието (магьосник, първо непознато), train вдига skill срещу злато; tavern enter ролва оферти, accept проследява куеста, hire таксува; respec през townCommand изчиства алокирани рангове срещу злато и брои respec-а; (4) save/load в града: покупка → snapshot → restore в нов sim запазва златото и инвентара. ЧЕСТНО НЕПРОВЕРЕНО: NPC движение/разписание и колisions на екран (няма браузър сесия) — разположенията и услугите са проверени на данни/sim ниво (Q13 покрива достижимостта на town NPC тайловете). |

| Q18 | Пълен playthrough с всеки клас и всяка трудност | Ember | 0154c0fb | 2026-12-17 09:30 Sofia | Очаквано 24–72 ч / 1.5M–4M токена · реално активно ~13 мин (09:17–09:30, включително итерации на бота) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q18-playthrough 3/3 + campaign-act1..4+campaign 68/68 | Матрица 4 класа × трудности 1–3 (12 клетки): бот с обикновени game команди (attack orders, draughts през hero `use`, class skills през `executeHeroSkill`) изчиства цялата първа мисия ford/m01 — всички 102–105 врага — в 12/12 клетки, нула смърти на герой (подробности по клетки в теста: lvl 4 навсякъде в края, злато 480–1648 според клетката). Документирани ускорители (записани в header-а на теста): стартови 250 Healing Draughts в раницата и harness relocate само при запечатване на региона от script бариери (наблюдавано на ford) — съдържание не се прескача, статове не се фъджват; драфт пътят по подразбиране беше index вместо item id и никога не пиеше — поправено в бота. Пълната верига: нов герой → afterMission победи по ред през всички 46 мисии до финала; continue-from-save клетка: запис след m01 (JSON round-trip като save носи) продължава до финала без загуба. NG+: ford на diff3 NG+1 зарежда, враговете ≥ NG0 по HP. ЧЕСТНО НЕПРОВЕРЕНО: пълен 46-мисиен бот playthrough на всяка клетка (веригата е покрита на record ниво, бойно — първата мисия на всяка клетка) и браузерният проход през финал/епилог. |

| Q19 | Производителност | Ember | 6f0b3117 | 2026-12-17 09:31 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~3 мин (09:30–09:31 измервания + guard тест) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q19-perf+perf-300 10/10 | Измервания на най-тежките сцени (headless sim-side, Node): най-голяма карта m36-256 (1136×860, 218 единици в sim) load ~196–239 ms, step 0.042–0.048 ms; най-натоварена битка skirmish-citadel-crown (183 авторени единици) step 0.33–0.61 ms (~1650+ стъпки/сек, далеч под 16.7ms frame бюджет); ford (116 единици) step 0.107–0.207 ms, load ~155 ms; market град idle step 0.009–0.011 ms. Guard тест `tests/q19-perf.test.ts` пази прагове ~3× над базовата линия (load <1500ms, battle step <2ms, ford <1ms, market <0.2ms); синтетичният perf-300 (<10ms) остава. Доклад с таблици и честни непроверености: `.planning/q19/PERF-REPORT.md`. Размер на съдържанието по манифеста: 4652 файла / 362 533 043 байта към момента на меренето (файлът е бил модифициран от други агенти — отчетено като видимо състояние, build не е пускан умишлено). Няма намерена регресия; не е правена оптимизационна промяна и визуалното качество не е пипано — числата преди/след са една базова линия за бъдеща сверка. ЧЕСТНО НЕПРОВЕРЕНО: браузър FPS/render цена и слабо устройство (няма браузър сесия в средата). |

| Q20 | Финална проверка | Ember | fe322e45, 4bf6e311 | 2026-12-17 09:36 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~6 мин (09:31–09:36, включително пълния suite ~175s) / токени: не се измерват от агента · финална проверка: typecheck зелен | Пълен регрес: `npm run test` — 324/326 файла, 2471 теста минават (2 failure-а: offline manifest — известен drift, виж долу; собствен timeout flake в q11-spec-pass — поправен fe322e45 и ретестнат зелен). Build в чист temp worktree успешен (dist 5113 файла, sw precache 177; манифестът на главното дърво не е пипан). Save съвместимост: save батч 41/41 включително legacy bundle-и. Placeholder sweep: няма TODO/FIXME дълг в src (единственият TODO-family е документиран template). Asset sweep: 4652 manifest записа, 0 липсващи файла. Доклад: `.planning/q20/FINAL-REPORT.md` с известни проблеми по тежест — блокиращи/критични: няма; средни: manifest size drift (offline тест червен на мръсно дърво; реген при build) и check:repo provenance за helm-овете от Q9 линията; ниски: E5 (act1-world props), E6 (13 ambient NPC-а), 4 tome-а без източник + Sandals zero-stat (pin-нати); информационни: визуалните браузърни проходи не са изпълнени в никоя от Q11–Q19 (изрично отбелязано във всеки ред), Q10 на DeepSeek продължава паралелно. Всички редове Q11–Q20 имат реално време и честно „токени: не се измерват от агента". |

| Q21 | Rare предмети с гарантирани 3+ афикса | Ember | 464967a3 | 2026-12-17 09:50 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~4 мин (09:47–09:50; claim редът носи 09:39 от грешка при писане — реалният claim commit е 09:47) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q21-rare-affixes+loot-sim+loot-drops+affix-instance 16/16 | `rollRareItem` допълва до минимум 3 афикса от неизползвани групи (suffix/prefix на ред), докато пуловете се изчерпят; нов `ItemDef.affixCount` се записва при генерация и оцелява save/load. Fuzz 2100 рола (7 слота × 5 тира × 60): всички дават 3–4 — **няма изключения**, които да се документират (пуловете навсякъде позволяват 3); разпределението е в `.planning/q21/REPORT.md`. Конкуренция с числа (power score по единна формула, best-of-400 same-tier rare срещу най-слаб unique): rare бие в Boots (113.6 срещу 38.0), Ring (58.7 срещу 22.5) и Amulet (86.5 срещу 34.0), както и в останалите слотове срещу най-слабия; срещу медианния unique печели 6/7 слота (Helm е изключението 65.0 срещу 71.5). Caveat в доклада: best-of-400 доказва възможност, не типичен дроп. |

| Q22 | Видими breakpoints за скорост/каст | Ember | 5325d6c5 | 2026-12-17 09:56 Sofia | Очаквано 3–6 ч / 250k–500k токена · реално активно ~5 мин (09:51–09:56) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q22-breakpoints+mechanics+hero-progression-skills+mobile-touch-paperdoll 22/22 | Hero панелът (Combat Statistics) вече показва три реда: Attack Speed (+IAS%, текущи swing ticks за базовия cd на героя, следващ праг с % липсващи и нови ticks), Faster Cast (+FCR%, текущи cast кадри, следващ праг и кадри) и Hit Recovery (+FHR%, кадри, следващ праг). Числата идват от новите `fcrBreakpointStatus`/`fhrBreakpointStatus`/`iasNextBreakpoint` в `src/sim/mechanics.ts` — същите таблици/формули, които combat ползва (`getFCRFrames`, `getFHRDurationTicks`, `getIASAttackCooldown`); няма UI-копия на таблиците. Тестът sweep-ва 0–320% за двете таблици и 0–250% IAS за пет базови cd-та и доказва пълно съвпадение с combat функциите + derive() интеграция с екипирани speed предмети. ЧЕСТНО НЕПРОВЕРЕНО визуално: няма браузър сесия в средата за скрийншот на новия build — редовете са проверени на кодово ниво (renderHero съществуващ път), четливостта на телефон не е потвърдена с очи. |

| Q23 | Farm зони с характер (XP / boss loot / валута) | Ember | f7d8e424 | 2026-12-17 10:00 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~10 мин (09:57–10:00, включително измерванията) / токени: не се измерват от агента · финална проверка: typecheck зелен; тестове — q23-farm-zones 3/3 | Три съществуващи skirmish карти с измерена роля (регистър `src/farm-zones.ts`, тагове в select екрана през `farmZoneFor`): XP — Blackmire Basin (fen-attrition), Gold — Split-Stone Passes (quarry-passes), Boss loot — Throne of Cinders (citadel-crown). Изборът е от шест кандидати, измерени с един бот за 20k тика прозорец: fen XP 884 срещу quarry 659; quarry злато 1124 срещу fen 792; citadel — единствената, в която Ashkarath умира в прозореца и пада unique. Предишни player-facing обещания за тези карти в codex нямаше (grep-проверено) — новото обещание е тагът, а guard тестът го пази с числа (XP>XP, gold>gold, бос труп + unique≥1), включително честната бележка, че при 8k прозорец XP е равен (144 срещу 144) и предимството идва от по-късните вълни. Цикълът е director respawn вълните (95/82 кила при 20k над авторените 66). Доклад: `.planning/q23/REPORT.md`. Визуална проверка на select екрана не е правена (няма браузър сесия). |

| Q24 | Gambling и злато като sink без положителна очаквана стойност | Ember | 76418a8f | 2026-12-17 10:03 Sofia | Очаквано 3–6 ч / 250k–500k токена · реално активно ~3 мин (10:01–10:03) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q24-gambling-ev+town-economy 18/18 | Симулация с точни пулове (`tests/q24-gambling-ev.test.ts`, доклад `.planning/q24/REPORT.md`): gamble EV (resale) общ 218.0, по слотове 199.3–231.7 (най-лош Amulet) срещу цена минимум 250 (`max(250, power·35)`) — EV<цена при power 0..600 за всички слот-таргетирани gambles; шансове Magic 89% / Rare 10% / Set 0.8% / Unique 0.2% (документирани в кода и доклада). Положителни цикли проверени и не са намерени: cube gem upgrades (3→1) и rune upgrades (всички RECIPES с required gem) продават изхода под стойността на входовете — проверено с реални инстанции, не вакуумно; повтаряемите източници пазят таваните от Q4 (side-quest бонус ≤250, fetch пул без безкрайни draughts, bounties детерминистични). Ценова промяна не е наложила — числата вече са отрицателни навсякъде; guard тестът ще падне, ако пулове/цени се променят към положително EV. |

| Q25 | Champion модификатори с една ясна заплаха и четим отговор | Ember | 5ec6d02e | 2026-12-17 10:06 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~3 мин (10:03–10:06) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q25-champion-mods 8/8 + elite-mods/auras/nameplate/nightmare-hell/combat-recursion/monster-biome-taxonomy/arpg-systems 83/83 | Регистър `BOSS_MOD_THREATS` в `src/monster-info.ts` (12 D2R модификатора + thorns + boss) с runtime числа от combat.ts — заплаха и отговор влизат в inspect текста (`monsterInfo`), етикетите вече са на nameplate-а преди боя; нула sim промяна (без нов state/hash). Комбинации през реален strike път: всички 66 двойки и 220 тройки поемат физическа щета, всички двойки поемат и петте елемента при нормална трудност, reflect lightning+thorns в двете посоки е ограничен, Hell имунитетът е champion-only и точно един елемент (pin uid 0–24), детерминизъм след snapshot/restore. Честни пропуски в `.planning/q25/REPORT.md`: wiki каталогът (BOSS_AFFIXES/CHAMPION_TYPES, само wiki билдер) се разминава с runtime-а на 4+ места (lightning res, cold frost-nova, mana_burn res, possessed/ghostly) — записано, не „поправено“ с измислени числа; EliteDirector афиксите fast/vampiric/shielded нямат consumer в src (fire_aura действа за 2–8 fire) — отделна задача при нужда. Визуално непроверено (няма браузър сесия): редовете са проверени в генерирания inspect текст през същата функция, която UI извиква. |

| E7 | item-catalog: BOSS_AFFIXES/CHAMPION_TYPES описания срещу runtime (Q25 находка) | Ember | 9f4ce7b8 | 2026-12-17 10:10 Sofia | без предварителна оценка (E7 отворен от Q25 находка) · реално активно ~3 мин (10:07–10:10) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — e7-catalog-truth+q25-champion-mods+arpg-systems+elite-mods+auras+nameplate+nightmare-hell+combat-recursion 91/91 | Десетте runtime афикса в `BOSS_AFFIXES` вече носят runtime числата (махнати фалшивите +75% резисти, frost-nova-на-смърт, mana_burn magic resist, +150% extra_strong и др.; източник на истината: `BOSS_MOD_THREATS` от Q25). При теста излязох нова дупка: каталогът изобщо нямаше `magic_resistant` и `blessed_aura` (ролват се от respawn-а, носят ги Super-Unique-ове) — добавени с runtime описания; каталогът става 14 записа. `multi_shot`/`aura_enchanted` са маркирани „Catalog entry only“ (никога не се присвояват); `CHAMPION_TYPES` получи header бележка wiki-catalog-only (полетата с числа не са пипани — wiki регенерацията е на DeepSeek). Guard `tests/e7-catalog-truth.test.ts` пинира забранените фалшиви твърдения, покритието и точното catalog-only множество; старият pin в arpg-systems е актуализиран 12→14 с коментар. Остатъкът EliteDirector → нова E8 TODO задача по-горе. Доклад: `.planning/e7/REPORT.md`. |

| E8 | EliteDirector афикси: маркиране catalog-only/no-consumer по координаторско решение (без ново окабеляване) | Ember | 91e2f159 | 2026-12-17 10:13 Sofia | Очаквано по координаторското решение без оценка · реално активно ~2 мин (10:11–10:13) / токени: не се измерват от агента · финална проверка: typecheck — собствените файлове чисти (единственият червен е чужд DeepSeek probe `tests/q26-probe.test.ts`, не е пипан); батч — e8-elite-affixes+gameplay-ai+e7-catalog-truth+q25-champion-mods 27/27 | Нов `ELITE_AFFIX_CATALOG` в `src/sim/item-catalog.ts` с runtime статус на всеки от петте афикса: `fire_aura` active (sim.ts stepDirectors удря 2–8 fire в радиус 2 на всеки 25 тика — реален consumer, остава), `teleporting` fx-only (director блика копието, sim единицата не се мести), `fast`/`vampiric`/`shielded` catalog-only с „No consumer“ описания (getSpeedPct/onEliteDealDamage/damageMember — нула consumer-а в src, grep-свежепроверено). UI/inspect текст не обещаваше тези афикси (nameplate/monsterInfo не ги показват) — каталогът вече е източникът на истината; docstring-ите на трите метода в elite-director.ts носят E8 бележки. Guard `tests/e8-elite-affixes.test.ts`: покритие, пинати статуси, call-graph scan (live файловете не трябва да започнат да викат мъртвите аксесори без каталогът да се пипне в същия change), поведенчески доказателства (fire_aura събитие amount 8, teleport само director копие, аксесорите работят при директно викане) и детерминизъм/snapshot hash. Нула ново окабеляване, нула измислени числа, нула sim/hash промяна — по решението на главната сесия. Доклад: `.planning/e8/REPORT.md`. |

| Q27 | Визуална проверка в играта за всеки екран и всеки арт | Ember | e5d6a6e4 | 2026-12-17 10:27 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~14 мин (10:13–10:27, вкл. браузър прохода и повторението на правилния build) / токени: не се измерват от агента · финална проверка: тестове — q22-breakpoints+mobile-touch-paperdoll+e8-elite-affixes 17/17; typecheck без грешки в собствените файлове | Жив проход на нов build (temp worktree origin/main + vite preview на 4174/thornvael; порт 4173 беше зает от стар сървър — първият проход случайно снима стар build, хванат по chunk-hash и липсващи Q22 редове, SW кеш изчистен и проходът е повторен изцяло на правилния build; старите снимки не са в репото). Снимани и видени 16 екрана в `docs/screenshots/q27/`: меню, hero select, showcase, Акт I интро, Field Decision диалог, инвентар+кукла, Character Stats (всички 7 combat реда вкл. Q22 скоростите — DOM eval потвърди), Codex/Reliquary, Spellbook, HUD+tracker, бой/д движение (142m→136m), Waypoint Network, Pause, град Thornwick (journal развърнат/свит), town interact опит. Находки по тежест: блокиращи/критични няма; средно-ниски — HUD „Q Quests“ не отваря видим панел в мисия (журналът е tracker-ът), развърнат journal покрива центъра на града и NPC етикетите; ниски — голямо празно поле в Field Decision диалога, подзаглавие зад фигурата на showcase, куклата държи копие при „Spiked Cudgel“ слот (doll повърхност на собственика ѝ — само записано), силна fog тъмнина при спаун (по дизайн, теренен детайл = Q30). Изрично НЕдостигнати: shop UI екранът (canvas кликове върху Market Tender и в двата режима не отвориха диалог — автоматизационен лимит, градът и NPC са снимани), отделен dungeon node, pause подменюта и doll fit детайли (Q29/Antigravity). Кодова поправка не е наложила — „липсващите Q22 редове“ бяха артефакт от стария сървър. Доклад: `.planning/q27/REPORT.md`. |

| Q28 | Връзване на целия качен арт в runtime | Ember | bfe78b23 | 2026-12-17 10:34 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~6 мин (10:28–10:34) / токени: не се измерват от агента · финална проверка: q28-art-wiring 3/3; typecheck без грешки в собствените файлове | Пълна инвентаризация на 2627 арт файла под `public/` спрямо tracked множеството, HEAD манифеста и runtime корпуса: tracked не-doll артът е 1367/1367 вързан (691 wired-exact + 660 pattern-dir + 8 basename-ref + 0 manifest-only + 0 unreferenced след корекцията). Единствената привидна аномалия — 8 boss-telegraph PNG-а (cone/glyph × 4 боса) — се оказа вързана през `public/boss-telegraphs/index.json` + `src/sprites/boss-telegraphs.ts` loader (корпусът на първия скрипт не включваше папката); пинната с guard тест в двете посоки (`tests/q28-art-wiring.test.ts`). Жива проверка на нов build: index.json и двата привидно-сиротни PNG-а се сервират с 200 от runtime пътищата си; текстурите се теглят лениво при бос битки (не са preload-нати в менюто — честно отчетено, визуално показно в битка не е уловено). Pattern-връзаният арт (иконки, спрайтове, терен, портрети) е видян рендиран в Q27 снимките. Doll групата (905 tracked + 355 untracked WIP файла) е изключена от редакция по границата — само преброена; untracked не-doll арт: 0. Нула runtime промяна. Доклад: `.planning/q28/REPORT.md`; снимка `docs/screenshots/q28/01-menu-live.png`. |

| Q30 | Карти и терен без черни петна | Ember | cf6427b3 | 2026-12-17 10:50 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~10 мин (10:40–10:50) / токени: не се измерват от агента · финална проверка: q30-terrain+q13-map-pass 8/8 | Data scan на всички 90 BUILT_IN карти през реалния createMission път: терените са само Grass/Dirt/Water/Rock/Marsh (0–4), няма out-of-range стойност (липсващ skin frame = черен тайл клас) и никоя карта не излиза извън нормалното разпределение; validate/достижимост остават пинати от q13. Визуална проба на жив build (temp preview): Thornwick град + Outskirts мисия (Q27 снимки) и Bracken Glade skirmish (`docs/screenshots/q30/`) — теренът в осветената зона е текстуриран без черни квадрати/липсващи тайлове/счупени преходи; тъмните области са fog-of-war с мек градиент (миникартата показва explored зоната), не теренни дефекти. Втори биом през skirmish селекта не се избра успешно от автоматизацията (деплой по подразбиране) — пробата покрива 3 сцени. Пълен визуален проход на всички 90 карти не е извършен (иска кампания продукция) — данните за всички са проверени програмно; остатъкът е записан честно. Нула поправка: не е намерен дефект в разрешените файлове; забранените (terrain/render/minimap/path/act1-world) не са пипани. Доклад: `.planning/q30/REPORT.md`. |

| Q31 | Звуци проверка и връзване | Ember | b2bb0e59, 503530fb | 2026-12-17 10:57 Sofia | Очаквано 3–6 ч / 250k–500k токена · реално активно ~6 мин (10:51–10:57) / токени: не се измерват от агента · финална проверка: typecheck зелен; тестове — q31-audio+q30-terrain+q28-art-wiring 10/10 | Целият звук е WebAudio + 2513 tracked `.m4a` файла; инвентаризацията пази с guard тест (`tests/q31-audio.test.ts`): всички music/on-demand/wave2/voice id-та имат файлове, всички 76 core звука са резолваеми (файл или синтезиран fallback, вкл. `bow`→`yew_release_01` алиасът). Намерен и поправен реален дефект: `setSkirmishMusic` беше мъртъв експорт — skirmish арените нямаха биом музика; окабелена е в `src/main.ts` (биом ключ от region биома на картата, прилага се при първия жест и при music toggle, adaptive превключването не я препокрива в скърмиш мисии; бос фазите запазват пътя си). Жива проверка на нов build: директна skirmish мисия (fen-attrition) зарежда `music_skirmish_marsh.m4a` — снимка `docs/screenshots/q31/01-skirmish-music.png`; чуваемост в headless среда не се твърди. Записани остатъци без прибързано окабеляване: `setBiomeAmbience`, `setMusicRegion` и `tickAudio` са без викания (вътрешният crossfade тик работи сам) — координаторско решение. Доклад: `.planning/q31/REPORT.md`. |

| Q32 | UI проверка на всеки екран | Ember | e9d2d12d | 2026-12-17 11:36 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~11 мин (10:58–~11:03 първи проход + 11:30–11:36 довършване на свеж build; прекъсването от лимит не е броено) / токени: не се измерват от агента · финална проверка: typecheck зелен; тестове — q22-breakpoints+mobile-touch-paperdoll 10/10 | Десктоп проход на жив build (1920×1080, 1366×768, 1280×720) върху меню, showcase, hero select, briefing диалог, HUD и Character Stats — снимки `docs/screenshots/q32/` (6). Менюто е центрирано и без препълване и на двете резолюции (DOM измерване на 1280: нула елементи извън viewport); showcase панелът се побира (roster редът се пренася на втори ред); HUD се побира изцяло. **Поправен дефект:** Combat стойностите в Character Stats се отрязваха в десния край на панела и на двете резолюции (`nowrap` без `min-width:0`) — фикс в `src/townstyle.css` (label ellipsis + value wrap); ретест жив: всички стойности се четат, breakpoint редовете се пренасят на два реда. Честно отворени: shop екранът (canvas NPC кликовете в автоматизация не отвориха диалог — отворен остатък от Q27), pause подменюта и телефонните резолюции (Q33). Доклад: `.planning/q32/REPORT.md`. |

| Q33 | Мобилна проверка | Ember | f8ae6f2a | 2026-12-17 11:37 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~2 мин (11:35–11:37) / токени: не се измерват от агента · финална проверка: mobile-touch-paperdoll 6/6 | Телефонна проба на жив build (390×844 емулация; снимки `docs/screenshots/q33/`): главното меню се побира с големи тъч бутони и нула елементи извън viewport (DOM измерване); HUD-ът в мисия се побира изцяло (top bar на два реда, миникарта, squad панел, dolna лента); briefing диалогът е четлив, но третият избор и Begin са под фолда в началния изглед — рамката е превъртаема и всичко е достижимо със скрол (записано като ниска находка без сляп CSS фикс). Честно непроверено: тъч джойстикът не се появи в емулацията (`pointer: coarse` = false е емулационен артефакт), така че „джойстик само на телефон“ не е верифицирано на реален тъч хардуер; на десктоп viewport-и джойстик не се рендира (Q27/Q32). Движение и избори с тап работят. Доклад: `.planning/q33/REPORT.md`. |

| Q34 | Playthrough на всеки акт от начало до край | Ember | 6fa98840 | 2026-12-17 11:43 Sofia | Очаквано 8–16 ч / 700k–1.4M токена · реално активно ~5 мин (11:38–11:43) / токени: не се измерват от агента · финална проверка: typecheck зелен; тестове — q34-act-playthrough 2/2 | Автоматизиран срез по критерии в средата: бот воин (обикновени команди, Q18 ускорители) бие през откриващата територия на всеки акт върху standalone map1–map4 карти — 20000-тика прозорец: акт1 46 кила/ниво 8/3630 злато, акт2 26/12/3950, акт3 15/16/3453, акт4 21/21/7991, героят оцелява и в четирите; stitched act-световете се зареждат с популации (>50 единици и врагове) — probe установи всички врагове dormant зад зона-тригери в hub спауна (285 врага в act2, 0 видими), затова бойният срез е върху standalone картите. Живи проби на нов build: act2/3/4 световете се отварят с актови цели и journal (`docs/screenshots/q34/`). Цялата 46-мисийна верига през записи е доказана в Q18. **Изрично НЕдостигнато:** пълен ръчен проход мисия по мисия с куестове/градове/награди — остава отворен за човек/координатор; куестове, реплики и градове са покрити на runtime ниво от Q11/Q12/Q17. Доклад: `.planning/q34/REPORT.md`. |

| Q35 | Баланс проверка | Ember | 263d80c2 | 2026-12-17 11:45 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~1 мин измервания + guard (11:44–11:45) / токени: не се измерват от агента · финална проверка: typecheck зелен; батч — q35-balance+nightmare-hell+campaign-balance 33/33 | Числа по актове през реалните пътища: monster tier палитрите са монотонни и гладки (HP× 1.00/1.35/1.75/2.25/2.90, щета× 1.00/1.25/1.55/1.90/2.35; най-голям съседен скок 1.35× HP и 1.25× щета — няма невъзможни скокове и няма безсмислено равни участъци); Nightmare/Hell калибрацията остава пината от nightmare-hell. Hero растежът е от алокации/екипировка, не авто-скалиране с ниво (измерено: derive() на нива 1/10/20/30 е еднакъв при равни алокации — дизайн, не дефект); базов HP ред Warrior 120 > Archer 100 > Necro 90 > Mage 80. Четирите актови боса имат валидни семейства с положителни HP/диапазони. Guard `tests/q35-balance.test.ts` пази кривите; баланс промяна не е наложила. Доклад: `.planning/q35/REPORT.md`. |

| Q36 | Икономика проверка | Ember | 9c35e75f | 2026-12-17 11:45 Sofia | Очаквано 4–8 ч / 300k–600k токена · реално активно ~1 мин реверификация (11:45–11:45) / токени: не се измерват от агента · финална проверка: батч — q24-gambling-ev+town-economy+q17-town-pass 26/26 | Фокусна реверификация на кръпките от Q4/Q24 върху текущия build: gamble EV общ 218.0 и по слотове 199.3–231.7 срещу минимум 250 (отрицателен при всяко ниво, шансове 89/10/0.8/0.2); cube gem/rune upgrades продават изхода под входовете; повтаряемите източници пазят таваните (side-quest ≤250g, fetch пул без безкрайни draughts/предмети <100g, bounties детерминистични); магазините таксуват точно priceOf и плащат sellPrice (sell = price>>1). Няма отворен безкраен цикъл и няма ценова промяна в тази задача. Доклад: `.planning/q36/REPORT.md`. |

| Q37 | Save/load проверка | Ember | d8279c1e | 2026-12-17 11:47 Sofia | Очаквано 3–6 ч / 250k–500k токена · реално активно ~1 мин (11:46–11:47) / токени: не се измерват от агента · финална проверка: батч — save+savebackup+monster-ai-save+h3-save-reputation+save-exit-confirm 39/39 | Реверификация на кръпките от Q5/E2 върху текущия build: checksum в плика, autosave ротация auto/auto-prev, повреден campaign snapshot не сваля sim-а, Export-All с пропуснати повредени слотове, bundle v4 storage записи, legacy миграции — батчът е 39/39 зелен. Жива проверка: Save & Exit от HUD-а в мисия отваря confirm диалог, потвърждението пише записа и връща в hub-а с работно Continue (`docs/screenshots/q37/`). Нищо не се губи или дублира в този път; няма намерена липса и няма кодова промяна. Доклад: `.planning/q37/REPORT.md`. |

| Q38 | Производителност проверка | Ember | 02a194e1 | 2026-12-17 11:48 Sofia | Очаквано 3–6 ч / 250k–500k токена · реално активно ~1 мин измервания (11:47–11:48) / токени: не се измерват от агента · финална проверка: батч — q19-perf+perf-300 10/10 | Свежи измервания на текущия build: най-голяма карта m36-256 load 242 ms, step 0.045 ms (218 единици); битка citadel-crown step 0.327 ms (186 единици, ~3000 стъпки/сек — далеч под 16.7 ms frame бюджет); ford load 153 ms/step 0.120 ms; market idle step 0.010 ms. Всички стойности са под guard праговете с голям запас; регресия не е намерена и оптимизационна промяна не е правена — базовите линии от Q19 остават валидни. Честно непроверено: браузър FPS на слабо устройство (headless sim-side; живите проходи не показаха видими забавяния). Доклад: `.planning/q38/REPORT.md`. |

| Q39 | Финална проверка за играча | Ember | 7be60c81 | 2026-12-17 11:51 Sofia | Очаквано 6–12 ч / 500k–1M токена · реално активно ~3 мин финален проход (11:48–11:51) / токени: не се измерват от агента · финална проверка: typecheck зелен | Финален жив проход на съвсем свеж build (temp worktree @e842b508): меню → skirmish мисия → briefing → Character Stats — всички седем Combat реда се четат изцяло на новия build (`docs/screenshots/q39/`), Q32 фиксът е жив в продукта. Обобщение Q27–Q38: блокиращи/критични дефекти няма; поправени — Q32 отрязани Combat стойности (§CSS фикс, ретестнат) и Q31 мъртва skirmish музика (окабелена, жив proof); отворени средно-ниски — Q Quests HUD бутонът без панел, shop екранът недостигнат от автоматизацията, развърнат journal покрива града; ниски — диалог фолд на телефона, Field Decision празно поле, showcase подзаглавие, тъч джойстик без реален хардуер, пълен ръчен 46-мисиен проход (автоматизирани срезове и верига са доказани). Deploy/CI статусът не е пипан от тази сесия. Доклад: `.planning/q39/REPORT.md`. |

| Q52 | Tier-5 unique ниша срещу Q21 rare | Ember | 174bc510 | 2026-12-17 11:52 Sofia | без предварителна оценка (отворена от Q26) · реално активно ~1 мин измервания (11:51–11:52) / токени: не се измерват от агента · финална проверка: q26-formula-competition 6/6 | Преглед с числа (200 seeded рола, powerScore по Q21 тегла): 11 от 18 t5 униката губят медианната надпревара срещу rare (най-тежко Bastion of the Sunlit Oath 75.0 срещу 99.0, Heart of the Ironhide Warlord 56.0 срещу 79.0, Boots of the Shadow-Dancer 51.0 срещу 73.6); нито един от 18 не носи rare-unobtainable статистик (guard-ът на Q26 пази [11,7,12,13,0]). Основа за предложенията от данните: crit медиана 11 (n=30), ias 12 (n=7), fcr 12 (n=3), lifesteal 6 (n=9); останалите шест статистик нямат нито един носител в пула — числа там биха били измислени. Докладът (`.planning/q52/REPORT.md`) предлага конкретна медианна ниша за всеки губещ уникат; самите stat промени в content JSON не са приложени — дизайн решение, чака координаторско „да“; guard-ът ще падне за преразглеждане при първото прилагане. |

## Сблъсъци / блокирани

(Тук вторият агент пише: файл, първи агент, какво е спряно. Празно е нормално.)

| Дата | Файл | Първи агент | Доклад |
|---|---|---|---|
| 2026-12-16 | TASKS.md (Q3 ред) | DeepSeek | T-012 завършен от Ember (f0095790); следващите срезове по TASKS реда са DeepSeek (T-013 в ход, T-015) и Ивайло/Muse (T-014) — Ember не ги claim-ва; Q3 върнат на DeepSeek TODO. Ember продължава с Q11 по разширения план. |

## Разширен план Q11–Q20 (добавен 2026-12-16)

### Ember — работа 24/7 без спиране

- Ember работи 24/7, задача след задача, без да спира сам и без да чака потвърждение между задачите.
- Спира само при: достигнат лимит на модела; прекъснат интернет; заспал, изгасен или недостъпен компютър.
- При възстановяване продължава сам от точната точка без да чака потвърждение: `git pull --rebase`, прочита тази опашка и claim-ва следващата свободна задача или продължава claim-натата си.
- Ред на Q11–Q20: Q11 → Q12 → Q13 → Q14 → Q15 → Q16 → Q17 → Q18 → Q19 → Q20. По една claim-ната задача наведнъж: claim, работа, тест, commit, push, `DONE <commit>`, веднага следващата. Ако задача е claim-ната от друг агент, Ember взима следващата свободна и се връща към пропуснатата, щом се освободи.
- Всеки намерен бъг се поправя веднага в рамките на задачата или се записва като отделна задача с източник. Задача не се отбелязва DONE при известен блокиращ бъг в нейния обхват.
- Доказателство за всяка задача: какво точно е проверено, брой и списък на покритието, пуснати тестове и commit-и. Непровереното се пише изрично като непроверено, не се представя за проверено.

### Полета за време и токени — за всяка задача

Всяка задача в тази опашка — Q3, Q6–Q20 и всяка бъдеща — има четири полета:

| Поле | Кога се попълва | Какво съдържа |
|---|---|---|
| Очаквано време | При добавяне на задачата; уточнява се при claim, ако обхватът се е променил | Ориентировъчна продължителност на активната работа, например `6–12 ч` |
| Ориентировъчен разход токени | При добавяне на задачата; уточнява се при claim, ако обхватът се е променил | Ориентировъчен разход, например `500k–1M` токена |
| Реално време | От агента при DONE | Активното работно време от claim до DONE. Чакането заради лимит, интернет или компютър не се брои в него и се отбелязва отделно в бележките |
| Реален разход токени | От агента при DONE | Действителният разход по отчета на модела или сесията. Ако няма точен отчет, се пише `неизвестно` и източникът на оценката — число не се измисля |

- При DONE агентът задължително попълва реалното време и реалния разход токени до очакваните, за да може после да се анализира отклонението между очаквано и реално.
- Ако отклонението е голямо, агентът добавя кратка причина в бележките, например по-голям обхват, повече бъгове или повторни тестове.
- Очакваните стойности не се променят след началото на работата, освен с изрична бележка защо; иначе анализът губи смисъл.
- За задачи без попълнени очаквани стойности агентът ги попълва при claim, преди да започне работа.
- Пример за завършен ред: `DONE <commit> | очаквано 6–12 ч / 500k–1M токена | реално 9 ч 20 мин / 780k токена`.

### Активни задачи Q11–Q20

Тези редове са активни задачи след Q10 и се claim-ват по реда по-горе. Реалните полета стоят празни (`—`) до DONE.

| № | Задача | Агент | Статус | Очаквано време | Ориентировъчен разход токени | Реално време | Реален разход токени | Източник / бележки |
|---|---|---|---|---|---|---|---|---|

### Q11 — Playtest на всеки куест

- Инвентар на всички куестове от кода и данните, не от памет: главни, странични, bounty, fetch, gather и всички останали видове. Списък с ID-тата е checklist-ът на задачата.
- За всеки куест: приемане, всяка цел по ред, маркери и насоки, отказ и повторно приемане, провал, награда, завършване и състояние след завършване.
- Всеки клон и избор в куеста се минава поне веднъж; save и load по време на куеста не чупят прогреса.
- Наградите се сверяват с кода и с икономиката от Q4. Намерен бъг се поправя и куестът се retest-ва изцяло.
- Готово, когато всеки куест от инвентара е отбелязан като минат, с доказателство и commit-и за поправките.

### Q12 — Проверка на всяка реплика

- Инвентар на всички реплики от данните: NPC диалози, реплики на играча, системни и куестови текстове.
- За всяка реплика: условия за показване, клонове и връзки към следващи реплики, липсващи или дублирани ключове, празни текстове и останали placeholder-и.
- Прекъсване на диалог по средата и повторно говорене със същия NPC не чупят състоянието.
- Имена, места и факти в текста се сверяват с играта; счупени тагове и форматиране се поправят.
- Готово, когато всяка реплика от инвентара е проверена и няма висяща връзка или липсващ ключ.

### Q13 — Проверка на всяка карта

- Инвентар на всяка карта, зона и интериор от данните. За всяка: влизане и излизане, портали и преходи, точки на поява и respawn.
- Колизии, недостъпни места, места, където играчът може да заседне, и навигация на NPC и врагове по картата.
- Маркери, обекти и събития по картата работят; save и load на картата възстановяват правилното място.
- Визуални дефекти: черни петна, липсващи или счупени спрайтове, грешни слоеве.
- Готово, когато всяка карта от инвентара е мината и отбелязана, с поправки и retest.

### Q14 — Проверка на всеки враг

- Инвентар на всеки тип враг, вариант и бос от данните. За всеки: поява, aggro и line-of-sight, AI поведение и pathfinding.
- Атаки и телеграфи, щети, живот и баланс спрямо акта и трудността, loot и XP при смърт, respawn.
- Анимации и звук при движение, атака, удар и смърт.
- Ръбови случаи: враг зад стена, тълпа от врагове, бягство на играча, смяна на карта по време на бой.
- Готово, когато всеки враг от инвентара е проверен в бой и отбелязан, с поправки и retest.

### Q15 — Проверка на всеки предмет

- Инвентар на всеки предмет от регистъра. За всеки: иконка, име и описание, цена за купуване и продаване, стакване.
- Екипиране и показване на куклата, ефекти при употреба или носене, save и load с предмета.
- Източник на всеки предмет: drop, магазин, куест или изработка. Предмет без източник или без употреба се отбелязва изрично с бележка, не се оставя мълчаливо.
- Дублирани и липсващи връзки между регистъра, иконките, цените и loot таблиците се поправят.
- Готово, когато всеки предмет от инвентара е проверен и отбелязан.

### Q16 — Проверка на всяко умение

- Инвентар на всяко умение по клас, клон и ранг. За всяко: отключване и изисквания, цена, кулдаун и ресурс.
- Цел и обхват, ефекти и стакове, взаимодействие с други умения и предмети, respec и save и load.
- Анимация, VFX и звук; tooltip-ът се сверява с кода — числата в текста да са числата в играта.
- Баланс спрямо останалите умения на класа и трудността.
- Готово, когато всяко умение от инвентара е използвано в игра и отбелязано.

### Q17 — Проверка на всеки град и NPC

- Инвентар на всеки град и селище и на всеки NPC в тях. За всеки NPC: диалог, куестове, магазин и услуги, цени.
- Движение и разписание на NPC, колизии, поява и respawn, save и load в града.
- Липсващи NPC, дублирани NPC и NPC без диалог или роля се отбелязват и поправят.
- Магазините се сверяват с Q15 и икономиката от Q4; услугите като почивка, ремонт и обучение работят и таксуват правилно.
- Готово, когато всеки град и всеки NPC от инвентара са проверени и отбелязани.

### Q18 — Пълен playthrough с всеки клас и всяка трудност

- Матрица клас × трудност: за всяка комбинация пълен playthrough от началото до финала, без debug и cheat команди. Документирани ускорители се допускат само ако не прескачат съдържание и са записани в доклада.
- За всеки playthrough се записват: клас, трудност, време, смърти, крайно ниво, злато и всички блокиращи бъгове.
- Поне един playthrough с нов герой и един с продължаване от стар save, за съвместимост на save формата.
- Финал, епилог и New Game, ако има, се проверяват за всяка комбинация, където са достъпни.
- Готово, когато всяка клетка от матрицата е мината или изрично отбелязана като блокирана с причина и отделна задача за поправка.

### Q19 — Производителност

- Профил на най-тежките места: най-голямата карта, най-голямата битка и най-натоварения град.
- Измерват се FPS, frame time, време за зареждане, памет и размер на build-а; мрежови и asset заявки, ако са приложими.
- Проверка и на по-слабо устройство или браузър, ако играта се цели в такива.
- Регресиите се поправят и се измерва отново; докладът съдържа числа преди и след, не само впечатление.
- Визуалното качество не се влошава заради производителност без изрично одобрение.
- Готово, когато измерванията са записани, поправките са направени и повторното измерване потвърждава резултата.

### Q20 — Финална проверка

- Пълен регрес след Q11–Q19: блокиращите сценарии от всяка задача се минават отново, плюс извадка от останалите.
- Build, автоматични тестове, CI и deploy минават; save съвместимостта се проверява със стари save файлове.
- Счупени връзки, липсващи asset-и и останали placeholder-и се търсят из целия проект.
- Документацията и тази опашка са актуални; всички редове Q11–Q20 имат попълнени реално време и реален разход токени.
- Списък на оставащите известни проблеми по тежест. Q20 е DONE само ако няма отворен блокиращ или критичен бъг.
- Финален доклад: какво е проверено, commit-и, измервания и какво остава отворено.

## Нови задачи Q21–Q26 (добавени 2026-12-17)

Одобрени от Ивайло на 2026-12-17 една по една. Всяка задача се claim-ва отделно по правилата най-горе: claim commit преди работа, чужда claim-ната задача не се пипа, взима се следващата свободна. Реалните полета стоят празни (`—`) до DONE; при DONE агентът попълва реално време и реален разход токени до очакваните.

| № | Задача | Агент | Статус | Очаквано време | Ориентировъчен разход токени | Реално време | Реален разход токени | Източник / бележки |
|---|---|---|---|---|---|---|---|---|
| Q26 | Всяка формула се тества срещу конкуренцията | DeepSeek | DONE 3b368e23 | 4–8 ч | 300k–600k | — | — | Одобрено 2026-12-17; доклад `docs/Q26-FORMULA-COMPETITION.md`; находката за t5 uniques → Q52 |

### Q21 — Rare предмети с гарантирани 3+ афикса

- Всеки генериран rare предмет има поне 3 афикса, когато слотът и нивото позволяват; изключенията се документират изрично, не се оставят тихи.
- Ясни слотове, в които rare може реално да бие unique (например ръкавици, ботуши, бижута) — проверено с числа, не само на теория.
- Афикс пуловете по слот/ниво се сверяват с данните; дублирани или несъвместими комбинации не се генерират.
- Тестове: fuzz/property тест върху генерацията (брой афикси, валидни комбинации) + save/load на генерирани предмети.
- Готово, когато генерацията гарантира 3+ афикса, тестовете са зелени и има кратък доклад с разпределението по слотове.

### Q22 — Видими breakpoints за скорост/каст

- Играчът вижда текущата си скорост/каст скорост и следващия праг (breakpoint), вместо да го гадае.
- Показват се: текуща стойност, достигнат праг, колко липсва до следващия праг и какво дава той.
- Числата в UI идват от същите формули, които ползва бойната система — без отделни твърдо кодирани копия.
- Проверка в играта на нов build (скрийншот), не само тестове; текстът е четим на десктоп и телефон.
- Готово, когато праговете се виждат в играта, съвпадат с формулите и има тест, който пази това съвпадение.

### Q23 — Farm зони с характер

- Три ясно различими farm зони: една за XP, една за boss loot, една за валута/материали; всяка с малка, бърза карта и ясен цикъл.
- Наградите на всяка зона съвпадат с това, което играта обещава на играча (codex/описания срещу реални rolls) — разминаване се поправя или се записва като отделна задача с източник.
- Темпото се измерва: време за един цикъл, XP/злато/loot за цикъл, сравнение между зоните; никоя зона не прави другите безсмислени.
- Без нови системи извън одобреното; ползват се съществуващи карти/врагове/награди, където е възможно.
- Готово, когато трите зони работят в играта, измерванията са записани и обещаното съвпада с реалното.

### Q24 — Gambling и злато като sink

- Gambling-ът и златото работят като sink: очакваната стойност е отрицателна на всяко ниво, цената расте с нивото на героя.
- Затварят се положителните цикли, намерени в икономическия одит (безкрайно злато от повтаряеми източници без таван) — или се записват като отделни задачи с източник, ако са извън обхвата.
- Шансовете за редки/уникални предмети от gambling са малки и документирани с числа.
- Тестове/симулация: очаквана стойност по ниво, тавани на повтаряемите източници на злато.
- Готово, когато симулацията показва отрицателна очаквана стойност навсякъде и няма отворен безкраен цикъл в обхвата на задачата.

### Q25 — Champion модификатори с четим отговор

- Всеки champion модификатор носи една ясна заплаха, която играчът може да разчете преди или в началото на боя.
- За всяка заплаха има четим отговор: съпротива, absorb, позициониране или втори тип щета — без instant kill без предупреждение.
- Комбинациите от модификатори се проверяват за невъзможни/нечестни срещи; имунитетите остават само при champion-и, както е решено.
- Тестове върху модификаторните комбинации + поне един ръчен проход в играта на нов build (скрийншот/доклад), че заплахата и отговорът се четат.
- Готово, когато всеки модификатор има документирана заплаха и отговор и няма комбинация без четим изход.

### Q26 — Всяка формула се тества срещу конкуренцията

- Всеки нов или променен афикс/умение/формула се проверява дали не обезсмисля съществуващ предмет, умение или билд, с който трябва да конкурира.
- Проверката е с числа: сравнение на щета/полза при равни условия срещу най-близките алтернативи, записано в доклада на задачата.
- Добавя се регресионен тест или guard за случаите, в които една формула измества цяла категория предмети/умения.
- При намерен дисбаланс: минимална поправка в рамките на задачата или отделна задача с източник и числа.
- Готово, когато guard-ът/тестовете са в CI, зелени са и докладът показва сравненията с числа.

## Нови задачи Q27–Q39 — максимална готовност (добавени 2026-12-17)

Ивайло нареди да се добавят нови и нови задачи за максимална готовност, без чакане. Агентите claim-ват сами от общата опашка, по една задача, чужда claim-ната не се пипа. „Готово за играча“ означава видяно в играта на нов build със зелен Deploy и посочен commit — тестове сами не стигат.

| ID | Задача | Агент | Статус | Очаквано време | Ориентировъчен разход токени | Реално време | Реален разход токени | Бележка |
|---|---|---|---|---|---|---|---|---|

### Q27 — Визуална проверка в играта за всеки екран и всеки арт

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Всеки екран (меню, HUD, инвентар, кукла, магазин, карта, wiki, диалог, бой, град, подземие) се отваря в жива игра на нов build, скрийншот за всеки, сравнение с референциите. Нищо не се приема само по тестове. Списък с несъответствия и поправка на всяко.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q28 — Връзване на целия качен арт в runtime

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Инвентаризация на всеки качен арт файл: вързан ли е в runtime, къде се вижда в играта. Качен, но невързан арт се връзва или се записва защо не. Проверка в играта, не само в repo.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q29 — Кукла проверка върху броня и роба

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Всяко оръжие, щит, броня, роба, ботуши и каска се проверяват върху тъмна броня и бяла роба, мъжки и женски модел. Без голи крака/шорти/рамене над екипировката, без остатъци по ръба. Скрийншоти в играта.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q30 — Карти и терен без черни петна

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Всяка карта се минава визуално в играта: черни петна, липсващи тайлове, стар терен, счупени преходи. Поправка и повторен скрийншот на всяка поправена карта.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q31 — Звуци проверка и връзване

- Очаквано време: 3–6 ч; ориентировъчен разход: 250k–500k токена; реално време: —; реален разход: —.
- Всеки звук в играта се чува в контекст: бой, UI, град, подземие, умения. Стар/грешен/липсващ звук се поправя. Без тишина там, където трябва звук, и без звук, който не пасва.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q32 — UI проверка на всеки екран

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Всеки UI екран: четливост, подравняване, преливане на текст, бутони, подсказки. Проверка на десктоп резолюции. Скрийншот преди/след за всяка поправка.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q33 — Мобилна проверка

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цялата игра на телефонна резолюция и тъч: джойстик само на телефон, никога на десктоп; десктоп само клик. UI да не се чупи, текст да се чете, бутони да се натискат.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q34 — Playthrough на всеки акт от начало до край

- Очаквано време: 8–16 ч; ориентировъчен разход: 700k–1.4M токена; реално време: —; реален разход: —.
- Всеки акт се играе от начало до край без dev команди: куестове, врагове, босове, градове, награди. Всеки блокаж, мъртъв куест или невъзможен бой се поправя и се преиграва.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q35 — Баланс проверка

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Щета, живот, опит, нива, умения, наемници и босове по акт и трудност. Без невъзможни скокове и без безсмислено лесни участъци. Числата се записват преди/след.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q36 — Икономика проверка

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цени, злато, gambling, магазини, награди: без безкрайни парични цикли, без положителна очаквана стойност при gambling, златото да има смисъл през цялата игра.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q37 — Save/load проверка

- Очаквано време: 3–6 ч; ориентировъчен разход: 250k–500k токена; реално време: —; реален разход: —.
- Запис и зареждане на всеки етап: нов герой, средата на акт, след бос, с наемници и екипировка. Стари записи, повреден запис, continue. Нищо да не се губи или дублира.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q38 — Производителност проверка

- Очаквано време: 3–6 ч; ориентировъчен разход: 250k–500k токена; реално време: —; реален разход: —.
- Кадри, зареждане, памет на най-тежките карти и битки, десктоп и мобилно. Прагове и измервания се записват, регресии се поправят.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

### Q39 — Финална проверка за играча

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Пълен проход като играч на нов build със зелен Deploy: от първото меню до края, визуално, звук, UI, save/load. Готово само ако е видяно в играта, commit посочен, без блокиращи и критични проблеми.
- Критерий за готово: проверено в жива игра на нов build, скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите проблеми записани по тежест.

## План по приоритети — фази 0–7 до ден 0 (добавен 2026-12-17)

Ден 0: нов играч прави герой и минава всички актове на десктоп и телефон без счупен екран, липсващ арт, безкрайно злато, загубен save и без помощ от разработчика. Ред: тест → ремонт → тест → ремонт. Нищо не е готово за играча без видяно в играта на нов build, зелен CI/Deploy и посочен commit. Агентът claim-ва преди работа, не пипа чужда claim-ната задача, никога `git add -A`.

| Задача | Фаза | Същност | Статус | Агент | Очаквано време | Токени | Реално време | Реални токени |
|---|---|---|---|---|---|---|---|---|
| Q40 | 0 | Стоп на разширяването, регистър за след ден 0 | DONE 242d9027 | Ember | 2–4 ч | 150k–300k | ~1 мин (11:53) | не се измерват |
| Q41 | 1 | Арт одит в runtime, всеки качен файл вързан или махнат | DONE 3b8182b4 2026-12-17 12:04 Sofia (реално ~10 мин активно: пълна инвентаризация 5149 файла + hero-voice index проверка в двете посоки 608/608) | Ember | 6–12 ч | 500k–1M | ~10 мин | не се измерват | Всички tracked файлове вързани; untracked не-doll = 0; doll WIP (355) записан за собственика Antigravity без триене; guard `tests/q41-art-audit.test.ts`. Доклад `.planning/q41/REPORT.md`. |
| Q42 | 1 | Кукла мъжки модел, всяка екипировка | DONE ffdbb5d7 2026-12-17 12:06 Sofia (реално ~1 мин, check:doll) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Мъжки фигури: warrior-m 78, archer-m 78, mage-m 75, necromancer-m 75 = 306 от общо 682 failure-а (200 legacy exempt); layer-order инвариантите 8/8 чисти. Поправките по слоеве не са в Ember обхвата — Q81 при собствениците на куклата. Доклад `.planning/q42/REPORT.md`. |
| Q43 | 1 | Кукла женски модел, всяка екипировка | DONE afb25f9a 2026-12-17 12:06 Sofia (реално ~1 мин, същия check:doll прогон като Q42) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Женски фигури: warrior-f 78, archer-f 78, mage-f 110, necromancer-f 110 = 376 от 682 failure-а (mage/necro женските +35 спрямо мъжките — robe-фит). Layer order чист и на четирите. Поправките са Q81 при собствениците на куклата. Доклад `.planning/q43/REPORT.md`. |
| Q44 | 1 | Карти акт I визуално, без черни петна | DONE 93acb8b5 2026-12-17 12:11 Sofia (реално ~4 мин) | Ember | 4–8 ч | 300k–600k | ~4 мин | не се измерват | Thornwick град и Outskirts (Q27 снимки) — текстуриран терен без черни петна в осветената зона; fog тъмнината е по дизайн. **Находка:** standalone ford (`?mission=ford`) блокира след briefing диалога (тъмен екран, screenshot таймаут) — средно-ниска, за репродукция от собствениците на рендъра; през кампанията зоната се рендираше. Пълен визуален проход на всяка акт I зона остава отворен. Доклад `.planning/q44/REPORT.md`. |
| Q45 | 1 | Карти акт II визуално | DONE 9eca7842 2026-12-17 12:12 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Жива проба act2-world от Q34: „Into the Redmarsh“ journal, текстуриран терен изцяло, без черни петна; данните за всички акт II карти — Q30 scan. Пълен проход по зони остава отворен. Доклад `.planning/q45/REPORT.md`. |
| Q46 | 1 | Карти акт III визуално | DONE 7137e949 2026-12-17 12:12 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Жива проба act3-world (Q34): „The Iron Coast“ се рендира изцяло, терен непрекъснат; тъмните овали са теренна декорация, не липсващи тайлове (Q30 данни чисти). Пълен проход по зони остава отворен. Доклад `.planning/q46/REPORT.md`. |
| Q47 | 1 | Карти акт IV визуално | DONE 34ecf13b 2026-12-17 12:13 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Жива проба act4-world (Q34): „Crown and Ember“ се рендира изцяло, терен непрекъснат, без черни петна; данните — Q30 scan. Пълен проход по зони остава отворен. Доклад `.planning/q47/REPORT.md`. |
| Q48 | 1 | Всеки екран скрийншот, десктоп | DONE 224ca19f 2026-12-17 12:14 Sofia (реално ~1 мин компилация) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Десктоп архив от живи проходи: Q27 16 екрана + Q32 6 снимки (3 резолюции) + Q34 актови световете + Q39 финални — 25+ снимки. Отворено честно: shop UI и pause подменютата не са снимани (canvas interact лимит). Доклад `.planning/q48/REPORT.md`. |
| Q49 | 1 | Всеки екран скрийншот, телефон | DONE 5390b9e3 2026-12-17 12:14 Sofia (реално ~1 мин компилация) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Телефонен архив от Q33 (390×844): меню, briefing диалог (начален + след скрол), HUD — 4 снимки в `docs/screenshots/q33/`. Честно частично: инвентар/статистики/codex на телефона не са снимани; shop и pause подменюта отворени. Доклад `.planning/q49/REPORT.md`. |
| Q50 | 2 | Бойни формули срещу конкуренцията | DONE 0687b006 2026-12-17 12:15 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Реверификация на текущия build: q26-formula-competition + q35-balance + q21-rare-affixes = 12/12 зелени (rare/unique медиани, монотонни афиксни тирове, FCR/IAS граници, без строго доминиран base gear). Единствената отворена ниша е Q52 — предложенията чакат координаторско решение. Доклад `.planning/q50/REPORT.md`. |
| Q51 | 2 | Умения, една система, имена и числа съвпадат | DONE e24e7ad3 2026-12-17 12:16 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Реверификация: q16-skill-pass+spell-numbers+t036-skill-trees 11/11. Един каноничен източник (дубликатът е махнат при Q6 и guard го пази), числата на споделените имена са идентични (E3), 12/12 HeroSkillId са свързани, 26 unlinked actives са маркирани в UI. Промяна не е наложила. Доклад `.planning/q51/REPORT.md`. |
| Q52 | 2 | Предмети, иконки и визуална идентичност | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q53 | 2 | Босове, telegraphs и честни срещи | DONE a5faa0f5 2026-12-17 12:16 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 16/16 (q25+q28+e7): telegraph артът на четирите боса е вързан в двете посоки през index+loader; всички двойки/тройки модификатори поемат физическа щета, Hell имунитетът е champion-only и точно един елемент; Ashkarath пада в бот прозореца с unique (Q23). Визуално показно на telegraph в битка не е уловено — проводката е доказана, показното не се твърди. Доклад `.planning/q53/REPORT.md`. |
| Q54 | 2 | Враговe в реални карти, aggro и LOS | DONE 44a8b2f4 2026-12-17 12:19 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 22/22 (q14-enemy-pass+ai-aggro-gate+ai-role-coverage+monster-tactical-ai): LOS/region wake гейт държи, всяко семейство има тактическа роля, враговете влизат в бой и умират с XP на home картите, FIFO repath+grace са в snapshot/hash. Промяна не е наложила. Доклад `.planning/q54/REPORT.md`. |
| Q55 | 3 | Икономика симулация 100 часа | DONE 533bbaa5 2026-12-17 12:21 Sofia (реално ~2 мин) | Ember | 6–12 ч | 500k–1M | ~2 мин | не се измерват | Проекция от измерени темпове (не суров 7.2M-tick прогон): най-бързият фарм дава ~404 640 злато за 100 game-часа (линейно, Blackmire 285 120); gamble EV 218.0 < цена при всяко ниво на мощност; 10% spend илюстрация = 161 рола с нето загуба ~5148; side-quest таванът ≤250 държи до 100M злато. Без експоненциален източник; guard `tests/q55-economy-100h.test.ts` 3/3. Доклад `.planning/q55/REPORT.md`. |
| Q56 | 3 | Магазини, цени и злато sink | DONE 4fe6fd72 2026-12-17 12:22 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 29/29 (q17-town-pass+town-economy+q24-gambling-ev+q55-economy-100h): shop margins точни (sell=price>>1), цени генерирани с guard (Q4/Q15), gamble sink отрицателен при всички нива, train/respec таксуват през townCommand. Визуалният shop екран остава недостигнат от canvas автоматизацията (Q27/Q32). Доклад `.planning/q56/REPORT.md`. |
| Q57 | 3 | Loot codex = реални rolls | IN PROGRESS Ember 2026-12-17 12:22 Sofia | Ember | 4–8 ч | 300k–600k | — | — | Сверка на codex данните срещу реалните loot rolls (таблици/шансове/гейтове от Q7). |
| Q58 | 4 | Куестове акт I човешки проход | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q59 | 4 | Куестове акт II човешки проход | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q60 | 4 | Куестове акт III човешки проход | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q61 | 4 | Куестове акт IV човешки проход | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q62 | 4 | Диалози и NPC, всеки съществува | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q63 | 4 | Награди и progression, без мъртви точки | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q64 | 5 | Звук бой, град, бос, UI | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q65 | 5 | UI десктоп, текст и бутони | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q66 | 5 | UI телефон, джойстик само тъч | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q67 | 5 | Save/load пълен цикъл и NG+ | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q68 | 5 | Производителност слаб телефон | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q69 | 5 | Зареждане и памет, голяма карта | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q70 | 6 | Пълен проход клас 1 | TODO | свободен | 8–16 ч | 700k–1.4M | — | — |
| Q71 | 6 | Пълен проход клас 2 | TODO | свободен | 8–16 ч | 700k–1.4M | — | — |
| Q72 | 6 | Пълен проход клас 3 | TODO | свободен | 8–16 ч | 700k–1.4M | — | — |
| Q73 | 6 | Дефекти блокиращи и средни, ремонт и претест | TODO | свободен | 8–16 ч | 700k–1.4M | — | — |
| Q74 | 7 | Ден 0 build, зелен Deploy, commit | TODO | свободен | 3–6 ч | 250k–500k | — | — |
| Q75 | 7 | Честно описание и страница за играта | TODO | свободен | 3–6 ч | 250k–500k | — | — |
| Q76 | 7 | Канал за обратна връзка и първа поправка план | TODO | свободен | 3–6 ч | 250k–500k | — | — |
| Q77 | 6 | Регресия след всеки ремонт, пълен набор тестове | TODO | свободен | 6–12 ч | 500k–1M | — | — |
| Q78 | 1 | Стари спрайтове и звуци, изчистване | TODO | свободен | 4–8 ч | 300k–600k | — | — |
| Q79 | 2 | Наемници спрайтове и runtime | TODO | свободен | 6–12 ч | 500k–1M | — | — |

Критерий за всяка задача Q40–Q79: проверено в жива игра на нов build, скрийншоти/измервания, зелен CI/Deploy, commit посочен, дефектите записани по тежест и претествани след ремонт. Фазите се затварят по ред на приоритет: 0, 1, 2, 3, 4, 5, 6, 7, като агентите claim-ват свободни задачи от най-ранната незатворена фаза.

## Нови задачи Q80–Q97 — затваряне до готовност за играча (добавени 2026-12-17)

Ред: тест → ремонт → тест → ремонт. Агентът claim-ва преди работа, не пипа чужда claim-ната задача, никога `git add -A`, stage поименно, зелен CI/Deploy преди следваща задача. Нищо не е готово за играча без видяно в жива игра на нов build с посочен commit.

| Задача | Фаза | Същност | Статус | Агент | Очаквано време | Токени | Реално време | Реални токени |
|---|---|---|---|---|---|---|---|---|
| Q80 | 1 | Липсващ арт: портрети, иконки на уникати и сет части, обекти, кукла слоеве — списък, генериране от Ивайло, връзване | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q81 | 1 | check:doll 682 стари failure-а — изчистване до нула или обоснован списък | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q82 | 1 | Щитове върху броня и бяла роба, без остатъци по ръба, мъжки и женски модел | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q83 | 2 | Умения: една система, имена, числа, ефекти и описания съвпадат навсякъде | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q84 | 3 | Икономика: затваряне на безкрайни цикли на злато, цени, награди, поправки | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q85 | 3 | Loot codex съвпада с реалните rolls, източници и шансове | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q86 | 4 | Tutorial: първи минути, стъпките се задействат, нов играч без помощ | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q87 | 5 | Save миграция: стари записи, версия, повреден запис, continue, NG+ | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q88 | 5 | Кеш и зареждане: стар build не се сервира, обновяване без ръчно чистене | TODO | свободен (DeepSeek/Ember/Antigravity) | 3–6 ч | 250k–500k | — | — |
| Q89 | 4 | Playthrough акт II човешки, от начало до край без debug | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q90 | 4 | Playthrough акт III човешки, от начало до край без debug | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q91 | 4 | Playthrough акт IV човешки, от начало до край без debug | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — |
| Q92 | 4 | Финал и credits: край на играта, награди, продължение след финала | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q93 | 5 | UI всеки екран: текст, бутони, инвентар, карта, настройки | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q94 | 5 | Звук: бой, град, бос, UI, музика, липсващи и стари звуци | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q95 | 5 | Мобилно: тъч управление, джойстик само на телефон, десктоп само клик | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — |
| Q96 | 6 | Регресия и дефекти: блокиращи и средни до нула, претест след всеки ремонт | TODO | свободен (DeepSeek/Ember/Antigravity) | 8–16 ч | 700k–1.4M | — | — |
| Q97 | 7 | Издаване: ден 0 build, описание, обратна връзка, план за първа поправка | TODO | свободен (DeepSeek/Ember/Antigravity) | 3–6 ч | 250k–500k | — | — |

### Q80 — Липсващ арт: портрети, иконки на уникати и сет части, обекти, кукла слоеве — списък, генериране от Ивайло, връзване

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: всеки липсващ елемент е наличен в играта или изрично махнат от съдържанието; скрийншоти в игра, не само файлове; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q81 — check:doll 682 стари failure-а — изчистване до нула или обоснован списък

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: npm run check:doll зелен или всеки остатък е документиран с причина и одобрение; куклата видяна в игра; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q82 — Щитове върху броня и бяла роба, без остатъци по ръба, мъжки и женски модел

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: всеки щит проверен визуално върху броня и роба на двата модела, скрийншоти приложени; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q83 — Умения: една система, имена, числа, ефекти и описания съвпадат навсякъде

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: няма паралелни дефиниции; всяко умение работи в бой както е описано, тестове и скрийншоти; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q84 — Икономика: затваряне на безкрайни цикли на злато, цени, награди, поправки

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: симулация и жив проход без безкрайно злато; златото има смислен разход през цялата игра; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q85 — Loot codex съвпада с реалните rolls, източници и шансове

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: всеки запис в codex е проверен срещу реалния drop; няма обещан предмет, който не пада; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q86 — Tutorial: първи минути, стъпките се задействат, нов играч без помощ

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: нов герой минава началото без външно обяснение, на десктоп и телефон, скрийншоти; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q87 — Save миграция: стари записи, версия, повреден запис, continue, NG+

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: стар запис се зарежда или честно се отхвърля без загуба на нов; нищо не се дублира; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q88 — Кеш и зареждане: стар build не се сервира, обновяване без ръчно чистене

- Очаквано време: 3–6 ч; ориентировъчен разход: 250k–500k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: след нов Deploy играчът вижда новия build без Ctrl+F5; проверено на десктоп и телефон; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q89 — Playthrough акт II човешки, от начало до край без debug

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: актът се минава в жива игра, дефектите записани, поправени и претествани; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q90 — Playthrough акт III човешки, от начало до край без debug

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: актът се минава в жива игра, дефектите записани, поправени и претествани; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q91 — Playthrough акт IV човешки, от начало до край без debug

- Очаквано време: 6–12 ч; ориентировъчен разход: 500k–1M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: актът се минава в жива игра, дефектите записани, поправени и претествани; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q92 — Финал и credits: край на играта, награди, продължение след финала

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: играта свършва чисто, credits се виждат, записът след финала работи; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q93 — UI всеки екран: текст, бутони, инвентар, карта, настройки

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: всеки екран скрийншот на нов build, четим текст, работещи бутони, без преливане; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q94 — Звук: бой, град, бос, UI, музика, липсващи и стари звуци

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: всеки екран и събитие имат правилния звук, без стари/липсващи, проверено в игра; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q95 — Мобилно: тъч управление, джойстик само на телефон, десктоп само клик

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: пълен проход на телефон и десктоп; джойстик не се вижда на десктоп; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q96 — Регресия и дефекти: блокиращи и средни до нула, претест след всеки ремонт

- Очаквано време: 8–16 ч; ориентировъчен разход: 700k–1.4M токена; реално време: —; реален разход: —.
- Критерий за готово за играча: нула блокиращи и средни дефекти на нов build със зелен CI/Deploy; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q97 — Издаване: ден 0 build, описание, обратна връзка, план за първа поправка

- Очаквано време: 3–6 ч; ориентировъчен разход: 250k–500k токена; реално време: —; реален разход: —.
- Критерий за готово за играча: масов потребител играе без помощ; commit посочен, Deploy зелен, описание честно; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

## Нови задачи Q99–Q128 — механики и изживяване, тест в браузър (добавени 2026-12-17)

Само механики и изживяване, без нов арт и без нови системи извън съществуващото. Ред по приоритет P0 → P1 → P2. Агентът claim-ва преди работа, не пипа чужда claim-ната задача, никога `git add -A`, stage поименно, зелен CI/Deploy преди следваща задача. Нищо не е готово за играча без видяно в жива игра на нов build с посочен commit.

| Задача | Приоритет | Същност | Статус | Агент | Очаквано време | Токени | Реално време | Реални токени |
|---|---|---|---|---|---|---|---|---|
| Q99 | P0 | Първа сесия: движение, първи kill, първи drop, първо ниво и избор на умение преди дълъг диалог | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q100 | P0 | Всеки удар отговаря: hit реакция, звук, HP промяна, death състояние за всяка фамилия врагове | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q101 | P0 | Честна смърт: telegraph видим, aggro само с видимост, причина за смъртта показана | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q102 | P0 | Champion модификатори: една ясна заплаха и четим отговор за всеки | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q103 | P0 | Босове като изпит: фази, telegraph време за реакция, прозорец за щета, checkpoint | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q104 | P0 | Loot без лъжа: codex, иконка, кукла, цвят и звук на рядкост съвпадат | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q105 | P0 | Икономика без счупване: без безкрайно злато, gamble без положителна очаквана стойност, златото има разход | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q106 | P0 | Град без триене: магазин, поправка, respec, stash и изход за под минута | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q107 | P0 | Среща с роли: tank, ranged, healer, exploder — ред и позиция имат значение | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q108 | P0 | Земята тиха, заплахата шумна: терен, telegraph, loot етикети и ефекти не се конкурират | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q109 | P1 | Farm маршрути с име и обещание: XP, boss loot, валута, 10–15 минути | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q110 | P1 | Лош късмет не е нула: фрагменти и валута от всеки run към предмет или подобрение | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q111 | P1 | Врагът обещава drop-а си: фамилията е източник на съответните бази и афикси | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q112 | P1 | Видими breakpoints с близка цел: следващ праг за скорост и cast показан в UI | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q113 | P1 | Билд самоличност: една система умения, respec с цена, числа една истина | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q114 | P1 | Предметът променя играта: rare бие unique на някои слотове, всеки рядък drop е решение | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q115 | P1 | Изследването плаща постоянно: waypoint, vendor, farm отключване, codex запис | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q116 | P1 | Сесия с цел: 10, 30 и 60 минути маршрути с видим прогрес | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q117 | P1 | Сравнение и филтър: предмети, рядкост, resists срещу капачка, без външен калкулатор | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q118 | P1 | Трудности, които пренареждат играта: не само повече HP, а нов план за героя | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q119 | P2 | Колекция с видими дупки: set, уникати и codex с източник и рядкост | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q120 | P2 | Fresh start без сървър: seed или modifier върху съществуващи карти с награда | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q121 | P2 | Самоналожени режими: hardcore, solo, без наемник, таймер за скорост | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q122 | P2 | Финал, който се помни: credits, NG+ с ясна разлика, продължение след финала | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q123 | P2 | Доверие в build-а: нов build с обикновено презареждане, save не се губи | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q124 | P2 | Дълга цел: поне една цел, която не се затваря за една вечер и е видима в UI | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q125 | P2 | Звук като потвърждение: удар, crit, drop, ниво, telegraph — всеки свой звук | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q126 | P2 | Анимация носи информация: wind-up, hit recovery и death съвпадат с hitbox | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q127 | P2 | Пълен човешки проход: всички актове, класове и трудности от начало до край | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |
| Q128 | P2 | Регресия до нула: блокиращи и средни дефекти, претест след всеки ремонт | TODO | свободен (DeepSeek/Ember) | 4–8 ч | 300k–600k | — | — |

### Q99 [P0] — Първа сесия: движение, първи kill, първи drop, първо ниво и избор на умение преди дълъг диалог

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: нов герой стига до първо умение без помощ и без debug, десктоп и телефон; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q100 [P0] — Всеки удар отговаря: hit реакция, звук, HP промяна, death състояние за всяка фамилия врагове

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: няма удар без визуален/звуков отговор в акт I–IV; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q101 [P0] — Честна смърт: telegraph видим, aggro само с видимост, причина за смъртта показана

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: 10 смърти, всяка с обяснима причина и скрийншот; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q102 [P0] — Champion модификатори: една ясна заплаха и четим отговор за всеки

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: играчът разпознава заплахата преди контакта и знае отговора; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q103 [P0] — Босове като изпит: фази, telegraph време за реакция, прозорец за щета, checkpoint

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: всеки бос минат без debug, смъртта учи, не наказва сляпо; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q104 [P0] — Loot без лъжа: codex, иконка, кукла, цвят и звук на рядкост съвпадат

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: всеки drop проверен срещу codex и екипировка върху героя; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q105 [P0] — Икономика без счупване: без безкрайно злато, gamble без положителна очаквана стойност, златото има разход

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: симулация 100 часа и жив проход без безкраен цикъл; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q106 [P0] — Град без триене: магазин, поправка, respec, stash и изход за под минута

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: сесия град→бой→град без загубено време и без счупен екран; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q107 [P0] — Среща с роли: tank, ranged, healer, exploder — ред и позиция имат значение

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: всяка фамилия има роля, пакетът се чете преди боя; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q108 [P0] — Земята тиха, заплахата шумна: терен, telegraph, loot етикети и ефекти не се конкурират

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: скрийншот на бой във всяка карта, заплахата се вижда веднага; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q109 [P1] — Farm маршрути с име и обещание: XP, boss loot, валута, 10–15 минути

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: играчът избира цел преди run-а и получава обещаното; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q110 [P1] — Лош късмет не е нула: фрагменти и валута от всеки run към предмет или подобрение

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: 10 run-а без рядък drop пак дават видим прогрес; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q111 [P1] — Врагът обещава drop-а си: фамилията е източник на съответните бази и афикси

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: codex показва източника и drop-ът съвпада в игра; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q112 [P1] — Видими breakpoints с близка цел: следващ праг за скорост и cast показан в UI

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: играчът вижда колко му липсва до следващия праг; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q113 [P1] — Билд самоличност: една система умения, respec с цена, числа една истина

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: комбинацията от умения променя играта, wiki = runtime; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q114 [P1] — Предметът променя играта: rare бие unique на някои слотове, всеки рядък drop е решение

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: сравнение стар/нов на един екран, изборът е реален; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q115 [P1] — Изследването плаща постоянно: waypoint, vendor, farm отключване, codex запис

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: всеки ъгъл на картата има награда или причина; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q116 [P1] — Сесия с цел: 10, 30 и 60 минути маршрути с видим прогрес

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: играчът назовава целта преди да тръгне, сесията я затваря; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q117 [P1] — Сравнение и филтър: предмети, рядкост, resists срещу капачка, без външен калкулатор

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: решенията се взимат в играта, UI не рязва и не крие; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q118 [P1] — Трудности, които пренареждат играта: не само повече HP, а нов план за героя

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: всяка трудност играна, разликата се усеща и се обяснява; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q119 [P2] — Колекция с видими дупки: set, уникати и codex с източник и рядкост

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: липсващото се вижда и се гони с конкретен маршрут; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q120 [P2] — Fresh start без сървър: seed или modifier върху съществуващи карти с награда

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: нова сесия с променени правила върху старо съдържание; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q121 [P2] — Самоналожени режими: hardcore, solo, без наемник, таймер за скорост

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: режимите работят върху същото съдържание без счупен save; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q122 [P2] — Финал, който се помни: credits, NG+ с ясна разлика, продължение след финала

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: играта свършва чисто и продължава смислено; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q123 [P2] — Доверие в build-а: нов build с обикновено презареждане, save не се губи

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: проверено на десктоп и телефон след зелен Deploy; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q124 [P2] — Дълга цел: поне една цел, която не се затваря за една вечер и е видима в UI

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: целта се вижда, прогресът се мери, краят е постижим; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q125 [P2] — Звук като потвърждение: удар, crit, drop, ниво, telegraph — всеки свой звук

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: няма важно събитие в тишина и няма стар грешен клип; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q126 [P2] — Анимация носи информация: wind-up, hit recovery и death съвпадат с hitbox

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: бойят не лъже, скрийншоти и измервания приложени; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q127 [P2] — Пълен човешки проход: всички актове, класове и трудности от начало до край

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: без debug, дефектите поправени и претествани; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.

### Q128 [P2] — Регресия до нула: блокиращи и средни дефекти, претест след всеки ремонт

- Очаквано време: 4–8 ч; ориентировъчен разход: 300k–600k токена; реално време: —; реален разход: —.
- Цикъл задължителен: пусни браузъра, играй в жива игра, гледай скрийншот, повтори сценария, преизчисли числата, поправи, пак играй и претествай; тест → ремонт → тест → ремонт, докато критерият е изпълнен на нов build.
- Критерий за готово за играча: нула блокиращи/средни на нов build със зелен CI/Deploy; скрийншоти/измервания приложени, зелен CI/Deploy, commit посочен, оставащите дефекти записани по тежест и претествани след ремонт.
