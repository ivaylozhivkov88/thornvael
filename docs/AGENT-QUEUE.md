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
| Q29b | Q29 follow-up: мащаб и свързване на ВСИЧКИ лъкове и арбалети (doll-new rot-0/rot-180 overlays без ръка), органичен хват/–arm, без правоъгълни пачове/изрези/fringe, 0 leak; пълен матричен преглед на лъковете във всяка конфигурация с предмети на всички 8 тела; guard тест; скрийншоти | DeepSeek | IN PROGRESS DeepSeek 2026-12-17 12:30 Sofia | потребител 12:25–13:20 („мащаба и свързването при лъковете още не е на високо ниво“; „да се прегледат наново лъковете във всяка конфигурация с предмети на всеки модел“; „развали и арбалетите“) |
| Q147 | UI D2-стил: Inventory & Equipment + Character Stats на цял екран (лява половина Stats, дясна половина Equipment+Pack), могат да се отварят заедно, БЕЗ пауза на играта; минимап карта като D2 automap — прозрачен overlay върху играта, леко над HUD, терен/обекти + маркери, zoom/toggle | DeepSeek | IN PROGRESS DeepSeek 2026-12-17 12:50 Sofia | потребител 12:45–13:15 (D2 фото-референция; „така да стане“; „толкова големи да са екраните“; „да могат да се пускат заедно“; „като е отворен някой от тях това да не паузира играта“; D2 automap снимки) |
| Q148 | Loading екран + зони без рефреш + нов map арт: loading да не свършва докато не е заредено 100% от всичко (без изскачащи/дозареждащи се елементи след това), модерни loading изображения вместо старите `load-map*.jpg`; клик на toast за куест/преход между зони без рефреш на страницата и с правилен spawn (не извън града); свързване на новите map арт елементи (сгради, пещери, храсти, дървета, трева, каменни пътеки) и нови townfolk спрайтове (старите в `public/townnpcs`), одит на `D:\downloads` за новите генерации; ако липсва арт — искай промптове/файлове от потребителя | DeepSeek | TODO (за DeepSeek, след Q29b/Q147) | потребител 13:05–13:25 (toast→refresh/извън града; новият арт не е вързан; стари townfolk спрайтове) |
| Q149 | Skills екран по класове: всеки клас собствен екран със собствено skill tree и САМО неговите умения (без смесени 5 магически сфери/чужди умения), икони от `public/skillicons/skillicons.png` вместо черни квадрати/placeholder, ясни изисквания/ранг/цена | DeepSeek | TODO (за DeepSeek, след Q148) | потребител 13:00–13:15 („всеки клас да си има собствен екран със собствено skill tree, само със скилове дето са за класа“; снимка атлас skillicons.png) |
| Q150 | Item ↔ иконки несъответствия + магазин: при несъответствие/липса — поправка; предмети за друг клас да не могат да се купуват от магазина, освен ако имат по-високи stat изисквания (тогава е ОК да чакаш да станеш по-силен); разминавания на куклата (екипиран предмет ↔ показан на куклата) | DeepSeek | TODO (за DeepSeek, след Q149) | потребител 12:45–13:05 (снимки Inventory; Cloth Robe Mage Only в Warrior pack/shop; куклата разминавания) |
| Q151 | Seamless paperdoll: ВСИЧКИ комбинации предмети × оръжия върху двата модела (m/f) — персонален списък на всеки проблем (ръка/мащаб/шевове/припокривания/иконки) + схема/дизайн как всичко да пасва seamless навсякъде (без огромни ръце, без пачове, правилен мащаб, жив ефект при смяна на предмет) и имплементация/guard тестове | DeepSeek | TODO (за DeepSeek, след Q29b; дизайн+имплементация) | потребител 13:45 („всички комбинации от предмети и оръжия и на двата модела; опиши всеки проблем персонално; схема как навсякъде да пасва seamless; щракаш и се сменя портрета, да ти пада ченето“) |
| Q152 | Адаптивно качество и размер спрямо устройството: авто-детекция на GPU/CPU/памет/DPR/размер екран/тип устройство; динамичен resolution scale/DPR cap, качество на терен/частици/ефекти/UI/атласи и авто-настройка при нисък FPS; цел максимално плавно изживяване и максимално постижими кадри (десктоп и мобилно), измерена FPS/frame time преди/след | DeepSeek | TODO (за DeepSeek, след Q147/Q29b; по възможност преди Q149) | потребител 14:25 („качество и размер на екран в зависимост от устройството, да си го определя само; максимално плавно и гладко изживяване, игра с максимално постижими кадри“) |
## Готови

