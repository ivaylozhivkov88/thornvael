# Thornvael пакет КОРЕКЦИИ, задача 21 — Регистър на имената почистен

- **Дата:** 2026-12-22 · **HEAD:** 9d1896a
- **Направено:** един регистър без точни дубли: 988 реда от пакет10-009 са слети по точно име в **951 уникални имена** (34 имена се срещаха повече от веднъж и сега са по един ред с всички категории/източници/препоръки събрани). NPC/врагове с точно съвпадение в данните са отделени в §1; останалите са в §2 като чернови/непотвърдени. Актовете са по канона на Ивайло от 2026-12-22: **Vesperion Act 3, Ashkarath Act 4** — обратното твърдение от дизайна е коригирано в редовете, където се срещаше.
- **Липсва:** одобрение на черновите имена; съответствие портрет↔име за трите ростера шампиони, вторите списъци фракции/петове/колектори не са решени тук — регистрирани са, изборът е на екипа (пакет10-009 §2, §7). Генераторните пулове поименно не са в регистъра (както и в пакет10-009).
- **Чака решение:** кои ростера важат (колектори, петове, шампиони, фракции), славянски пласт срещу английски регистър, преименуванията от препоръките. Всички чернови имена са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**; нищо не е вкарано в играта.
- **Източник на дефекта:** пакет 10 задача 9 (`paket10-009.md`): 988 реда, 31 точни дубли в регистъра пакети 5–8 (65 реда, §6.1), три ростера шампиони, втори списък фракции, четвърти ростер петове (§2). Тук дублите са слети машинно; ростерата остават за решение, не се изтриват мълчаливо.
- **Метод и извадка:** таблиците на пакет10-009 §3–§5 парснати машинно (988 реда), слети по нормализирано точно име; потвърждение от данни = точно съвпадение на името с `families[].name` в `public/data/monsters.json` (44 семейства) или `name` в `public/data/content/npcs.json` (29 NPC) на HEAD 9d1896a, извлечени с `git show`. **Честно проверено:** бройки, дубли, точни съвпадения с тези два файла. **Непроверено:** имена в куест текстове/campaign/codex файлове (ред в §2 може да е реален в друг файл — статусът му от източника е запазен в колоната), произношение, търговски марки. Забранено оригинално име от данните е заменено с бележка за задача 7, не се изписва тук.

## 1. Потвърдени от данните (точно съвпадение monsters.json / npcs.json) — 45 имена

| Име | Категория/и | Източник/ци | Статус в източника | Препоръка |
|---|---|---|---|---|
| Anvilmaw Smith | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); Smith е занаят — работи като име на същество само ако е съзнателно; Maw повторение | ОДОБРИ — запази формата |
| Ash Weaver | враг/бос, Act 1; враг/бос, Act 3; враг/бос, Act 4 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/010 ← ivan-enemies-act3.md; пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); само 1 поставена единица в Act 1 според wiki доклада; основно Act 3–4 име в други списъци; реално от данните според източника (не сверявано с repo тук); реално семейство; повторение Act 1/4; реално от данните според източника (не сверявано с repo тук); повторение Act 1/3/4 | ОДОБРИ — запази формата |
| Basalt Brute | враг/бос, Act 2; враг/бос, Act 4 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада); пакет7/010 ← ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 4 лист; реално от данните според източника (не сверявано с repo тук); данни, basalt; повторение Act 2 | ОДОБРИ — запази формата |
| Bog Dartblower | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | реално от данните според източника (не сверявано с repo тук); codex име за fetish-blowdart според съпоставка на списъците; потвърждение id↔име в източниците няма изрично | ОДОБРИ — запази формата |
| Bog Leech | враг/бос, Act 1; враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 2 codex; реално от данните според източника (не сверявано с repo тук); codex Act 2 и реално поставен в Act 1 | ОДОБРИ — запази формата |
| Briar Hound | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта) | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада | ОДОБРИ — запази формата |
| Cinder Shaman | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); данни, fire, id fallen-shaman според листа; бърка се с Cinder Warder | ОДОБРИ — запази формата |
| Cinder Warder | враг/бос, Act 1; враг/бос, Act 4 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); id cinder-shaman, име в данните Cinder Warder — бърка се с Cinder Shaman (fallen-shaman); предложението пази името, но иска ясно разграничение в UI/codex; реално от данните според източника (не сверявано с repo тук); повторение Act 1; виж Cinder Shaman разминаването в задача 9 | ОДОБРИ — запази формата |
| Cinderhorn | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); данни според Act 4 лист/codex | ОДОБРИ — запази формата |
| Cinderling | враг/бос, Act 1; враг/бос, Act 4 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/010 ← ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада; реално от данните според източника (не сверявано с repo тук); данни, volcanic според листа; повторение Act 1 | ОДОБРИ — запази формата |
| Crowned Maw | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex Act 3; статус неизвестно; Maw се повтаря при Anvilmaw/Gull-Maw | ОДОБРИ — запази формата |
| Crypt Embalmer | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | реално от данните според източника (не сверявано с repo тук); codex Act 2; не е в Act 2 листа; близо до Khepri, the Sunken Embalmer | ОДОБРИ — запази формата |
| Cultist Warden | враг/бос, Act 1; враг/бос, Act 3 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 3 codex; реално от данните според източника (не сверявано с repo тук); повторение от Act 1; Warden име | ОДОБРИ — запази формата |
| Dread Knight | враг/бос, Act 3; враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md; пакет7/010 ← ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); id doom-knight според Act 3/4 листове — име и id се разминават (Dread срещу Doom); реално от данните според източника (не сверявано с repo тук); данни, volcanic, id doom-knight; повторение Act 3 | ОДОБРИ — запази формата |
| Dune Beast | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Dune Lurker | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Dune Scarab | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Flintback | враг/бос, Act 1; враг/бос, Act 2; враг/бос, Act 3 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада); пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 2/3 списъци; реално от данните според източника (не сверявано с repo тук); повторение от Act 1/3; реално от данните според източника (не сверявано с repo тук); повторение от Act 1/2 | ОДОБРИ — запази формата |
| Frost Bell | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex Act 3; статус в данни неизвестно от използваните доклади (не е в Act 3 листа) | ОДОБРИ — запази формата |
| Frosthorn Bruiser | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex Act 3; статус неизвестно; близо до Cinderhorn | ОДОБРИ — запази формата |
| Glasswing | враг/бос, Act 1; враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 2 codex; реално от данните според източника (не сверявано с repo тук); codex Act 2 и реално поставен в Act 1 | ОДОБРИ — запази формата |
| Gloom Stag | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта) | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада | ОДОБРИ — запази формата |
| Hollow King | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); реално семейство според Act 3 лист; близо до [име за преименуване — задача 7] (Act 1/3) | ОДОБРИ — запази формата |
| [име за преименуване — задача 7] | враг/бос, Act 1; враг/бос, Act 3 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/010 ← ivan-enemies-act3.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 3 списъци; близо до Hollow King (Act 3); реално от данните според източника (не сверявано с repo тук); реално семейство според листа; повторение от Act 1 | ОДОБРИ — запази формата |
| Ironbark | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); codex Act 3; boss одитът споменава ironbark единица на Act 3 картата — семейство в данни според одита | ОДОБРИ — запази формата |
| Lantern Eel | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Maggot Swarm | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Mire Wisp | враг/бос, Act 1; враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); среща се и в Act 2 лист; реално от данните според източника (не сверявано с repo тук); повторение от Act 1 | ОДОБРИ — запази формата |
| Morvessa, the Silk Widow | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); Act 1 финален бос в monsters.json bosses според wiki/одит докладите | ОДОБРИ — запази формата |
| Night Orchard | враг/бос, Act 3; враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md; пакет7/010 ← ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); codex Act 3; реално от данните според източника (не сверявано с repo тук); данни, volcanic; повторение Act 3 | ОДОБРИ — запази формата |
| Pale Burrower | враг/бос, Act 1 (стар codex списък); враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md; пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); семейство съществува, не е поставено в Act 1; в Act 2 лист е реално семейство; реално от данните според източника (не сверявано с repo тук); виж Act 1 стар codex ред | ОДОБРИ — запази формата |
| Quill Fiend | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта) | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада | ОДОБРИ — запази формата |
| Redglass Drake | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | реално от данните според източника (не сверявано с repo тук); данни според Act 4 лист/codex | ОДОБРИ — запази формата |
| Rift Moth | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); codex Act 3 | ОДОБРИ — запази формата |
| Rootbound | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта) | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада | ОДОБРИ — запази формата |
| Ruin Mite | враг/бос, Act 1; враг/бос, Act 2; враг/бос, Act 3 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта); пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md; пакет7/010 ← ivan-enemies-act3.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 2/3; реално от данните според източника (не сверявано с repo тук); codex Act 2 и реално поставен в Act 1/3; реално от данните според източника (не сверявано с repo тук); реално семейство; повторение Act 1/2 | ОДОБРИ — запази формата |
| Salt Crab | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Sand Raider | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); реално семейство от данните според Act 2 лист доклада | ОДОБРИ — запази формата |
| Scale Viper | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | реално от данните според източника (не сверявано с repo тук); codex име; същото семейство като Claw Viper в листа — избери едно име | ОДОБРИ — запази формата |
| Silt Colossus | враг/бос, Act 2; враг/бос, Act 3 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада); пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); среща се и в Act 3 codex; реално от данните според източника (не сверявано с repo тук); повторение от Act 2 | ОДОБРИ — запази формата |
| Spore Matron | враг/бос, Act 1 (стар codex списък); враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md; пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); семейство съществува, но не е поставено на Act 1 картата; в Act 2 лист е реално семейство; реално от данните според източника (не сверявано с repo тук); виж Act 1 стар codex ред | ОДОБРИ — запази формата |
| Storm Kite | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act2-4-expanded.md / ivan-codex-act2-4.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex Act 2; не е в Act 2 листа от 16 — статус в данни неизвестно от използваните доклади | ОДОБРИ — запази формата |
| Stormtree | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex Act 3; статус неизвестно | ОДОБРИ — запази формата |
| Thorn Boar | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md (monsters.json + act1-world карта) | реално от данните според източника (не сверявано с repo тук); реално поставено семейство на Act 1 картата според wiki доклада | ОДОБРИ — запази формата |
| Witch Doctor | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); codex същото име; звучи като чужд/колониален етикет — предложение за обсъждане, не твърдение за данни | ПРЕИМЕНУВАЙ → Mire Hexer (само предложение; старото е в данните според доклада) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |

## 2. Чернови и непотвърдени от двата файла данни — 906 имена (ЧЕРНОВА ЗА ОДОБРЕНИЕ)

