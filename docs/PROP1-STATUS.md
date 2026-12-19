# PROP1 — одобрените кукли от live doll-test

Codex, в ход. Източник за визуалната проверка е локалната страница `http://localhost:5173/thornvael/doll-test.html` с актуалните налични слоеве.

## Лъкове

- Проверените шест визуални модела са short-hunting, long-yew, composite-recurved, elven-ranger, steel-war и bone-necro при мъж и жена.
- В тестовата страница женският bone-necro показваше втори хват/част от ръката. Сравнението на файловете показа, че двата bone-necro сплита в probe директорията са различни от наличните поправени `doll-anchored` arm/front за всеки пол. Останалите пет модела са идентични по байтове. Страницата вече ползва approved arm/front и approved base cutout за лъковете. Промяната в `public/doll-test.html` е локална и остава извън този commit, тъй като същият файл съдържа други незаписани промени в същия блок.
- В реалната игра tier tint сменяше цвета и на рисуваната кожа на ръката/хватката. `src/doll.ts` използва филтъра на тялото за двата Dual-Z слоя и запазва одобрения арт.
- В магазина при пробване на двуръчно стрелково оръжие се виждаше старият щит. Пробният ефективен комплект вече следва същото несъвместимо оборудване като реалния equip при пробване на лък или щит.
- Live QA на реалния инвентар и shop try-on: Ash Shortbow, Recurve Bow, Composite War Bow, Windpiercer Greatbow × m/f × inventory/shop = 16 кадъра. Реалният магазин е отворен с тестово позициониране на героя до търговеца и временна QA наличност; пробването е чрез влачене на клетката към портрета. 0 browser page errors. В shop retest е зададен Wooden Buckler и се проверява, че слоевете са идентични с инвентара при двуръчните лъкове.
- Снимки: `docs/screenshots/prop1-approved-bows-live.png`, `docs/screenshots/prop1-bone-bow-fixed-f.png`.
- Guard: `tests/q151-seamless-paperdoll.test.ts`, `tests/shop-equip-paperdoll.test.ts` (20/20) и `tsc --noEmit` чисти.
- Long-yew и bone-necro са визуално проверени на страницата. Четирите базови лъка са проверени в реалния игрови UI. Long-yew/ bone-necro изискват свързване с реална item дефиниция от съществуващата игра и допълнителен live retest. Не са създавани нови игрови предмети.

## Инвентар на одобрените визуални модели

Live тестовата страница съдържа 8 щита, 14 брони/роби, 10 каски, 8 обувки и 60 handweapon визуални имена. Генерирани са индивидуални кадри за всеки наличен пол (183 от 200); 17 комбинации стил × пол отсъстват в DATA на самата страница. Не е добавян измислен арт.

- Липсват при мъж: short_spear, curved_dagger, battle_hatchet, spiked_mace, war_sickle, light_sword, short_spear_2, small_axe, light_hammer, war_club.
- Липсват при жена: double_axe, war_pick, halberd, flanged_mace, knight_sword, heavy_hammer, tomahawk.
- Кадри и контактни листове за преглед: `.planning/prop1-live/approved/` и `.planning/prop1-live/approved-*.png`.

Следва: довършване на реалната item mapping таблица по актуалните одобрени визуални модели и индивидуален live преглед в инвентар/магазин, като се документират точно липсващите съответствия.