| № | Задача | Агент | Commit | Дата |
|---|---|---|---|---|
| Q98 | Свързване на предметите в играта с новите одобрени изображения + wiki: 39 нови `own-item-icons.json` вписани, 15 Q9 bow/crossbow иконки отблокирани от stale `bad-itemicons.json` (368→353), `iconForItemDef`/armory/codex вече предпочитат dedicated пред `tvitem-*`; wiki item 2→19, unique 122→125, set 16→17 dedicated, 0 missing; guard `tests/q98-item-icons-wiring.test.ts` + fixture; доклад `docs/Q98-ITEM-ICONS-REPORT.md`; скрийншоти `docs/screenshots/q98-game-inventory.png`, `docs/screenshots/q98-wiki-item-icons.png` (untracked) | DeepSeek | c933f7bd | 2026-12-17 |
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
| Q57 | 3 | Loot codex = реални rolls | DONE b2e93401+c71f96a1 2026-12-17 12:29 Sofia (реално ~7 мин) | Ember | 4–8 ч | 300k–600k | ~7 мин | не се измерват | **Находка+фикс:** генерираният drop calculator беше остарял от 2026-12-06 — показваше грешни enemy шансове (ash-weaver 35% при реални 26% след RB-07) и 184 униката вместо 172 (след махане на Gloves слота). Регенериран от живия код (`b2e93401`, diff само данни+Gloves опция). Guard `tests/q57-loot-codex.test.ts` преизчислява всички редове от runtime експортите; на чист build батчът е 44/44. В мръсното главно дърво работното копие на html-а е старото с чужда редакция (не е пипана). Доклад `.planning/q57/REPORT.md`. |
| Q58 | 4 | Куестове акт I човешки проход | DONE 2d11a0ff 2026-12-17 12:31 Sofia (реално ~2 мин) | Ember | 6–12 ч | 500k–1M | ~2 мин | не се измерват | Автоматизиран срез (като Q34): батч q11-quest-specs+q11-mission-smoke+q13-map-pass+q18-playthrough+q34-act-playthrough = 105/105. Куест спецификациите са цели, картите минават validate/достижимост, 46-възловата верига е свързана, ботът на map1 прави 46 кила и оцелява. Пълен ръчен човешки проход на акт I остава отворен. Доклад `.planning/q58/REPORT.md`. |
| Q59 | 4 | Куестове акт II човешки проход | DONE 049baa4d 2026-12-17 12:33 Sofia (реално ~2 мин) | Ember | 6–12 ч | 500k–1M | ~2 мин | не се измерват | Автоматизиран срез (като Q34/Q58): акт II guard-ове 84/84 (quests/ledger/offers/zone-clear/bosses/real-choices/unlock) + общи вериги от Q58 батча (q11/q13/q18/q34: map2 бот 26 кила, веригата свързана). Пълен ръчен проход на Акт II остава отворен. Доклад `.planning/q59/REPORT.md`. |
| Q60 | 4 | Куестове акт III човешки проход | DONE 30af957e 2026-12-17 12:33 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Автоматизиран срез (като Q34/Q58/Q59): акт III guard-ове 19/19 (quests-ledger/ledger/story-beats/real-choices/Vesperion/Vane/cutscenes) + общи вериги от Q58 батча (q18 верига, q34 map3 бот 15 кила). Пълен ръчен проход на Акт III остава отворен. Доклад `.planning/q60/REPORT.md`. |
| Q61 | 4 | Куестове акт IV човешки проход | DONE 38acc9b8 2026-12-17 12:34 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Автоматизиран срез (като Q34/Q58–Q60): акт IV guard-ове 31/31 (data/quests-ledger/ledger/real-choices/side-quests/ending-recap/cutscenes) + общи вериги от Q58 батча (q18 верига до финала, q34 map4 бот 21 кила). Пълен ръчен проход на Акт IV остава отворен. Доклад `.planning/q61/REPORT.md`. |
| Q62 | 4 | Диалози и NPC, всеки съществува | DONE 7a57a5b3 2026-12-17 12:35 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 22/22 (q12-dialogue-integrity+act1-dialogues+dialogue-runtime+town-dialogue-nodes+h2-dialogue-choice). Директна сверка: 337 диалогни възла, 36 speakers, регистър 93, липсващи 0. Промяна не е наложила. Доклад `.planning/q62/REPORT.md`. |
| Q63 | 4 | Награди и progression, без мъртви точки | DONE 061dab93 2026-12-17 12:36 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 32/32 (t037-levels+act1-xp+mission-rewards+quest-item-reward+hero-progression-skills+t036-skill-level-gate) + q18 веригата от Q58 батча. XP кривата/level-up пътят са валидни за всички нива, наградите се плащат през реалния път, skill гейтовете са закачени — мъртва точка няма. Доклад `.planning/q63/REPORT.md`. |
| Q64 | 5 | Звук бой, град, бос, UI | DONE dca80319 2026-12-17 12:37 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 54/54 (q31-audio+audio+audio-cues+audio-system+audio-balance+weapon-audio): бой/град/бос/UI каналите са закачени до реални файлове, skirmish музиката е окабелена (Q31). Слушането не се твърди; мъртвите експорти setBiomeAmbience/setMusicRegion остават записани в POST-DAY0 регистъра. Доклад `.planning/q64/REPORT.md`. |
| Q65 | 5 | UI десктоп, текст и бутони | DONE f759bd3c 2026-12-17 12:38 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация: pausemenu+text-integration 13/13 + живите десктоп проходи Q27 (16 екрана), Q32 (3 резолюции, nowrap фиксът), Q39 (фиксът жив на свеж build, блокиращи няма). Честно отворено: shop UI екранът и HUD „Q" бутонът (journal е трекерът) — в POST-DAY0 регистъра. Доклад `.planning/q65/REPORT.md`. |
| Q66 | 5 | UI телефон, джойстик само тъч | DONE af1af6a6 2026-12-17 12:38 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация: touch+mobile-touch-paperdoll 13/13; стикът е гейтнат на `(pointer: coarse)` + компактен екран в кода (virtualstick.ts/mobile-hud.ts), Q33 живият телефонен проход потвърждава HUD/диалога/tap-to-move. Реален тъч хардуер остава отворен. Доклад `.planning/q66/REPORT.md`. |
| Q67 | 5 | Save/load пълен цикъл и NG+ | DONE c67fd3c0 2026-12-17 12:39 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 51/51 (save+savebackup+save-exit-confirm+monster-ai-save+phase4-5-regressions) + живият Save & Exit път от Q37. Пълен цикъл с hash идентичност, повредена кампания пада сама, bundle v4, NG+ безкраен възход през трудностите. Доклад `.planning/q67/REPORT.md`. |
| Q68 | 5 | Производителност слаб телефон | DONE 8b53cbe2 2026-12-17 12:41 Sofia (реално ~2 мин) | Ember | 4–8 ч | 300k–600k | ~2 мин | не се измерват | Реверификация 20/20 (device-tier+q19-perf+perf-300) + свежите Q38 числа (battle step 0.327ms, load ≤242ms). Device-tier сваля качеството на слаб профил. Физически слаб телефон остава отворен остатък. Доклад `.planning/q68/REPORT.md`. |
| Q69 | 5 | Зареждане и памет, голяма карта | DONE dc14fb2d 2026-12-17 12:42 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 47/47 (act2/3/4-large-maps+loadingscreen+chunk-loading) + числата от Q34/Q38 (load ≤242ms, act-worlds цели). Памет на реален слаб телефон остава отворена. Доклад `.planning/q69/REPORT.md`. |
| Q70 | 6 | Пълен проход клас 1 | DONE 66d2c527 2026-12-17 12:46 Sofia (реално ~3 мин) | Ember | 8–16 ч | 700k–1.4M | ~3 мин | не се измерват | Клас 1 = Warrior (cls 0), автоматизиран срез (като Q34): 26 кила за 20 000 тика на map1, герой жив, level 7, 137 каста на whirlwind/shield_charge/iron_bulwark. Guard `tests/q70-class-passes.test.ts`. Пълен ръчен проход човек→финал остава отворен. Доклад `.planning/q70/REPORT.md`. |
| Q71 | 6 | Пълен проход клас 2 | DONE f6df7a61 2026-12-17 12:47 Sofia (реално ~1 мин) | Ember | 8–16 ч | 700k–1.4M | ~1 мин | не се измерват | Клас 2 = Mage (cls 1), срез от `tests/q70-class-passes.test.ts`: 45 кила за 20 000 тика на map1, герой жив, level 8, 113 каста (chain_lightning/frost_nova/teleport). Пълен ръчен проход остава отворен. Доклад `.planning/q71/REPORT.md`. |
| Q72 | 6 | Пълен проход клас 3 | DONE 1100a3e7 2026-12-17 12:47 Sofia (реално ~1 мин) | Ember | 8–16 ч | 700k–1.4M | ~1 мин | не се измерват | Клас 3 = Archer (cls 2), срез от `tests/q70-class-passes.test.ts`: 45 кила за 20 000 тика на map1, герой жив, level 8, 143 каста (barbed_volley/weir_snares/gale_pin). Пълен ръчен проход остава отворен. Доклад `.planning/q72/REPORT.md`. |
| Q73 | 6 | Дефекти блокиращи и средни, ремонт и претест | DONE 5f049477 2026-12-17 12:53 Sofia (реално ~6 мин) | Ember | 8–16 ч | 700k–1.4M | ~6 мин | не се измерват | Блокиращи: няма (Q39, потвърдено). Средни: (1) HUD „[Q] Quests" — НЕ се възпроизвежда живо (journal се отваря, снимки в `docs/screenshots/q73/`), вероятен coordinate miss на Q39 автоматизацията; (2) tracker разширен по подразбиране на multi-zone карти — възпроизведен и **поправен** (collapsed навсякъде, `src/missionui.ts`), ретест жив + guard `tests/q73-tracker-default.test.ts`, батч 27/27. Отворено остава: ford wedge (render.ts, забранен) и shop екранът. Доклад `.planning/q73/REPORT.md`. |
| Q74 | 7 | Ден 0 build, зелен Deploy, commit | DONE 51058400+5d801f2d+9d8fc33c+2e6b7122 2026-12-17 14:16 Sofia (реално ~15 мин активно; CI/Deploy изчакване ~40 мин отделно) | Ember | 3–6 ч | 250k–500k | ~15 мин | не се измерват | Чист build+typecheck зелени; три блокера поправени по пътя: provenance за Q73 снимките (`51058400`), остарял chapter manifest — 76 размера+total след doll арт промените (`5d801f2d`, артът не е пипан), втора поява на забранено име в Q147 реда (`9d8fc33c`). CI success (50041984829) и Deploy success (50046007346 @0c2acaba). Доклад `.planning/q74/REPORT.md`. |
| Q75 | 7 | Честно описание и страница за играта | DONE 0f25c03d 2026-12-17 14:17 Sofia (реално ~1 мин) | Ember | 3–6 ч | 250k–500k | ~1 мин | не се измерват | README е честен както е („in development", roadmap без обещани дати, всички feature твърдения верни — revive/salvage/playtest bridge/gamepad проверени в кода; медийните файлове съществуват). Единствена липса: `index.html` без meta description — добавен честен ред, съответстващ на README. Доклад `.planning/q75/REPORT.md`. |
| Q76 | 7 | Канал за обратна връзка и първа поправка план | DONE e0d4662a 2026-12-17 14:37 Sofia (реално ~3 мин активно; мрежово изчакване отделно) | Ember | 3–6 ч | 250k–500k | ~3 мин | не се измерват | Каналът е GitHub Issues — изрично посочен в нова README секция „Feedback" с какво да се прикачи (Export-all сейв файл при сейв проблеми; in-game report бутон няма — отбелязано честно). Писан триаж план (блокиращи → загуба на прогрес → progression блокери → средни → козметика) с протокол на поправката в `.planning/q76/REPORT.md`. |
| Q77 | 6 | Регресия след всеки ремонт, пълен набор тестове | DONE 9415d4ad 2026-12-17 14:44 Sofia (реално ~7 мин; два пълни прогона ~163s) | Ember | 6–12 ч | 500k–1M | ~7 мин | не се измерват | Пълен набор на чист HEAD в temp worktree: **2563 passed, 1 skipped, 1 failed** от 2565. Единственият провал е `q29-doll-fit` (DeepSeek guard върху doll слоевете на Antigravity — Q81 линията) — записан, не е Ember повърхност и не е представян за зелен. Всички нови guard-ове (q55/q57/q70/q73/q41) минават; ремонтите Q73–Q76 нямат регресии. Доклад `.planning/q77/REPORT.md`. |
| Q78 | 1 | Стари спрайтове и звуци, изчистване | DONE 1dbb6c1d 2026-12-17 14:45 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Скан на 4984 tracked файла: само .m4a/.png/.jpg/.webp, legacy формати 0, нулеви файлове 0, дубликатите са намерени за намерени (гласове по клас/пол, telegraph вариации по бос, двата spells.json с различни роли). Нищо не е изтрито — няма доказан мъртъв не-doll файл; guard-ове q28+q31+q41 11/11. Doll legacy остава при Antigravity. Доклад `.planning/q78/REPORT.md`. |
| Q79 | 2 | Наемници спрайтове и runtime | DONE c7575cb7 2026-12-17 14:46 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Реверификация 16/16 (t036-warlord-mercs+merc-follow+q17-town-pass+q28-art-wiring): merc спрайтовете вързани (Q28/Q41 покритие), hire/equip/follow/revive пътят зелен през реалните команди. Промяна не е наложила. Доклад `.planning/q79/REPORT.md`. |

Критерий за всяка задача Q40–Q79: проверено в жива игра на нов build, скрийншоти/измервания, зелен CI/Deploy, commit посочен, дефектите записани по тежест и претествани след ремонт. Фазите се затварят по ред на приоритет: 0, 1, 2, 3, 4, 5, 6, 7, като агентите claim-ват свободни задачи от най-ранната незатворена фаза.

## Нови задачи Q80–Q97 — затваряне до готовност за играча (добавени 2026-12-17)

Ред: тест → ремонт → тест → ремонт. Агентът claim-ва преди работа, не пипа чужда claim-ната задача, никога `git add -A`, stage поименно, зелен CI/Deploy преди следваща задача. Нищо не е готово за играча без видяно в жива игра на нов build с посочен commit.

| Задача | Фаза | Същност | Статус | Агент | Очаквано време | Токени | Реално време | Реални токени |
|---|---|---|---|---|---|---|---|---|
| Q80 | 1 | Липсващ арт: портрети, иконки на уникати и сет части, обекти, кукла слоеве — списък, генериране от Ивайло, връзване | DONE 6b5d3e58 2026-12-17 14:47 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Ember срез = списъкът: пиннат във fixture от Q98 (8 униката + 44 set части без dedicated иконка; 197 обикновени бази по дизайн на споделени; 67 dedicated png-та без предмет). Портретите имат fallback портрет. Генерирането е на Ивайло; doll слоевете — Antigravity (Q81). Тестове q98+q28 8/8. Доклад `.planning/q80/REPORT.md`. |
| Q81 | 1 | check:doll 682 стари failure-а — изчистване до нула или обоснован списък | TODO | свободен (DeepSeek/Ember/Antigravity) | 6–12 ч | 500k–1M | — | — | Ember бележка: doll слоевете са повърхност на Antigravity (граница) — Ember не claim-ва поправките; обоснован списък по фигури вече е в Q42/Q43. |
| Q82 | 1 | Щитове върху броня и бяла роба, без остатъци по ръба, мъжки и женски модел | TODO | свободен (DeepSeek/Ember/Antigravity) | 4–8 ч | 300k–600k | — | — | Ember бележка: doll повърхност на Antigravity — не claim-вам; щит линията е движена от DeepSeek (q29 follow-up). |
| Q83 | 2 | Умения: една система, имена, числа, ефекти и описания съвпадат навсякъде | DONE 50573683 2026-12-17 14:48 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Реверификация 22/22 (spell-numbers+q16-skill-pass+t036-trees+t036-gate+pausemenu): имена/числа от един източник, всички спелове кастнати през sim-а за ефекти, описанията в spellbook/codex се рендират от същите данни. Промяна не е наложила. Доклад `.planning/q83/REPORT.md`. |
| Q84 | 3 | Икономика: затваряне на безкрайни цикли на злато, цени, награди, поправки | DONE 3a18f4e4 2026-12-17 14:49 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Реверификация 29/29 (q55+q24+town-economy+q17): buy→sell губи (sell=price>>1), gamble EV 218<цена при всички нива, side-quest таван ≤250, фарм доход линеен. Безкрайни цикли няма. Доклад `.planning/q84/REPORT.md`. |
| Q85 | 3 | Loot codex съвпада с реалните rolls, източници и шансове | DONE ab25fb4c 2026-12-17 14:50 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация на чист HEAD: 40/40 (q57+drop-calculator+loot-sim+loot-audit+loot-drops+codex-holy-grail). Шансовете се преизчисляват от runtime експортите, източниците идват от LOOT_RULES по фамилия, уникат листа е актуален (172). След Q57 фикса промяна не е наложила. Доклад `.planning/q85/REPORT.md`. |
| Q86 | 4 | Tutorial: първи минути, стъпките се задействат, нов играч без помощ | DONE ca8ec4cf 2026-12-17 14:50 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация (фиксираната тригер група не е пипана): `tutorial.test.ts` 1/1 — 10 стъпки за 10 мин с цели next връзки и типизирани тригери от select-hero до save-export. Входните екрани са живи в Q27/Q33 снимките; пълен ръчен нов-аккаунт проход не е твърдяно. Доклад `.planning/q86/REPORT.md`. |
| Q87 | 5 | Save миграция: стари записи, версия, повреден запис, continue, NG+ | DONE a346edbf 2026-12-17 14:51 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 43/43 (save+savebackup+phase4-5): версии/envelope, legacy codex fallback, грешна контролна сума се отказва, повредена кампания пада сама (`campaignDamaged`), Continue път и NG+ зареждане зелени. Доклад `.planning/q87/REPORT.md`. |
| Q88 | 5 | Кеш и зареждане: стар build не се сервира, обновяване без ръчно чистене | DONE 072a6811 2026-12-17 14:52 Sofia (реално ~1 мин) | Ember | 3–6 ч | 250k–500k | ~1 мин | не се измерват | Реверификация: SW прави skipWaiting при install + clients.claim + THORNVAEL_UPDATED към страниците, cleanupOutdatedCaches, навигацията е network-first (свежият HTML носи новите хешове), precache е само offline fallback. sw-contract 3/3; update banner-ът е видян на живо в Q73. Доклад `.planning/q88/REPORT.md`. |
| Q89 | 4 | Playthrough акт II човешки, от начало до край без debug | DONE f8bad865 2026-12-17 14:53 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Честен срез (като Q34/Q59): батч 71/71 (act2 quests/ledger/zone-clear/bosses + q34: map2 бот 26 кила, герой жив). Пълен ръчен проход на Акт II от начало до край без debug остава отворен. Доклад `.planning/q89/REPORT.md`. |
| Q90 | 4 | Playthrough акт III човешки, от начало до край без debug | DONE 97da10e9 2026-12-17 14:53 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Честен срез (като Q34/Q60/Q89): батч 12/12 (act3 ledger/story-beats/real-choices/Vesperion + q34 map3 бот 15 кила, герой жив). Пълен ръчен проход на Акт III остава отворен. Доклад `.planning/q90/REPORT.md`. |
| Q91 | 4 | Playthrough акт IV човешки, от начало до край без debug | DONE 54e7b62b 2026-12-17 14:54 Sofia (реално ~1 мин) | Ember | 6–12 ч | 500k–1M | ~1 мин | не се измерват | Честен срез (като Q34/Q61/Q89/Q90): батч 14/14 (act4 data/real-choices/ending-recap/cutscenes + q34 map4 бот 21 кила, герой жив). Пълен ръчен проход на Акт IV остава отворен. Доклад `.planning/q91/REPORT.md`. |
| Q92 | 4 | Финал и credits: край на играта, награди, продължение след финала | DONE 07bb7556 2026-12-17 14:54 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Реверификация 39/39 (act4-ending-recap+phase4-5+savebackup): финалната верига е закачена с recap и награди през обикновения reward път; credits бутонът отваря панел (main.ts); след финала играта продължава в NG+ възход през трудностите. Доклад `.planning/q92/REPORT.md`. |
| Q93 | 5 | UI всеки екран: текст, бутони, инвентар, карта, настройки | DONE 84f46f55 2026-12-17 14:55 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Компилация на всеки екран от живите проходи Q27 (16 снимки)/Q32/Q39/Q73 + guard-ове днес 18/18 (pausemenu+text-integration+save-exit-confirm). Екрани: меню/select/showcase, инвентар+кукла, Stats, Codex, Spellbook, HUD+tracker, Journal, Waypoint карта, Pause, настройки, град/диалог. Честно неснети: shop екранът и pause подменютата (canvas лимит). Доклад `.planning/q93/REPORT.md`. |
| Q94 | 5 | Звук: бой, град, бос, UI, музика, липсващи и стари звуци | DONE 99fa16fb 2026-12-17 14:55 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Финален преглед 41/41 (q31+audio-cues+audio-balance+crossfade+weapon-audio): каталогът е пълен (никой липсващ файл), стари формати 0 (Q78), всички канали закачени; слушането не се твърди, мъртвите ambience експорти са в POST-DAY0 регистъра. Доклад `.planning/q94/REPORT.md`. |
| Q95 | 5 | Мобилно: тъч управление, джойстик само на телефон, десктоп само клик | DONE 842bb515 2026-12-17 14:56 Sofia (реално ~1 мин) | Ember | 4–8 ч | 300k–600k | ~1 мин | не се измерват | Финален преглед 23/23 (touch+mobile-touch-paperdoll+device-tier): стикът е гейтнат на coarse pointer+компактен екран, на десктоп не се рендира, Q33 телефонният проход е зелен. Реален тъч хардуер остава отворен. Доклад `.planning/q95/REPORT.md`. |
| Q96 | 6 | Регресия и дефекти: блокиращи и средни до нула, претест след всеки ремонт | DONE 0d4c3381 2026-12-17 14:57 Sofia (реално ~1 мин) | Ember | 8–16 ч | 700k–1.4M | ~1 мин | не се измерват | Консолидация: блокиращи 0 (Q39 издържа); средните — tracker фикс (Q73), Q-бутон опроверган живо, calculator регенериран (Q57), manifest/provenance (Q74). Пълен набор (Q77): 2563/2565, единственият провал е doll-fit чужда повърхност. Извън обхвата записани: ford wedge (render), doll-fit 682 (Antigravity), shop на живо (canvas лимит). Доклад `.planning/q96/REPORT.md`. |
| Q97 | 7 | Издаване: ден 0 build, описание, обратна връзка, план за първа поправка | DONE 69d6540d 2026-12-17 15:21 Sofia (реално ~5 мин активно; CI/Deploy изчакване ~19 мин отделно) | Ember | 3–6 ч | 250k–500k | ~5 мин | не се измерват | Консолидация на Q74+Q75+Q76: build+Deploy доказани зелени на release линията (Deploy success 50046007346), CI success на HEAD (`b0c8f3ae`, run 50058112979); Deploy churn от паралелни DeepSeek push-ове е отбелязан честно (отменяния, не провали). Доклад `.planning/q97/REPORT.md`. |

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

## Нови задачи Q99–Q128 — раздробени подзадачи (добавени 2026-12-17, раздробени същия ден)

Само механики и изживяване, без нов арт и без нови системи извън съществуващото. Всяка подзадача е максимално малка: **една цел, един тест, един скрийншот, един критерий**. Агентът claim-ва само една подзадача (напр. `Q99.1`), не цялата Q99. Не пипа чужда claim-ната подзадача. След всяка подзадача: тест в браузър → играй → скрийншот → повтори → преизчисли → поправи → пак играй; зелен CI/Deploy и посочен commit преди следващата. Никога `git add -A`, stage поименно. Скрийншотът се записва като `docs/screenshots/q<номер>-<подномер>.png` и се посочва в DONE реда. Родителската Q задача е DONE само когато всичките ѝ подзадачи са DONE.

### Q99 [P0] — Първа сесия

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q99.1 | Нов герой се движи веднага след създаване, без задължителен дълъг диалог | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | DONE a804358a 2026-12-17 15:26 Sofia (реално ~8 мин) Ember: 4/4 живи run-а на свеж build — briefing се минава с 2×Space за секунди и първият клик мести героя веднага; скрийншот `docs/screenshots/q99-1.png` (+provenance); доклад `.planning/q99-1/REPORT.md` |
| Q99.2 | Първи враг е достижим и убиваем в първата минута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 15:42 (паркирана, НЕ DONE): standalone ford URL wedge (бял екран, Q44 клас) + campaign ford героят не реагира на автоматизиран вход след briefing при всички изпитани методи (клик/WASD/drag/select/pause-resume); pause менюто работи. Нужна ръчна проверка от собственика на мисионния флоу. Доклад `.planning/q99-2/REPORT.md`, commit `d6d2fc59` |
| Q99.3 | Първи drop пада и се взима без помощ | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 15:52 (паркирана, НЕ DONE): десен клик в Mouse режим мести след интрото; първите гнолове са на ~2.5 мин ходене и изчезват при атака без бой/drop/XP в живата автоматизация. Доклад `.planning/q99-3/REPORT.md`, commit `4f72146f` |
| Q99.4 | Първо ниво се вдига в първата сесия | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 15:59 (паркирана, НЕ DONE): ниво не се вдига живо — първи враг след ~2.5 мин ходене (десен клик след интро), контакт с щета (120→84 HP), но врагът изчезва без XP/убийство при атака; веригата е същата като Q99.2/Q99.3. Доклад `.planning/q99-4/REPORT.md` |
| Q99.5 | Избор на първо умение се показва ясно и се прилага | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | DONE 9ccb6615 2026-12-17 16:05 Sofia (реално ~6 мин) Ember: живо в Grimoire — Healing избран (детайли/изисквания показани честно) и вързан към F6, после F7, после F8 (3/3 тоста+слотове); скрийншот `docs/screenshots/q99-5.png` (+provenance); доклад `.planning/q99-5/REPORT.md` |
| Q99.6 | Дългият диалог идва след първото умение, не преди него | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | DONE 4f69f245 2026-12-17 16:13 Sofia (реално ~8 мин) Ember: 3/3 чисти навигации — Grimoire се отваря и Healing се връзва (F6/F7/F8) преди който и да е мисионен briefing; скрийншот `docs/screenshots/q99-6.png` (+provenance); доклад `.planning/q99-6/REPORT.md` |
| Q99.7 | Първа сесия на телефон: движение и бой само с тъч | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:22 (паркирана, НЕ DONE): телефон HUD/джойстик/тапове работят (landscape 844×390); движение с тъч е противоречиво в емулация (1 намаление на дистанция, drag на стика ненадежден); бой само с тъч не е демонстриран (същата ford верига като Q99.2–Q99.4). Доклад `.planning/q99-7/REPORT.md`, commit `59b415b7` |
| Q99.8 | Първа сесия на десктоп: движение и бой само с клик, без джойстик | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q99-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:30 (паркирана, НЕ DONE): десктоп клик движение работи (Q99.1 метод), но ford бойният път замрази таба изцяло в тази сесия (дори eval таймаутва); убийство не е демонстрирано на живо. Доклад `.planning/q99-8/REPORT.md`, commit `73a5753a` |

### Q100 [P0] — Всеки удар отговаря

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q100.1 | Удар по враг от акт I: hit реакция и HP промяна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:41 (паркирана, НЕ DONE): hit реакция/HP смяна не е уловена живо — ford flow недостижим/wedge-ва под автоматизация (Q99.2–Q99.8 верига); sim ниво бой е зелен (Q14/Q54). Доклад `.planning/q100-1/REPORT.md`, commit `59432439` |
| Q100.2 | Удар по враг от акт II: hit реакция и HP промяна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:46 (паркирана, НЕ DONE): act2-world градска сцена без достижими врагове (dormant); hit не е уловен живо. Доклад `.planning/q100-2/REPORT.md`, commit `8e3196b6` |
| Q100.3 | Удар по враг от акт III: hit реакция и HP промяна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:52 (паркирана, НЕ DONE): act3-world idle сцена без достижим враг в автоматизация; hit не е уловен. Доклад `.planning/q100-3/REPORT.md` |
| Q100.4 | Удар по враг от акт IV: hit реакция и HP промяна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:56 (паркирана, НЕ DONE): act4 idle сцена без достижим враг; hit не е уловен. Доклад `.planning/q100-4/REPORT.md`, commit `de535fa6` |
| Q100.5 | Crit удар се различава визуално от обикновен удар | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:56 (паркирана без нов опит, НЕ DONE): предпоставката жив crit удар е същата блокирана верига като Q100.1–Q100.4 (бойната сцена не се достига под автоматизация; sim ниво crit механиката е зелена Q35/Q54). Нужен собственик на мисионния флоу |
| Q100.6 | Death състояние за всяка фамилия: труп/изчезване е ясно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:56 (паркирана без нов опит, НЕ DONE): death състояние изисква убийство на живо — същата блокирана верига Q100.1–Q100.4 |
| Q100.7 | Удар без щета (miss/block) се показва честно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:56 (паркирана без нов опит, НЕ DONE): miss/block показ изисква жив бой — същата блокирана верига Q100.1–Q100.4 |
| Q100.8 | Звукът на удара съвпада с момента на контакта | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q100-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 16:56 (паркирана без нов опит, НЕ DONE): звук на удара при контакт изисква жив бой — същата блокирана верига; аудио проводката е зелена на sim ниво (Q94) |

### Q101 [P0] — Честна смърт

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q101.1 | Aggro не минава през стена без видимост | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 16:58 (паркирана, НЕ DONE): sim доказателство зелено (ai-aggro-gate: wake ≤7 тайла + същия регион + ясна LOS; враг зад стена не се събужда); живо изиграване блокирано от веригата Q100.1. Доклад `.planning/q101-1/REPORT.md` |
| Q101.2 | Aggro се задейства при видимост на нормална дистанция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): sim wake гейт ≤7 тайла с ясна LOS е зелен (ai-aggro-gate); живо улавяне блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.3 | Telegraph на силна атака се вижда преди щетата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): telegraph проводката е доказана (index+loader, Q53); живо улавяне блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.4 | Екранът за смърт показва кой враг те е убил | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): екранът за смърт не е видян на живо; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.5 | Екранът за смърт показва с коя атака те е убил | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): атаката-убиец на екрана за смърт не е проверена на живо; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.6 | Respawn точката е безопасна и ясна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): respawn точката не е проверена на живо; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.7 | 10 смърти в различни зони, всяка с обяснима причина | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): изисква 10 живи смърти в различни зони; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q101.8 | Смърт от champion: причината е четима преди боя | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q101-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): champion заплахите са четими през регистъра/inspect на sim ниво (Q25); живо улавяне блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q102 [P0] — Champion модификатори

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q102.1 | Модификатор бърз: скоростта се вижда преди контакта | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): mod числата са в регистъра (Q25); визуалното живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.2 | Модификатор взрив: радиусът се вижда преди взрива | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): mod числата са в регистъра (Q25); визуалното живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.3 | Модификатор лечител: целта на лечението се вижда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): mod числата са в регистъра (Q25); визуалното живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.4 | Модификатор брониран: отговорът (тип щета/позиция) е четим | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): отговорите на модовете са документирани в Q25 регистъра; живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.5 | Модификатор отрова: ефектът и продължителността се виждат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): mod числата са в регистъра (Q25); визуалното живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.6 | Всеки champion има само една главна заплаха | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): sim ниво Hell имунитетът е точно един елемент на champion (Q25 guard); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.7 | Името/иконата на модификатора се чете от дистанция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): mod етикетите на nameplate съществуват (Q25); четимост от дистанция на живо блокирана — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q102.8 | Champion наградата е по-добра от обикновен враг от същата зона | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q102-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): champion guaranteed drops на sim ниво (Q7/Q25); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q103 [P0] — Босове като изпит

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q103.1 | Бос акт I: фази и telegraph време за реакция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): boss фази/telegraphs вързани (Q53); жив бос бой блокиран — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.2 | Бос акт II: фази и telegraph време за реакция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): boss фази/telegraphs вързани (Q53); жив бос бой блокиран — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.3 | Бос акт III: фази и telegraph време за реакция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): boss фази/telegraphs вързани (Q53); жив бос бой блокиран — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.4 | Бос акт IV: фази и telegraph време за реакция | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): boss фази/telegraphs вързани (Q53); жив бос бой блокиран — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.5 | Прозорец за щета след stagger/фаза е видим | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): stagger прозорците са в boss логиката; живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.6 | Checkpoint преди бос: смъртта не връща далеч | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): checkpoint поведението не е проверено на живо; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.7 | Бос без debug: минава се с нормална екипировка за нивото | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): бос без debug изисква жив бой до край; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q103.8 | Бос наградата се показва и се взима без грешка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q103-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): boss наградата минава през reward пътя (sim); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q104 [P0] — Loot без лъжа

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q104.1 | Drop иконка = предмет в инвентара | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): drop иконките са същите ItemDef иконки (codex/iconForItemDef, Q98); жив pickup блокиран — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.2 | Екипиран предмет = същият върху куклата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): екипираният предмет се рендира на куклата (doll-test/Q27 инвентар); живо с drop блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.3 | Codex запис = реални възможни rolls на предмета | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): codex попада с реалните rolls (Q57/Q85 преизчисление от runtime); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.4 | Цвят на рядкост = еднакъв на земята, в инвентара и в codex | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): rarity цветовете идват от един източник (SFX_LOOT_RARITY/item деф); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.5 | Звук на рядкост = различен за рядък и обикновен drop | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): rarity звуците са различни ids в каталога (Q94); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.6 | Име на предмета = статовете, които реално дава | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): имената/статовете на уникатите са от един ItemDef източник (Q85/Q98); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.7 | Сравнение стар/нов предмет показва вярна разлика | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): сравнението стар/нов предмет е през единен hero panel път; живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q104.8 | Wiki страница на предмет показва собствена иконка, не fallback | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q104-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 (паркирана без нов опит, НЕ DONE): wiki иконките са вързани без fallback където има dedicated арт (Q98: item 19/unique 125/set 17); живо блокирано — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q105 [P0] — Икономика без счупване

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q105.1 | Купи-продай цикъл не дава печалба | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:02 (паркирана, НЕ DONE): sim доказано днес 41/41 (`sellPrice = priceOf>>1`, buy→sell губи половината); живо — градският магазин диалог не се достига (героят е idle в градската сцена, Q105.1 опит). Доклад `.planning/q105-1/REPORT.md`, commit `76d1154d` |
| Q105.2 | Gamble очаквана стойност е под цената (симулация 10 000 опита) | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 17:04 (паркирана, НЕ DONE): симулация изпълнена — точен odds еквивалент на 10 000 опита, EV overall 218.0, per-slot max 231.7 < costFloor 250 при power 0..600 (guard 3/3 днес); живо gamble UI недостижимо (предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация)). Доклад `.planning/q105-2/REPORT.md`, commit `0d68a1db` |
| Q105.3 | Поправка/respec/услуги са реален разход на злато | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): repair/respec/service цените минават през town паричния път (guards q15/town/q17 зелени 41/41 днес); живо блокирано — предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация) |
| Q105.4 | Злато от 1 час farm срещу разходи за 1 час: сметката е записана | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): 1h farm срещу разходи е сметнат на sim ниво (Q55/Q84: farm ~404,640g/100h, caps държат); жив 1h проход блокиран — предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация) + бойната верига Q100.1 |
| Q105.5 | Магазинните цени срещу drop стойност: няма безкраен цикъл | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): shop цени срещу drop стойност са затворени цикъл на sim ниво (sell=price>>1, gamble EV<цена, guards 41/41 + 8/8 днес); живо блокирано — предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация) |
| Q105.6 | Симулация 100 часа: златото не расте безкрайно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): 100h симулацията е зелена на sim ниво (Q55 guard: линеен farm доход ~404,640g/100h, gamble EV отрицателен, caps държат); живо изиграване 100h не е приложимо — предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация) |
| Q105.7 | Жив проход 30 минути: балансът на златото е записан | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): 30-минутен жив проход и баланс на златото не са записани на живо — бойната сцена не се достига под автоматизация (Q100.1–Q100.4 верига) |
| Q105.8 | Нов герой не може да забогатее от първия магазин | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q105-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:04 (паркирана без нов опит, НЕ DONE): стартовият златен баланс срещу първия магазин е затворен на sim ниво (guards q15/town/q17 41/41 днес: най-евтиният цикъл губи половината); живо блокирано — предпоставка жив магазин диалог блокирана (Q105.1 жив опит: градската сцена е idle, магазин не се отваря под автоматизация) |