| Име | Категория/и | Източник/ци | Статус в източника | Препоръка |
|---|---|---|---|---|
| Агнес Вел | Ledger колектор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Agnes Thorne NPC/наемник |
| Верижният бирник | Ledger колектор, арт архетип (титла без лично име) | пакет9/031 ред 19 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — архетипна титла без лично име; вържи за именуван колектор (069 срещу 116 — чака решение) |
| Касиан Доро | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ |
| Луциан Мерк | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ при същия избор |
| Мира Фен | Ledger колектор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Mira Vane наемник + Fen повтарящ се |
| Митническият страж | Ledger колектор, арт архетип (титла без лично име) | пакет9/031 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — архетипна титла без лично име; вържи за именуван колектор (069 срещу 116 — чака решение) |
| Одорин Велт | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ, ако списъкът 116 важи; Велт/Вел/Вейн ехо вътре в листа |
| Северина Кайл | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ при същия избор |
| Сметководката с абака | Ledger колектор, арт архетип (титла без лично име) | пакет9/031 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — архетипна титла без лично име; вържи за именуван колектор (069 срещу 116 — чака решение) |
| Старият книгопазител | Ledger колектор, арт архетип (титла без лично име) | пакет9/031 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — архетипна титла без лично име; вържи за именуван колектор (069 срещу 116 — чака решение) |
| Торвин Хейл | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ |
| Хелга Вран | Ledger колектор | пакет8/116 | ЧЕРНОВА | ОДОБРИ; Хелга/Hilda ехо |
| Agnes Thorne | NPC, smith and farrier, Greywood (чернова разпределение); наемник Archer / NPC ковач | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Thorne/Thorn ехо; Agnes е и колектор Агнес Вел (пакет8-116) |
| Aldo Pruitt | NPC, wagon merchant, Ashbrook (чернова разпределение); наемник Archer / NPC търговец | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля |
| Aldous | NPC, липсва/неизвестно (giver sq62, escort sq64 според доклада), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Aldous of the Kiln-Row (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Aneta | NPC, тъкачка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Apprentice Fenn | NPC, чирак алхимик, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Fenn the Alchemist's Apprentice (Fenn/Фен — провери дубъл с Odile Fenn, наемник-чернова) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Baker Anka | NPC, пекарка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Berric Stone | NPC, smith, Ravenwatch (чернова разпределение); наемник Warrior / NPC ковач | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля |
| Biljana | NPC, сиренарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър |
| Blind Mother Vesa | NPC, врачка, Greywood (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Bogdan | NPC, данъчен чиновник, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Bowl-Beggar Ansel | NPC, просяк, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Ansel the Bowl-Beggar (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Branka the Smith | NPC, ковачка, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Bren | NPC, липсва/неизвестно, липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Bren the Ford Watchman (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Brewer Hilda | NPC, пивоварка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Brother Anselm Quire | NPC, scribe and refugee registrar, Oakhaven (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Butcher Goran | NPC, касапин, Ashbrook (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Captain Ysolde Renn | NPC, harbour watch, Harborwatch (отношение към Oakhaven неизвестно) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Cobbler Ivo | NPC, обущар, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Corporal Ilya Venn | NPC, palisade guard, Highgate Watch (място в мисия; град не потвърден) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Corvin Ash | NPC, watch guard, Ravenwatch (чернова разпределение); наемник Mage / NPC watch guard | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Ash претоварен |
| Crier Boro | NPC, градски глашатай, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Cveta | NPC, продавачка на цветя, липсва/неизвестно; NPC портрет, славянски пласт | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова); пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър; ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Dain | NPC, градски страж, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Draga | NPC, гадателка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Durn | NPC, липсва/неизвестно, липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Durn the Tollman (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Edda Karg | NPC, smith, Ashbrook (чернова разпределение); наемник Warrior / NPC ковач | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Edda ×2 |
| Edda Vane | NPC, provision merchant, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Emil | NPC, свещар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Father Ondrej | NPC, свещеник, Ashbrook (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Fenwick | NPC, липсва/неизвестно (strongbox/punt в куест текстове), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Fenwick the Tollkeeper (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Fishwife Marta | NPC, рибарка продавачка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Marta the Fishwife → Marda the Fishwife (да не се слива с Marta от куестовете) (ЧЕРНОВА ЗА ОДОБРЕНИЕ); дубъл с Marta от куестовете |
| Garrick | NPC, липсва/неизвестно (куест връзка sq51/sq59/sq60), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Garrick of the Muster Rolls (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Gorazd | NPC, дървосекач, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър |
| Gravedigger Casimir | NPC, гробар, Greywood (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Greta | NPC, пчеларка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Guardswoman Sefa | NPC, градска стража, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Harlan | NPC, чирак ковач, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Headsman Marko | NPC, палач, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Henric Quill | NPC, scribe, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Herbalist Lida | NPC, билкарка, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Hobb | NPC, ковач — само по реплика за наковалня/strapping, не потвърдена роля в данни, липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Hobb the Muster-Smith (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Hulda Marr | NPC, innkeeper, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Ilka | NPC, вдовица кръчмарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Ivo Silt | NPC, charcoal merchant, Greywood (чернова разпределение); наемник Necromancer / NPC търговец | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля |
| Janko | NPC, цигулар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Jovial Tam | NPC, ханджия, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Tammas the Innkeeper (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Keeper Ambrose | NPC, пазач на фар, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Keeper Joren Ash | NPC, vent-keeper, Obsidian Caldera (град не потвърден) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Kiril | NPC, аптекар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Klem | NPC, гробар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Luba | NPC, хлебарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Lute-Girl Sona | NPC, улична музикантка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Sona the Lute-Girl (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Mara | NPC, липсва/неизвестно (докладване sq63), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Mara of the Peat-Cuts (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Maren Holt | NPC, shipwright's mate, Oakhaven (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Maren Quist | NPC, innkeeper, Ashbrook (чернова разпределение); наемник Necromancer / NPC ханджийка | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Maren ×2 |
| Marta | NPC, липсва/неизвестно (giver в данните за sq56 според доклада), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Marta of the Kiln Ember (ЧЕРНОВА ЗА ОДОБРЕНИЕ); дубъл Marta ×3+наемник |
| Marta Bell | NPC, cloth merchant, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата; дубъл Marta |
| Merrin | NPC, липсва/неизвестно, липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Merrin the Ledger-Keeper (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Messenger Boy Luka | NPC, куриерче, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Luka the Messenger Boy (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Midwife Stana | NPC, акушерка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Milena | NPC, писарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Miller Pavel | NPC, мелничар, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Mladen | NPC, овчар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър |
| Moneylender Silas Vane | NPC, лихвар, Ashbrook (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Silas Vane the Moneylender (дубъл фамилия Vane — виж бележки) (ЧЕРНОВА ЗА ОДОБРЕНИЕ); Vane и при Edda Vane/Baron Vane |
| Mother Tilda | NPC, билкарка — escort target field-ford-herbalist според доклада; потвърждение в данни липсва, липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Mother Tilda of the Weir (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Nevena | NPC, учителка, липсва/неизвестно; NPC портрет, славянски пласт | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова); пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър; ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Nilsa Brand | NPC, deserter and camp pedlar, Ashveil Camp (лагер не потвърден) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Novak | NPC, пенсиониран пазач на портата, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Odo Pell | NPC, smith, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Old Bracken | NPC, bog fisher, Redmarsh Outpost (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Old Fen | NPC, beggar, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Old Merrick | NPC, търговец с везни, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Old Mother Cress | NPC, ash-sifter and beggar, Ironcamp / Highcrest Citadel (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| One-Eyed Radek | NPC, ветеран пазач на портата, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Osip | NPC, мелничар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Pell Durn | NPC, scribe and letter-writer, Greywood (чернова разпределение); наемник Warrior / NPC писар | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Pell/Durn ехо с Odo Pell и Durn от куестовете |
| Petra | NPC, каменоделка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Petra the Stonecutter (дубъл с Petra the Diver, Act 3 чернова) (ЧЕРНОВА ЗА ОДОБРЕНИЕ); дубъл Petra the Diver |
| Petra the Diver | NPC, salvage diver, Sunken Citadel approaches (селище не потвърдено) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Pippa Low | NPC, beggar, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Rat-Catcher Olga | NPC, ловджийка на плъхове, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Recruiter Dasha | NPC, набирачка на наемници, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Rumen | NPC, коняр, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър |
| Runa | NPC, кожарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Savka | NPC, перачка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Scribe Petyr | NPC, писар, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Seamstress Nina | NPC, шивачка, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Sefra Nal | NPC, water-seller, Redmarsh Outpost (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Sella Hart | NPC, innkeeper, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Silas Pence | NPC, gate guard, Ashbrook (чернова разпределение); наемник Mage / NPC страж | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; ОДОБРИ само в една роля; Silas ×2 |
| Stable Boy Milo | NPC, конярче, Greywood (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Milo the Stable Boy (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Stoyan | NPC, каруцар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — славянски пласт; одобри само ако е съзнателна култура на град/акт, иначе английски регистър |
| Talia | NPC, липсва/неизвестно (giver sq60 според доклада), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Talia of the Muster (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Tam Rook | NPC, gate guard, Thornwick (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Tamri Osk | NPC, salt-scraper and beggar, Saltmere Hollow (град не потвърден) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Taxwoman Irina | NPC, данъчна събирачка, Ashbrook (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата |
| Teodor | NPC, камбанджия, липсва/неизвестно; NPC портрет, славянски пласт | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова); пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ОДОБРИ — запази формата; ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Tilda | NPC, момиче вестоносец, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ПРЕИМЕНУВАЙ → Tildy the Messenger (да не се слива с Mother Tilda) (ЧЕРНОВА ЗА ОДОБРЕНИЕ); дубъл с Mother Tilda |
| Tobin | NPC, бъчвар, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Vaelen | NPC, липсва/неизвестно (диалог sq56), липсва/неизвестно | пакет7/008 ← ivan-quest-texts.md (име в куест текстове/данни според доклада) | среща се в куест текстове според източника; роля/град непотвърдени | ПРЕИМЕНУВАЙ → Vaelen the Ember Speaker (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Varga Holt | NPC, forge-runner, Ironcamp / Highcrest Citadel (градът потвърден според доклада; NPC чернова) | пакет7/008 ← thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Vasko | NPC, рибар/продавач на риба, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Vesna | NPC, билкарка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Widow Elena | NPC, вдовица, липсва/неизвестно | пакет7/008 ← ivan-npc-portraits.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Wren Hallow | NPC, beggar, Ashbrook (чернова разпределение); наемник Archer / NPC просяк | пакет7/008 ← ivan-npc-dialogues.md (име-чернова); ivan-mercenaries.md; ivan-npc-dialogues.md | ЧЕРНОВА | ОДОБРИ — запази формата; и наемник-чернова; ОДОБРИ само в една роля; Wren ×2 |
| Wren the Informant | NPC, крадла информаторка, Greywood (чернова разпределение) | пакет7/008 ← ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md | ЧЕРНОВА | ОДОБРИ — запази формата; Wren ×2 |
| Yara | NPC, акушерка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Ysolde Penn | NPC, garrison scribe, Ravenwatch (чернова разпределение) | пакет7/008 ← ivan-npc-dialogues.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Zora | NPC, шивачка, липсва/неизвестно | пакет7/008 ← thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) | ЧЕРНОВА | ОДОБРИ — запази формата |
| Agata | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Asen | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Bistra | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Blagoy | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Desislava | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Dobra | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Dragomir | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Grozdan | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Hristo | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Ivanka | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Ivelina | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Kalina | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Kamen | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Lora | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Metodi | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Nestor | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Orlin | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Petko | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Radomir | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Radoslava | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Rayna | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Simeon | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Slavka | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Snejana | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Todor | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Vasil | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Velika | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Yordan | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| Zlatka | NPC портрет, славянски пласт | пакет7/072 през пакет9/007 §7 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/ЧАКА РЕШЕНИЕ — одобри само ако славянският пласт е култура на конкретен град/акт, с фамилия/град; иначе преименувай в английския регистър (групова препоръка на пакет9-007, тук поименно) |
| BOUNTY: BANDIT CAMP ON THE RIDGE | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| BOUNTY: BEES WITHOUT A KEEPER | bounty плакат заглавие | пакет9/054 ред 306 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: BOARS IN THE VINEYARD | bounty плакат заглавие | пакет9/054 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: CRACKS IN THE DAM | bounty плакат заглавие | пакет9/054 ред 90 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: FOXES IN THE HENHOUSE WAR | bounty плакат заглавие | пакет9/054 ред 117 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: LEECHES IN THE BATHHOUSE | bounty плакат заглавие | пакет9/054 ред 171 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: RATS IN THE GRANARY | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| BOUNTY: RATS THAT MARCH | bounty плакат заглавие | пакет9/054 ред 225 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: SOMETHING IN THE CISTERN | bounty плакат заглавие | пакет9/054 ред 360 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: STRAY WAR HOUNDS | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| BOUNTY: THE FERRY THAT SAILS ITSELF | bounty плакат заглавие | пакет9/054 ред 63 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: THE ONE-EYED STAG | bounty плакат заглавие | пакет9/054 ред 198 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: THE ORCHARD GHOST | bounty плакат заглавие | пакет9/054 ред 144 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: THE SMILING SCARECROW | bounty плакат заглавие | пакет9/054 ред 279 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: THE THORN HEDGE THAT GROWS | bounty плакат заглавие | пакет9/054 ред 333 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Thorn (виж регистър на ехото) |
| BOUNTY: WHOEVER READS THIS LAST | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| BOUNTY: WILD DOGS AT THE SCHOOL | bounty плакат заглавие | пакет9/054 ред 252 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| BOUNTY: WOLVES AT THE FENCE LINE | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD FOR A BROKEN OATH | bounty плакат заглавие | пакет9/054 ред 216 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD FOR A MISSING GOAT, AGAIN | bounty плакат заглавие | пакет9/054 ред 54 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD FOR A MISSING HEIRLOOM | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD FOR A QUIET NIGHT | bounty плакат заглавие | пакет9/054 ред 324 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD FOR A STOLEN LEDGER | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD FOR A STOLEN WEDDING RING | bounty плакат заглавие | пакет9/054 ред 162 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD FOR LOST LETTERS | bounty плакат заглавие | пакет9/054 ред 108 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD FOR SILENCE IN THE WOODS | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD FOR THE FIRST THAW | bounty плакат заглавие | пакет9/054 ред 270 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: A HARBOUR OF ICE | bounty плакат заглавие | пакет9/054 ред 243 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: A MAP THAT CHANGES | bounty плакат заглавие | пакет9/054 ред 135 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: A NAME FOR THE FOUNDLING | bounty плакат заглавие | пакет9/054 ред 297 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: A SONG THAT SHOULD NOT BE SUNG | bounty плакат заглавие | пакет9/054 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: ESCORT THROUGH THE PASS | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD: LOST CARAVAN | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| REWARD: SILENCE FOR THE LIBRARY | bounty плакат заглавие | пакет9/054 ред 189 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: TEETH FOR THE TOOTH FAIRY | bounty плакат заглавие | пакет9/054 ред 81 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: THE LAST FERRY TOKEN | bounty плакат заглавие | пакет9/054 ред 351 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| REWARD: THE SUNKEN BELL | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED DEAD OR DRIVEN OFF | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: ARSONIST OF THE HAY BARNS | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: CART-WHEEL SABOTEURS | bounty плакат заглавие | пакет9/054 ред 288 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: COUNTERFEIT POTIONS | bounty плакат заглавие | пакет9/054 ред 72 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: DESERTERS FROM THE WATCH | bounty плакат заглавие | пакет9/054 ред 153 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: FALSE PILGRIMS | bounty плакат заглавие | пакет9/054 ред 207 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: FORGER OF SEALS | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: GRAVE ROBBER | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: HORSE THIEVES | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: PICKPOCKET OF THE MARKET | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: POACHERS OF THE KING'S DEER | bounty плакат заглавие | пакет9/054 ред 342 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: SMUGGLERS' CACHE | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: THE BELL-THIEF'S APPRENTICE | bounty плакат заглавие | пакет9/054 ред 126 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| WANTED: THE FALSE COLLECTOR | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: THE GRAVEDIGGER'S DEBTOR | bounty плакат заглавие | пакет9/054 ред 315 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Gravedigger (виж регистър на ехото) |
| WANTED: THE INK THIEF | bounty плакат заглавие | пакет9/054 ред 261 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: THE MIDWIFE'S RIVAL | bounty плакат заглавие | пакет9/054 ред 234 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: THE NIGHT BELL RINGER | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: THE POLITE HIGHWAYMAN | bounty плакат заглавие | пакет9/054 ред 99 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: THE QUIET LAMP-LIGHTER | bounty плакат заглавие | пакет9/054 ред 18 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Lamp-Lighter (виж регистър на ехото) |
| WANTED: THE ROAD TOLL THIEF | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: THE SEED THIEF | bounty плакат заглавие | пакет9/054 ред 180 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: THE TAX COLLECTOR'S SHADOW | bounty плакат заглавие | пакет9/054 ред 45 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| WANTED: THE THORN POACHER | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: THE WELL POISONER | bounty плакат заглавие | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ОДОБРИ като плакатно заглавие (описателно, не лично име) |
| WANTED: WHOEVER POSTS THESE | bounty плакат заглавие | пакет9/054 ред 369 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| DESERTER CAPTAIN | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| FIRST SNOW WOLF | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| THE ASH HOUND | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| THE BRIDGE TROLL | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| THE MINE THING | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| THE TOLL BRIDGE GHOST | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| THORN CULT RENEGADE | bounty цел, маркирана като име | пакет8/072 през пакет9/007 §12.1 | ЧЕРНОВА | ПРЕИМЕНУВАЙ/РЕШИ — въвежда същество без данни или претоварен корен |
| Alone on the Same Seed | seed предизвикателство | пакет9/064 ред 60 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ashkarath, One Life | seed предизвикателство | пакет9/064 ред 156 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ash (виж регистър на ехото) |
| Beat Your Own Clock | seed предизвикателство | пакет9/064 ред 76 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| First Road, Same Road | seed предизвикателство | пакет9/064 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Fragments Only | seed предизвикателство | пакет9/064 ред 100 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Hardcore and Alone | seed предизвикателство | пакет9/064 ред 68 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Shopping on This Road | seed предизвикателство | пакет9/064 ред 92 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| One Family's Table | seed предизвикателство | пакет9/064 ред 108 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| One Life, Shared Road | seed предизвикателство | пакет9/064 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Readable Road | seed предизвикателство | пакет9/064 ред 172 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Retreat Is a Skill | seed предизвикателство | пакет9/064 ред 116 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Same Seed, Second Hero | seed предизвикателство | пакет9/064 ред 132 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Splits Between Friends | seed предизвикателство | пакет9/064 ред 140 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Long Way Through Act 2 | seed предизвикателство | пакет9/064 ред 148 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Memorial Exchange | seed предизвикателство | пакет9/064 ред 188 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Quiet Inventory | seed предизвикателство | пакет9/064 ред 124 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Seed That Ended a Hero | seed предизвикателство | пакет9/064 ред 84 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Whole Vale of Act 1 | seed предизвикателство | пакет9/064 ред 44 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Version to Version | seed предизвикателство | пакет9/064 ред 180 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Vesperion, Alone | seed предизвикателство | пакет9/064 ред 164 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Vesper (виж регистър на ехото) |
| Антидот от блатна билка | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 46 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Блатна превръзка-еликсир | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 20 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Въгленова клонка-настойка | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Галваничен еликсир | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 24 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Горчива жлъчна отвара | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 21 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Гъбена супа | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Еликсир на последния дъх | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 54 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Калдерен въглен-еликсир | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ковашки тоник | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Костен бульон | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Кралевска отвара (рядка) | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 55 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Лейлайн искра | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 23 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ловен тоник | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 50 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Медени корени | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Нощен тоник | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 49 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Пепелен тоник | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 22 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Пепел (виж регистър на ехото) |
| Печена блатна риба | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Пикантен дивеч | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Празнична трапеза (за наемници) | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 42 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Празно стъкло-настойка | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Противоогнена паста | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 47 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Пушена речна риба | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Пътнически пакет | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 53 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Рибарска примамка-еликсир | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 51 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Солен сухожилен бульон-еликсир | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Студена рибена чорба | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 41 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Талисман на сметката | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Трезвена настойка | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 48 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Хляб с билки | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Яхния от дивеч | алхимия рецепта (BG име; EN работно в източника) | пакет9/058 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Бруна Каменна | арена майстор | пакет8/116 | ЧЕРНОВА | ОДОБРИ |
| Вейла Крос | арена майстор | пакет8/116 | ЧЕРНОВА | ОДОБРИ; Вейла/Vaelen ехо |
| Лира Вейн | арена майстор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Lyra Thorn наемник + Вейн/Велт/Вел ехо |
| Майстор Елдрик | арена майстор | пакет8/116 | ЧЕРНОВА | ОДОБРИ |
| Моргана Рей | арена майстор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Morgana е име от чужда легенда; Morwen/Morvessa ехо |
| Рокхар Сивия | арена майстор | пакет8/116 | ЧЕРНОВА | ОДОБРИ |
| Тамер Аш | арена майстор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ash претоварен; Тамер/Tam ехо |
| Фин Ларк | арена майстор | пакет8/116 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Finn Alder наемник |
| Глад | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| Елитна стража | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| Железни кожи | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| Залог | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| Кръвна мъгла | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| Тълпа | арена модификатор | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ — описателен, без сблъсък с личности |
| I — Пясък | арена ранг | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ като стълба, но избери една от двете рангови стълби (025 срещу 110) |
| II — Желязо | арена ранг | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ като стълба, но избери една от двете рангови стълби (025 срещу 110) |
| III — Трън | арена ранг | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ като стълба, но избери една от двете рангови стълби (025 срещу 110) |
| IV — Корона | арена ранг | пакет8/025 през пакет9/007 §9.3 | ЧЕРНОВА | ОДОБРИ като стълба, но избери една от двете рангови стълби (025 срещу 110) |
| Амара Копиеносната | арена шампион, портрет | пакет9/102 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Аристократът | арена шампион, арт (работно описание) | пакет9/032 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Аурелия, Шампионката | арена шампион, портрет | пакет9/102 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Берсеркът | арена шампион, арт (работно описание) | пакет9/032 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Бикоглавият верижник | арена шампион, арт (работно описание) | пакет9/032 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Брунор Червената брада | арена шампион, портрет | пакет9/102 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Варго Стария | арена шампион, портрет | пакет9/102 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Вълчият звероводец | арена шампион, арт (работно описание) | пакет9/032 ред 22 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Громак, „Стената" | арена шампион, портрет | пакет9/102 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Дамир Въртящия се | арена шампион, портрет | пакет9/102 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Доктор Велм | арена шампион, портрет | пакет9/102 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Дуелистката | арена шампион, арт (работно описание) | пакет9/032 ред 20 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Изолда Снежната | арена шампион, портрет | пакет9/102 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Изолда/Ysolde (виж регистър на ехото) |
| Каменният страж | арена шампион, арт (работно описание) | пакет9/032 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Кейн Едноокия | арена шампион, портрет | пакет9/102 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Леденият рицар | арена шампион, арт (работно описание) | пакет9/032 ред 24 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Лира Вейн, „Перото" | арена шампион, портрет | пакет9/102 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОТХВЪРЛИ като нов шампион — Лира Вейн вече е арена майстор в пакет8-116 (регистър §9.2); същият човек с нова роля или ново име-чернова, не втори носител |
| Лъвският гладиатор | арена шампион, арт (работно описание) | пакет9/032 ред 19 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Мълниевият шампион | арена шампион, арт (работно описание) | пакет9/032 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Некромантът | арена шампион, арт (работно описание) | пакет9/032 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Огненият аренен маг | арена шампион, арт (работно описание) | пакет9/032 ред 23 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Палачът | арена шампион, арт (работно описание) | пакет9/032 ред 21 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Пирея Искрата | арена шампион, портрет | пакет9/102 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ракша, „Звяра" | арена шампион, портрет | пакет9/102 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Севил, „Безликата" | арена шампион, портрет | пакет9/102 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Серена от Бялата кула | арена шампион, портрет | пакет9/102 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Слънчевият паладин | арена шампион, арт (работно описание) | пакет9/032 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Стрелкинята | арена шампион, арт (работно описание) | пакет9/032 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Сянковият убиец | арена шампион, арт (работно описание) | пакет9/032 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Талион Листопада | арена шампион, портрет | пакет9/102 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Хилда Щита | арена шампион, портрет | пакет9/102 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Хилда (виж регистър на ехото) |
| Чумният шампион | арена шампион, арт (работно описание) | пакет9/032 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — работно описание, не лично име; вържи клетката за именуван шампион от 070/102 или дай име-чернова |
| Old Man Hristo | арена шампион — ветеран шампион | пакет9/070 ред 76 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Hristo (виж регистър на ехото) |
| Boris the Relentless | арена шампион — шампион, чук | пакет9/070 ред 84 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Dimo Lastbell | арена шампион — шампион, финални боеве | пакет9/070 ред 93 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| Iliya the Singer | арена шампион — шампион, рапира | пакет9/070 ред 87 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Kamen the Silent | арена шампион — шампион, копиеносец | пакет9/070 ред 78 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Kamen (виж регистър на ехото) |
| Marko One-Eye | арена шампион — шампион, едноок | пакет9/070 ред 91 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Petko the Farmer | арена шампион — шампион, вила и сърп | пакет9/070 ред 89 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Petko (виж регистър на ехото) |
| Rado Twice-Fallen | арена шампион — шампион, върнал се два пъти | пакет9/070 ред 80 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Stoyan Scarface | арена шампион — шампион, два меча | пакет9/070 ред 82 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Vasko the Unbowed | арена шампион — шампион, тежък меч | пакет9/070 ред 74 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ana the Patient | арена шампион — шампионка, лък на арената | пакет9/070 ред 83 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Desa Laughing | арена шампион — шампионка, брадва | пакет9/070 ред 79 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Gergana Stonewall | арена шампион — шампионка, голям щит | пакет9/070 ред 86 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Lira Quickstep | арена шампион — шампионка, дуелистка | пакет9/070 ред 75 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mila the Merciful | арена шампион — шампионка, щит и боздуган | пакет9/070 ред 81 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Raina the Storm | арена шампион — шампионка, верижен боздуган | пакет9/070 ред 92 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Siyana the Bright | арена шампион — шампионка, светлинни ефекти | пакет9/070 ред 90 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Tsveta Nightowl | арена шампион — шампионка, нощни боеве | пакет9/070 ред 85 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Vera Coldheart | арена шампион — шампионка, ледени умения | пакет9/070 ред 88 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Vera (виж регистър на ехото) |
| Zora Ironhand | арена шампион — шампионка, борец | пакет9/070 ред 77 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Блатна светулка / Mire Wisp | вид пет | пакет8/031 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Mire Wisp е реален враг Act 1/2 |
| Бухал | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Вълче | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Гарван | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Гъбено същество | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Жаба | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Змия (зелена) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Каменен бръмбар / Stone Beetle | вид пет | пакет8/031 | ЧЕРНОВА | ОДОБРИ |
| Костенурка (мъхеста) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Котка (черна) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Кристален големче (син) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Леден заек (бял) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Лисица | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Огнен саламандър | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Паяк (голям, тъмен) | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Пепелен гарван / Ash Raven | вид пет | пакет8/031 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ash претоварен; Ravenwatch ехо |
| Прилеп | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Скелетно куче | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Таралеж | вид пет, арт етикет | пакет8/048 през пакет9/007 §10.3 | ЧЕРНОВА етикет | ОТХВЪРЛИ като име — вид/описание; ползвай само за сверка на ростера |
| Трънен пес / Thorn Hound | вид пет | пакет8/031 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Thorn + Hound (Briar Hound, Slag Hound, Magma Hound, Ash Hound bounty) |
| Arch-Mage Malrik | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица според одита; Arch-Mage е общ клас-етикет | ОДОБРИ — запази формата |
| Arch-Warden Korrath | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица според одита; Warden повторение, Korrath близо до Korvus | ОДОБРИ — запази формата |
| Ash Corsair | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Ash префиксът е Act 4 регистър, тук е бряг | ОДОБРИ — запази формата |
| Ash Revenant | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено †; Revenant повторение | ОДОБРИ — запази формата |
| Ashfall Revenant | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex Act 4; draft — not in the data | ОДОБРИ — запази формата |
| Ashkarath | враг/бос, Act 3 (по paket8-038; пакет7-010 казва Act 4 — разминаване); таен/финален бос, Act 3 по пакет8-038 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md; пакет8/038; пакет7/010 казва Act 4; пакет8/117 Act 4 | реално от данните според източника (не сверявано с repo тук); Act 4 финален бос в monsters.json bosses според одита; няма единица на act4-world, има lair според одита; име от данните според одитите, поставяне непотвърдено | ОДОБРИ името; АКТЪТ чака финално решение — тук следвам paket8-038 (Ashkarath Act 4, Vesperion Act 3) срещу пакет7-010/paket8-117; ОДОБРИ името; актът чака решение (тук Act 3 по 038) |
| Baron Vane | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица с това family според одита; Vane фамилията се среща при NPC чернови — връзка непотвърдена | ОДОБРИ — запази формата |
| Bramblefist Oakhulk | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; id bramblefist-oakhulk, 2 единици на картата според wiki доклада; пълно име не е потвърдено — формата тук е от id | ОДОБРИ — запази формата |
| Brine Revenant | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Revenant се повтаря в Act 4 чернови | ОДОБРИ — запази формата |
| Brinebound Acolyte | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | ЧЕРНОВА (изрично draft/измислено в източника); изрично draft name — not in the data в codex | ОДОБРИ — запази формата |
| Charred Herald | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex Act 4; draft — not in the data | ОДОБРИ — запази формата |
| Cinder Wraith | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex Act 4; draft — not in the data | ОДОБРИ — запази формата |
| Citadel Sentinel | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Sentinel се повтаря (Saltspire/Obsidian Sentinel) | ОДОБРИ — запази формата |
| Claw Viper | враг/бос, Act 1 (стар codex списък); враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md; пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); семейство съществува като Scale Viper, не е поставено в Act 1; в Act 2 лист е Claw Viper — две имена за едно id; реално от данните според източника (не сверявано с repo тук); дубъл име с Act 1 codex; данните казват Scale Viper според wiki доклада — избери едно | ПРЕИМЕНУВАЙ → Claw Viper → Scale Viper (името в данните според wiki доклада) (ЧЕРНОВА ЗА ОДОБРЕНИЕ); ПРЕИМЕНУВАЙ → Scale Viper (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Corsair Raider | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; близо до Sand Raider/Ash Corsair | ОДОБРИ — запази формата |
| Drowned Bell-Keeper | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Bell се повтаря (Frost Bell, Drowned Bell място) | ОДОБРИ — запази формата |
| Drowned Standard-Bearer | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | ЧЕРНОВА (изрично draft/измислено в източника); изрично draft name — not in the data в codex | ОДОБРИ — запази формата |
| Elder Juggernaut | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица според одита; Juggernaut е общ етикет, Elder се повтаря | ОДОБРИ — запази формата |
| Elder Thunderbough | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне според одита | ОДОБРИ — запази формата |
| Ember Overlord Vorak | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица според одита; Overlord общ етикет, Vorak близо до Valkor/Valgor | ОДОБРИ — запази формата |
| Ember Widow | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft; Widow повторение (Morvessa Silk Widow) | ОДОБРИ — запази формата |
| Ember Wraith | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено †; близо до Cinder Wraith (codex draft) — две Wraith чернови | ОДОБРИ — запази формата |
| Fallen Shaman | враг/бос, Act 1 (стар codex списък) | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md | реално от данните според източника (не сверявано с repo тук); id fallen-shaman, име Cinder Shaman; не е поставен в Act 1; бърка се с Cinder Warder (cinder-shaman) | ПРЕИМЕНУВАЙ → Fallen Shaman → Cinder Shaman (името в данните според wiki доклада) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Fetish Blowdart | враг/бос, Act 2 | пакет7/009 ← ivan-enemies-act2.md (MONSTER-BIOME-MATRIX + monsters.json според доклада) | реално от данните според източника (не сверявано с repo тук); codex го нарича Bog Dartblower; Fetish звучи извън света/остаряло — предложение Bog Dartblower | ПРЕИМЕНУВАЙ → Bog Dartblower (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Furnace Acolyte | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft; Acolyte повторение (Brinebound Acolyte) | ОДОБРИ — запази формата |
| Glassfire Serpent | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex Act 4; draft — not in the data | ОДОБРИ — запази формата |
| Gnoll | враг/бос, Act 1 (стар codex списък) | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md | реално от данните според източника (не сверявано с repo тук); няма семейство в monsters.json и не е поставен в Act 1 според wiki доклада; голото Gnoll звучи като чужда система | ОТХВЪРЛИ голото име / ПРЕИМЕНУВАЙ → Gnoll → Briar Gnoll / Hedge Gnoll (ЧЕРНОВА ЗА ОДОБРЕНИЕ); общо/чужд регистър, няма семейство/поставяне в Act 1 според източника |
| Gorgath, Harvester of Cinders | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне; близо до Gorrathul (Act 2 бос) на слух | ОДОБРИ — запази формата |
| Gorrathul | враг/бос, Act 2; бос Act 2, извън скалата според пакет8-038 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md; пакет8/038, пакет8/117, пакет7/009 | реално от данните според източника (не сверявано с repo тук); Act 2 финален бос в monsters.json bosses според boss одита; пълно заглавие/епитет липсва в използваните доклади; реален според одитите | ОДОБРИ — запази формата; ОДОБРИ името; ОТХВЪРЛИ подсказката в пакет8-117 за скрит противник около него, докато екипът не я одобри — 038 казва да не се подсказва, докато не е скалиран |
| Greater Mummy | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | реално от данните според източника (не сверявано с repo тук); реално семейство според листа; Greater е общ префикс, звучи като чужда система | ПРЕИМЕНУВАЙ → Greater Mummy → Crypt Mummy / Sunken Mummy (предложение; старото е от данните според листа) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Grok'tar | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); именувана единица, m01 objective според boss одита; id grok-tar в wiki доклада | ОДОБРИ — запази формата |
| Gull-Maw Scavenger | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | ЧЕРНОВА (изрично draft/измислено в източника); изрично draft name — not in the data в codex | ОДОБРИ — запази формата |
| Harbor Brute | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Brute се повтаря (Basalt Brute, Frosthorn Bruiser, Sootbound Brute) | ОДОБРИ — запази формата |
| Ignisweb, the Burning Matron | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне; Matron повторение; Ignis е латински корен извън регистъра | ОДОБРИ — запази формата |
| Imp | враг/бос, Act 1 (стар codex списък) | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md | реално от данните според източника (не сверявано с repo тук); няма семейство/поставяне в Act 1 според wiki доклада; голото Imp е общо | ОТХВЪРЛИ голото име / ПРЕИМЕНУВАЙ → Imp → Kiln Imp / Cinder Imp (ЧЕРНОВА ЗА ОДОБРЕНИЕ); общо/чужд регистър, няма семейство/поставяне в Act 1 според източника |
| Khepri, the Sunken Embalmer | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); Act 2 super-unique; Khepri е име от чужда митология — звучи извън света, предложение за обсъждане | ПРЕИМЕНУВАЙ → Khepri → Sefkhari, the Sunken Embalmer (предложение; старото е в дефиницията според одита) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Krag Ironhide | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); именувана единица, m09 objective според boss одита | ОДОБРИ — запази формата |
| Kragg, the Cinderforge Overseer | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне; Kragg близо до Krag Ironhide (Act 1) | ОДОБРИ — запази формата |
| Krazak, the Volt Stalker | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); поставена именувана единица без su objective според boss одита | ОДОБРИ — запази формата |
| Lady Selene | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; content бос без собствена единица според boss одита; Selene е и митологично име | ОДОБРИ — запази формата |
| Lava Leech | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft; Leech повторение (Bog Leech) | ОДОБРИ — запази формата |
| Lord Varakh, the Seal Keeper | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне според одита | ОДОБРИ — запази формата |
| Lord-Captain Korvus | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); content бос без единица според одита | ОДОБРИ — запази формата |
| Magma Hound | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено † в Act 4 листа; Hound повторение, Magma/Lava регистър | ОДОБРИ — запази формата |
| Malgath, Chanter of the Pyre | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); super-unique objective според boss одита; има и дублираща поставена единица | ОДОБРИ — запази формата |
| Matriarch Voss | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; content бос без собствена единица според boss одита; близо до Briar Matron/Spore Matron/Skara Matron — много Matron имена | ОДОБРИ — запази формата |
| Mordred the Ashen | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); именувана единица според boss одита; в codex само Mordred | ОДОБРИ — запази формата |
| Obsidian Sentinel | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft; Sentinel повторение | ОДОБРИ — запази формата |
| Obsidian Stalker | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено †; близо до Obsidian Sentinel (codex draft) | ОДОБРИ — запази формата |
| Pyre Cultist | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено †; близо до Cultist Warden | ОДОБРИ — запази формата |
| Pyre Moth | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft; Moth повторение (Rift Moth) | ОДОБРИ — запази формата |
| Saltspire Sentinel | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; статус: ivan-enemies-act3.md / ivan-balance-bosses-audit.md | ЧЕРНОВА (изрично draft/измислено в източника); изрично draft name — not in the data в codex | ОДОБРИ — запази формата |
| Seawall Archer | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; Archer е клас, не чудовище — звучи като NPC/наемник | ПРЕИМЕНУВАЙ → Seawall Archer → Seawall Crossbowman е пак клас; по-добре Brine Archer като враг-чернова или отпада (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| Siege Commander Velen | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); именувана единица според boss одита; в codex само Velen | ОДОБРИ — запази формата |
| Skara, Matron of Frostquills | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); поставена именувана единица без su objective според boss одита | ОДОБРИ — запази формата |
| Skeleton | враг/бос, Act 1 (стар codex списък) | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md | реално от данните според източника (не сверявано с repo тук); няма семейство/поставяне в Act 1 според wiki доклада | ОТХВЪРЛИ голото име / ПРЕИМЕНУВАЙ → Skeleton → Ossuary Skeleton (ЧЕРНОВА ЗА ОДОБРЕНИЕ); общо/чужд регистър, няма семейство/поставяне в Act 1 според източника |
| Slag Golem | враг/бос, Act 4 | пакет7/010 ← ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено †; Golem е общ/чужд етикет | ОДОБРИ — запази формата |
| Slag Hound | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex draft — not in the data; Hound повторение (Briar Hound) | ОДОБРИ — запази формата |
| Sootbound Brute | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-codex-act2-4-expanded.md; ivan-enemies-act4.md | ЧЕРНОВА (изрично draft/измислено в източника); codex Act 4; draft — not in the data | ОДОБРИ — запази формата |
| Ssorath, the Venom Patriarch | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); Act 2 super-unique с objective според boss одита | ОДОБРИ — запази формата |
| Tarn | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md | име от доклад/данни според източника, поставяне/статус непотвърден; codex named threat; само едно име, роля/данни неизвестно | ПРЕИМЕНУВАЙ → Tarn the Ford-Bound (предложение за разграничение; старото е само Tarn) (ЧЕРНОВА ЗА ОДОБРЕНИЕ) |
| The Briar Matron | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md | реално от данните според източника (не сверявано с repo тук); codex named threat; поставяне/данни не са потвърдени в използваните доклади | ОДОБРИ — запази формата |
| The Ford Warden | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md | реално от данните според източника (не сверявано с repo тук); codex named threat; не бъркай с Cultist Warden/Cinder Warder — три Warden имена в Act 1 | ОДОБРИ — запази формата |
| Thornmaw the Ironroot | враг/бос, Act 1 | пакет7/009 ← thornvael-paket6/ivan-wiki-enemies-act1.md; thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); super-unique objective според boss одита; има и дублираща поставена единица — име-дубъл в същия акт | ОДОБРИ — запази формата |
| Tide Warden | враг/бос, Act 3 | пакет7/010 ← ivan-enemies-act3.md | ЧЕРНОВА (изрично draft/измислено в източника); измислено в Act 3 листа; още едно Warden име | ОДОБРИ — запази формата |
| Valgor, the Shattered Warden | враг/бос, Act 4 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне; Warden повторение | ОДОБРИ — запази формата |
| Valkor, the Rimewing | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без поставяне според одита | ОДОБРИ — запази формата |
| Vekor, the Arc Carapace | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); Act 2 super-unique с objective според boss одита | ОДОБРИ — запази формата |
| Vesperion | враг/бос, Act 4 (по paket8-038; пакет7-010 казва Act 3 — разминаване); таен/финален бос, Act 4 по пакет8-038 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md; пакет8/038; пакет7/010 казва Act 3; пакет8/117 Act 3 | реално от данните според източника (не сверявано с repo тук); Act 3 финален бос в monsters.json bosses според boss одита; няма единица на act3-world, има lair поставяне според одита; име от данните според одитите, поставяне непотвърдено | ОДОБРИ името; АКТЪТ чака финално решение — тук следвам paket8-038 (Ashkarath Act 4, Vesperion Act 3) срещу пакет7-010/paket8-117; ОДОБРИ името; актът чака решение (тук Act 4 по 038) |
| Zara, the Crimson Prowler | враг/бос, Act 2 | пакет7/009 ← thornvael-paket6/ivan-balance-bosses-audit.md | реално от данните според източника (не сверявано с repo тук); Act 2 super-unique с objective според boss одита | ОДОБРИ — запази формата |
| Zombie | враг/бос, Act 1 (стар codex списък) | пакет7/009 ← thornvael-paket6/ivan-codex-act1-full.md; разминаване: thornvael-paket6/ivan-wiki-enemies-act1.md | реално от данните според източника (не сверявано с repo тук); няма семейство/поставяне в Act 1 според wiki доклада; Zombie звучи модерно извън регистъра | ОТХВЪРЛИ голото име / ПРЕИМЕНУВАЙ → Zombie → Fen Zombie / Peat Zombie (ЧЕРНОВА ЗА ОДОБРЕНИЕ); общо/чужд регистър, няма семейство/поставяне в Act 1 според източника |
| Zulmar, High Hexer of the Mire | враг/бос, Act 3 | пакет7/010 ← thornvael-paket6/ivan-balance-bosses-audit.md | име от доклад/данни според източника, поставяне/статус непотвърден; super-unique дефиниция без objective/единица по кампанията според boss одита | ОДОБРИ — запази формата |
| Ashdeep | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Bellrow | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Boglanding | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Bone Flats | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Bramble Hollow | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Brinecourt | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Caldera Pit | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Chainharbor | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Char Village | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Cinderforge | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Corsair Steps | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Cracked Wells | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Dryfen | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Dunewells | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Emberfall | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Furnacegate | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Greybridge | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Gullsteps | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Lantern Landing | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Millstead | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Mirehollow | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Pyrehollow | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Ravenford | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Reedcauseway | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Saltflats | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Seawall Docks | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Siltmarsh | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Sootrest | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Thornrow | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Tidequay | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Tollcrossing | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| Wetmarket | генераторно селище, пример | пакет7/096 през пакет9/007 §13 | ЧЕРНОВА пул | ОДОБРИ като генераторен пул; генераторът да не ражда дубли на потвърдените места |
| The Saltless | каравана — безсолна каравана | пакет9/070 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Stormpay Caravan | каравана — бурна каравана | пакет9/070 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Widow's Road | каравана — вдовишки път | пакет9/070 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Ninth Wagon | каравана — девета каруца | пакет9/070 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Long Ledger Train | каравана — дълга счетоводна колона | пакет9/070 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ledger (виж регистър на ехото) |
| Granary Road Caravan | каравана — житна каравана | пакет9/070 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Green Toll | каравана — зелен данък | пакет9/070 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Winterglass Caravan | каравана — зимна стъклена каравана | пакет9/070 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Clear Road Caravan | каравана — каравана по чистия път | пакет9/070 ред 43 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Bookbinders' Train | каравана — книговезка колона | пакет9/070 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mule-and-Mirror Company | каравана — компания „Муле и огледало“ | пакет9/070 ред 41 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Blackfeather Courier Train | каравана — куриерска колона | пакет9/070 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Honeycomb Road Company | каравана — медена пътна компания | пакет9/070 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Copper Bell Caravan | каравана — медна каравана | пакет9/070 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| Ironshod Caravan | каравана — подкована каравана | пакет9/070 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Pilgrim's Toll Caravan | каравана — поклонническа каравана | пакет9/070 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Last Ferry Caravan | каравана — последен ферибот | пакет9/070 ред 42 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Candlewick Caravan | каравана — свещарска каравана | пакет9/070 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Saltroad Covenant | каравана — солна каравана | пакет9/070 ред 24 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Quiet Wheels | каравана — тихи колела | пакет9/070 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Clerk-Collector Ansel | колектор | пакет8/069 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ansel/Anselm ехо с Bowl-Beggar Ansel и Brother Anselm Quire |
| Collector Brask | колектор | пакет8/069 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Brask е и Hulda Brask |
| Collector Harrow | колектор | пакет8/069 | ЧЕРНОВА | ОДОБРИ като прякор |
| Collector Ilya | колектор | пакет8/069 (×2) | ЧЕРНОВА | ОДОБРИ; Ilya е и Corporal Ilya Venn |
| Collector Lady Fen | колектор | пакет8/069 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Fen повтарящ се (Old Fen, Dario Fen, Мира Фен) |
| Collector Liss | колектор | пакет8/069 (×2) | ЧЕРНОВА | ОДОБРИ като прякор |
| Collector Marr | колектор | пакет8/069 (×2) | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Marr е и Hulda Marr, Ysolde Marr |
| Collector Mother Quill | колектор | пакет8/069 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Quill е и Marta Quill, Henric Quill, Quill Fiend |
| Collector Old Bren | колектор | пакет8/069 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Bren е NPC от куест текстове |
| Collector Rook | колектор | пакет8/069 (×2) | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Rook повтарящ се |
| Collector Sable | колектор | пакет8/069 (×2) | ЧЕРНОВА | ОДОБРИ като прякор, ако списъкът 069 важи |
| Collector Tomas | колектор | пакет8/069 | ЧЕРНОВА | ОДОБРИ |
| Collector Vane | колектор | пакет8/069 (×2 диалога) | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Vane претоварен (Silas/Edda/Mira/Baron Vane) |
| Unsigned Collector | колектор (писмо) | пакет8/069 | ЧЕРНОВА | ОДОБРИ като устройство (безименен), не като личност |
| Bramble | компаньон, thorn-fox | пакет8/075 | ЧЕРНОВА | ОДОБРИ; Bramble е и генераторен корен (пакет8-110) |
| Brine | компаньон, harbour cat | пакет8/075 | ЧЕРНОВА | ОДОБРИ; Brine е и Brinebound/Brine Revenant/Brinecourt |
| Fenlight | компаньон, marsh frog | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Gravel | компаньон, quarry dog | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Hollow | компаньон, owl | пакет8/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Hollow претоварен |
| Ironjaw | компаньон, mule | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Last Bell | компаньон, donkey | пакет8/075 | ЧЕРНОВА | ОДОБРИ; Bell повтарящ се, образът е силен |
| Moss | компаньон, tortoise | пакет8/075 | ЧЕРНОВА | ОДОБРИ; Moss е и генераторен пример |
| Old Cinder | компаньон, raven | пакет8/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Cinder претоварен (Cinderling/Warder/Shaman/Horn/Wraith) |
| Palewick | компаньон, lantern-moth | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Patch | компаньон, farm dog | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Sister Nettle | компаньон, goat | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Stoneheart | компаньон, pony | пакет8/075 | ЧЕРНОВА | ОДОБРИ; Stone повтарящ се, но тук е лично име |
| Tallow | компаньон, badger | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Umbra | компаньон, ferret | пакет8/075 | ЧЕРНОВА | ОДОБРИ |
| Vesper | компаньон, dusk bat | пакет8/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — ехо с Vesperion бос |
| Ash-Dyed Mourning Sash | крафтинг рецепта | пакет9/056 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ash (виж регистър на ехото) |
| Beast-Tracker Leggings | крафтинг рецепта | пакет9/056 ред 24 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bitter-Gall Hunter's Draught Flask | крафтинг рецепта | пакет9/056 ред 66 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bitumen-Sealed War Lantern | крафтинг рецепта | пакет9/056 ред 50 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bog-Iron Marsh Blade | крафтинг рецепта | пакет9/056 ред 42 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bog-Moss Poultice Wrap | крафтинг рецепта | пакет9/056 ред 65 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bone-Plate Grave Guard Cuirass | крафтинг рецепта | пакет9/056 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Caldera Ash War Paint | крафтинг рецепта | пакет9/056 ред 59 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ash (виж регистър на ехото) |
| Caldera Ember-Core Greatsword | крафтинг рецепта | пакет9/056 ред 55 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| Charred-Birch Signal Torch | крафтинг рецепта | пакет9/056 ред 69 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Copper-Filings Lightning Rod | крафтинг рецепта | пакет9/056 ред 49 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Crypt-Dust Chalk of Warding | крафтинг рецепта | пакет9/056 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ember-Core Forge Bellows | крафтинг рецепта | пакет9/056 ред 57 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell, Ember (виж регистър на ехото) |
| Ember-Sealed Relic Coffer | крафтинг рецепта | пакет9/056 ред 60 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| Fen-Herb Smoke Bundle | крафтинг рецепта | пакет9/056 ред 70 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Fen (виж регистър на ехото) |
| Fen-Stalker Soft Boots | крафтинг рецепта | пакет9/056 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Fen (виж регистър на ехото) |
| Fenhide Trail Jerkin | крафтинг рецепта | пакет9/056 ред 21 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Fen (виж регистър на ехото) |
| Galvanic Ether Ampoule Case | крафтинг рецепта | пакет9/056 ред 68 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Grave-Linen Field Dressing | крафтинг рецепта | пакет9/056 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Harbor-Steel Boarding Axe | крафтинг рецепта | пакет9/056 ред 43 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Herb-Stuffed Travel Pillow | крафтинг рецепта | пакет9/056 ред 72 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ironroot-Banded Tower Shield | крафтинг рецепта | пакет9/056 ред 48 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Leyline-Spark Elixir Phial | крафтинг рецепта | пакет9/056 ред 67 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Meteoric Slag War Hammer | крафтинг рецепта | пакет9/056 ред 45 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mortuary Linen War Wrap | крафтинг рецепта | пакет9/056 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ossuary Ash Incense Censer | крафтинг рецепта | пакет9/056 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ash (виж регистър на ехото) |
| Oxhide Porter Harness | крафтинг рецепта | пакет9/056 ред 23 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Reliquary Fingerbone Charm | крафтинг рецепта | пакет9/056 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Salt-Tempered Harbor Falchion | крафтинг рецепта | пакет9/056 ред 47 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Sinew-Bound War Bow | крафтинг рецепта | пакет9/056 ред 22 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Sinew-Laced Shield Rim | крафтинг рецепта | пакет9/056 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Star-Iron Oathkeeper Sword | крафтинг рецепта | пакет9/056 ред 44 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Tallied-Bone Ledger Pointer | крафтинг рецепта | пакет9/056 ред 71 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ledger (виж регистър на ехото) |
| Tempered Flux Smith's Paste | крафтинг рецепта | пакет9/056 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Tusk-Button Hunting Coat | крафтинг рецепта | пакет9/056 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Void-Glass Assassin's Stiletto | крафтинг рецепта | пакет9/056 ред 56 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Void-Glass Farseeing Lens | крафтинг рецепта | пакет9/056 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Warden's Gatehouse Spearhead | крафтинг рецепта | пакет9/056 ред 46 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Warden (виж регистър на ехото) |
| Whetstone-True Dueling Knife | крафтинг рецепта | пакет9/056 ред 51 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Wolf-Grey Hooded Mantle | крафтинг рецепта | пакет9/056 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Веспер (трансмог) | награда от Vesperion | пакет8/038 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — трето Vesper име (пет Vesper, бос Vesperion, трансмог Веспер) |
| Casper Lint | наемник Archer | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ; Casper е и Casper Grave (пакет7-073) |
| Dario Fen | наемник Archer | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Fen е и Old Fen, Lady Fen, Мира Фен |
| Hester Vale | наемник Archer | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Joren Pike | наемник Archer | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Joren е и Keeper Joren Ash |
| Odo Fenwick | наемник Archer | ivan-mercenaries.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Fenwick е и NPC от куест текстове и звучи като място |
| Pella Rusk | наемник Archer | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ |
| Tam Wick | наемник Archer | ivan-mercenaries.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Tam ×4 |
| Tammas Reed | наемник Archer | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Tam/Tammas ехо с Jovial Tam/Tam Rook/Tam Wick |
| Tamsin Holt | наемник Archer | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Holt ×3 (Maren/Varga/Tamsin) |
| Yasmin Rook | наемник Archer | пакет7/073 | ЧЕРНОВА | ОДОБРИ със същата уговорка за регистъра; Rook повтарящ се |
| Aila Frost | наемник Archer (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Rurik Dane | наемник Archer (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ със уговорка за регистъра |
| Aldous Pine | наемник Mage | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Aldous е NPC от куест текстове |
| Elowen Hart | наемник Mage | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Hart ×2 (Sella Hart) |
| Hulda Brask | наемник Mage | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ; Hulda е и Hulda Marr NPC; Brask е и Collector Brask |
| Lyra Thorn | наемник Mage | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Thorn корен претоварен; Lyra е и Лира Вейн арена майстор |
| Marta Quill | наемник Mage | ivan-mercenaries.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ — четвърта Marta |
| Ren Ishii | наемник Mage | пакет7/073 | ЧЕРНОВА | ОДОБРИ със същата уговорка за регистъра |
| Ysolde Marr | наемник Mage | ivan-mercenaries.md | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ysolde ×3 (Penn, Renn, Marr) + Mother Ysolde (пакет7-073); Marr е и Collector Marr (пакет8-069) |
| Zaid Corin | наемник Mage | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Jabari Cole | наемник Mage (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ със уговорка за регистъра |
| Nia Adeyemi | наемник Mage (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ със уговорка за регистъра |
| Casper Grave | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Casper ×2 |
| Emric Hollow | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Hollow претоварен |
| Malachai Sorn | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Morwen Ash | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ash претоварен; Morwen/Morvessa/Morgana ехо |
| Mother Ysolde | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ysolde ×4 |
| Odile Fenn | наемник Necromancer; наемник Mage | ivan-mercenaries.md; пакет7/073 | ЧЕРНОВА | ОДОБРИ; същото име е Mage в пакет7-073 — един човек или дубъл, реши; ОДОБРИ само ако е същият човек като ранната Odile Fenn; иначе дубъл |
| Rook Sallow | наемник Necromancer | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ; Rook е и Tam Rook, Yasmin Rook, Collector Rook — фамилията се повтаря много |
| Sella Marrow | наемник Necromancer | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ; Sella е и NPC Sella Hart — разграничи |
| Vera Moroz | наемник Necromancer | пакет7/073 | ЧЕРНОВА | ОДОБРИ със същата уговорка; Moroz/Morwen/Morvessa ехо |
| Ezekiel Crowe | наемник Necromancer (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Ezekiel е библейско име — регистър решение |
| Selma Night | наемник Necromancer (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Selma/Selene ехо |
| Bram Tolliver | наемник Warrior | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ |
| Brynna Stone | наемник Warrior | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Stone ×2 (Berric Stone) |
| Dunstan Hale | наемник Warrior | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ |
| Fenwick's Nephew | наемник Warrior | ivan-mercenaries.md | ЧЕРНОВА | ОТХВЪРЛИ като име — това е описание, не име; дай лично име-чернова |
| Finn Alder | наемник Warrior | пакет7/073 | ЧЕРНОВА | ОДОБРИ; Finn е и Фин Ларк арена майстор |
| Haldor Reeve | наемник Warrior | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Henric Voss | наемник Warrior | ivan-mercenaries.md | ЧЕРНОВА | ОДОБРИ; Voss е и Matriarch Voss — връзка само ако е нарочна |
| Ingrid Halvorsen | наемник Warrior | пакет7/073 | ЧЕРНОВА | ОДОБРИ със същата уговорка за регистъра |
| Kofi Mensah | наемник Warrior | пакет7/073 | ЧЕРНОВА | ОДОБРИ, ако регистърът допуска имена извън английския/славянския пласт — чака решение за регистъра |
| Mira Vane | наемник Warrior | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Vane претоварен (Silas/Edda/Baron Vane); Mira е и Мира Фен колектор |
| Barin Kett | наемник Warrior (доп.) | пакет7/073 | ЧЕРНОВА | ОДОБРИ |
| Freya Lind | наемник Warrior (доп.) | пакет7/073 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Freya е име от чужда митология, извън регистъра (както Khepri/Selene) |
| Anvil — iron-beaked woodpecker *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 136 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ashpaw — wolf pup | пет/компаньон | пакет9/059 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ash (виж регистър на ехото) |
| Brambleback — boar piglet *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 148 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Briarstep — thorn-fox | пет/компаньон | пакет9/059 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Briar, Thorn (виж регистър на ехото) |
| Cap — mushroom creature | пет/компаньон | пакет9/059 ред 100 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Cinderquill — raven | пет/компаньон | пакет9/059 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Cinder, Quill (виж регистър на ехото) |
| Emberkin — fire salamander | пет/компаньон | пакет9/059 ред 112 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| Fenwick — marsh frog | пет/компаньон | пакет9/059 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Fen, Fenwick (виж регистър на ехото) |
| Little Bastion — blue crystal golemling | пет/компаньон | пакет9/059 ред 106 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Lumen — glow-worm jar spirit *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 142 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mireille — white stoat *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 160 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Mire (виж регистър на ехото) |
| Old Anchor — hermit crab in a kettle *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 166 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Old Mossback — moss-shelled river tortoise | пет/компаньон | пакет9/059 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Prickle — hedgehog | пет/компаньон | пакет9/059 ред 82 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Quill — porcupine *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 154 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Quill (виж регистър на ехото) |
| Rattle — skeleton dog | пет/компаньон | пакет9/059 ред 124 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Snowstep — white ice hare | пет/компаньон | пакет9/059 ред 118 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Soot — black cat | пет/компаньон | пакет9/059 ред 76 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Tern — river otter *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 130 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Thistledown — dandelion sprite *(new species, no art yet)* | пет/компаньон | пакет9/059 ред 172 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Two-Note — small owl | пет/компаньон | пакет9/059 ред 46 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Verdigris — green snake | пет/компаньон | пакет9/059 ред 88 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Vesperwing — dusk bat | пет/компаньон | пакет9/059 ред 70 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Vesper (виж регистър на ехото) |
| Widow Loom — large dark spider | пет/компаньон | пакет9/059 ред 94 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Верен спътник" | постижение, икона (BG име) | пакет9/101 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Две знамена" | постижение, икона (BG име) | пакет9/101 ред 27 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Зелената отвара" | постижение, икона (BG име) | пакет9/101 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Клетва на наемника" | постижение, икона (BG име) | пакет9/101 ред 26 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Лаврите на арената" | постижение, икона (BG име) | пакет9/101 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Ново лице" | постижение, икона (BG име) | пакет9/101 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „От пепелта отново" | постижение, икона (BG име) | пакет9/101 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Пепел (виж регистър на ехото) |
| „Първата искра" | постижение, икона (BG име) | пакет9/101 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Първи улов" | постижение, икона (BG име) | пакет9/101 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Първият дълг" | постижение, икона (BG име) | пакет9/101 ред 25 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Пътят на кервана" | постижение, икона (BG име) | пакет9/101 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Собствен покрив" | постижение, икона (BG име) | пакет9/101 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Събудена руна" | постижение, икона (BG име) | пакет9/101 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Трънено сърце" | постижение, икона (BG име) | пакет9/101 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Трън (виж регистър на ехото) |
| „Цената на главата" | постижение, икона (BG име) | пакет9/101 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| „Четири сезона" | постижение, икона (BG име) | пакет9/101 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Cook's Ledger | постижение (EN име; BG име в източника) | пакет9/114 ред 98 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ledger (виж регистър на ехото) |
| A Door of Your Own | постижение (EN име; BG име в източника) | пакет9/114 ред 101 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Mark, Kept | постижение (EN име; BG име в източника) | пакет9/114 ред 107 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Name in Every Camp | постижение (EN име; BG име в източника) | пакет9/114 ред 88 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Rumour, Answered | постижение (EN име; BG име в източника) | пакет9/114 ред 117 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Secret at a Run | постижение (EN име; BG име в източника) | пакет9/114 ред 65 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| A Word Set in Steel | постижение (EN име; BG име в източника) | пакет9/114 ред 95 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Alone Against the Seed | постижение (EN име; BG име в източника) | пакет9/114 ред 59 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Alone Against the Thorn | постижение (EN име; BG име в източника) | пакет9/114 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Thorn (виж регистър на ехото) |
| Alone in the Dark | постижение (EN име; BG име в източника) | пакет9/114 ред 54 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Alone, Again | постижение (EN име; BG име в източника) | пакет9/114 ред 56 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Archivist of Seeds | постижение (EN име; BG име в източника) | пакет9/114 ред 75 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Before Dark Falls | постижение (EN име; BG име в източника) | пакет9/114 ред 60 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Champion of the Thorns | постижение (EN име; BG име в източника) | пакет9/114 ред 92 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Thorn (виж регистър на ехото) |
| Clean Hands, Long Road | постижение (EN име; BG име в източника) | пакет9/114 ред 108 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Collector of Faces | постижение (EN име; BG име в източника) | пакет9/114 ред 106 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Earned, Not Hired | постижение (EN име; BG име в източника) | пакет9/114 ред 85 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Fifty Metres of Fear | постижение (EN име; BG име в източника) | пакет9/114 ред 49 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| First Blood in the Sand | постижение (EN име; BG име в източника) | пакет9/114 ред 91 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| First Blood, Last | постижение (EN име; BG име в източника) | пакет9/114 ред 44 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| First Seed | постижение (EN име; BG име в източника) | пакет9/114 ред 68 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Four Weathers | постижение (EN име; BG име в източника) | пакет9/114 ред 109 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Full Inscription | постижение (EN име; BG име в източника) | пакет9/114 ред 96 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Hunt What Carries It | постижение (EN име; BG име в източника) | пакет9/114 ред 122 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Light Feet | постижение (EN име; BG име в източника) | пакет9/114 ред 63 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Made, Not Bought | постижение (EN име; BG име в източника) | пакет9/114 ред 93 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Market After Dark | постижение (EN име; BG име в източника) | пакет9/114 ред 112 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mercy on the Road | постижение (EN име; BG име в източника) | пакет9/114 ред 116 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| New Seed, New Circle | постижение (EN име; BG име в източника) | пакет9/114 ред 73 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Accidents | постижение (EN име; BG име в източника) | пакет9/114 ред 66 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No One Left Behind | постижение (EN име; BG име в източника) | пакет9/114 ред 46 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Reward Unclaimed | постижение (EN име; BG име в източника) | пакет9/114 ред 90 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Second Skin | постижение (EN име; BG име в източника) | пакет9/114 ред 51 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Shoulder | постижение (EN име; BG име в източника) | пакет9/114 ред 55 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| No Stops | постижение (EN име; BG име в източника) | пакет9/114 ред 62 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Not Alone Anymore | постижение (EN име; BG име в източника) | пакет9/114 ред 103 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Off Every Map | постижение (EN име; BG име в източника) | пакет9/114 ред 118 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Old Friends | постижение (EN име; BG име в източника) | пакет9/114 ред 104 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| One Voice | постижение (EN име; BG име в източника) | пакет9/114 ред 53 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Paid in Full | постижение (EN име; BG име в източника) | пакет9/114 ред 83 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Personal Record | постижение (EN име; BG име в източника) | пакет9/114 ред 67 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Poster Child | постижение (EN име; BG име в източника) | пакет9/114 ред 89 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Quiet Ambush | постижение (EN име; BG име в източника) | пакет9/114 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Safe Passage | постижение (EN име; BG име в източника) | пакет9/114 ред 113 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Same Seed, Same Road | постижение (EN име; BG име в източника) | пакет9/114 ред 69 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Second Circle, Faster | постижение (EN име; BG име в източника) | пакет9/114 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Second Circle, Same Edge | постижение (EN име; BG име в източника) | пакет9/114 ред 47 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Seed and Death | постижение (EN име; BG име в източника) | пакет9/114 ред 74 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Seed in the Second Circle | постижение (EN име; BG име в източника) | пакет9/114 ред 72 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Seed of the Secret | постижение (EN име; BG име в източника) | пакет9/114 ред 70 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Sharper Terms | постижение (EN име; BG име в източника) | пакет9/114 ред 120 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Blank Page | постижение (EN име; BG име в източника) | пакет9/114 ред 84 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Bravest Thing | постижение (EN име; BG име в източника) | пакет9/114 ред 99 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Difference | постижение (EN име; BG име в източника) | пакет9/114 ред 97 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Forge Remembers | постижение (EN име; BG име в източника) | пакет9/114 ред 94 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| The Killer's Name | постижение (EN име; BG име в източника) | пакет9/114 ред 50 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Look You Earned | постижение (EN име; BG име в източника) | пакет9/114 ред 105 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Map Moves | постижение (EN име; BG име в източника) | пакет9/114 ред 87 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Road Deals | постижение (EN име; BG име в източника) | пакет9/114 ред 115 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Road Provides, Twice | постижение (EN име; BG име в източника) | пакет9/114 ред 114 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Second Reading | постижение (EN име; BG име в източника) | пакет9/114 ред 119 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Secret Does Not Forgive | постижение (EN име; BG име в източника) | пакет9/114 ред 48 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Whole Map in One Breath | постижение (EN име; BG име в източника) | пакет9/114 ред 61 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Whole Path | постижение (EN име; BG име в източника) | пакет9/114 ред 45 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Thirteen, Alone | постижение (EN име; BG име в източника) | пакет9/114 ред 57 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Through the Fire | постижение (EN име; BG име в източника) | пакет9/114 ред 86 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Trophy Wall | постижение (EN име; BG име в източника) | пакет9/114 ред 102 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Two Seeds | постижение (EN име; BG име в източника) | пакет9/114 ред 71 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ugly Fragments | постижение (EN име; BG име в източника) | пакет9/114 ред 121 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| What Hunts at Night | постижение (EN име; BG име в източника) | пакет9/114 ред 111 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| What the Road Provides | постижение (EN име; BG име в източника) | пакет9/114 ред 100 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Winter's Price | постижение (EN име; BG име в източника) | пакет9/114 ред 110 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Ashes Returning | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Buried Rivers | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Cold Iron Oaths | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Draught | руна | пакет9/057 ред 31 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Ember | руна | пакет9/057 ред 25 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| Rune of Embers Kept | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Ending Well | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Flux | руна | пакет9/057 ред 43 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Gale | руна | пакет9/057 ред 30 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Iron | руна | пакет9/057 ред 23 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Lien | руна | пакет9/057 ред 36 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Names Withheld | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Oath | руна | пакет9/057 ред 41 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Order | руна | пакет9/057 ред 37 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Salt and Doorways | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Scars Counted | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Silt | руна | пакет9/057 ред 29 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Slag | руна | пакет9/057 ред 24 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Tally | руна | пакет9/057 ред 35 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Teeth in the Dark | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Borrowed Name | руна | пакет9/057 ред 55 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Broken Chain | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Broken Hour | руна | пакет9/057 ред 60 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Cold Hearth | руна | пакет9/057 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Deep Ford | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Ember Tithe | руна | пакет9/057 ред 63 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ember (виж регистър на ехото) |
| Rune of the Far Watch | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Fen Lantern | руна | пакет9/057 ред 65 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Fen (виж регистър на ехото) |
| Rune of the Final Entry | руна | пакет9/057 ред 68 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Held Breath | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Iron Harvest | руна | пакет9/057 ред 56 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Last Candle | руна | пакет9/057 ред 57 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Last Lantern | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Ledger's Margin | руна | пакет9/057 ред 51 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Ledger (виж регистър на ехото) |
| Rune of the Listening Stone | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Mended Banner | руна | пакет9/057 ред 50 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Narrow Gate | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Oathbound Shield | руна | пакет9/057 ред 66 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Patient Root | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Quiet Anvil | руна | пакет9/057 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Quiet Bell | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Returning Tide | руна | пакет9/057 ред 67 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Salt Circle | руна | пакет9/057 ред 59 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Stone Confession | руна | пакет9/057 ред 62 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Sunken Bell | руна | пакет9/057 ред 54 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| Rune of the Thorn Tithe | руна | пакет9/057 ред 53 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Thorn (виж регистър на ехото) |
| Rune of the Tolling Ford | руна | пакет9/057 ред 49 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Wandering Road | руна | пакет9/057 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of the Winter Hearth | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of the Wolf's Share | руна | пакет9/057 ред 61 | ЧЕРНОВА ЗА ОДОБРЕНИЕ (разширение) | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rune of Thorn and Thread | руна, flavor име | пакет8/074 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като flavor/легендно име, не като трети каноничен сет |
| Rune of Ward | руна | пакет9/057 ред 42 | от данните според пакет8-027 (id/име); ефектът ЧЕРНОВА | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Буря | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Горящо сърце | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Жар | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Звезда | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Змия | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Капка отрова | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Корен на земята | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Лавов диамант | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Леден зъб | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Мълния | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Око на сянката | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Планина | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Полумесец | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Слънце | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Снежинка | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| Трънен венец | руна, BG име на глиф | пакет8/044 през пакет9/007 §11 | ЧЕРНОВА | ОДОБРИ като BG име на глиф, ако 16-те арт руни са отделен сет от 12-те в данните |
| ash (Ember) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| crown (Order) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| flux (Flux) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| gale (Gale) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| kor (Iron) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| lien (Lien) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| oath (Oath) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| silt (Silt) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| slag (Slag) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| tal (Tally) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| ven (Draught) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| ward (Ward) | руна id/значение | пакет8/027 през пакет9/007 §11 | id от данните според източника; значение ЧЕРНОВА | ОДОБРИ id-то; значенията ash/ward — ПРЕИМЕНУВАЙ в UI (претоварени корени) |
| Коренова крипта | скрита зона Act 1 | пакет8/038 | ЧЕРНОВА | ОДОБРИ като име на зона-чернова |
| Потънала камбанария | скрита зона Act 2 | пакет8/038 | ЧЕРНОВА | ОДОБРИ като име на зона-чернова; Bell ехо приемливо |
| A Wedding Needs a Witness | случайна среща, заглавие | пакет9/060 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| An Ending, Wanted | случайна среща, заглавие | пакет9/060 ред 166 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Choir Practice in the Ruin | случайна среща, заглавие | пакет9/060 ред 220 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Counting Sheep, One Extra | случайна среща, заглавие | пакет9/060 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Fishing the Dry Lake | случайна среща, заглавие | пакет9/060 ред 190 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Fragile Cargo | случайна среща, заглавие | пакет9/060 ред 142 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ice in Summer | случайна среща, заглавие | пакет9/060 ред 106 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| One Pallbearer Short | случайна среща, заглавие | пакет9/060 ред 46 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Seconds Wanted | случайна среща, заглавие | пакет9/060 ред 82 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Snail Racing | случайна среща, заглавие | пакет9/060 ред 250 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Apprentice in the Hay | случайна среща, заглавие | пакет9/060 ред 172 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Bitter Tea Ceremony | случайна среща, заглавие | пакет9/060 ред 208 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Census Taker | случайна среща, заглавие | пакет9/060 ред 88 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Chimney Sweep | случайна среща, заглавие | пакет9/060 ред 130 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Cracked Bell | случайна среща, заглавие | пакет9/060 ред 112 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| The Dowser | случайна среща, заглавие | пакет9/060 ред 262 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Eclipse Seller | случайна среща, заглавие | пакет9/060 ред 148 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Falcon's Wrong Letter | случайна среща, заглавие | пакет9/060 ред 100 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Goat on the Ledge | случайна среща, заглавие | пакет9/060 ред 244 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Gravedigger's Measure | случайна среща, заглавие | пакет9/060 ред 178 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Gravedigger (виж регистър на ехото) |
| The Haunted Scarecrow | случайна среща, заглавие | пакет9/060 ред 118 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Inland Lighthouse | случайна среща, заглавие | пакет9/060 ред 184 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Invisible Ink Seller | случайна среща, заглавие | пакет9/060 ред 232 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Lamp-Lighter at Dawn | случайна среща, заглавие | пакет9/060 ред 268 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Lamp-Lighter (виж регистър на ехото) |
| The Leech Collector | случайна среща, заглавие | пакет9/060 ред 136 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Locksmith Without Keys | случайна среща, заглавие | пакет9/060 ред 226 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Map-Eraser | случайна среща, заглавие | пакет9/060 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Miller's Singing Stone | случайна среща, заглавие | пакет9/060 ред 70 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Mirror Seller | случайна среща, заглавие | пакет9/060 ред 214 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Money-Changer's Scales | случайна среща, заглавие | пакет9/060 ред 202 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Mule Auction | случайна среща, заглавие | пакет9/060 ред 160 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Old Soldier's Drill | случайна среща, заглавие | пакет9/060 ред 238 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Puppet Rehearsal | случайна среща, заглавие | пакет9/060 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The River Dredger | случайна среща, заглавие | пакет9/060 ред 124 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Road-Menders' Union | случайна среща, заглавие | пакет9/060 ред 76 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Silent Monk's Slate | случайна среща, заглавие | пакет9/060 ред 196 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Sour Vintage | случайна среща, заглавие | пакет9/060 ред 154 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Tooth-Puller | случайна среща, заглавие | пакет9/060 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| The Umbrella Mender in Drought | случайна среща, заглавие | пакет9/060 ред 256 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Unlabelled Bottles | случайна среща, заглавие | пакет9/060 ред 94 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Bell (виж регистър на ехото) |
| Безликият железен рицар | таен бос, портрет (титла без лично име) | пакет9/044 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Бледият аристократ | таен бос, портрет (титла без лично име) | пакет9/044 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Вардин на Трънения венец | таен бос, портрет (титла без лично име) | пакет9/044 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Вдовицата с паяжинния воал | таен бос, портрет (титла без лично име) | пакет9/044 ред 42 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Вълчият господар | таен бос, портрет (титла без лично име) | пакет9/044 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Драконовият военачалник | таен бос, портрет (титла без лично име) | пакет9/044 ред 43 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Змийскокосата чародейка | таен бос, портрет (титла без лично име) | пакет9/044 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Кристалният голем | таен бос, портрет (титла без лично име) | пакет9/044 ред 41 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Пепелният великан | таен бос, портрет (титла без лично име) | пакет9/044 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Призрачният капитан | таен бос, портрет (титла без лично име) | пакет9/044 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Рогатият палач | таен бос, портрет (титла без лично име) | пакет9/044 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Сляпата оракулка | таен бос, портрет (титла без лично име) | пакет9/044 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Старият корен | таен бос, портрет (титла без лично име) | пакет9/044 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Удавената кралица | таен бос, портрет (титла без лично име) | пакет9/044 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Часовниковият епископ | таен бос, портрет (титла без лично име) | пакет9/044 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Чумният лекар | таен бос, портрет (титла без лично име) | пакет9/044 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — гола титла без лично име; дизайнът има 2 тайни боса (Ashkarath/Vesperion), 16 портретни титли не са 16 боса без решение на екипа |
| Dragan Vulev | търговец — търговец на вино | пакет9/070 ред 64 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Nikola Fren | търговец — търговец на всичко останало | пакет9/070 ред 68 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Petar Ilin | търговец — търговец на зърно | пакет9/070 ред 54 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Petar/Petko (виж регистър на ехото) |
| Joran Pellin | търговец — търговец на инструменти | пакет9/070 ред 50 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rumen Stoev | търговец — търговец на камък и вар | пакет9/070 ред 66 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Stanimir Vel | търговец — търговец на книги и карти | пакет9/070 ред 56 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Bojan Radev | търговец — търговец на кожа и обувки | пакет9/070 ред 62 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Tomasz Rek | търговец — търговец на коне и мулета | пакет9/070 ред 52 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Tomas (виж регистър на ехото) |
| Goran Milev | търговец — търговец на метал | пакет9/070 ред 60 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Kiril Daskal | търговец — търговец на свещи и масло | пакет9/070 ред 58 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Neda Brankova | търговец — търговка на билки | пакет9/070 ред 59 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Svetla Nona | търговец — търговка на играчки и дреболии | пакет9/070 ред 65 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Rada Kova | търговец — търговка на мед и восък | пакет9/070 ред 55 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Mira Solace | търговец — търговка на отвари | пакет9/070 ред 51 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Mira/Мира (виж регистър на ехото) |
| Anka Vey | търговец — търговка на плат и вълна | пакет9/070 ред 53 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Anka (виж регистър на ехото) |
| Iva Serbin | търговец — търговка на подправки | пакет9/070 ред 61 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Milena Kray | търговец — търговка на реликви | пакет9/070 ред 63 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Yana Belova | търговец — търговка на посевен материал | пакет9/070 ред 67 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Veska Tarn | търговец — търговка на сол и сушена риба | пакет9/070 ред 49 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Lena Ostrov | търговец — търговка на стъкло | пакет9/070 ред 57 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Връхна стража | фракционна столица/банер | пакет9/050 ред 35 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Вълнолом | фракционна столица/банер | пакет9/050 ред 33 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Вълча паст | фракционна столица/банер | пакет9/050 ред 29 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Драконова кула | фракционна столица/банер | пакет9/050 ред 32 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Еленов рог | фракционна столица/банер | пакет9/050 ред 37 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Житен сноп | фракционна столица/банер | пакет9/050 ред 41 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Лунен пристан | фракционна столица/банер | пакет9/050 ред 30 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Меча лапа | фракционна столица/банер | пакет9/050 ред 34 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Наковалнята | фракционна столица/банер | пакет9/050 ред 43 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Пепелен пламък | фракционна столица/банер | пакет9/050 ред 40 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Пепел (виж регистър на ехото) |
| Скорпионова дюна | фракционна столица/банер | пакет9/050 ред 38 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Слънчев трон | фракционна столица/банер | пакет9/050 ред 31 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Снежна корона | фракционна столица/банер | пакет9/050 ред 39 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Совин взор | фракционна столица/банер | пакет9/050 ред 42 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Трънен корен | фракционна столица/банер | пакет9/050 ред 28 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ПРЕИМЕНУВАЙ — ехо с претоварен корен/име: Трън (виж регистър на ехото) |
| Чашата | фракционна столица/банер | пакет9/050 ред 36 | ЧЕРНОВА ЗА ОДОБРЕНИЕ | ОДОБРИ — без дубъл/ехо по проверката тук; остава ЧЕРНОВА ЗА ОДОБРЕНИЕ до решение на екипа |
| Ashbrook Siege Company | фракция | пакет7/082, пакет7/075; пакет8/023 като Siege Company | ЧЕРНОВА; Ashbrook реално място | ОДОБРИ |
| Ember Covenant | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ; Ember коренът се повтаря, но тук е фракционна идентичност |
| Free Companies | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ — общо, но като фракция работи; сблъсък с наемниците като „компании“ да се изясни |
| Greywood Charcoalmen | фракция | пакет7/082, пакет7/075; пакет8/023 | ЧЕРНОВА; Greywood реално място | ОДОБРИ |
| [име за преименуване — задача 7]s | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — [име за преименуване — задача 7] е враг от данните; фракцията ще се бърка с врага |
| House of Crowns | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ |
| Ironroot Clan | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — Ironroot е епитетът на Thornmaw the Ironroot; ехото ще се чете като връзка с боса |
| Ledger-Keepers Guild | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ, ако Ledger системата (пакет8-021) се одобри; иначе виси без система |
| Mire Wardens | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — още едно Warden име |
| Order of the Drowned Bells | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ; Bell се повтаря (Frost Bell, Drowned Bell-Keeper, Last Bell пет), но тук е силен образ |
| Ravenwatch Garrison | фракция | пакет7/082, пакет7/075; пакет8/023 като Garrison | ЧЕРНОВА; Ravenwatch реално място | ОДОБРИ |
| Temple of the Pale Dawn | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ |
| The Inquisition | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ПРЕИМЕНУВАЙ — голото Inquisition е реалноисторически етикет; дай собствено име-чернова или го вържи за място |
| Thorn Court of the Briar Matron | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА; Briar Matron е codex named threat | ОДОБРИ само ако Briar Matron е реална фигура; иначе фракция без глава |
| Thornwick Toll-Keepers | фракция | пакет7/082, пакет7/075; пакет8/023 като Toll-Keepers | ЧЕРНОВА; Thornwick е реално място според пакет8-023 | ОДОБРИ — вързана за реално място и мито темата |
| Tidebound Court | фракция | пакет7/082, пакет7/075 | ЧЕРНОВА | ОДОБРИ; Court ×2 (Thorn Court) |
| Merchant Guild | фракция-тип | пакет8/071 | ЧЕРНОВА, примерен тип | ОТХВЪРЛИ като име — роля; ако трябва търговска фракция, дай собствено име-чернова |
| Road Bandits | фракция-тип | пакет8/071 | ЧЕРНОВА, примерен тип | ОТХВЪРЛИ като име — описание |
| Thorn Cult | фракция-тип | пакет8/071; и bounty пакет8-072 | ЧЕРНОВА, примерен тип | ПРЕИМЕНУВАЙ — Thorn претоварен; вържи за Thorn Court или дай друго име |
| Town Guard | фракция-тип | пакет8/071 | ЧЕРНОВА, примерен тип | ОТХВЪРЛИ като име — това е роля, не фракция; ползвай Ravenwatch Garrison |
| Village Folk | фракция-тип | пакет8/071 | ЧЕРНОВА, примерен тип | ОТХВЪРЛИ като име — описание |

## Какво не е решено тук (честно)

- Сливането маха точните дубли, но не избира носител: име, което беше NPC и наемник, сега е един ред с две категории — екипът решава дали е един човек с две роли или двама с преименуване.
- Ростерата (колектори 069 срещу 116, петове, шампиони, фракции) са в регистъра паралелно; изборът на валиден списък е решение, не корекция.
- Ехо-корените (Thorn/Ash/Cinder/Bell/Ledger/Vesper) остават отбелязани в препоръките; преименувания не са правени тук.
- Име в §2 със статус „среща се в куест текстове според източника“ не е опровергано — просто няма точно съвпадение в двата проверени файла.
