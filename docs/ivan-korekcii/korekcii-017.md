# Thornvael пакет КОРЕКЦИИ, задача 17 — Две системи за отключване на 67 рецепти → една

- **Дата:** 2026-12-22 · **HEAD:** 9d1896a
- **Направено:** единна спецификация за отключване на всички 67 рецепти от `public/data/content/crafting-recipes.json` (forge 30, alchemy 20, tailor 17 — преброени от данните на HEAD) + таблица рецепта → начин на отключване за всяка от 67-те. Конфликтът К-17 е затворен с правило по станция, не по рецепта случайно.
- **Липсва:** имплементация; в данните няма поле за отключване/акт/tier на рецептата (проверено: полетата са id/name/inputs/output/station/flavor), затова източникът на learn (кой учител/куест/свитък) е чернова за разпределение от екипа.
- **Чака решение:** одобрение на правилото по станция и на разпределението старт/свитък срещу учител/куест при alchemy. Всички нови правила са **ЧЕРНОВА ЗА ОДОБРЕНИЕ**; нищо не е вкарано в играта.
- **Източник на дефекта:** пакет 10 задача 13, конфликт К-17 (блокиращо): крафт `paket9-016.md:44,94` (seen-input, силует) срещу алхимия `paket9-018.md:76,85,153,258` (learn, непозната не се показва) върху едни и същи данни `crafting-recipes.json` (67 рецепти). Предложението там: едно поле, правило по станция.
- **Метод и извадка:** рецептите извлечени с `git show HEAD:public/data/content/crafting-recipes.json` и преброени машинно по станция/брой входове/верижност (вход, който е output на друга рецепта); 67/67 в таблицата. **Честно проверено:** бройки и полета от данните. **Непроверено:** дали loader-ът зарежда файла в runtime (пакет 9 задача 16: включването на loader-а е първа стъпка), жив панел, баланс на отключването.

## Единна спецификация (ЧЕРНОВА ЗА ОДОБРЕНИЕ)

1. **Едно поле за отключване** за всяка рецепта: `unlockMode` със стойност по станция, не свободно по рецепта: `forge` и `tailor` → `seen-input`; `alchemy` → `learn`. Смяна на режима за отделна рецепта иска изрична бележка в данните и одобрение, иначе панелът пак ще казва две неща за една рецепта.
2. **`seen-input` (forge/tailor):** рецептата се показва като силует, докато играчът не е държал поне един вход или не е стигнал акта, в който входът се среща; после е видима и крафтируема при налични материали. Няма learn стъпка.
3. **`learn` (alchemy):** рецептата не се показва, докато не се научи — стартова, от свитък, от учител или от куест. След научаване е видима завинаги за героя. Няма силует.
4. **Панелът е един** (paket9-018 §10): една станция показва само своите рецепти със своя режим; UI текстът за заключеното следва режима на станцията („донеси материал, за да видиш“ срещу „научи рецептата“), не смесва двете.
5. **Save:** наученото при alchemy се пази на героя (виж korekcii-018, поле `learnedRecipes`); seen-input не иска save поле — извежда се от инвентар/акт, но ако екипът иска „видяно веднъж = видимо завинаги“, това е отделно поле `seenRecipeInputs` и решение.
6. **Старите две версии:** paket9-016 §(seen-input за всичко) и paket9-018 §(learn за alchemy) се заменят от това правило; нито една не се трие мълчаливо — тук е записано кое от коя остава.

## Таблица рецепта → начин на отключване (67/67)