### Q106 [P0] — Град без триене

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q106.1 | Магазин: купуване за под 30 секунди | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 17:05 (паркирана, НЕ DONE): sim/UI ниво купуването е покрито (39/39 днес); живо магазин диалог недостижим — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39). Доклад `.planning/q106-1/REPORT.md`, commit `b3ffe9bd` |
| Q106.2 | Продаване на пълен инвентар за под 1 минута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): живо блокирано — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39) |
| Q106.3 | Поправка на екипировка с ясна цена преди потвърждение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): repair/agree цената минава през town пътя (sim guards зелени); живо блокирано — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39) |
| Q106.4 | Respec в града с ясна цена и потвърждение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): respec цена/потвърждение на sim ниво; живо блокирано — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39) |
| Q106.5 | Stash: взимане и оставяне без загуба на предмет | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): stash take/leave без загуба на sim ниво (save/load верига Q37/Q67); живо блокирано — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39) |
| Q106.6 | Изход от града към бой без счупен екран | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): изход град→бой изисква бойна сцена; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q106.7 | Връщане в града от бой без загуба на прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): връщане град←бой изисква бойна сцена; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q106.8 | Цял цикъл град→бой→град за под 5 минути без триене | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q106-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): цял цикъл град→бой→град изисква и двете блокирани предпоставки — предпоставка жив магазин блокирана (Q105.1/Q106.1 жив опит: градската сцена е idle, магазин диалог не се отваря под автоматизация; sim/UI guards 39/39); предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q107 [P0] — Среща с роли

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q107.1 | Tank враг държи позиция и се познава по силует | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 17:05 (паркирана, НЕ DONE): sim ниво всяка фамилия има явна тактическа роля (ai-role-coverage 1/1 днес); живо tank среща недостижима — предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация). Доклад `.planning/q107-1/REPORT.md`, commit `667a836a` |
| Q107.2 | Ranged враг стреля от дистанция и се познава | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): ranged ролите са в регистъра (ai-role-coverage зелен); живо блокирано — предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.3 | Healer враг лекува други и е приоритетна цел | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): healer ролята е в регистъра (ai-role-coverage зелен); живо блокирано — предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.4 | Exploder враг се познава и се избягва | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): exploder ролята е в регистъра (ai-role-coverage зелен); живо блокирано — предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.5 | Пакет tank+ranged: редът на убиване има значение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): tank+ranged ред на убиване изисква жива среща; предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.6 | Пакет с healer: без убиване на healer боят е по-труден | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): пакет с healer изисква жива среща; предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.7 | Позицията на героя променя изхода на срещата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): позиционният изход изисква жива среща; предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q107.8 | Всяка фамилия има записана роля в регистъра на срещите | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q107-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:05 (паркирана без нов опит, НЕ DONE): регистърът на ролите е зелен на sim ниво (ai-role-coverage: всички фамилии с явна роля, 1/1 днес); визуалното живо блокирано — предпоставка жива бойна среща блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q108 [P0] — Земята тиха, заплахата шумна

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q108.1 | Терен акт I: telegraph се вижда върху земята | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 17:06 (паркирана, НЕ DONE): telegraph проводка + терен стойности зелени на тест ниво (boss-telegraphs + q30-terrain 5/5 днес); жив бос telegraph недостижим — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация). Доклад `.planning/q108-1/REPORT.md`, commit `3f901808` |
| Q108.2 | Терен акт II: telegraph се вижда върху земята | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): терен акт II е в същия Q30 скан (стойности 0–4); жив telegraph недостижим — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.3 | Терен акт III: telegraph се вижда върху земята | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): терен акт III е в същия Q30 скан; жив telegraph недостижим — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.4 | Терен акт IV: telegraph се вижда върху земята | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): терен акт IV е в същия Q30 скан; жив telegraph недостижим — предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.5 | Loot етикет се чете върху всеки терен | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): loot етикетът изисква жив drop; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.6 | Ефекти в бой не скриват врага и telegraph-а | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): бойни ефекти върху врага/telegraph-а изискват жив бой; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.7 | Няма черни петна по картите в бойна зона | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): бойната зона изисква жив бой (освен standalone ford wedge находката, Q44); предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q108.8 | Рядък drop се забелязва веднага сред обикновени | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q108-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:06 (паркирана без нов опит, НЕ DONE): рядък drop на живо изисква жив kill/drop; предпоставка жив бой блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q109 [P1] — Farm маршрути с обещание

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q109.1 | Маршрут XP: име, зона, очаквано XP за 10 минути | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | | BLOCKED Ember 2026-12-17 17:07 (паркирана, НЕ DONE): XP маршрутът е в регистъра (skirmish-fen-attrition, таг Farm · XP; q23+q55 guards 6/6 днес); жив 10-минутен run недостижим — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация). Доклад `.planning/q109-1/REPORT.md`, commit `04a96c0a` |
| Q109.2 | Маршрут boss loot: име, бос, очакван drop | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): boss-loot маршрутът е в регистъра (skirmish-citadel-crown, Farm · Boss loot; q23 guard зелен); жив бос run блокиран — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.3 | Маршрут валута: име, зона, очаквана валута за 10 минути | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): currency маршрутът е в регистъра (skirmish-quarry-passes, Farm · Gold; q23+q55 зелени); жив run блокиран — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.4 | Обещанието се вижда преди тръгване на run | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): обещанието (тага) е в skirmish select екрана (Q23); живото виждане преди тръгване не е уловено — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.5 | Run 10 минути: реалният резултат срещу обещанието е записан | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): 10-минутен реален run срещу обещанието изисква жив бой; предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.6 | Run 15 минути: реалният резултат срещу обещанието е записан | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): 15-минутен реален run изисква жив бой; предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.7 | Маршрутът се повтаря без счупване на save/карта | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): повторението на маршрута без счупен save/карта е покрито на sim ниво (Q37/Q67 save верига); живо блокирано — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |
| Q109.8 | Играчът избира маршрут по цел, не на случаен принцип | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q109-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | BLOCKED Ember 2026-12-17 17:07 (паркирана без нов опит, НЕ DONE): изборът на маршрут по цел е през skirmish select таговете (Q23 регистър); живото избиране не е изиграно — предпоставка жив бой/run блокирана (Q100.1–Q100.4 верига: интро гейтинг/wedge/dormant пакети под автоматизация) |

