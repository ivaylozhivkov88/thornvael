# Thornvael — пакет 8, задача 120: Финален доклад

- Дата: 2026-12-22
- HEAD: 9d1896a (за твърденията от repo/одитите; новите системи, арт, звук и текстове са чернови извън играта)
- Статус: **120/120 задачи готови, 0 частични.** Нищо не е публикувано и нищо не е вкарано в играта; всичко чака одобрение от екипа. Act 1 = 11 главни + 13 странични куеста навсякъде.

## Направено / липсва / чака решение

- **Направено:** всички 120 задачи; проверени са докладите paket8-001.md … paket8-119.md (119/119 налице преди този доклад), всички 47 webp файла, цитирани в докладите, съществуват; дубли по SHA-256 няма; служебните media-generation json файлове (6) са изтрити от папката и не влизат в архивите.
- **Липсва:** виж „Честни липси“ по-долу — липсите са имплементация/проверка в живата игра, не липсващи задачи от пакета.
- **Чака решение:** одобрение на всички нови имена/числа (ЧЕРНОВА ЗА ОДОБРЕНИЕ), ред на имплементация на новите системи и решенията, изброени в края на всеки доклад.

## Статус по блокове

| Блок | Задачи | Статус | Агенти |
|---|---|---|---|
| A. Липси пакет 7 + решения 9/9 спецификации | 1–20 | 20/20, без частични | 7 |
| B. Нови системи дизайн | 21–40 | 20/20, без частични | 7 |
| C. Арт за новите системи | 41–60 | 20/20, без частични | 6 |
| D. Звук и текстове за новите системи | 61–80 | 20/20, без частични | 7 |
| E. Баланс, UX, достъпност, одити | 81–100 | 20/20, без частични | 7 |
| F. Маркетинг, съдържание, финал | 101–120 | 20/20, без частични (101–119 от блока, 120 този доклад) | 9 + 1 финален |
| **Общо** | **1–120** | **120/120, 0 частични** | **44** |

Агенти: общо **44** за пакета (43 по блоковете + 1 за задача 120 и опаковането). Блоковете вървяха паралелно по план най-много **42 едновременно** (6 координатора + до 6 подагента на блок; блок F отчете максимум 7 едновременно в самия блок заради 2 последователни follow-up агента). Точният моментен пик не е измерен инструментално; по плана лимитът от 49 не е надвишаван.

## Файлове

- Общо deliverables: **287** файла — **120 md** доклада (вкл. този), **47 webp** арт, **120 mp3** звук.
- Общ размер на файловете без този доклад: 48636146 байта.
- Архиви: thornvael-paket-8-part1.zip, part2, … — всяка част под 20 MB, само deliverables от пакет 8, без дубли и без json/служебни файлове, всеки файл точно веднъж; списъците са проверени срещу папката и testzip минава за всяка част.

## Сверка задача 119 ↔ 38/39 (и 117/118)

Задача 119 е писана паралелно, без авторът да е видял блоковете A–E и останалата част на F — това е честно записано в нея. Сверката тук:

- **Точка 8 на 119 е вярна и остава отворена:** слуховете (117) и NG+ текстовете (118) са писани без задачи 38/39. Намерени конкретни разминавания за оправяне при имплементация:
  - 117 поставя Vesperion в Act 3 и Ashkarath в Act 4 (бележките към слуховете), докато дизайнът 38 ги поставя обратно: Ashkarath Act 3, Vesperion Act 4. Слуховете трябва да се пренасочат към актовете и условията от 38 (три светини за Vesperion, „Пепелен печат“ за Ashkarath).
  - 117 подсказва скрит втори противник около Gorrathul, докато 38 изрично казва Gorrathul да не се подсказва, докато не се прескалира (4698 HP извън скалата).
  - 118 в основното съвпада с 39 (ниво/скилове и живи наемници се запазват; куестове, репутация и дългове се нулират; постижения и мемориал остават), но не покрива мек таван на златото и обмяната във фрагменти от 39 §5 — числата там са плейсхолдъри и екранът „какво се запазва“ трябва да се допълни ред по ред от 39.
- **Остарели точки в 119, вече затворени:** трите почти празни клетки от пакет 7 са поправени в задачи 1–3; female арт липсите от пакет 7 (задачи 5, 33, 34, 35) са направени в допълнението към пакет 7 (остава само двойният щит в клетката на задача 34 за преработка или приемане). Празните бос/hero портретни редове от пакет 6 не са запълвани в пакет 8 и остават отворени.
- 119 пише zip части под 25 MB; заданието на пакет 8 изисква под 20 MB и доставката спазва 20 MB.

## Речникът от задача 98

Задача 98 дава каноничен речник за термините на решенията 9/9, но блоковете A–D вървяха паралелно и текстовете им **не са проверени срещу него**. Речникът трябва да се приложи върху текстовете на другите блокове при сглобяване/имплементация (вкл. забранените синоними: shard за валутата, голо „фамилни таблици“, семе/сийд, две BG имена за hardcore и за Text Size). Не се твърди, че пакет 8 вече го спазва навсякъде.

## Честни липси

- **Magenta фонът не е точно #FF00FF** на много арт листове (плътен и равномерен на вид, измерени отклонения в докладите; при задачи 5 и 14 е изравнен програмно до точно #FF00FF). При chroma-key рязане ще трябва толеранс/проба от файла.
- **Live scale / slice A не е проверен:** нито един лист не е сверен с живата игра, рязане в двигател не е правено; enemy/boss анимации остават заключени до slice A с точни размери.
- **Новите системи не са имплементирани:** пакет 8 е спецификации, дизайн, арт, звук и текстове. Маркетингът от блок F е за след имплементация и не твърди, че системите съществуват или играта е публикувана/играема; без линк към играта.
- **Числата и имената са ЧЕРНОВА ЗА ОДОБРЕНИЕ** и не са калибрирани в жива игра; баланс симулациите са хартиени, докато системите не влязат в играта. Звукът е процедурно синтезиран placeholder, не студиен/полеви запис и не човешки глас; не е слушан в играта и не е тестван в микс.
- **P0 невидимата стена при Thornmaw the Ironroot (315m) остава** и заключението остава: стена пада → Act 1 до края → чак тогава Act 2 playtest. Засядането при Ford Warden (101m), 26/38 не-castable скилове, Gorrathul 4698 HP извън скалата и lair босовете без campaign node също остават отворени за екипа.
- Частични задачи: **0** — потвърдено по докладите на блоковете и проверката на файловете тук.