| Станция | Рецепта (id) | Име | Входове | Верижна | Отключване |
|---|---|---|---:|---|---|
| alchemy | `recipe-alkali-blood-restorative` | Alkali-Blood Restorative | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-brine-etched-spire-rod` | Brine-Etched Spire Rod | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-celestial-spire-distillate` | Celestial Spire Distillate | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-fen-abbey-crosier` | Fen-Abbey Crosier | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-first-watch-edict-scroll` | First-Watch Edict Scroll | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-galvanic-coil-stave` | Galvanic Coil Stave | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-galvanic-ether-ampoule` | Galvanic Ether Ampoule | 2 | не | learn: стартова или свитък при търговец/учител; непозната не се показва |
| alchemy | `recipe-gravetide-ash-baton` | Gravetide Ash Baton | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-leyline-spark-elixir` | Leyline Spark Elixir | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-notarized-hex-vellum` | Notarized Hex Vellum | 2 | не | learn: стартова или свитък при търговец/учител; непозната не се показва |
| alchemy | `recipe-oakhaven-aqua-vitae` | Oakhaven Aqua Vitae | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-pyre-warden-pillar` | Pyre-Warden Pillar | 3 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-redmarsh-saline-tonic` | Redmarsh Saline Tonic | 2 | не | learn: стартова или свитък при търговец/учител; непозната не се показва |
| alchemy | `recipe-scroll-of-fissure-ward` | Scroll of Fissure Ward | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-scroll-of-iron-skin` | Scroll of Iron Skin | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-surveyors-plumb-staff` | Surveyor's Plumb Staff | 2 | не | learn: стартова или свитък при търговец/учител; непозната не се показва |
| alchemy | `recipe-tallied-bone-pointer` | Tallied Bone Pointer | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-threshold-ichor-phial` | Threshold Ichor Phial | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-threshold-key-scepter` | Threshold Key Scepter | 2 | да | learn: учител или куест (верижна/сложна рецепта); непозната не се показва |
| alchemy | `recipe-viper-antivenom-phial` | Viper-Antivenom Phial | 2 | не | learn: стартова или свитък при търговец/учител; непозната не се показва |
| forge | `recipe-bailiffs-iron-truncheon` | Bailiff's Iron Truncheon | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-brimstone-chapel-de-fer` | Brimstone Chapel-de-Fer | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-caldera-forged-armet` | Caldera-Forged Armet | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-caldera-jaw-greataxe` | Caldera-Jaw Greataxe | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-caldera-slag-signet` | Caldera-Slag Signet | 3 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-cinder-glass-kriss` | Cinder-Glass Kriss | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-cinder-vein-greatsword` | Cinder-Vein Greatsword | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-cobblers-awl-blade` | Cobbler's Awl Blade | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-ember-crown-bec` | Ember-Crown Bec | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-fen-scale-hauberk` | Fen-Scale Hauberk | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-ford-picket-francisca` | Ford-Picket Francisca | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-foundry-sledge-mace` | Foundry Sledge Mace | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-harbor-guard-estoc` | Harbor Guard Estoc | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-harbor-pilots-dirk` | Harbor Pilot's Dirk | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-iron-rimmed-heater` | Iron-Rimmed Heater | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-oakhaven-galley-shield` | Oakhaven Galley Shield | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-oakhaven-plate-cuirass` | Oakhaven Plate Cuirass | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-obsidian-bastion-plate` | Obsidian Bastion Plate | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-obsidian-bulwark` | Obsidian Bulwark | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-quarry-splitting-axe` | Quarry-Splitting Axe | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-reaver-lochaber-axe` | Reaver Lochaber Axe | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-redmarsh-lamellar-coat` | Redmarsh Lamellar Coat | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-riveted-nasal-spangen` | Riveted Nasal Spangen | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-salt-crusted-pernach` | Salt-Crusted Pernach | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-salt-flat-stiletto` | Salt-Flat Stiletto | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-salt-oak-pavise` | Salt-Oak Pavise | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-salt-tempered-falchion` | Salt-Tempered Falchion | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-sea-wall-sallet` | Sea-Wall Sallet | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-toll-wardens-signet` | Toll-Warden's Signet | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| forge | `recipe-wardens-arming-blade` | Warden's Arming Blade | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-ash-spire-warbow` | Ash-Spire Warbow | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-bridge-watch-latchet` | Bridge-Watch Latchet | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-cliff-gale-selfbow` | Cliff-Gale Selfbow | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-cliff-grip-greaves` | Cliff-Grip Greaves | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-cranequin-sea-arbalest` | Cranequin Sea-Arbalest | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-fen-reed-longbow` | Fen-Reed Longbow | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-fen-stalker-moccasins` | Fen-Stalker Moccasins | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-leyline-conduit-vestment` | Leyline Conduit Vestment | 3 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-peat-dyed-trapper-hood` | Peat-Dyed Trapper Hood | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-salt-backed-horn-bow` | Salt-Backed Horn Bow | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-salt-bed-gastraphetes` | Salt-Bed Gastraphetes | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-salt-caravan-bandolier` | Salt-Caravan Bandolier | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-salt-crust-waders` | Salt-Crust Waders | 2 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-salt-cured-jerkin` | Salt-Cured Jerkin | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-scriptorium-funeral-pall` | Scriptorium Funeral Pall | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-slag-spring-repeater` | Slag-Spring Repeater | 3 | да | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |
| tailor | `recipe-toll-collectors-pouch-belt` | Toll-Collector's Belt | 2 | не | seen-input: силует, докато играчът държи вход или стигне акта на входа; после видима |

## Приемни тестове

1. Alchemy рецепта, ненаучена: не се вижда в панела; след learn се вижда и остава видима след save/load.
2. Forge/tailor рецепта без държан вход: силует без име/числа; след вдигане на вход става видима без learn стъпка.
3. Нито една рецепта не е едновременно силует и скрита; режимът се чете от станцията.
4. Стар сейв без `learnedRecipes`: зарежда се, alchemy рецептите са ненаучени, forge/tailor работят по seen-input.

## Честни липси

Кой учител/куест/свитък дава всяка alchemy рецепта не е разпределено поименно — в данните няма такова поле и измислянето на NPC/куест връзки тук би било нов контент, не корекция. Loader включването и живият панел не са проверени. Числа за цени на свитъци не се предлагат — чакат икономиката от korekcii-016.