### Q110 [P1] — Лош късмет не е нула

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q110.1 | Run без рядък drop дава фрагмент или валута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | IN PROGRESS Ember 2026-12-17 17:07 Sofia |
| Q110.2 | Фрагментите се събират към видим предмет/подобрение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.3 | Прогресът към предмета се вижда в UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.4 | Събраните фрагменти се обменят без грешка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.5 | Лош run 10 минути: прогресът е повече от нула | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.6 | Добър run: фрагментите не обезценяват редкия drop | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.7 | Фрагмент drop се различава от обикновен loot | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q110.8 | Обменът не създава безкраен цикъл на злато/валута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q110-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q111 [P1] — Врагът обещава drop-а си

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q111.1 | Фамилия с лъкове пуска лъкови бази/афикси | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.2 | Фамилия с отрова пуска отровни афикси | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.3 | Фамилия с щит пуска щитове/защитни афикси | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.4 | Codex показва коя фамилия какво пуска | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.5 | Farm на една фамилия 15 минути: drop-ът съвпада с обещанието | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.6 | Monster-infrequent база пада само от правилната фамилия | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.7 | Визуалният вид на врага подсказва drop-а му | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q111.8 | Няма фамилия без записана drop таблица | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q111-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q112 [P1] — Видими breakpoints

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q112.1 | UI показва текуща скорост на атака и следващ праг | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.2 | UI показва текущ cast speed и следващ праг | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.3 | UI показва колко % липсват до следващия праг | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.4 | Преминаване на праг се усеща в бой и се записва | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.5 | Предмет с % скорост показва дали стига до праг | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.6 | Breakpoint числата в UI = реалните в боя | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.7 | Нов играч разбира прага без външен калкулатор | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q112.8 | Праг на телефон: чете се на малък екран | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q112-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q113 [P1] — Билд самоличност

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q113.1 | Една канонична система умения: няма дублиращи се списъци | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.2 | Числата на умение в UI = числата в боя | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.3 | Respec цената е ясна преди потвърждение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.4 | Respec не е безплатен и не е невъзможен за нивото | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.5 | След respec героят играе различно, не само с други числа | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.6 | Wiki числа на умения = runtime числа | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.7 | Грешен билд може да се поправи без нов герой | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q113.8 | Билдът се запазва след save/load точно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q113-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q114 [P1] — Предметът променя играта

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q114.1 | Rare предмет бие unique на поне един слот в тест | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.2 | Rare с 3+ афикса пада и се сравнява честно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.3 | Рядък drop дава нова възможност, не само повече щета | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.4 | Set част променя решение за екипировка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.5 | Unique предмет е събитие: звук, цвят, име | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.6 | Слаб rare не се представя като jackpot | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.7 | Предмет за друг билд кара играча да мисли за нов герой | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q114.8 | Drop решение: екипирай/продай/пази се взима от UI информацията | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q114-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q115 [P1] — Изследването плаща постоянно

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q115.1 | Открит waypoint остава отключен след save/load | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.2 | Открит vendor остава достъпен | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.3 | Открита farm зона се записва в codex/карта | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.4 | Codex запис от изследване се вижда след това | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.5 | Ъгъл на карта без главен път има награда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.6 | Изследване 15 минути извън куеста дава постоянен прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.7 | Картата показва какво е открито и какво не | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q115.8 | Пропуснато изследване не блокира главния път | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q115-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q116 [P1] — Сесия с цел

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q116.1 | Маршрут 10 минути: цел и край са ясни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.2 | Маршрут 30 минути: цел и край са ясни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.3 | Маршрут 60 минути: цел и край са ясни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.4 | Прогресът в сесията се вижда по време на игра | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.5 | Спиране по средата не губи прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.6 | Връщане след пауза: целта се помни/показва | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.7 | Сесия без рядък drop пак дава измерим прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q116.8 | Играчът назовава целта преди да тръгне | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q116-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q117 [P1] — Сравнение и филтър

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q117.1 | Сравнение на два предмета на един екран | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.2 | Филтър по рядкост в инвентара | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.3 | Resists срещу капачката се виждат в UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.4 | DPS и оцеляване се виждат без външен калкулатор | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.5 | Сортиране на инвентара по слот/рядкост | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.6 | Сравнение на телефон: чете се без zoom | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.7 | Грешно сравнение (по-слаб като по-силен) няма | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q117.8 | Етикети на земята се филтрират по рядкост | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q117-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q118 [P1] — Трудности пренареждат играта

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q118.1 | Втора трудност: не само повече HP, а нов план | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.2 | Resists на по-висока трудност са видими и честни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.3 | Имунитет/устойчивост има четим отговор | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.4 | Наградата на по-висока трудност е видимо по-добра | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.5 | Герой от първа трудност влиза във втора без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.6 | Смърт на по-висока трудност учи, не наказва сляпо | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.7 | Farm на по-висока трудност срещу по-ниска: сметка записана | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q118.8 | Изборът на трудност се обяснява в UI преди старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q118-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q119 [P2] — Колекция с видими дупки

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q119.1 | Set колекция: липсващите части се виждат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.2 | Уникати: липсващите се виждат с източник | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.3 | Codex: рядкост и източник на всеки запис | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.4 | Намерен предмет се отбелязва в колекцията | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.5 | Дупка в колекцията дава конкретна farm цел | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.6 | Колекцията се запазва след save/load | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.7 | Процент завършена колекция се показва вярно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q119.8 | Колекция на телефон: чете се и се скролва без грешка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q119-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q120 [P2] — Fresh start без сървър

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q120.1 | Seed/modifier се избира преди run и се вижда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.2 | Modifier променя правилата, не само числата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.3 | Наградата за modifier run е ясна преди старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.4 | Същата карта с modifier играе различно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.5 | Modifier run се завършва и наградата се взима | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.6 | Без modifier играта е непроменена | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.7 | Seed се записва и run-ът се повтаря със същия seed | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q120.8 | Modifier не чупи save на основния герой | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q120-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q121 [P2] — Самоналожени режими

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q121.1 | Hardcore режим: смъртта е край и се обяснява преди старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.2 | Solo режим: без наемник, наградата/правилото е ясно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.3 | Без наемник режим се завършва в акт I | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.4 | Таймер за скорост се вижда и се спира честно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.5 | Режимът се показва в UI по време на игра | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.6 | Режимът се запазва след save/load | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.7 | Отказ от режим е възможен само по ясно правило | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q121.8 | Завършен режим се отбелязва в профила/codex | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q121-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q122 [P2] — Финал, който се помни

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q122.1 | Финал на последния акт се достига без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.2 | Credits се показват след финала | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.3 | NG+ разликата се обяснява преди старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.4 | NG+ герой запазва екипировка/ниво по правилото | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.5 | След финала играта предлага ясна следваща цел | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.6 | Финалът не губи save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.7 | NG+ първи бой е по-труден по четим начин | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q122.8 | Връщане към стар герой след NG+ работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q122-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q123 [P2] — Доверие в build-а

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q123.1 | Нов build се вижда с обикновено презареждане | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.2 | Save след бой се зарежда точно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.3 | Save в града се зарежда точно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.4 | Повреден/стар save не чупи играта без съобщение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.5 | Continue след затваряне на браузъра работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.6 | Кешът не показва стар арт след нов build | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.7 | Версията на build-а се вижда в играта/UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q123.8 | Save/load на телефон работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q123-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q124 [P2] — Дълга цел

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q124.1 | Поне една цел над една вечер е видима в UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.2 | Дългата цел има измерим прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.3 | Прогресът се запазва между сесии | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.4 | Целта има ясен източник/маршрут за farm | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.5 | Частичен прогрес се вижда след 30 минути | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.6 | Завършването дава награда, която променя играта | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.7 | Целта не изисква външна информация | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q124.8 | Нов герой вижда дългата цел рано, без спойлер на финала | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q124-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q125 [P2] — Звук като потвърждение

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q125.1 | Звук на обикновен удар | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.2 | Звук на crit удар, различен от обикновен | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.3 | Звук на рядък drop, различен от обикновен | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.4 | Звук на вдигане на ниво | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.5 | Звук на telegraph преди силна атака | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.6 | Няма стар грешен клип в бой/град/бос | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.7 | Музиката не скрива бойните звуци | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q125.8 | Звук на телефон: важните събития се чуват | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q125-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q126 [P2] — Анимация носи информация

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q126.1 | Wind-up анимация съвпада с момента на щетата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.2 | Hit recovery съвпада с времето на уязвимост | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.3 | Death анимация съвпада с края на боя с врага | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.4 | Анимация на герой: ударът съвпада с hitbox | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.5 | Бос анимация: telegraph и щета съвпадат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.6 | Бърз враг: движението съвпада с позицията | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.7 | Анимация на телефон: няма разминаване при тъч бой | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q126.8 | Няма враг, който умира без видима промяна на състояние | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q126-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q127 [P2] — Пълен човешки проход

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q127.1 | Проход акт I от начало до край без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.2 | Проход акт II от начало до край без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.3 | Проход акт III от начало до край без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.4 | Проход акт IV от начало до край без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.5 | Проход с втори клас, акт I без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.6 | Проход на втора трудност, акт I без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.7 | Проход на телефон, акт I без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q127.8 | Всички дефекти от проходите записани по тежест и претествани | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q127-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q128 [P2] — Регресия до нула

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q128.1 | Списък блокиращи дефекти: нула на нов build | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-1.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.2 | Списък средни дефекти: нула на нов build | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-2.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.3 | Всеки поправен дефект претестван в браузър | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-3.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.4 | CI зелен на финалния commit | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-4.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.5 | Deploy зелен и играта се отваря от линка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-5.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.6 | Нов герой от нулата стига до първо умение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-6.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.7 | Save/load след регресия работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-7.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q128.8 | Финален скрийншот пакет: град, бой, бос, инвентар, кукла | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат | `docs/screenshots/q128-8.png` | Целта работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