## Таблица: размери и SHA-256 на всички останали файлове

| Файл | Размер (байта) | SHA-256 |
|---|---:|---|
| paket8-001.md | 9147 | 4f2d435c2e56204faccc66c26d6d615a631d936dfb1fe7078e303febee3524f8 |
| paket8-001.webp | 720870 | 26473521f1050dc811736eba233381ce90df04c3fe6c21cdc7091be801c8cedc |
| paket8-002.md | 9277 | 818b76133c7a98da35d0cc014f88728f2b1ae7fe8d0d9f7317ad1dc21dc4fcb6 |
| paket8-002.webp | 502228 | 6e25d13f2bf3ca2d76eb468165292c4240865ab6265fcd621e210c7e6423a3dc |
| paket8-003.md | 14296 | 90a7331be982ad5b8dc0a4b58c622706c04bb1c1f8c04284f0da2acc83c32b57 |
| paket8-004.md | 23183 | b1f635fc47d211722ee9c6919a2570e05dc1ac15092ab4396746773e5b03d368 |
| paket8-005.md | 6089 | 3ab5e885b7ca23ba46788e874f675ec486733d5885c5d6b6441033f1618d2133 |
| paket8-005.webp | 325080 | a20d7f7ae01415fc9dba96072dc0873f8be0e7e7dabafa3e8c605daca04c8ada |
| paket8-006.md | 13940 | 7b532effae2219d600ddab6c6b5040bb11343515e112ba9b2d1cf5695966335f |
| paket8-007.md | 18918 | 0812272433e57b58e4d341dfc649ce16cf7ade4f599bcd37a0331998de7a7467 |
| paket8-008.md | 19181 | ce27975b1f5fe50fdb1e05455eff419ed99121d7771ed8f1e55ec184b552dcaa |
| paket8-008.webp | 2217648 | 3fa39f79b2002f5d2c35e12aef1e6218ee191880d18ac8b0580e187dd4458f12 |
| paket8-009.md | 20017 | d6ce4bcc555b5549de0ca48c56f03cbc9d922944a5c3c9c38897e6c8dec8bc7f |
| paket8-010.md | 21346 | 0fe37bef3e146b3a9df13c70327187459add6e1f201226e713edaed130313e12 |
| paket8-011.md | 13771 | 37d300adc5172f6de33218977823ee7f4f1f6505bb1e0b5d94a3ec7377fb724e |
| paket8-012.md | 14403 | 97de0a45cb4b034043d0bb02d6fcb0dc1e5aea802961e84f0c2f760bc0fe0cbb |
| paket8-013.md | 15260 | 8b65f144ac0166f78ca0fe6b5d7b2659df377447e4d33478b1b398993ba4ea5d |
| paket8-013.webp | 729812 | 697a4fc7d144446b85f51ce673fb0f870293074859eab4ca04fd95db5d740c21 |
| paket8-014.md | 6046 | 1eb3ffee6d25a3b036b750e54a03e9048c7c827c707785ddb88c5e324836b95b |
| paket8-014.webp | 919782 | 42463320593f6ad803c95edbe0987f482e31e91242512f6a2805d3060ddaa303 |
| paket8-015.md | 7632 | b08163a6cc5d27717ca248e43e7d2e145342270c8938b78df007190f0196ddc2 |
| paket8-015.webp | 1699320 | a7ef5d8602a4809b28cc46ded0ddc3e4f05bdcf7afd1fec83719972bdf1a0658 |
| paket8-016.md | 9040 | fc853896668b5c74faf0745b40f5bd1508f163f9095a81096f0536274ecdb28b |
| paket8-016.webp | 1419972 | fffc1c9ddd35226d34e757ff9ddeafc0b63116080df62587f0f1da0eab8737cb |
| paket8-017.md | 10246 | 8998d14fe8653c7cdc0a1ecef2bfe8a0de107f5efa683a14dce2d199f1bab641 |
| paket8-018.md | 12395 | 6b3e14590666de2a7f728844cfe180f68303dcc08b92f5abc3821f88728e2f4a |
| paket8-019.md | 14669 | 23d13b316458d1215a6ce310890ed7f8dd3484e3d02dbd7208b7653743b264a1 |
| paket8-020.md | 5879 | fa19dc13edfeac011272db75f05e19fd74544c8c52bad6732829b8ee42bf4860 |
| paket8-020a.webp | 440340 | 76b7f1b700becbef6c7383aec55bb4fd4684dcb7862b070f61013b2c2a0f2421 |
| paket8-020b.webp | 455120 | 713e20d1b600c53eb154b1492aedafdd8cdb5ae4fb9bc600a051d1bdbd27fd89 |
| paket8-020c.webp | 441818 | b140135c858e59e124b3e905ed719119b33b044b3afe56f0b4e9e42b2ca5e0dd |
| paket8-020d.webp | 537692 | c30bf40828fce607133da968118ddef3dc9c09473ecaec7f8dce8f89f9a8cd0b |
| paket8-021.md | 35649 | 6a81b0443c4dc350b9a959de46bf0ef55794702534984bae2a14e504516bf954 |
| paket8-022.md | 34108 | 7279980091abba340c59f8602c8eee4426c800dc7c4391c77f291ead98af7b07 |
| paket8-023.md | 32278 | 7a6e7e57287f0c249763404d35bf840984afc25cf28e4967b6187302b02e2d1f |
| paket8-024.md | 22918 | 36adc0d3e0d3dded92eb4ed34cf4a4f5bfdf80c5e83984b3541e4b5b4b80f5ba |
| paket8-025.md | 22228 | d2dc6d9eeebd038dc77cef4255416ac39a94f5197d67e361298c2fb2ef15e4e4 |
| paket8-026.md | 25252 | 9cbf29c4e229206602136e9752cf7f17529115c72e4bf612a975d78fd0b00611 |
| paket8-027.md | 21983 | ea1ca87f0b76596ec320c2d12c9ff00ae41c8bdc189a809bef405f0e41ad4f8d |
| paket8-028.md | 21067 | c285ddb53b33689dd6671eda2349044ea198ff98c342a23fc9f34548093944dc |
| paket8-029.md | 17304 | 91650b8200db3d309978ae4bc4de7bf03d7073bd08234c84078aa907f5f7477b |
| paket8-030.md | 29688 | 58f7da1cb92bf4cabde05ced92acc7599b2357abf28dbbb0b2499f02094534fa |
| paket8-031.md | 26105 | 3a1f3add24f3077599b5c5604127ea49b0ea6bfe35933392bc3e44199371a359 |
| paket8-032.md | 28744 | 06dfe65d91f346f347fffe9e961a57a662637639eccc13bea026bb0226867834 |
| paket8-033.md | 21949 | ba43e6e7188628113bcbb16d5413385f6c92c044321e2678a70758692d749a29 |
| paket8-034.md | 20470 | 9e19b7714b26f74fb4ffa23e85cf43d901437e5f4120d1b77c9d214afc84b6d8 |
| paket8-035.md | 20435 | 2eccafe08e9a4506908b4476dafb8467a31456fcc15cb73b03b378a23bc6ee16 |
| paket8-036.md | 25238 | 24f6cde5ad0d7741353f96e77ff4bf563eec4d361c2e57ae5dfebedee2e0fc2e |
| paket8-037.md | 30244 | bb2410c6f26260fc4676ec27331a20b81add5cfe868ec6da698a767e00036b81 |
| paket8-038.md | 16646 | 225314443f9c7da0d34b847edd720e5285ef87f35a24d79828f114517c9d4833 |
| paket8-039.md | 14890 | 3721e650d9b8d4012ce7c50e8d5e62c82f94d7d5527578bc95ba01c76e0b2692 |
| paket8-040.md | 15409 | 3ff421b2ac0d000618650c666bac0b3c20cab94322ba5e000d062f3b33749759 |
| paket8-041.md | 4884 | 09c060c65897a9120e285688f5954d73751d0c0fdfec909c88515377b26902d1 |
| paket8-041.webp | 786316 | cd7474dd3e0a49a6491bb91de4f1493f586728d6e5671d3c7a4e93b501c5bf57 |
| paket8-042.md | 5287 | b05bd254029f3521283f96559dda214e1a53f8c4ac5cc9bd13fa469f97943b90 |
| paket8-042.webp | 657516 | 391b078fb91c267388f948787f80eb630a7729b58ffb524e0eff0d3c57f2da0f |
| paket8-043.md | 5450 | 2d83ce9827e5548eea01c5fdb13a4b320bd23c916bb46852e269c5526c58c9a7 |
| paket8-043.webp | 803696 | 7ace1ea9e5ee45227f1941b14c3600d1dc8713a464186e03ce1a25bfb02605c2 |
| paket8-044.md | 7820 | ae43f1b27ef37b42f58f256900ed58adfb92331c9f00d7f65bf3ebc3155d54ce |
| paket8-044.webp | 747688 | b09b110062a4875b118d6023b949fd7ab18d3d2e9e37b3c289e8374976596aff |
| paket8-045.md | 3086 | fddb3723aa86a76345793f7ec185b29952079469d14c82cc9f016f9207d4289a |
| paket8-045.webp | 716746 | 206f0f504b3463fd83e6ef1ee78ad7ec773faad762ac9044294729861a6c6cd3 |
| paket8-046.md | 2872 | 9efdfd79103384b6c438d5a9a5092fcd38606030af00455f0f690f87e35d1d67 |
| paket8-046.webp | 493248 | 15e3fee576aa5057ebb3a1f09dc4da4c2ce8ef868a5a97f317938cd399087589 |
| paket8-047.md | 2853 | a2ae5633b0cecd7d405f781620ba6b88b21b4ffdd123c46be7557a52ac1b25db |
| paket8-047.webp | 638572 | e45c04f63a8b0720bb7653a6b7bc43fb3c3472ec9c8f2f8b7fd60ecf0dd59469 |
| paket8-048.md | 3063 | 0156f6afa4ff4149f95b9ac37aa0cf3c4b5fe0ddd557e47ae58425befb08e073 |
| paket8-048.webp | 582046 | 3c0bc8639ab3040cc0b33e77e2c6df6ef2684848577b613e7182cb2abdb09e36 |
| paket8-049.md | 5154 | c227a275d6d5bd9fe52bb3e5c14188f71e86f72e5253a49d73a687a99060f85e |
| paket8-049a.webp | 348472 | 74fd3f8eac72f403ddd7aef82e15da561e3cb142ca014ae0a78d5790bc77544e |
| paket8-049b.webp | 360294 | d757f65f35e6617712ca1b21bfb1af0a7ef95020e2b1115bfe200f4b1186b4a7 |
| paket8-050.md | 5607 | 7c4dcbf2c809dbe06ead6e65398d8c753115da692be9448197ccb6fe8e872921 |
| paket8-050a.webp | 668806 | fe3886d7bfb962bef7edb94cfb99698f9a7b301f908b410dcd1fa039be02c1f7 |
| paket8-050b.webp | 535862 | b377974ea19c37bb0cb4e452cc42da3f7597e6bd2f1a299f4d6d67c6d6ebdc83 |
| paket8-051.md | 3712 | b9f31e9d7f789f2cb0de08424097c22c6fd18cbd6560b323fde434ffc5c7f851 |
| paket8-051.webp | 677510 | dd9eca9ee5c9a5868f7c7a9ca61a1685af3538bb8bd405081f18da2911343cfe |
| paket8-052.md | 7904 | a8cced2b2b34bcef5b6e765d5ce272f1f4badd5659db0273daa76b07439207ca |
| paket8-052.webp | 714944 | 314cccd840ff5de89abecfdc517c158e64b6462cf03424ac8e2be8da51377ebe |
| paket8-053.md | 4210 | 153747e1e840652c515e55a2064b2a2e57a9762774cac5bb3750ad162e55ac94 |
| paket8-053.webp | 524272 | 665209198c5f3775a7869728043a01ef963ac7c17d93646170a9adf1c93c273b |
| paket8-054.md | 4051 | d3f756c361520a691b6cc91729bed242092066fab051db1bf44fbdb233e207ee |
| paket8-054.webp | 667196 | e1320128f5a9653a03301fd4c580448364613ce4178dac8c4643bc605dd84bf7 |
| paket8-055.md | 4025 | d5ae68d50c81e717ef299151685555e2933ae6d96580320a05bf1c245811ce1d |
| paket8-055.webp | 634330 | c2b9555c60d0d710a57707c27c0b4205aff4c784d5c41eace1c60b600e183850 |
| paket8-056.md | 3844 | 8558ad58d43da5e1b1fcaeac7cb2750ff469d5936a7bfd7df3368803ecb14f2c |
| paket8-056.webp | 464108 | 95c246b3357c89e75bac37bf52ead9037303aba4ae01e43e14d47454316b4bfa |
| paket8-057.md | 5266 | c51a408ea745aeb12a8805704a21febb5aaeb9b651022d3e90268fd4a4dc15fe |
| paket8-057.webp | 478852 | 588ffb0963e877389cd951c034e75991f55e98d2719ccac18faad568ec427f97 |
| paket8-058.md | 4541 | 8ef1afdedcd2e30d08913cf0281aa3132e6cc59d17477f22a8049af99776a188 |
| paket8-058.webp | 792342 | abac4cfc44a24b24f563bf9ec26727449d6b43f57e95ce92c50838ab6de2b07e |
| paket8-059.md | 7311 | 37b7667cddc4d175f902432fd0ce1352802e9f69bfff95411a214e5fe921b93a |
| paket8-059a.webp | 1382444 | b9221d826e13007890b51cfdf4b6c5d107c65b89e041384cb9c1675fe82f7b68 |
| paket8-059b.webp | 1344088 | 1c00e1841c6f303eeac04cc3105eadce8d645a8ca1b5e8169d60ab75dea97311 |
| paket8-059c.webp | 1306198 | f00708fe4aef63970b88adb4a1a0a6934bb5c9787dd46c9a165da35ee204f7e3 |
| paket8-059d.webp | 1409134 | b92285b3d3c51f5b709e562e5271e883655f1b3d7edf8f410c6e017c874a9bf9 |
| paket8-060.md | 4384 | 752da5f73b076014e53a5ebe02d0ff9118ae9a6b6db9faa0d3f58bf1b82b898a |
| paket8-060.webp | 759860 | df5bf03689bc4cb06d32ac68cef9e62d022544bca17ff3015137d621dd664981 |
| paket8-061-01.mp3 | 10494 | d4b9304f19f659705ef34c6367ae575f6d58f0f06f871a30ddbb6eaa70c102b1 |
| paket8-061-02.mp3 | 14151 | 4c6248311a4a8f6795de107f816a5654afb3cef131dd700ef75fecdfd439d279 |
| paket8-061-03.mp3 | 21465 | 971bf56659ddbed3a02595614a52e94eb98f838999d27283b41ff5ed90f04274 |
| paket8-061-04.mp3 | 15196 | eea1b997db4ca291d011fb75e8a3cde44d2cb77f5a7a5f06f537e4fd8d5df4e6 |
| paket8-061-05.mp3 | 9449 | ab14e92402df8bffa9c45776853eb37fdc690dc853a102529c82179983347308 |
| paket8-061-06.mp3 | 18330 | dd584c91eefdce3dd80b438b59ab28aea3b659f300f79ae37f2b01e1e652dc60 |
| paket8-061-07.mp3 | 15196 | 8552e8c0116a8c6f04057346bcaa9e7320e5328d6a25415907d7728389b98071 |
| paket8-061-08.mp3 | 10494 | 1ab1be26d9d20f1e1071c6036720daaec7ea80c1f6afb8a2754bffdffb457144 |
| paket8-061-09.mp3 | 19375 | d99186efa6b068e566609b62378983e487b8f5e7342e5ab4dd434170ad88a042 |
| paket8-061-10.mp3 | 23555 | 483958aaa60803cee603d7271c75d717be9a563c52d0505c3341655147281643 |
| paket8-061-11.mp3 | 25122 | d4e0bd6b54fb6160be055e4c0d911e5ed8b768e2bceb5a1be979e654fdf884b5 |
| paket8-061-12.mp3 | 17285 | f9e395b8b34f2f14609d076706b01b91edb23eed656229fd4567cc7d6bbda06a |
| paket8-061.md | 7464 | 0c88131c5b9f747974a9538b6f0a5d9058dba2e48e4fc1e2b962be7519e15dc0 |
| paket8-062-01.mp3 | 14151 | 8bdedb1c962903eec85432b26a6e26548df4a8166e75389b77b43df45a8c7e2a |
| paket8-062-02.mp3 | 19375 | c905aadb227b858a612c929d6e39f4bee3fcf5968f3b6266009b2e36e2a66bfe |
| paket8-062-03.mp3 | 20420 | 7887106adcc4b112aab52fb9bb5b152342ff097139bbc944652cfda553a5eb2f |
| paket8-062-04.mp3 | 13106 | 56a564bb06a8291330b4fd4dbdb181b6e1b03cf50fb1b33399107fa15d87c023 |
| paket8-062-05.mp3 | 14151 | 1f0a88067ba0d2ba7b5b3171cad66fc0c7777a369c6f83cb481894d97c21684d |
| paket8-062-06.mp3 | 12583 | 026fddbdbd10294f9c04524378c2198227e21e3685705ed587c76f6d819a0216 |
| paket8-062-07.mp3 | 11538 | 7ebc411d3df18df5ee71ac30d1811a4cc2daa0f984d5584f40085e6fc23b4e3e |
| paket8-062-08.mp3 | 18330 | ae5cdf0d8c2eb57de8902ee78889bbc709f292d0eec07b35be422b264f6a37f1 |
| paket8-062-09.mp3 | 21465 | e629185a2fe4a06d7e68d4466c363ab4647b0958d8afe9d288fd5d07bb7e83ae |
| paket8-062-10.mp3 | 39228 | 0c48bc168e092a787c47a9a14670cfb261d61b5d3cf294bbd2d53d20a46cfac0 |
| paket8-062-11.mp3 | 35571 | 7433452272df8b27dd2a454f969d73c3a02d5c6dd9300f94c6d622ec006592dd |
| paket8-062-12.mp3 | 45498 | 32bebcf1861c1b258557dbb754080343a30c88c659fd0c6ef954ef5434f9d14d |
| paket8-062.md | 7056 | fcdb6cc8ce6addfa17cb14d7d46df17b53468136d22fe1076ad35684c0660237 |
| paket8-063-01.mp3 | 53334 | cf34b2c2b937b271cb198a1ad20fa8a2e0d8fde791045aed4a5cd6cbd9661770 |
| paket8-063-02.mp3 | 49155 | 7362975b9e7d1d4c1cf6c7b9f3440519023b5e8cf306dd5fe4bd17c7a6f71adc |
| paket8-063-03.mp3 | 25122 | 4800d7b5cf954fdb4ddcac018796e5c6712a083634167755057d319d99cf32b9 |
| paket8-063-04.mp3 | 41318 | 075287eb07661f62fe5bec643ada0ccee20ff4ac158880692dd2d468148d7b29 |
| paket8-063-05.mp3 | 49155 | ed4eb8ce2c171ec7d4712ef4bfcdd76749d88a4c665e7527db0f38697ab257e1 |
| paket8-063-06.mp3 | 57514 | cf8e4cd53600360a77b7c8609b7fe42bb3f3b0e985094a58ad7510213d78e234 |
| paket8-063-07.mp3 | 45498 | c11e0d03f9fcd5d9c880842176a0a3ee840a7bc45f59248db56a2fb246b2d598 |
| paket8-063-08.mp3 | 29302 | c39438d62626897d75227e7484a69d2916979ce0613d45b3ab08c68628eafecd |
| paket8-063-09.mp3 | 23555 | f0d370dbb7a434c641cb3fff98d9cd9d29204284e19165a2b07abfe02675e819 |
| paket8-063-10.mp3 | 29302 | 1448f8197ccff29655e23e2e540ebcc2a6bc46ab1dd30a557237c05aa7c4d8f8 |
| paket8-063-11.mp3 | 35571 | b02126c74c4d1c1423d6830117e59f65204c9e654e402b37eec219a04ee3b204 |
| paket8-063-12.mp3 | 53334 | c2688623f67be1c82fc641d58e8cc62affcbddc29d014407e29fbfbd1db37c14 |
| paket8-063.md | 7408 | 22cb0adac63c6c5109c9835c045614ce9d7dfadc11f303885fc0a5f77c3bdb09 |
| paket8-064-01.mp3 | 8403 | 433d1c0a64c15ca1e5f81593a6f3fc40568b15e13165020bf45e13132e374338 |
| paket8-064-02.mp3 | 15508 | 205749a331e2e7b2db4efd58b8a704f94e91222e0255f09b7730f6e764ffff51 |
| paket8-064-03.mp3 | 15090 | f207e31337d742516e1964e0b0b2fb00e04963a743f2b5502f42a1797b77fd0d |
| paket8-064-04.mp3 | 23449 | 49526ec514403f37d8383de6154d6c2410f97a23e21f74b4348fd29b08845edc |
| paket8-064-05.mp3 | 15508 | fd10c6a3aa55c20815c55f3421837d8d8ca333675995177ff4e2ee2f60727e6c |
| paket8-064-06.mp3 | 13836 | 4266d650203f1eb8d6861eaa777fe1e26c756d711aada79554bc7f20fbc5ea37 |
| paket8-064-07.mp3 | 17598 | 98fce1338d42c9ace5084ed1e71236018e0c1b8589622f03aa48b846ffe691a3 |
| paket8-064-08.mp3 | 13836 | e9b01b3c2a57f777f67a2337f1b46b7446f882d9c9f913ee37af8d60c677fdad |
| paket8-064-09.mp3 | 18434 | 901c82e5510ac89f36c9605d8d35a5acf203f4e6536469d497253ee08c68a158 |
| paket8-064-10.mp3 | 10075 | b5f3307bc0929a68208d5ce7e3b4317e2c0f0e63ab7bdc9780da355f508925ed |
| paket8-064-11.mp3 | 26793 | addf6be10d1bcd1a0a1983beeb0552508485d8e24d1beca04b61800fd1618b89 |
| paket8-064-12.mp3 | 11328 | dfe86b9153fffa4c4ab17ca8bf4f0fff7be5a29dac9d54eb2c0260b8a1fa0260 |
| paket8-064-13.mp3 | 11328 | 59a0fa1e72933e7f0ca250f4592e54489d5408f5531ad87eabd93829abb7b26b |
| paket8-064-14.mp3 | 20106 | 8ff805e78e3d4e68753ea2b74e259aea3da61208efaf214e889ccc525a8f0630 |
| paket8-064-15.mp3 | 25121 | bf5b741cfd7a0a56f750b334ec140eddb573fba2fc52a2f5539c6414c818a2ff |
| paket8-064-16.mp3 | 25121 | 8961320dfc513ea3c990e459584a82f6c8e249a82194a2608a67eaa2e786b082 |
| paket8-064.md | 5687 | c240b607a162c3ac44b72d2f99b319e5c4a995a11a58119b45556823d93eb439 |
| paket8-065-01.mp3 | 12582 | 90a5fd608996b793b56de630d8af5253113a6a69fd0b77cebfbcfe66a17d18e9 |
| paket8-065-02.mp3 | 25121 | 664017b068b126a047763bbf1b5e20bba32be03264750a836cdc1063123c5fa4 |
| paket8-065-03.mp3 | 18852 | 8e9cefad06c11fd7e5267b2d04a132077b869d3547ead84be4573d37427c3067 |
| paket8-065-04.mp3 | 13836 | fe3d205b38b38732b2959b216373f9d02d1ae22502730493549b8a5386fa05d5 |
| paket8-065-05.mp3 | 21777 | da61756a7f091032e09ca2fb1806d275900755715b737d849a0f876dbfbf60bb |
| paket8-065-06.mp3 | 13000 | 2c1ecd3c8d9a85fd84600ed6497865f4fabd5b2e5edec895c3ff8b3477c32406 |
| paket8-065-07.mp3 | 26793 | 4173179daae6f29ab3b3addad45da6d860048ef2538a510590438c3288d7988d |
| paket8-065-08.mp3 | 26793 | e3654224e4fbd18ee7b71b2114845296a2836c3df3b1e73c8a85d1e25c67987c |
| paket8-065-09.mp3 | 12164 | bf02477f4ca3a3e1cc81cae0a384244c9e088d36d3a41ef3360e8787d7cf9409 |
| paket8-065-10.mp3 | 15090 | a0df7e89e179d6616796e42740f4b80dfbe9abab8162db8161a6b0998224ebed |
| paket8-065-11.mp3 | 16762 | b69f102037fbca94e79444f327ad4c8f37e1cb43c56428da0fc7e3290f226201 |
| paket8-065-12.mp3 | 6731 | 5cae13fb442275ebea0086061bf782958e5a948a03e4c96bae6bd40b50c774e9 |
| paket8-065-13.mp3 | 10493 | 07d11d8cff00e9f003efc2defdc9657ecf95bc4658f231570fe01fcaee208f6a |
| paket8-065-14.mp3 | 20106 | b444674dbd14567f6c721bd50f5fc0ac05b2ef04337737152bd210b26317790d |
| paket8-065-15.mp3 | 19688 | a6f1d40b6b67c2d37e633b1ff51f99ec0c8cfb488f73de6be99a3534df4eedc7 |
| paket8-065-16.mp3 | 18852 | a02b0315fb8122e362a459626df272545cfc39e467b6b21986a13d536dcca6ce |
| paket8-065.md | 5468 | a36ad40104764e6c709d8bae25a9db80fadbc4c9c904b48b64c87eeb3e02b894 |
| paket8-066-01.mp3 | 6731 | 673236f1764f606375f4f35ec4c315ff22975203a6aaa4fb79e3ddc8c79f5477 |
| paket8-066-02.mp3 | 10911 | 5e9b1802b8c5b437104f5c3799af00a688fc77c4f714d2e2c13b82e3671a902a |
| paket8-066-03.mp3 | 13000 | dc3cba060d1300675e5a569052f55a3faf19513b5ec95a7212830bc7e064dd05 |
| paket8-066-04.mp3 | 18852 | d1b97bc53cd4acf8afc79205a5299f721ed0639332aa4a4ea0e6490e02c21e08 |
| paket8-066-05.mp3 | 15508 | 3448e6643a021bfcffe5a97b32e1dfddf91e5198f03f0be1026af138d9dc3169 |
| paket8-066-06.mp3 | 26793 | 6e22ee37532e21caffe87e5fe8d5bc30d7990e23d7307694800b73e2e03d12da |
| paket8-066-07.mp3 | 5477 | cd83cf48b44e4b4558ab82cfd781d86c81cb306017d53196bff6fe8509fa46b1 |
| paket8-066-08.mp3 | 7149 | 8bb016293b5c7acd98712410247423cb01a16e07051dc1a989e2c1466cffbeb7 |
| paket8-066-09.mp3 | 15508 | 63df439e6ebca670638df9ecc059d27d8ef86dcc666ed7799a8494792f232306 |
| paket8-066-10.mp3 | 17180 | 4f38be8aebbdc8ae06a761cdb3db1cf4ffce6db9c617fa12654dcdc35d6c8c50 |
| paket8-066-11.mp3 | 16762 | c0fa3883301ca4b23f381fe1f9d8811d3f84dbf854f7233702a603571b75b8b5 |
| paket8-066-12.mp3 | 29719 | b178b672b0bec06ad68efc53602656e3fd78fe2497e30fe6001ba036da1535ec |
| paket8-066-13.mp3 | 17180 | 341c57d6723b5b94b77f4719920c05edcdb444549130455da1f6eed8853033cc |
| paket8-066-14.mp3 | 18852 | d2b88fc3f600b58282e5408617a633566786561fea3fdd52d1fa5884b3d05bae |
| paket8-066-15.mp3 | 6731 | 7e9d84e2a684450672b0fe6f6251696c3ed4c0267860af09b9e80a1960a6353d |
| paket8-066-16.mp3 | 23449 | bddf9be5d5569b06a79708aebd05e942070c67b30967d91b0e7f1c0ef37a8f60 |
| paket8-066.md | 5586 | a16de59905eecef261e76d1a938f494a1bd7bf170af4e6c437a7800ed42325fe |
| paket8-067-01.mp3 | 45498 | 2c933c165adf0671ddf88dcf4bf1621d02530f35cf2e337eb84d3f53cde12067 |
| paket8-067-02.mp3 | 51245 | c0ec8c4e140790cbaf1e980d94894c2787fc624630213210bdf4d10ad6f137e6 |
| paket8-067-03.mp3 | 29302 | a21338aade6dd1ed9531a676119cfc71aef4011b5cce6987751a914eea13273f |
| paket8-067-04.mp3 | 37138 | 011057ce6ad3d0eaa92d3f1fae61f972c8a519bd16999954befd50acfce67ba2 |
| paket8-067-05.mp3 | 5792 | 6e07412cf74f924f3a5b79dfac4d15564545334659415618ff767a27e532b519 |
| paket8-067-06.mp3 | 9971 | a8ea9bfc119480c5faa27d99b07a64eb33c04341ceffeb5b069bcba2b445b23d |
| paket8-067-07.mp3 | 9971 | 030b9d8855ad1e4e0bfbbb9c095e75ecd919b5fddf791f33a5c0e3557568ae51 |
| paket8-067-08.mp3 | 16241 | cb8b7ecadcfe7661e4d72527f8c5c2847e15cfbb075600820ac1f11547412e81 |
| paket8-067-09.mp3 | 23555 | 274eeba86b5a5ac2e8e4b7f697ec796c5cd1506136669f01f017332bae877903 |
| paket8-067-10.mp3 | 19375 | e6024172bbe4d0b31a4abab563c6b0cb6205724fb875346f1d556d46212495cf |
| paket8-067-11.mp3 | 33481 | 7da7c63262478e16e5ef20c5a7a895cd7186f71e64773d91a555f52a4da1d496 |
| paket8-067-12.mp3 | 31392 | 983ab780e1f30f39c0072cac92a353e9fc441f5a431b6702d2b88cb109d740e8 |
| paket8-067.md | 6558 | 89b5f93dc9387e2398340f4765058c786c88a58fb21a9425774b786c02693963 |
| paket8-068-01.mp3 | 5269 | 95bd2f2b17340f6eaf5889eb90f4c976341957e8ca393f55a5006cbada97f693 |
| paket8-068-02.mp3 | 6314 | 6d958e93da771fab442da6eb52f74d98096ae1808b924f7485e8f0d9359b2d79 |
| paket8-068-03.mp3 | 5269 | e4dc6ad90dce48dbddc6b4f6eea0e640a90748e79f3aad411bafb69f80883e7c |
| paket8-068-04.mp3 | 6314 | 92afe333921c9ee9043697f4d928cda69b88bac0e402c97b9507258b9e1d3719 |
| paket8-068-05.mp3 | 10494 | b2bab2b6e0c22fa890986e85fa398f9e497a32725f0bb1bc61b93667117108e7 |
| paket8-068-06.mp3 | 9449 | 40693f0aa8c2683a7260cf241a7e7c9deb9d7c7e806334b1324fee77317e5788 |
| paket8-068-07.mp3 | 9449 | 6310320b6ea4b8f727dd112afbd9e65f1dfa718d0b63be07aaf293e664a36c13 |
| paket8-068-08.mp3 | 15196 | 6633d3b093f3c7116733b95a46b484448db7114d1ce4fc9dccd66d8a561f7f45 |
| paket8-068-09.mp3 | 12583 | f48627cfa7b5aa10e53e2a8cd97ecbdf1ff6a083fd88ab6401e41c60e3f895e5 |
| paket8-068-10.mp3 | 11538 | efc0e08df920830ba2d9ed5cd2b63aede2125d584e4e98f314ea7c11c2000781 |
| paket8-068-11.mp3 | 9971 | e9da919176295d2b16db0a0efb2564375bb51144a873135394d25d8668ef6ccb |
| paket8-068-12.mp3 | 17285 | 1ee194adf72ac879c2819a3adb3cedfe6e8573631e571ea635d9f79b963a021b |
| paket8-068.md | 8545 | c732e97a1df3e10ba2c9569f1d454a9ffa429acf4e2e940053d2d546f4b2e3a5 |
| paket8-069.md | 11682 | a509440ef49fd2b24dfe9691c41c7c20181a5fcc93e3e8e165133449ac53103f |
| paket8-070.md | 7400 | 25859a1e749abcfe685dd82d6496ca12ced70e3fa311a766d338ad17f79003b0 |
| paket8-071.md | 8075 | f0fe24f28ea64358eb40ad2c91d6cf1513538608f1f4f8c6f79175023935ee48 |
| paket8-072.md | 11718 | 74e4d5a396eb3e5cd4f9182159734e154613be76f6148d15380026762edd82b9 |
| paket8-073.md | 6241 | bb0a78f9f56fdba90b0f4fbf37c014084b37114e7e099dc212a5b64f6d18d2a8 |
| paket8-074.md | 10762 | 542a8b13a12cd03d61e062bdde2bc5c5d0c206a2a73de1c1e130bc4ebd93423b |
| paket8-075.md | 8228 | 07ee1d67178211dae66d703e57aa11795135eb5d646fc6d793c8f6676da50fd7 |
| paket8-076.md | 17933 | 6398bf1884f96109fbdac3c26f0e5753fbd481d8976a99e5c8354fce377f736f |
| paket8-077.md | 7263 | c9d9384ea38b5c95a2037dd682cd59e02d0037b2194e1f6684cffce51d6cf93e |
| paket8-078.md | 17769 | 8a159ae965be2bdf16c37fb7e0d210040fc7497cc8265392672ff2fed435ab79 |
| paket8-079.md | 8357 | 6e015277a1eafd9bd81426eb3d63184cc4ff33cb603757a5bfa8236c144e575f |
| paket8-080.md | 19404 | e7b8b5bc402832149f4b23de062c04ef695ecf2f098dbd63b53c863594647c48 |
| paket8-081.md | 9484 | 83166cc0d80cb143e37abf69068a96b5376db27f50b49a72aa2c64fc3591137a |
| paket8-082.md | 9410 | 0836f99a3d6e7d604ba88920a0d12dbe1d474ef19502201b62338e0d4a83eaf9 |
| paket8-083.md | 9085 | d016358a9307a2fba889f6822b426a0ea5653bcc983270c20d1b414d084413d9 |
| paket8-084.md | 9334 | 8ae8e379f5d7d9c169ffdc5ac4f65f59341b66ae60cd94d9a2ed9097987d6722 |
| paket8-085.md | 25439 | b9f561d8c08b923c20fa6b0f66111c020c438313e82b672fd7c37b7b8896ed5e |
| paket8-086.md | 18782 | 8d6ec4740d4e26ba153564a169fe3f0a9f55bfe34681a130aeedad122e6b1a18 |
| paket8-087.md | 20143 | fa6b2bc1cae61d57b87618eee704a1b1b726998ac35b3208f61936b6f91cf564 |
| paket8-088.md | 23544 | f2285d72b132181e065a88b53404a1be3c4721d722f9048e110cbce9e0ecf0cc |
| paket8-089.md | 14229 | 83df3dfd6dc8f73670b8b4e4851fffe55691e8375e9ea6c3a49d78e4f1475a71 |
| paket8-090.md | 14370 | 2fbc0013683e5c7d34a0f00b0483e68d400822c1fea47a9b25583ddc9062aed4 |
| paket8-091.md | 15949 | 7fce200d9392f8aff9c07554589cb22c3fc90074308567a1b730149d0d1c8b8e |
| paket8-092.md | 15184 | a5bdfa25c6fe2cd3acfc339588210b6e2eadece7308a82dd9c102fd8576a1d98 |
| paket8-093.md | 21910 | 2480c17a7cde9e128d5dbe54e317871c0c56fe5044b26880ed19bea9eb92f547 |
| paket8-094.md | 17563 | d5321c3df991046a57a71bdebf5b4552428eb509bb0b99a9f0f9f6ec808489b6 |
| paket8-095.md | 18040 | e3e7f798eddb242b23058f88220c8cc28143895f95b1217176116bccbbe03167 |
| paket8-096.md | 24666 | 6aa93a7101ead0bcaa3b29ba08156731d2349726d8e5989c9a3789bf6a37d70e |
| paket8-097.md | 16636 | 3d70f73098a7088b29bd6b1da6cdd3137fee71651e8555936ee0fda9fd5477cd |
| paket8-098.md | 22197 | d70cf62d222614c9aa361071d4da10318d3a315b8e45cd3444db9c280a075d15 |
| paket8-099.md | 28576 | b5b002edd641ba5b8c93844d4033966d9a97b0dbbe883b4506712b89a1316faf |
| paket8-100.md | 28331 | ddd8ba7b951724ec8041b564c043c81e5f7db5db4efdaf33c4fb5c42cab2a5fc |
| paket8-101.md | 11129 | 617b4119ca6c681e5e674d45f5ab815dcfbab52e1d9a9d5f6318b46b821b2de0 |
| paket8-102.md | 7345 | c66d85536eb74d081b928e87742518c4a660058dd0632971aaa28157d452c7e3 |
| paket8-103.md | 8388 | c0334d78aceea0f24eef952771f33507cd8a8066639ec467601a295164bef127 |
| paket8-104.md | 16324 | a104c8c692a756eedf90d7873ca0a412e6a98c2f6178f0856098883725543f9e |
| paket8-105.md | 19962 | b1414bda7528a2182c6883ca7ff592cde103d5eefa1cc1b1360516dc4dc8866a |
| paket8-106.md | 16928 | cb01d9d3bbd6009dcaf91c7bd0e03e732e45c59ca76998269e8782a934e57814 |
| paket8-107.md | 12648 | 3e7217260372cb2be25ad61fe28718bcbe83c11d2d743024e6a4a231b3461e1e |
| paket8-108.md | 12454 | ea6256ea9d113c5166d97321d86e090b3e1edc7a0bca7ba4ecba9c6a6d092e13 |
| paket8-109.md | 15270 | 00c7b5e99dcc69a43d38461b35d4f655c1ac9e2206294f113c46f6632dcde551 |
| paket8-110.md | 15981 | 4d0dbc952a06b9d91251e6fdb7aeee967681b83e53fd4283690020333d2bb38f |
| paket8-111.md | 13745 | aa4abd9b7faf85839564d6689468bda323667e9d6355d12ac00e96be62ecb251 |
| paket8-112-01.mp3 | 321036 | ef4504ccc4a214bad5de4ba678223b2bbc97cbb34ec2ad61aa00c274d8635e79 |
| paket8-112-02.mp3 | 321036 | 9c7fd8be7f32e62a053d91e7801d0baaee30473b8e73e1676100ba2654828838 |
| paket8-112-03.mp3 | 321036 | 5f4bd751897ea57d6dc3f59f7372d67e3f23de2b238d1124e548150a3e7f0abc |
| paket8-112-04.mp3 | 321036 | 27ab1a19f497a393106d38db55019a348b119bee7d657edfd89e02057fefd252 |
| paket8-112-05.mp3 | 321036 | 8d021f356c52ac3f1630cc906450203bd9c5857c175c8feb33a44aead8fd1363 |
| paket8-112-06.mp3 | 321036 | 7ac694c66e61034d56c7be8281654b759ca2a67d9593329ae2321f605610edc4 |
| paket8-112-07.mp3 | 321036 | aa3b93776f1c69b960631d58416b5c856c7ef10e07000316f0754e55a3274bf6 |
| paket8-112-08.mp3 | 321036 | ad871ece10a76f6b3027d2964916ee545d94e916f14404207f042ebb17597e36 |
| paket8-112-09.mp3 | 321036 | 6c700170b5d5676701a95282c007000fa5c48e50ef7814ad311c003918820459 |
| paket8-112-10.mp3 | 321036 | 67872627ec2d4a83ca41b2bd61b3eb435bc6d8bd4b9afbbcaddda21f867c3d61 |
| paket8-112-11.mp3 | 321036 | 48da01d5bdd37d0c6eccaa04023c23f53df90ebd72b7e143c904816fdd7f69ef |
| paket8-112-12.mp3 | 321036 | 0337d8ee916bb3bbaf92779fb44c63992432968e763c2bf5f9b9eca6181c798e |
| paket8-112.md | 6542 | 4fd29630186f2e1ba6a86655682a79dcb6301fa666838307c70af84f65563aa1 |
| paket8-113.md | 3447 | 64d49d8eae35360848dc9f137c66bfccfa0c61f75dcb86063c8b133a80818adb |
| paket8-113a.webp | 773634 | 477dbd9b25f29130db5cf828a4a76b1cf55c4634e5762bc964eac759fb6c9ba1 |
| paket8-113b.webp | 606196 | d5e10456b0c06edb8fb2589ef049045acf62fe5d3448ad9882632e4e450cd292 |
| paket8-113c.webp | 855384 | 5becb16742a5a0fbd93f633023816f921bf7d6bbaffdcf791804131650c98c0e |
| paket8-113d.webp | 832666 | eedd7b6623801b3f22487ecc5c4d9a2fa5bd9e2b3466f33677ce348657dad606 |
| paket8-114.md | 4520 | b892fb009b666850ad524dd3ad8cf1c1daf732385264a73e1735d731589d3d09 |
| paket8-114a.webp | 742434 | 97d586a89f6672649e4473cd555599e51c9dffcf977a1a1bed6dd988ab3941c9 |
| paket8-114b.webp | 736830 | 5ccef573ea7937b4be6f86b18170970664e124d395419886eba7725d1f85794b |
| paket8-114c.webp | 911488 | e558fc9b7fea6856f5fddc1ac03df640a28bd511dbc9baa390b34355b7f1f7a9 |
| paket8-114d.webp | 816892 | 6991c1fc21d90ca586a3f20969c51acbcd9b05a8163a3185d26bc84c98969981 |
| paket8-115.md | 5866 | d5023eb4c6a2ea7a286eceb80a6fd67a788f4cce65cf4f085cad9c1ab0029337 |
| paket8-115.webp | 2498742 | 0ad70a8677b41aecce3478de9fd5641975dcf3ccf574b66f27d3de70e39a43b7 |
| paket8-116.md | 7128 | 76c31b6837e175eb1eeed300dc6a2f0a15e5aa9afb5491251fc4fed662bc4f86 |
| paket8-116.webp | 3293554 | 4eb9ad83b3690e1a91290af1267c58948a721de711b098e1adca67deaecfa659 |
| paket8-117.md | 19761 | a0e539d1218f489cc02bd6acad79d96d678513ef2be1c29572867318cca6aa40 |
| paket8-118.md | 13885 | 5a991ddd161c20d4ed22bbbc4fd3024de2e3a4e24914f72e48abefb83b2c70af |
| paket8-119.md | 16453 | ec83b30bfb764306cb9515f6b59231b9fb4d5fc2a3430c11d0aab20eb0b320bd |