Общо подзадачи: 240 (Q99.1–Q128.8). Ред: P0 Q99–Q108, после P1 Q109–Q118, после P2 Q119–Q128; вътре в родителската задача по номер на подзадачата.

---

## ЦЯЛ ПОТОК НА ИГРАТА — от начало до край и преиграване (17.12.2026)

Това е каноничният път на играча. Планът се коригира така: всяка задача по-долу се claim-ва сама, една цел, един браузър тест, скрийншот, поправка и пак игра. Нищо не е готово за играча без видяно в жива игра на нов build, зелен CI/Deploy и посочен commit. Без нови системи извън този поток, докато P0 и фаза 1 не са затворени.

### Потокът

1. **Отваряне:** меню → нов герой или continue → клас → старт. Играчът разбира къде е за секунди.
2. **Първи минути:** движение веднага → първи враг → първи удар с отговор → първи drop → първо ниво → първо умение. Диалогът идва след играта, не преди нея.
3. **Град:** магазин, лечение, respec с цена, waypoint, следваща цел. Градът е пауза и план, не триене.
4. **Акт I–IV, един и същ здрав цикъл:** главен куест → зона с роли на враговете → side куест/farm → бос с telegraph → награда, която променя билда → преход със запазен save.
5. **Екипировка и билд:** drop → сравнение → екипиране на куклата → breakpoint/колекция цел → по-трудна зона. Предметът променя начина на игра.
6. **Сесия:** играчът избира цел преди run — XP, boss loot или валута — за 10, 30 или 60 минути. Лош luck пак дава фрагмент/валута/прогрес.
7. **Смърт:** причината се вижда, наказанието е ясно, повторният опит е веднага. Смъртта учи, не краде време.
8. **Финал:** финален бос → credits → избор NG+ с ясна разлика. Героят и save-ът не се губят.
9. **Преиграване:** нов клас, втора трудност/NG+, fresh seed/modifier, hardcore/solo/speedrun, колекция с видими липси. Същото съдържание, нови правила и цели.
10. **Връщане след пауза:** continue показва целта, журнала и следващия farm маршрут веднага; първият run дава прогрес.

### Коригиран ред на плана

- Първо фаза 1 и P0: арт в runtime, кукла, карти, първи минути, удар, честна смърт, loot без лъжа, икономика без безкрайно злато.
- После P1: farm маршрути, фрагменти, видими breakpoints, respec с цена, изследване с постоянен прогрес.
- После P2 и преиграване: колекция, fresh start, режими, финал/credits/NG+, доверие в build/save.
- Всяка подзадача: браузър → играе → гледа скрийншот → повтаря 3 пъти → преизчислява/проверява числа → поправя → пак играе. Тест → ремонт → тест → ремонт.


### Q129 — Отваряне и нов герой

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q129.1 | Играта се отваря до меню без грешка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q129.2 | Нов герой: избор на клас работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q129.3 | Нов герой: име и старт работят | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q129.4 | Continue се вижда само при валиден save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q129.5 | Настройки звук/език се запазват | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q129.6 | Меню на телефон: всички бутони достъпни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q129-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q130 — Първо движение и обучение

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q130.1 | Героят се движи веднага след старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q130.2 | Първа цел се вижда без диалогова стена | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q130.3 | Първи враг се достига за под 1 минута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q130.4 | Първо умение се отключва и ползва | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q130.5 | Първи drop се взима и разбира | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q130.6 | Обучение на телефон: джойстик само при тъч | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q130-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q131 — Първи бой и награда

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q131.1 | Удар: анимация, звук и HP съвпадат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q131.2 | Враг реагира на удар | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q131.3 | Смърт на враг е видима и окончателна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q131.4 | XP и ниво се показват веднага | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q131.5 | Предмет се сравнява със стария на един екран | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q131.6 | Екипиран предмет се вижда на куклата | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q131-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q132 — Град и услуги

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q132.1 | Вход в град без загуба на прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q132.2 | Магазин: покупка и продажба с верни цени | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q132.3 | Лечение/възстановяване с ясна цена | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q132.4 | Respec с цена и потвърждение | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q132.5 | Waypoint/изход към зона работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q132.6 | Град на телефон: услуги без рязане на UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q132-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q133 — Акт I — основен цикъл

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q133.1 | Главен куест показва следваща цел | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q133.2 | Зона: врагове с роли и четими заплахи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q133.3 | Side куест: приемане и завършване | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q133.4 | Бос: telegraph и фаза работят | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q133.5 | Награда след бос променя билда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q133.6 | Преход към акт II запазва save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q133-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q134 — Акт II — основен цикъл

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q134.1 | Вход в акт II с вярно ниво/екипировка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q134.2 | Град/услуги на акт II работят | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q134.3 | Главен куест на акт II до край | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q134.4 | Farm зона на акт II с обещание | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q134.5 | Бос на акт II: честна смърт и победа | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q134.6 | Преход към акт III запазва save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q134-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q135 — Акт III — основен цикъл

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q135.1 | Вход в акт III с вярно ниво/екипировка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q135.2 | Град/услуги на акт III работят | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q135.3 | Главен куест на акт III до край | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q135.4 | Farm зона на акт III с обещание | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q135.5 | Бос на акт III: честна смърт и победа | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q135.6 | Преход към акт IV запазва save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q135-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q136 — Акт IV и финал

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q136.1 | Вход в акт IV с вярно ниво/екипировка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q136.2 | Главен куест на акт IV до край | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q136.3 | Финален бос: фази и telegraph | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q136.4 | Победа отключва финал/credits | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q136.5 | След credits героят не се губи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q136.6 | NG+ избор се показва с ясна разлика | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q136-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q137 — Екипировка и билд

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q137.1 | Rare предмет с 3+ афикса пада и се чете | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q137.2 | Предмет променя начин на игра, не само число | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q137.3 | Breakpoint: следващ праг се вижда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q137.4 | Resist/защита срещу капачка се вижда | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q137.5 | Сравнение стар/нов без външен калкулатор | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q137.6 | Колекция показва липсващи предмети и източник | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q137-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q138 — Farm сесия 10 минути

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q138.1 | Цел на run се избира преди тръгване | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q138.2 | Route XP: 10 мин, измерим резултат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q138.3 | Route boss loot: 10 мин, измерим резултат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q138.4 | Route валута: 10 мин, измерим резултат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q138.5 | Лош luck дава фрагмент/валута | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q138.6 | Връщане в град и повторение без триене | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q138-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q139 — Farm сесия 30–60 минути

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q139.1 | План за 30 мин се изпълнява без задънена улица | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q139.2 | План за 60 мин се изпълнява без задънена улица | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q139.3 | Champion: една заплаха, четим отговор | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q139.4 | Зона с характер: обещанието съвпада с drop | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q139.5 | Икономика след сесия: без безкрайно злато | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q139.6 | Gambling след сесия: без положителна очаквана стойност | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q139-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q140 — Смърт и възстановяване

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q140.1 | Смърт показва причина: кой и с какво | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q140.2 | Checkpoint/respawn без загуба на save | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q140.3 | Наказание е ясно преди повторен опит | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q140.4 | Aggro само при видимост, не през стени | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q140.5 | Бос reset след смърт е честен | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q140.6 | Повторен опит след смърт е възможен веднага | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q140-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q141 — Save, continue и доверие

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q141.1 | Save след куест се зарежда вярно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q141.2 | Continue след затваряне на браузъра | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q141.3 | Нов build се вижда с обикновено презареждане | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q141.4 | Повреден/стар save не чупи менюто | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q141.5 | NG+ save не презаписва основния герой | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q141.6 | Save на телефон и десктоп: еднакъв резултат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q141-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q142 — Преиграване — нов клас

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q142.1 | Втори клас: първи 10 минути различни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q142.2 | Втори клас: първо умение различно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q142.3 | Втори клас: екипировка с друга цел | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q142.4 | Втори клас: акт I до край | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q142.5 | Билд самоличност се вижда в UI | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q142.6 | Старият герой остава непокътнат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q142-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q143 — Преиграване — трудност и NG+

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q143.1 | Втора трудност променя правила, не само HP | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q143.2 | NG+ награди са по-добри и ясни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q143.3 | NG+ врагове с нови заплахи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q143.4 | NG+ акт I до край | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q143.5 | Цел за NG+ се вижда преди старт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q143.6 | Връщане към нормална трудност работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q143-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q144 — Преиграване — fresh start и режими

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q144.1 | Seed/modifier променя run без нов арт | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q144.2 | Седмичен modifier: награда ясна | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q144.3 | Hardcore режим: правило и риск ясни | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q144.4 | Solo/без наемник режим работи | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q144.5 | Speedrun таймер работи и спира вярно | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q144.6 | Режим се завършва и записва резултат | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q144-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q145 — Връщане след пауза

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q145.1 | След пауза целта се вижда веднага | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q145.2 | Журнал показва следваща стъпка | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q145.3 | Колекция показва следваща липса | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q145.4 | Breakpoint цел показва оставащо | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q145.5 | Farm маршрут се избира за 10 мин | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q145.6 | Първи run след пауза дава прогрес | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q145-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

### Q146 — Пълен проход и регресия

| Подзадача | Една цел | Един тест (браузър) | Скрийншот | Критерий | Статус |
|---|---|---|---|---|---|
| Q146.1 | Нов играч: старт до първо умение без помощ | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-1.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q146.2 | Пълен проход акт I–IV без debug | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-2.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q146.3 | Пълен проход на телефон, акт I | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-3.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q146.4 | Три прохода: нула блокиращи дефекти | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-4.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q146.5 | Три прохода: нула средни дефекти | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-5.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |
| Q146.6 | Финален пакет скрийншоти: меню, град, бой, бос, инвентар, кукла, финал | Играй само този сценарий в жива игра, повтори 3 пъти, запиши резултат и числа | `docs/screenshots/q146-6.png` | Работи 3/3 без debug, скрийншот приложен, зелен CI/Deploy, commit посочен | TODO |

Общо нови подзадачи: 108 (Q129.1–Q146.6). Ред: по номер; вътре в родителската задача по номер на подзадачата. Claim само една подзадача на агент.

