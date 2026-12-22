# Thornvael — пакет 6, задача 120: финален доклад

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: всичко е чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Числа и текстове се вкарват само от екипа след одобрение.

## Честно как мина пакетът

Пакет 6 (120 задачи) беше пуснат с прекалено много паралелни агенти: общо 109 агента, 106 от тях в първата минута. Това удари rate limit на генератора на изображения и остави тихи/заседнали агенти. Ивайло спря пакета сутринта на 2026-12-22. Готовото беше опаковано в 4 zip части, а липсващото беше добавено после в отделен файл (допълнение), последователно, без много агенти. За следващи пакети правилото е: работата се дели на малки последователни блокове, агентите се изчакват.

## Какво е готово

- **120 от 120 доклада** (`ivan-*.md`) съществуват, включително дописаните в допълнението задачи 28, 41, 42, 43, 44 и този финален доклад 120.
- Общо deliverables в папката на пакета: **382 файла** — 120 .md, 144 .webp, 118 .mp3. Служебните media-generation json файлове не са включени в архивите.
- По блокове: A анимации врагове/босове 1–20, B NPC/герой/наемници 21–32, C свят/време/UI 33–48, D икони/портрети 49–64, E текстове/codex/куестове 65–80, F одити 81–96, G маркетинг/wiki/локализация 97–108, H звук/гласове/музика 109–119, финален доклад 120. За всеки блок има доклад с направено/липсва/чака решение.
- Липсващите листове от rate limit-а са генерирани в допълнението: `achievement-icons1.webp`, `achievement-icons2.webp`, `achievement-icons3.webp` (задача 56), `currency-materials1.webp` (задача 55), `skill-passive-active.webp` (задача 53), всеки 1600×1600, magenta, без текст, проверен визуално. Докладите за 53, 55 и 56 имат дописано допълнение с резултата.

## Архиви

Първа доставка, само готовото към спирането, 371 файла (114 .md, 139 .webp, 118 .mp3), проверени списъци, без дубли и без вътрешни json:
- `thornvael-paket-6-part1.zip` — 21,935,046 bytes, 40 файла
- `thornvael-paket-6-part2.zip` — 21,737,401 bytes, 40 файла
- `thornvael-paket-6-part3.zip` — 20,609,387 bytes, 205 файла
- `thornvael-paket-6-part4.zip` — 21,631,135 bytes, 86 файла

Допълнение, липсващото в отделен файл: `thornvael-paket-6-dopalnenie.zip` — докладите за 28, 41–44 и 120, обновените доклади за 53, 55 и 56, листовете за наемниците и UI екраните, и петте нови листа. Размерът и броят файлове са в съобщението за доставка; архивът е под 20 MB, затова е един файл, не е делен.

Забележка за размерите: пакетът искаше части под 20 MB, първата доставка е на части под 25 MB по по-късното правило на Ивайло. Допълнението е под 20 MB.

## Какво липсва / честини ограничения

- **Мащабът не е проверен на живо.** Арт листовете ползват мащаб от standing листове; от playtest-а на 2026-12-22 героят изглежда прекалено голям и проходите са тесни. Slice A трябва да даде живия мащаб, преди артът да се реже и вкарва. Enemy/boss анимациите остават чернови до тогава.
- **Задача 28:** walk листът е една фронтална ходова поза на наемник, не walk цикъл и не страничен изглед; идентичността walk ↔ attack не съвпада клетка по клетка. Виж `ivan-mercenaries-anim.md`.
- **Задачи 41–44:** UI mockup-ите носят измислени числа, цени и награди. Някои обещават механики, които не са сверени с runtime-а (repair/upgrade/durability/revive, Stamina/Focus, Ironroot Sigil). Потвърждението за продажба липсва като mockup — показано е потвърждение за покупка. Виж четирите UI доклада.
- **Някои стари доклади са остарели спрямо файловете.** При повторните опити след rate limit част от листовете са генерирани, но докладът не е обновен навсякъде: например задача 1 пише, че frame2 липсва, а `enemies-act1-walk-frame2.webp` съществува; задача 11 пише, че hit/death листовете липсват, а те съществуват; задача 16 пише, че special листовете не са генерирани, а те съществуват. Файловете в архивите са истината за наличност, докладите — за намерението и забележките. При одобрение тези доклади трябва да се обновят.
- **26/38 active skill node-а не са castable** според одитите — икони, дърво и текстове не трябва да обещават работещ скил там, където UI казва „No castable skill yet“.
- **Постиженията и фрагмент-валутата са дизайн чернови**, не съществуващи механики; фрагментите са блокирани от дизайн решение.
- Нищо не е рязано на спрайтове, не е махан magenta фон, не е тествано в играта и не е публикувано.

## Чака решение на Ивайло

1. Жив мащаб (slice A) и ширина на проходите — от това зависи целият арт.
2. Задача 28: прегенериране на attack със същите наемници като walk, трябват ли странични walk кадри, ефектите да са в спрайта или код.
3. UI посоката от задачи 40–44: слот за оръжие, цвят на Common, символ на лечителя, кои услуги реално съществуват, какво се губи при смърт.
4. Одобрение или корекция на черновите имена/текстове/числа по задачи — вкарва ги екипът след одобрение.
5. Дали остарелите доклади (1, 11, 16 и други с rate limit бележки) да се обновят спрямо реалните файлове в отделен малък блок.
6. Следващият пакет да върви на малки последователни блокове, не паралелно.

## Размери и хешове

Таблицата по-долу е за 381 файла от пакета (всички deliverables без този финален доклад; хешът на самия доклад не може да е вътре в него и се дава при доставката). Общ размер на табличните файлове: 93,349,714 bytes. SHA-256 за всеки файл:

| Файл | Bytes | SHA-256 |
|---|---:|---|
| `achievement-icons1.webp` | 734,036 | `b171e62a03cd4ad2d1f1ead2939f025473bbe92b919ee3e7637df008060a3f7a` |
| `achievement-icons2.webp` | 749,388 | `a14c8b8f5c46ec812ae5ea4c85e496ffece55ae98cd5f28f8116c92b875a3059` |
| `achievement-icons3.webp` | 485,170 | `2116fa58acbf85a222cb726295a352d903fac2615e4462b3ac06fc2cd9ad2b49` |
| `animals-town.webp` | 431,336 | `49f3d4dbb3e21f9ec2abc3b24c619247b3d5b1a0d6c6888943c8fde07fc7524c` |
| `animals-wild1.webp` | 449,314 | `3a7930d64b72f5485604300b3227e27e22e1792545290b517a8da303dcb566d2` |
| `animals-wild2.webp` | 516,634 | `c983a092f83b06dfdbee337167138aebec0f9658bc0474e1fb80927a2a917e46` |
| `boss-portraits-phase2.webp` | 843,082 | `2ff0f72a0cba918fd72901ba536b5697dd06662f093b3cfff8e84e9147a3ea8a` |
| `bosses-attack-impact.webp` | 707,002 | `14772441aeace4a125832900c796d801ac16de7ef1b28138a538b5a08e2db698` |
| `bosses-attack-windup.webp` | 711,184 | `98d22a067b2230ef7f1d63c54bdebf14e8fb6aebbbd526d7ea76d2336040a469` |
| `bosses-death.webp` | 432,586 | `47c469940250728abbcfa3d456f80ff52918c8d63ad704ed90863892676da47b` |
| `bosses-idle.webp` | 469,514 | `3c043c95dc22f48a3b43e94620a906443c4bbc3a3b7fd4d585d8d154e8f7bfa6` |
| `bosses-phase2.webp` | 768,080 | `31ef9c9eb590faf7f5916731ae0b6bf9c6c49cd1e07612d97142e753baf2813a` |
| `bosses-roar.webp` | 741,912 | `968056a3f926561921a89c645f6238c2f29b5628c03decda126f13e215950970` |
| `bosses-walk.webp` | 565,166 | `5be4d304f066f58c7d94c919c92a3fa7ded5d5be96585fefff4af5686ec55d31` |
| `currency-materials1.webp` | 619,514 | `e4d92d70959208135fad410399e43d69e868099dd184284e4ae1ddc3f504291c` |
| `currency-materials2.webp` | 525,474 | `9b7875932c8a48a2145e4eee8844307940169b3090fe97560aecd53a1e708c31` |
| `cursors.webp` | 397,372 | `3aa7a7b87e1d016ad9b9b4569b78b4421029a8cdf8ba2b7afab1c7e237c38bac` |
| `dungeon-act1.webp` | 696,442 | `0d8b56bd79c58f812ea6fba62dc151140ed5632938f3b1b4c4b5268971a009ba` |
| `dungeon-act2.webp` | 782,800 | `28a7404af28355a60f8a87c0c2acecc37d175409f7a9528451a487aeeda9c3bf` |
| `dungeon-act3.webp` | 682,570 | `d1d65e63dacbac119db80f7cbc1981efee2cfc55e382bb0ee9b133ed3bc8493e` |
| `dungeon-act4.webp` | 643,908 | `ab174afd920a0f38cbf6443691668d2da777c09c33c5aeaad2fe11605199c29d` |
| `enemies-act1-attack-impact.webp` | 577,758 | `08e069a1e51074dd968873bce518720d0e2d672e0e8c06545e876eca652df2b3` |
| `enemies-act1-attack-windup.webp` | 595,096 | `3463d7fc0ef40807f5693a2e3588b8255aa526837535c6ce02f390184718896c` |
| `enemies-act1-death.webp` | 385,094 | `2455315984f0235c4dbff1d844843fb8ac4f6b090d3f6d45b976dcdc37ed231f` |
| `enemies-act1-hit.webp` | 529,570 | `8b260f26c82dc841403087e9bbcb1085279f39e23794d6e4cdec72fd195a618b` |
| `enemies-act1-projectiles.webp` | 339,740 | `711a8455043f28bb47c2f11af807d364069cded3b73e33c245e9eb0bce0993f4` |
| `enemies-act1-special-cast.webp` | 527,224 | `1c109556ec892a8e3885aadd3f6a6ad868c36d86d7f165454520505ae7fe85e4` |
| `enemies-act1-walk-frame1.webp` | 529,660 | `a9d2558cbcd806e494186d11de7a3fd06f68de2aef5205ef801793e2bef875ea` |
| `enemies-act1-walk-frame2.webp` | 567,948 | `1b0d5e846a24dfcb4da1ba6e58ed932e36b737904f6aa9430dfe690d9e2407cc` |
| `enemies-act1-walk-frame3.webp` | 561,230 | `9a8f2d47520e1f8ef5658f5743a1c169bf99dfe2c2dd6155cd5a4b73965ebc1b` |
| `enemies-act1-walk-frame4.webp` | 548,282 | `c52862a17114878bb6b185963bd05b2ea84cae559d907a0a0c7b3edb5e4868d3` |
| `enemies-act2-attack-impact.webp` | 694,994 | `7023ad11af2020769a796bb864320bf4372a9706137f8bac6d7ff903d8c65f2c` |
| `enemies-act2-attack-windup.webp` | 576,640 | `4fdcba118cafc1aed4dad6ea38f836229c24ecb8858e7f9311d12fd03698bc11` |
| `enemies-act2-death.webp` | 421,090 | `43ba21d87fdda568658b4859c48cb24457829894ee3fc0956a570cc8b54ab3a2` |
| `enemies-act2-hit.webp` | 583,950 | `e93ec63c625426757021792035e3c4b199b40c3e0da1186f832e562c90cc9aca` |
| `enemies-act2-projectiles.webp` | 292,328 | `812e2344e70dae6733095639da05f26e98d2d9b87a4f7821eaab9a7df7c60b59` |
| `enemies-act2-special-cast.webp` | 767,444 | `8b7fd1db1e28a742454c458fd033dd588f8ae6fd45fdf7d5e38995cc58b9a237` |
| `enemies-act2-walk-frame1.webp` | 505,072 | `b7c6aeec56af69f2049ef141c5f092c463f08ff9309e6583929c43effef78390` |
| `enemies-act2-walk-frame2.webp` | 530,854 | `2233a6bc871ee7a99ae30d185f695ecc0e57adf45511bd4b562c383cff47ffe2` |
| `enemies-act2-walk-frame3.webp` | 582,830 | `55db7e6b98898b7e0ede5bdeb2948cd938a6f2bfca7e66b02e8ee9cc2f9d2d6d` |
| `enemies-act2-walk-frame4.webp` | 556,800 | `1422fec065b20be310a687ebc55532482f750644884966d9802283dddff57733` |
| `enemies-act3-attack-impact.webp` | 597,696 | `897d4a972d24d0b371741c67041b32f0e39af1f74e9137e7b260ca21b447183f` |
| `enemies-act3-attack-windup.webp` | 622,510 | `1ec9ded04a5f55056cfdc44882a1d4923617b7d3f41e7003b41283f66bdd0d99` |
| `enemies-act3-death.webp` | 519,062 | `0ccfee69c1b5659c7449aedf08b227de05c40690ae6742f107f511aadc18d0b8` |
| `enemies-act3-hit.webp` | 635,550 | `3c2f9a1894c18dc31fd0c258e54f8374e895df2deaa22282f6dc343d2a0d6baa` |
| `enemies-act3-special-cast.webp` | 672,672 | `54469cf6833f2235026f20bc4e374e4322258c80f9f0ab703c5d727092353df2` |
| `enemies-act3-special-projectiles.webp` | 510,464 | `647552eadf1ec81528f3fdee3afba056282fc62bedb444f0162b2ed09bb86b96` |
| `enemies-act3-walk-frame1.webp` | 701,744 | `84e6ad93c75798a6a48118d69fc311d70a1de0e57d3b1cc14afd6efec08b9215` |
| `enemies-act3-walk-frame2.webp` | 630,090 | `c67360a8cc2ace2325f2addc696a8383909ac19f59a0c08b432f9e4e6dd0814a` |
| `enemies-act3-walk-frame3.webp` | 697,720 | `87d03140253d162785143a45413b7b9bd4d1e148aa97957d3fb41a87bf6cb269` |
| `enemies-act3-walk-frame4.webp` | 661,522 | `9510a4fafb3387c3b59143ef8b600934300e992b0e6bf1cddbf3c919db6f89a2` |
| `enemies-act4-attack-impact.webp` | 799,646 | `67ec7f973aee17a4e4641ce1be7e2fa36e04a498a5bf3a9eec0a12598e88ab63` |
| `enemies-act4-attack-windup.webp` | 734,362 | `9ba3f5128c91ce1719da38079028892609219101211a8e1c8f6acab0519297d9` |
| `enemies-act4-death.webp` | 482,718 | `d40022dc54283efe0de1938a268a5a844a80bee87623ce9add2957b74b5982bc` |
| `enemies-act4-hit.webp` | 649,852 | `445b7336303e0beb5b4ed52d67b3582e88e2554bade5ef8a83e7b732ff78f5cd` |
| `enemies-act4-special-cast.webp` | 493,302 | `8527ffa57869615ef072a6107294cdfcfa5177a0bab8ffef47e620ecd64f81a1` |
| `enemies-act4-special-projectiles.webp` | 335,302 | `45fede23d3e794cdb1268a56b9458d9b20080861579d8ed390a59ee6183519fc` |
| `enemies-act4-walk-frame1.webp` | 736,952 | `f01af67631709a2000096b73fcb262f4fd201e9ff5dd507dbe85e856b55b87e7` |
| `enemies-act4-walk-frame2.webp` | 707,330 | `5b67545cbf3b97cf7b2c557e336312086fd3d2b6edbadaa36198472f5a80198a` |
| `enemies-act4-walk-frame3.webp` | 724,566 | `ab3bc4d94623406840e4782b9e1d4dde15170be326c00c07241d4ed061aa863a` |
| `enemies-act4-walk-frame4.webp` | 710,958 | `77c8336deb8a6f3bb0343e4ffce5ed8ea49ba90b689ce73d60cbec3e1ba4c50e` |
| `faction-variants1.webp` | 744,268 | `b6d1452a2a37925e290ac1d26e8f0c6188ec82e3aecfda271cd9a32942dc2671` |
| `faction-variants2.webp` | 761,244 | `0d8908c3350e512238a3af8fb95c98de052129ee9a0b7b09eb91e94d2c81dbc6` |
| `ground-act1.webp` | 986,182 | `db26aa0cde1c784b215750408304e635f625a67e372e9c99c190eeee77ffe136` |
| `ground-act2.webp` | 1,102,256 | `977ee0cbae2ac68d11ec71518159bc4f22a8061ed362735d8f827409c7d572c8` |
| `ground-act3.webp` | 855,320 | `28f048673b5ae31244d5f0d5263106c4f46959bb88261fb062ead1271d99dd48` |
| `ground-act4.webp` | 1,199,012 | `2d2533c55b9cce94a41fb7896b334dd08e73a9fcbea19572acb20064c5e3682e` |
| `ground-effects1.webp` | 935,516 | `23c8ac48e044015a0f5f5d5c2225a1cbddaaf01f3fae06ca91f6d0645e5d9472` |
| `ground-effects2.webp` | 966,140 | `8481a8ff57aab0f8f2612c306fa67c74417ea19d509c12179c48110039903284` |
| `hero-female-extra.webp` | 609,320 | `a56ee913aefdc8531f8f2c898aa5e8bca1f6edb88f9c9e14404c1582dd83ff3a` |
| `hero-gather.webp` | 535,920 | `cbab1ab9d5a5410a15c68f744c34229257ed62159dce19e20e0105697dedada6` |
| `hero-male-extra.webp` | 410,536 | `7b5f79348cec7a6fc3b790b0e3b16762736159cdc999d6052a27f622da443208` |
| `hero-portraits1.webp` | 539,684 | `de7adf33c57fd7d3838d185181faee3d14655fe717fc8e3464426555628898ca` |
| `hero-portraits2.webp` | 535,452 | `5637e13fbce7d03c0fd4958eb84a80053a97faf37daaaae3c93ef1c80fb455c1` |
| `hero-traversal.webp` | 348,352 | `210b626de6fe685322faad30674fecc0e7b1b08c4508654824579bce8d3aaa4f` |
| `item-armor1.webp` | 590,374 | `69eabba6452ebb29be737e76ffba69cefe432f67dea2d2c8bc9f4e719f223e26` |
| `item-armor2.webp` | 529,210 | `bc87cc626b3be3264243542197200e90d01ab7c1eb16b1205d4c2f77d45cec31` |
| `item-consumables.webp` | 456,294 | `693b5ad32ec28e7347fd33e5c9de4a9e5c8b435c430fce892ec3cb1beb557efd` |
| `item-quest-keys.webp` | 498,098 | `28d5e379dba4e0ea8d0ce2510a6df71da07695a3f5b98cd8d3754a8ac6ddcfa3` |
| `item-weapons-rarity1.webp` | 610,172 | `decde9b55bdf8e945bd1a2be74db382d6c47d52f21288d1fc5fe2a71842a27d3` |
| `item-weapons-rarity2.webp` | 516,096 | `cecff2f0d7eccbca006ee51a80f9db3a1bc4fc1506705ed83d80331b4fad8c7c` |
| `ivan-accessibility-color.md` | 4,564 | `d4d013cd198542423ba9700f0709d6adba06e0d45ce4ba0c516c4d9b9b989ea4` |
| `ivan-accessibility-controls.md` | 4,610 | `43b845d7f0d0e764e0f2b0c3f3320da85285a3ef4a4028d302db88a810e68e80` |
| `ivan-accessibility-text.md` | 4,350 | `bd537485b73a4a5d54ce25e669ee915b4cd44a4a11aa2c5e45ac9bffd7d253c2` |
| `ivan-achievement-icons.md` | 11,190 | `11f55621a67ddd01434be909c79522ff1c6c3e29b1dbf72a7da8cc44cb675176` |
| `ivan-animals-town.md` | 6,995 | `2e81e1a2628bc23004e054bbbd46156c8001062c352512131a00f98679a7c6ff` |
| `ivan-animals-wild.md` | 8,090 | `44682bdcaf3ce35cf85dfe2d2c8141d66217905504c0e24598f80663df0370b5` |
| `ivan-audio-audit.md` | 7,663 | `4bde88e613c458650eacab2f792b5fbfb7f7dca165df3dc573a8962a71ddbbec` |
| `ivan-balance-bosses-audit.md` | 31,331 | `b103ecfc4e7ff192c4c53a54e5fc12f7c77ba141b2fe2fc594d83227b950ebbd` |
| `ivan-balance-enemies-audit.md` | 31,235 | `673299179c52803cdb33dd42ad6214df94631c9e44d10568b76b852db1bcdab2` |
| `ivan-balance-spells-followup.md` | 10,901 | `5e81dc6ef96b5e206b7d09c63fe0176d0e7f8b8ed885794f80139260d77d75fc` |
| `ivan-boss-lines-expanded.md` | 6,281 | `a3386b83f1e6ad1daac1d5355bc9f8b472895f14761d473bb96115fbde93498b` |
| `ivan-boss-portraits-phase2.md` | 4,343 | `76ca839eb4260b61eb34c57184ed658124ff607f63125c9428c2bbb3aa500393` |
| `ivan-bosses-anim-attack.md` | 13,366 | `9b775340ccd8e713e46d855859b0a0cb36aaa5badaa996071b30dead98d27639` |
| `ivan-bosses-anim-death-roar.md` | 7,812 | `12167d3123f12b1f4be1b1232788072d26fc0cf4ca413fbfe35cac96bf5bb35b` |
| `ivan-bosses-anim-idle-walk.md` | 9,777 | `938d725c20e41e35aa91f972d56d7e0ac5313f226549413e6d0d91c5c1a1863c` |
| `ivan-bosses-anim-phase2.md` | 7,081 | `648daf4fb8e5828f3819f86e29e8316db6ce614fcbe64147e911325188f5f2ff` |
| `ivan-codex-act1-full.md` | 32,754 | `f271ac59198f13bfe5c9ad1aa2905443251ca6d30683f513372943bdeecae660` |
| `ivan-codex-act2-4-expanded.md` | 50,918 | `0ab163028bbc060108191ab5fa27f87e59ba6616f256d0ba716eef439bfd5948` |
| `ivan-currency-materials-icons.md` | 7,087 | `479d13764d8bd0ab403d577fd1be4ab13bdc9ef19cad9eee1e1c1ea31ed08536` |
| `ivan-cursors.md` | 2,721 | `25af95c7f0e5b79f58349d828197aeef7cc5dc5450b6d1f9841b6834d1b6321a` |
| `ivan-day-night-spec.md` | 23,224 | `9f7428cf6d3f340ecc9766a4e8acadbfcf5586ec833693c2eddb242d1b544a79` |
| `ivan-difficulty-curve.md` | 5,603 | `3e664085fedd4183d844c20b52b6b70f0a7369359770fa7d60a0e4d2afdf694a` |
| `ivan-dungeon-variants.md` | 6,556 | `a43c02cae0e12840de1d9f1a1468f21ad2f32137e2cfff19a008880245d0d46f` |
| `ivan-economy-income-audit.md` | 34,009 | `f1b7ff5a5db4888a895fe0890976a6cb57a6359cdd68fe40079a8c143872ab22` |
| `ivan-economy-prices-audit.md` | 29,932 | `826988534b1990ec740d266f9a957ae3969754cf6d980817d4819981378c7c6b` |
| `ivan-enemies-act1-anim-attack.md` | 3,773 | `15c07026fa29bcad2461949618b29b0df8eea6adb9f2374320f1272081f9aa4b` |
| `ivan-enemies-act1-anim-hit-death.md` | 3,912 | `37b6f2220f51eac3b6ef6f1a3c8c206fe951dc47405aba23dc50b17973e55682` |
| `ivan-enemies-act1-anim-special.md` | 8,253 | `84b6dc7ebfc009005c851caccfeebc91b868b74d157e29edf293bcf83a862a7a` |
| `ivan-enemies-act1-anim-walk.md` | 10,620 | `3f90cd55735bc0098c4414934ebb80deec199b2421354fd34aa7d0bd2d5f31e3` |
| `ivan-enemies-act2-anim-attack.md` | 2,518 | `fed40e1adc338f5403c560322efd42c406faea8c16ee8299517badab6d783b5c` |
| `ivan-enemies-act2-anim-hit-death.md` | 2,143 | `73f65dbae2430f31f447851ce99f9b0880d3d074c66951798c2b1ffe06d31f9b` |
| `ivan-enemies-act2-anim-special.md` | 3,426 | `5899b7749f0f093914ae42eef7eb01b94adefdf5d219f36613704814ed3784c6` |
| `ivan-enemies-act2-anim-walk.md` | 3,033 | `bec32f95ed2a84443d5fde5c9551f706e26017e8fae41afbe56116480dd7508a` |
| `ivan-enemies-act3-anim-attack.md` | 10,054 | `4089b40a09f3f5b3df3210f1e58377ba7296e243c816f9c7a5d048b48af7fb36` |
| `ivan-enemies-act3-anim-hit-death.md` | 4,904 | `fc1758c8ca3ebc800046614ab90fb7022062fda712a054ed5932121dae5e351c` |
| `ivan-enemies-act3-anim-special.md` | 8,562 | `b1866e410d1fe0d589e9083e9932cfad82aa63d581db7dd042c7af3765fbfdb5` |
| `ivan-enemies-act3-anim-walk.md` | 5,346 | `d80e8cfa28d869a11699402df583c34567bad90c9a288335f26bae740ef7483b` |
| `ivan-enemies-act4-anim-attack.md` | 7,101 | `e48d707e408f7fcde0e844e7ba2ca62117ef0998c487027519f47a260d797c68` |
| `ivan-enemies-act4-anim-hit-death.md` | 7,649 | `72b3e7809aee4ebd16405ff6a5e493a88f5bccbf8e8913f828f767eb88772eed` |
| `ivan-enemies-act4-anim-special.md` | 10,086 | `d6d49422251362b5f062234605c1028f02622b54575f6e13adbcb2c3171e47fd` |
| `ivan-enemies-act4-anim-walk.md` | 6,531 | `32701fbb658be2f0ba062d95b31af2e56a36c72c8cc79a1888622721a54e4658` |
| `ivan-faction-emblems-variants.md` | 10,157 | `395a152923333602131130711feb0cf4f2fafc5ffe54f1e115c350489099fc70` |
| `ivan-fanfares.md` | 2,835 | `b4e1e851e6a34d27403c33663a263795e3455c147af6bf69e604993a236462f1` |
| `ivan-ground-effects.md` | 3,673 | `e35d488ab954fe3130efab06dcacdc18a7199d92263bc4af28a5388d9f3bb168` |
| `ivan-ground-transitions.md` | 8,931 | `526e58074d832b37e27584b3eb8942007878aa11f1bb31e6aecfd676b785bd7e` |
| `ivan-hero-female-extra.md` | 3,080 | `d422977dcac9434dd3780aeb3433fd3434547708bd4710960e195d19e424d85c` |
| `ivan-hero-gather.md` | 2,622 | `94ccb6038b082a6498c1d74262c45d864d192fb5afce207358705f8c895b16b5` |
| `ivan-hero-male-extra.md` | 2,974 | `b0aea1287c8d48595823353af61db2be1280e12035bbf5489bc72e5f9c8fcf90` |
| `ivan-hero-portraits.md` | 5,849 | `ce911a8ef5776bc6084d00b3ede4290ed2c783e6dfde5a0e6329c35b4bc332d4` |
| `ivan-hero-shadow-spec.md` | 28,440 | `375e04a975cb25bd4547d5689ee174dc1432a70cf141ab2023e8520a693993e9` |
| `ivan-hero-traversal.md` | 2,377 | `2edf82a3dca3efba27134ebdf0e7de35393c7883c0cce812b3efd1c6663a1de9` |
| `ivan-item-icons-armor.md` | 4,174 | `456cd1693c299e4591d5bffb81a549266b8c9d3ad9c6357260ac27e44fd33eac` |
| `ivan-item-icons-consumables.md` | 4,324 | `39809fd8d5d9f7612d1c783030ffa12a650a8822c3bd25915903fb55a2a19c36` |
| `ivan-item-icons-weapons-rarity.md` | 4,326 | `3b0ecb5ebe62bf2e9d5358811a33996036ad32d7e5f33c791e709f07065a3d3f` |
| `ivan-loading-screens-extra.md` | 4,223 | `c0fe7fe40625450b1590eb780b4f9024ca173c94fd884e01df4d963b78d10962` |
| `ivan-loading-tips-60.md` | 6,298 | `e2cc82ec6e9c6a21bdc8052fd2a763030b9cdb19a2f1421ec1ad81034aa93fd4` |
| `ivan-localization-bg-glossary.md` | 17,516 | `3fe1f3ec35586595bfcb8bdf310957d0fbb5aa768c48b8b3fffbd433d54dcdde` |
| `ivan-localization-bg-ui.md` | 9,841 | `d914fe52cbdd2016ecd7b65c16cb455a201153db6610b7b832c5ddeaeef7aac7` |
| `ivan-localization-priority.md` | 9,258 | `c11d330754a2958cd97c9ce26862ac331cae299d660b3149448c173384032d20` |
| `ivan-localization-readiness.md` | 36,997 | `02e6b5dd27065abade40ffbdf1bc3d2ed5b80a01568485df615fd46bd33ed566` |
| `ivan-loot-tables-audit.md` | 37,953 | `17e48893feb02ccdc85ea35c3fe29f705733e2b5b8e6499c50400972329e7afa` |
| `ivan-map-markers-full.md` | 5,005 | `e45fcfe01bc3892bc9ed5b170c081fc793309efacbebce7bdd5e11fcd92a72ce` |
| `ivan-marketing-posts-30.md` | 6,089 | `a86e1ecfa064160a52027e4fa93ab92611bf33548dc2b34182eaea95ec9df4a2` |
| `ivan-mercenaries-anim.md` | 5,139 | `f8c49e95d5d01625edba992315d475cc1be7358997f138658923bd7148a9ae4d` |
| `ivan-mercenaries-extra.md` | 10,175 | `d33838c9cf17a6e4fffa6d081f3a0e4ce91cc31373b34745a073de0a54839856` |
| `ivan-mercenary-barks-expanded.md` | 11,377 | `be7858b638f08c3a47e9ed5e27db75369de6548b9c2f2e56a2423a2b2a9311cb` |
| `ivan-mercenary-portraits-emotions.md` | 6,521 | `9d6b0afe910c9ae319be7895afaab55f241c60622df67a3105c796422901e715` |
| `ivan-monster-voices-species.md` | 6,083 | `c2479f718ea90c9b22dff7bcb72ad421bb11b763605c5216c4f3663b8475f39a` |
| `ivan-music-combat-spec.md` | 4,551 | `ba7859af1e4c383b0d277b877a7ca8e646190e2cdd3e0796a9ab039f00bafdf7` |
| `ivan-music-town-spec.md` | 4,293 | `e302fa1a9dbe37a77beace00fdc2f5c9a768539f3829500fb269ef12a2017f57` |
| `ivan-names-bank.md` | 6,252 | `4a7954fd0b41336f2ca9c8514ea9098a2420d8e5902006d76655849b7bfecfe1` |
| `ivan-npc-anim-walk.md` | 3,544 | `636629121523873d1e9f281b39cf6d4190680534b2e5ac0d1877a60d0922d131` |
| `ivan-npc-anim-work.md` | 2,520 | `1342e274e9998c4251966e81f4f17c6e5cf8db18c215eaf6530f1cc59e362b70` |
| `ivan-npc-dialogues-act1.md` | 18,234 | `7cd9c0ac10b0853458b35ca66519a08ed16fbe0ed600e9be5941c3853bc3857a` |
| `ivan-npc-dialogues-act2-4.md` | 24,938 | `bd601e690fe4fe8086fac61d5d7ceaa8a39806592e14adda608fc374303536f6` |
| `ivan-npc-extra-sheet.md` | 2,549 | `1f3dc51e89b0e722c95bb9ae30d496a093c4a417a7b067b4392a94588fe3a452` |
| `ivan-npc-portraits-extra.md` | 6,734 | `eb70708d20a2c64b92bb31baf6fe94cd15a7a369d34070b4fb88d453fe6ab3ef` |
| `ivan-npc-voices.md` | 3,553 | `e2ddefe57d17fd30ede9b5b98f88188d02ab8c1fc61fce6334d487c28870e651` |
| `ivan-parallax-backgrounds.md` | 5,504 | `aa0ac18dbc0947aaafb14a7fa4d89df40de2af170aa3cbf6c40d416a48831640` |
| `ivan-patreon-devlogs-10.md` | 37,062 | `ca51ef02c29fcde14ce243a92f47c47609ca47b156be849005cc9574df1c2a46` |
| `ivan-performance-followup.md` | 55,272 | `e1de83bdc4677c0743f1345f9969a51ef2f55793fa56e09e9c9e4cbd4ea603bc` |
| `ivan-playtest-first30.md` | 12,795 | `3ea03b6c3dafe97c4afb457ba3d9110e29e01c7d2812058317121e41a79fff08` |
| `ivan-playtest-script-act2.md` | 20,026 | `a715592ddb910f000301288cf15a67395e1528b19f2238c17b18187c914cba73` |
| `ivan-playtest-script-act3.md` | 22,341 | `70b3ceec438a74c130e83de96efe3d9681fd9dd6ca587562ae85360d7a1713eb` |
| `ivan-playtest-script-act4.md` | 23,088 | `3fe9c16ff044c4b390c546261a2c14c6269604a554f768d50982331d4078d250` |
| `ivan-press-kit-expanded.md` | 17,638 | `b9a3821c22cec099b7d273dc5cd3aadf4d2c5b259c6e10cce722665eb6f5ca4e` |
| `ivan-quest-texts-act2.md` | 38,529 | `6247053b1185533322177dc8664ad939e6c3f8a329ca3f64c191e907dcaffc7b` |
| `ivan-quest-texts-act3.md` | 46,195 | `379cf73170510c7e2e5ed7cecf4427b4f5fddff321c79044602b8ed4f00e32f1` |
| `ivan-quest-texts-act4.md` | 8,670 | `e0f64a2e7c37e6e1d2b65ee079592842a15986da986ff8532e2c25fed3960f0a` |
| `ivan-save-cheating-audit.md` | 30,498 | `299a1547990c96e2623a675a1e524c824defeb07878376ad20dc040d061e14e6` |
| `ivan-save-format-followup.md` | 49,771 | `c54e5713a465aebcbc81e5de6a3c84d1a185512a2e25e3b91e15af2b3beed8b5` |
| `ivan-seasons-nature.md` | 10,974 | `4e138b7300e91737847b4b2baf88ab5f976d0274e061ed9c8ea1dd3b8002d7f7` |
| `ivan-skill-icons-passive-active.md` | 12,894 | `ab6bc6fd6a5bf7561b6620de122b028da840763821d1b9d11a5e529e8564265c` |
| `ivan-sound-ambient-expanded.md` | 3,182 | `7112bddf8fe5f14707b39b702c5d72b4d555e80384d20443f33e3940d5baddbd` |
| `ivan-sound-footsteps-check.md` | 2,797 | `149f4ad1eba4b0ab6372bf6c4b095919137a686395321469cce8b7d5334567cf` |
| `ivan-sound-hits-expanded.md` | 3,134 | `598d2ae4961e88c5a5963d7e44b6a3d0c9876706ba404b275dccd9e0094bd200` |
| `ivan-sound-magic-schools.md` | 3,346 | `949069e246ac1eae69227e464f78c298f5ae67112619f4aecd5fa452340ae9b5` |
| `ivan-sound-ui-expanded.md` | 2,729 | `b3982453c734d398c8e1c796736eb3edd6a62b8248b11d8947cb380570add427` |
| `ivan-spell-icons-schools.md` | 5,734 | `2ce9624c553ff7988f8c57710e89140de50c5c422138bc51cf0404cf7368cc0c` |
| `ivan-status-icons.md` | 7,060 | `5023d8864775746d65ac7971945b30289d63123a652fd31267c2be97f73838a9` |
| `ivan-store-capsules.md` | 4,046 | `614a85c8d87596de5bfa1ff7fadcace5a442f9a318a24c9aeb49751dd5488093` |
| `ivan-store-descriptions.md` | 6,650 | `e78108b5ec95d48c493d89dc9c3180e83136766975940a98e9ee92bbb54be92e` |
| `ivan-town-buildings-night.md` | 1,333 | `39a88815bcd61dc8b7741a1dd684030f7f855898f9d2d47cc46a443bca7fe2f2` |
| `ivan-towns-act2-4-buildings.md` | 2,683 | `fa305578b614d765bbe540f0011cfab0b81dfdcd8666b8fd8f9873350f10f54f` |
| `ivan-trailer-script-15s.md` | 2,506 | `8fb9fbd1b66f7cdbc3ea76899a3620c7dca4d0064d7dfb7c65a9471d47aff7e6` |
| `ivan-trailer-script-60s.md` | 5,867 | `d5c3d7a23f74e2add638f3db09a172f84153b67c59fee6c5f6f4ab55aa63a10d` |
| `ivan-tutorial-texts.md` | 6,050 | `38992f4e2d5cf03428e1f49a7f8dc74ec1244ee43d509b9d0ab84fc53aeec95c` |
| `ivan-ui-kit.md` | 3,285 | `449db4c240e47bb0272201876e1b2096ef8a0f0ee8d80a7d66f6a49d2e019f86` |
| `ivan-ui-screens-death-victory.md` | 4,168 | `791d0a393c2c1a044d248324bf26e42c78458af97fbcaf6375b15d5028719d50` |
| `ivan-ui-screens-inventory.md` | 5,535 | `a9e5a96550cc70a47bea016e2af28a8e06b896c86375f22cc4b93072afe4810f` |
| `ivan-ui-screens-map-quest.md` | 4,377 | `a42bdebab12131072b4d08728a69ea922434fc67c7b30fe999a7d325ae392af2` |
| `ivan-ui-screens-menu.md` | 10,717 | `02c47e5fbe0687536e84f29fd72f9c3dfdda290c2c4aef4f6e48b974a6ea702a` |
| `ivan-ui-screens-shops.md` | 5,587 | `b5c1358481ddf95d406e6950e327c782fcd256a14d6ae93db3b8411b6c6e2206` |
| `ivan-ux-combat.md` | 58,502 | `b2197412740b28bb86bc15095a3c540e622b34c84201c933d9cc2df5f8a35a22` |
| `ivan-ux-inventory-shop.md` | 39,635 | `202ffd32ca4a17cdd0f9df1fd017f139aba8a9807ed541552e22a6f3bd37ea35` |
| `ivan-weather-overlays.md` | 24,081 | `7be0de2e1bd1def0d48a33986821f9332bd4de20df4643103e4768ef2c509bbd` |
| `ivan-wiki-enemies-act1.md` | 7,465 | `eb23bd56073f5a98dcb2ab00360e6e1ce46b1077389722e00bc268084d995049` |
| `ivan-wiki-full-structure.md` | 10,354 | `752b667bd525c88f691ec4939e08fe56ce6ea69155512a8c4364f660ffb7f660` |
| `ivan-wiki-items-spells.md` | 25,546 | `dc8dc0fce6aa5555527c704286a28fbff97036a27cd1a3a812071c539a19ad34` |
| `loading-extra1.webp` | 527,464 | `abd03e9275dfb615010b9271adf24904d35e53eba55749cb978f3b0f33380f18` |
| `loading-extra2.webp` | 613,572 | `f4b8c7d1d10738f86c64c4b10101f7a033d8f47571a8790b4af7b3d812c2a772` |
| `loading-extra3.webp` | 525,840 | `02731ba5d906198f704913fbcfead214adff8339a8765746562ffefe2b4b86eb` |
| `loading-extra4.webp` | 491,544 | `91e4e47f5f9441b188caf3910ca81bb482092b89825b7ae49122e63f98e89298` |
| `loading-extra5.webp` | 406,482 | `fa5a5cae5561f2638b318d47b87c69d766dca74e283de0551120af5f7fe02736` |
| `loading-extra6.webp` | 465,866 | `2d26087d749821674cab8c6d75cbd40c39d8cd39736d929a1450fae20b008b37` |
| `loading-extra7.webp` | 455,600 | `a76cafc7902d506919c76538c5355ccdaa3df65163e82e3e449517a3cdabc625` |
| `loading-extra8.webp` | 488,196 | `3274b2d21472941c3e18c06c694ad5e0e3e74ebfac80961c8c729fc1b0069bef` |
| `map-markers-full.webp` | 264,380 | `b77d1341c88a2d2b59c76663e1cf1189d45bc50c305ad9c64c16c6bcad483231` |
| `mercenaries-attack.webp` | 646,592 | `cbce61a94d930fb3874ac219117419c34fb7d8efbfa3904afe2868585bb93108` |
| `mercenaries-extra-portraits.webp` | 820,374 | `d45294cdf417e7fde0880c95ac99f7e789ae719aa06c24543ed8c61ba4bfc352` |
| `mercenaries-extra.webp` | 593,518 | `fd83e091494bcabd3d98b1f087a7ff5855fe1cfeb5202567e4fd3ed22f066457` |
| `mercenaries-walk.webp` | 522,674 | `cea44a7225f55edcf5ee9a07960d5a7df91ae24daadc8b99ad7dbb300e0b217e` |
| `mercenary-emotions1.webp` | 533,098 | `ec4b1b7c82e6ffaa28237e17bc315badd8d998fbfd2c9f65b8a49fb363bb449f` |
| `mercenary-emotions2.webp` | 632,922 | `bc70323ef795e58b87c0ac6ae555fddc013faa7583d0af491887489e7459027d` |
| `npc-extra.webp` | 453,968 | `2259cdd6bfd8ee4543daab05aa73f34b7c614f082683fbb2ccba1d0c6e121ab5` |
| `npc-idle.webp` | 399,270 | `9f8d4da92379385947d8b8273d75d76c2850a2c37da7631c1481d0a608d153b5` |
| `npc-portraits-extra1.webp` | 505,480 | `25d793099ca90b55ac942770899e6a54df73bc0bdfc9c9b175ad24415c9c06b3` |
| `npc-portraits-extra2.webp` | 479,828 | `12d07a160e98eff01bfdfa3059e7116cbfa522e2bca48e8af7ea5c42756020ec` |
| `npc-walk-frame1.webp` | 400,616 | `bc3067c8592b47b7197fe17678eee44355eda73f7e429b3a3ec55ddf91eacd74` |
| `npc-walk-frame2.webp` | 440,374 | `0a713fe3b1013bbdd8dca39fcc3cdcf40312152a8830da55db36f65882cdd9e3` |
| `npc-work.webp` | 522,470 | `501279e206568778f146709fe68d774becd4300389cc70dc21093db1fb4ec8dd` |
| `parallax-act1-far.webp` | 121,652 | `b381f5d172e1f2381f3d0416992eea3364aa08e434436fb39d2fa799872213ef` |
| `parallax-act1-mid.webp` | 621,442 | `e0e7f25df0e6c3fc6a8870381dd64b1c0476ce21984dab88d8659be2b90ccb7d` |
| `parallax-act2-far.webp` | 278,176 | `ea3a0bfcd6a712e1b418e96479dd775861ee79d8dfb998d1c002cf321ab2a571` |
| `parallax-act2-mid.webp` | 693,790 | `75c295b07bcfc0c8a102f08b26dacf94d2036adb2daf105a7df9ab2872937989` |
| `parallax-act3-far.webp` | 276,752 | `0c07f3ea4227c1019d860b026e8a4ccc302c0e577e77e6a10d3f4187b81f8927` |
| `parallax-act3-mid.webp` | 245,166 | `e96ce0f67a922b6781fab82494d2a0757d6bd9ec3b2a872899e95f96ead6e4af` |
| `parallax-act4-far.webp` | 210,638 | `2806adc936f964b900d1b8920ace26a28940ee62cd1a20f4659c65e31b7aad9d` |
| `parallax-act4-mid.webp` | 319,704 | `e258126ddc570ae3788eff1d88ee83edfd80e5cf29daf43d91e49c946794b71d` |
| `seasons-autumn.webp` | 659,602 | `f51c0349ac7719dc526f99a3367691af6d435cf8b39a379bc619b8325079186c` |
| `seasons-spring.webp` | 673,836 | `7d832011213e450e00137bcee94dc969ef6eff4bfd1b0a02ad5bf15ef22152ea` |
| `seasons-summer.webp` | 651,036 | `b6d0842ad92ca2f861dd1acd15655566294e71c42ae6ee8d1288a9563090cffd` |
| `seasons-winter.webp` | 740,718 | `b42caff3abaa90c14ce6f57e23b97d64205005f265d384430a057b0ec4ddc7c2` |
| `skill-passive-active.webp` | 696,610 | `9458d598ba4f67ed35fb01464c8fda530fe510bae0646f437cd6d29432a28079` |
| `spell-schools1.webp` | 820,776 | `bcc4f9db3105a0773594e03a8ca8d8cb4d36cfa222a4f210fae73e67daf6fc95` |
| `spell-schools2.webp` | 694,440 | `4a4271c8f918d9d297962625bc1532052f65486bcfbc1132ef220c5233b6795e` |
| `status-icons.webp` | 263,990 | `04e03fadac68628a727b9f9003f269cfd2f7236a68e65f05a835a0f057bcf610` |
| `store-capsule-square.webp` | 645,500 | `6b679dfee9dfc5530d800ebe90fab5f47009fa43bab59c8ae63fb623e87e3135` |
| `store-capsule-vertical.webp` | 778,998 | `5e9ff23515f363c6942e1866b79854ca8169e5c8a0271934285a69c1f647b8a6` |
| `store-capsule-wide.webp` | 758,094 | `7a2e4ac0bcbf5d854502367dc8429e6368e3428da38cf5f96f39dfcfc975d66f` |
| `town-buildings-night.webp` | 748,964 | `b87281a2186a031e7920a53a68b1df655bf38cfc6160a513a2abd6b5325b4162` |
| `towns-act2-buildings.webp` | 851,192 | `f8374956323049015cc9e97310650bdb26491dfa15e76e63dc5d98b052d5b100` |
| `towns-act3-buildings.webp` | 762,786 | `f2e0b398a30bddaf88fd2e11719a6f19b823e987a21bc4f87c3e2ea76d38b193` |
| `towns-act4-buildings.webp` | 702,784 | `4ba014cb71e72ab05c3ea789132c7fa845682d1c04a043c6c6ced24f8c2da3d0` |
| `ui-blacksmith.webp` | 505,818 | `ae3b11eebed99f2ce69d7f8b65642b65473a712cc44c99b49fb1fb150c4cfe11` |
| `ui-character.webp` | 518,032 | `08bd3e37c0bafa284ff8dbda71df463de2012e3e612c58f58667d2cbf8a6b8ba` |
| `ui-death.webp` | 433,666 | `6df16b94b7f705f7d730965ae91aba2c3f67dd61c10f49ba4928702fabe21f87` |
| `ui-healer.webp` | 348,640 | `cb73801138d90df9c0a008ebaa2ee32b054a210040079d66824d02c2977d3712` |
| `ui-inventory.webp` | 515,956 | `06a504340e86ffa9d2cbc17cf4f9166323b65b5546a58453ab35032287623988` |
| `ui-kit-buttons.webp` | 517,734 | `81c96ae48ec54b9cce95a381631ebd262a763957b32984a3e2102aeeddfbf24b` |
| `ui-kit-frames.webp` | 363,766 | `1cc60ac813087e7e4c67421f3eef4ef55ac4b80cb9f7e594cb825bb657438f74` |
| `ui-ledger.webp` | 881,308 | `b6163c9c1267d21792e2af96ff8dbf223bb791142851dc3c2cdc39974fdc998e` |
| `ui-loading.webp` | 623,926 | `e73303d01f0f95daf8bd6899978a03ade17735618ef25e1e51e77f493570238a` |
| `ui-map.webp` | 960,316 | `4a367408f0e48cff246533939801a8280f70f5579bc8e14043e605374738fdec` |
| `ui-menu.webp` | 579,082 | `00098196932765461b75c263911735afb2a400f9418b4ae52a5303e10fcb5139` |
| `ui-pause.webp` | 179,398 | `e19c2fca92e075fa6882781555a63f8d649dc1adcedbd8d725be41ad94dcda5c` |
| `ui-quest-journal.webp` | 826,834 | `8ab4a8d71c9ec0921e823c882d159e10f3d3947af878f77b54b078176cd50fa2` |
| `ui-settings.webp` | 224,646 | `3ca33ff550f64c2caa9560383e716a94a0cd7bd560de814739c71e12236725fb` |
| `ui-shop.webp` | 488,730 | `85c317f4e21cdfca808cd1bb6d0e6bf451f469414f73aaf57eb25a7170ca4a82` |
| `ui-skills.webp` | 529,962 | `d7017e5233ebc407d2a418ef38f435814af74dbc97e1a635d154eff7b839fee7` |
| `ui-victory.webp` | 439,792 | `0e01c4eb5675e142155c1034875293d6cfd9533e454a2fcf1d32d745a67df64f` |
| `weather-particles.webp` | 642,876 | `92516b261f5513ae4c4b7468473a392e1a61026f1657a7b094ca7a8addfad7c7` |
| `fanfares/fanfare_boss-defeated-a.mp3` | 92,831 | `c19ab7924512d5fa48081f8d66638df69e2b320cb6bc2f5b30570e67ab47ad03` |
| `fanfares/fanfare_boss-defeated-b.mp3` | 87,815 | `3bb919ade3ea76ed24c482e6bfc57f6353e31c20e97ca6ddaef097dcb16b60fc` |
| `fanfares/fanfare_level-up-a.mp3` | 78,411 | `4411f20a69457f1829cbcb1950509216cf91a16a18e15a5c4101908cd8128877` |
| `fanfares/fanfare_level-up-b.mp3` | 63,991 | `f85cd71d541a3d31e55b1347b1322bc6add30133c1436dc96041ceeb14168758` |
| `fanfares/fanfare_quest-complete-a.mp3` | 63,991 | `588f27780332c80d8e1ca70dda0fc58c01aa9e25be8960d666fa5039129b8964` |
| `fanfares/fanfare_quest-complete-b.mp3` | 58,976 | `3f2ead7ac8762e683aef20549d6c78d4d52831d0562940d7574f9751584cde45` |
| `fanfares/fanfare_victory-a.mp3` | 69,007 | `3f54c04dcab4ae64d6b1b4c437d55a37d79142102e8033b5ed8f5d8c3b9287a6` |
| `fanfares/fanfare_victory-b.mp3` | 58,976 | `200bceb90a4d47650c17162d02aa60b60e76d1b8b35a235ffacb80f7b14f9b94` |
| `monster-voices/voice_anvilmaw-smith.mp3` | 32,017 | `323b0382867880118062771806d7cb9b38d380f6ab05821538168d5bfce977f7` |
| `monster-voices/voice_ash-weaver.mp3` | 28,256 | `1ecd44a92a62f3c0191656b02db83b98f7720075f88216258c674c1d0078f5d4` |
| `monster-voices/voice_basalt-brute.mp3` | 30,764 | `9018d5497117b598eb7562cca64c8c537126fb64a00fd373fc835fecc1704915` |
| `monster-voices/voice_briar-hound.mp3` | 28,256 | `227718c83410d4af9c0f64522d85fce4b9daf4f18dd0b89be12e5f4e04cd9ddf` |
| `monster-voices/voice_cinder-shaman.mp3` | 28,256 | `79d421f301965b63c53da523e2a0734758ef6a676eae4ac90e91d086e03b97a8` |
| `monster-voices/voice_cinderhorn.mp3` | 30,137 | `dc048dca5d4746d8186268f9334bc51b6915c256a4ffbead356aa8d804665a69` |
| `monster-voices/voice_cinderling.mp3` | 28,256 | `fd87889c4327f43ddd684d1793987da408b0b23ab3b0483b4c53f170cd55d724` |
| `monster-voices/voice_claw-viper.mp3` | 28,883 | `17e4a167f5166cd8503b1efc103068081a8a23849cac0540ef891c3336eb1aa1` |
| `monster-voices/voice_crowned-maw.mp3` | 29,510 | `80c356e6ccfa243667359162e7640c31d15a107b4bdb90c9154c475c3016286b` |
| `monster-voices/voice_cultist-warden.mp3` | 28,883 | `2e6e4669dbc3ae6c0b1b7b58aa9ba2e8dc940542d3a759e5bfceb9b9c0067064` |
| `monster-voices/voice_doom-knight.mp3` | 30,137 | `c1605665e857733de83fe9127ec1945f3139db97023c1c56c728ea4a08eb07dd` |
| `monster-voices/voice_dune-beast.mp3` | 28,256 | `9143528f334dc6ee38b43a50a9e55bb47cdeb5782591691357cf9900707447c5` |
| `monster-voices/voice_dune-lurker.mp3` | 28,256 | `9ed07d64f5de71b01e157e2873857492e3d4c0ed5a0a9631b72e1a02a8d9482a` |
| `monster-voices/voice_dune-scarab.mp3` | 28,256 | `f5bba65f19e2cfbd8bedd51b98f7c9d8af8536c8fec234910634ea5691a5e0c3` |
| `monster-voices/voice_fallen-shaman.mp3` | 28,256 | `5efeefb4e3189c34876f769a1470217ea23a5f1ce06fac55ee3ec41115f6082f` |
| `monster-voices/voice_fetish-blowdart.mp3` | 28,256 | `653e09d250ce225a5e8e3823682529424689aec53d4dd08fdc3d0d1465074d12` |
| `monster-voices/voice_flintback.mp3` | 28,883 | `532b0f7322f345146b440ac6b32574e7fb9ed7297dc75b6f5c5bb71fe748d4e9` |
| `monster-voices/voice_gloom-stag.mp3` | 28,256 | `114326c8ca92b913645efef55e46826ddade0264ac7ead726d93e4af7044579c` |
| `monster-voices/voice_greater-mummy.mp3` | 29,510 | `2dcb5b6c68ba67aa783ee252a7cc118f4273afee7a513ca5e0c40c07c3174924` |
| `monster-voices/voice_hollow-king.mp3` | 31,391 | `2e42cc52e1a067d08be0351009e7388d710b697e8a2b6f1ecd1f35d4ccc2c061` |
| `monster-voices/voice_hollow-knight.mp3` | 28,883 | `ed99a74cf57695d1ff2be5ef493614304c8b9d85f102098f190616ba3366632a` |
| `monster-voices/voice_lantern-eel.mp3` | 28,256 | `2ff0647d0fd4f21898e4225ddcacf11ab8b691bcaea300959dbb7f6722b8b9bf` |
| `monster-voices/voice_maggot-swarm.mp3` | 28,256 | `1f13c44eb27a6d9491aaa56a98590e1d6ba8159e9a86442190c5c7c12fec1853` |
| `monster-voices/voice_mire-wisp.mp3` | 28,256 | `a0260684732ff78208a725157d01f3e8e718bff299bf9dc6dd60c333f0f8eefb` |
| `monster-voices/voice_night-orchard.mp3` | 28,883 | `acbcb34439a3029343dfc227525a300d71a5eb04cb8db616f2044027bacd8f17` |
| `monster-voices/voice_pale-burrower.mp3` | 28,256 | `a04c7e9b2fe7ddb2cb0f92ad4a061650434081cc0c8cd4a22920c6ac3055abd8` |
| `monster-voices/voice_quill-fiend.mp3` | 28,256 | `2e221c792b0121da299fa2e9de6b82839845b1585bde6f13237802d17314e425` |
| `monster-voices/voice_redglass-drake.mp3` | 30,137 | `16ea275eb09e9172054b8d8899b53c182a3daf2603b96937764868705a02a593` |
| `monster-voices/voice_rootbound.mp3` | 29,510 | `82755c0c4a0e7828b0608d4615cd9f01cfa8734f8c48dcb32211d0a913580a0f` |
| `monster-voices/voice_salt-crab.mp3` | 28,883 | `b840241f102b9c43017cb9d004cd998cef10cf1edf8685f91bd7625fa900a4e1` |
| `monster-voices/voice_sand-raider.mp3` | 28,256 | `12a46f18c8c9c60392864a494b220bd9b5605e2efeb77cd7781acac54111839b` |
| `monster-voices/voice_silt-colossus.mp3` | 32,644 | `8d849c889e0e498b3b4aa212411835a846e72e84869123fb478367dc01346138` |
| `monster-voices/voice_spore-matron.mp3` | 28,256 | `12fd44b095b2ced9a188f7133ac08e2ffc6f3026e5c72ae8a9a77744141b65c2` |
| `monster-voices/voice_thorn-boar.mp3` | 28,256 | `2f11e8830cf620d5d49cf31f4bf894e6fc3f77d48ab46d4a2f838bd5bc2f93e9` |
| `monster-voices/voice_wendigo-bruiser.mp3` | 30,764 | `74a9c6b527b4fb9eef1bba31cd52878d5c9dd1b1c4dff5e23cd53fb4f5981b24` |
| `monster-voices/voice_witch-doctor.mp3` | 28,256 | `975704441dec70caec5816189a838382458ce5ca4f16fa0227fff17156aca1bd` |
| `npc-voices/npc_baker.mp3` | 38,914 | `d0dc9a94f2eaa653a71164a96d0b1faf96029c3180efcb25dbfb8c7df2c3442a` |
| `npc-voices/npc_beggar.mp3` | 20,733 | `5cdc55d56ffcb623edf637792ea2b174d67b09c0a72b04938ba54a55e87a9f33` |
| `npc-voices/npc_blacksmith.mp3` | 23,867 | `dd2ca9a1b41afa06ff9410003c8a8ba716db31f0d7faef7b4a1cbefdbfd362d5` |
| `npc-voices/npc_butcher.mp3` | 26,375 | `7720fd641dc07dbc6315ce9f8a2a8afe6cf877564c1392f3570458492d6b5ccd` |
| `npc-voices/npc_fortune-teller.mp3` | 23,867 | `bf65aecc585616399a2c0712fcb6847a51d9b2b2c44e34a737c00b239261c4d6` |
| `npc-voices/npc_guard.mp3` | 37,033 | `44e73b1f3853819de759418d88d20352c31a3bf3cf60a25830db095c797d482b` |
| `npc-voices/npc_herbalist.mp3` | 38,287 | `dbf56e79bfb950141f28a4edbe96bc5fff0a8cd11e9558f1ad250816e635a0ec` |
| `npc-voices/npc_innkeeper.mp3` | 25,748 | `b0e16fca4b220be3dfc49adc06b163b9ce9be809d6fda299bade70a944098b79` |
| `npc-voices/npc_merchant.mp3` | 31,391 | `30dd6185b4edce79bc519f545c7ae5a9e885371cc8e84e1be2f5b14dc04c8b25` |
| `npc-voices/npc_moneylender.mp3` | 21,986 | `41ab0b1779f23f78c4e6a4d43c8e93e522dc3a50be88312642d72af1531dd378` |
| `npc-voices/npc_priest.mp3` | 25,748 | `8e84563883d7f3b019fdcca4f38c8cb39a754bcc3b29eea5e517e527c944c91d` |
| `npc-voices/npc_scribe.mp3` | 21,360 | `5fb3c0225fc14511b1b6141c640f41a88eb59c0f0e2b942b72e3dca4a5ec7193` |
| `npc-voices/npc_stablehand.mp3` | 37,033 | `844d3e3e5acc1c27a89128b73ac90b0615d7d9709143d1b2ff1a724e22a7bf49` |
| `npc-voices/npc_tax-collector.mp3` | 24,494 | `34f674182e4806b39e7b7b13c4529fda2b61d7409d223e3b8d0907db0ea73a9c` |
| `npc-voices/npc_thief.mp3` | 37,660 | `baacb459ab5107590a6bb2e0ee6fb25b5b47b07ad3c918f5a9273cd1cb7560e5` |
| `npc-voices/npc_veteran.mp3` | 23,240 | `1c3e54e9e8985ac578c0d3a4a22ccac186573ea3c51d8e13f48438204af6ddf1` |
| `sound-ambient/ambient2_night.mp3` | 1,153,611 | `e43b3f1a4d9b275fb4e4647b90c467e8309543943483cc088a27f88eb732a416` |
| `sound-ambient/ambient2_rain.mp3` | 1,153,611 | `26269990272782699f27293a224ffe812a4445a17f9d790287e85db74abc18fd` |
| `sound-ambient/ambient2_town.mp3` | 1,153,611 | `e3d11293a21ca34836f616c7c3d20697f92d7d8ecdc9d381663a47e33ee6ef98` |
| `sound-ambient/ambient2_wind.mp3` | 1,153,611 | `d61c6b11ad0a890de593a70256763f98a2f3514775a905503d6d066f0067febd` |
| `sound-footsteps/step_ash.mp3` | 49,572 | `103ca9334388c7883537761150fcadde4cbb2f9a103e2e69d9f279165e4176d9` |
| `sound-footsteps/step_grass.mp3` | 49,572 | `b82cb69245233b757481e25170a6042f842cae3ee451e08f08d3e40bcef43b4b` |
| `sound-footsteps/step_mud.mp3` | 49,572 | `2cd20dbccba3b94952652e9881caaae3cbfcf287ea169c19b50c3a69e89d6498` |
| `sound-footsteps/step_sand.mp3` | 49,572 | `738464061b88fd16a55d500f3a9ae3225ae36dd8ca840ef02c80fa153d6da9dd` |
| `sound-footsteps/step_snow.mp3` | 49,572 | `ddd430717b4fa7ffce2418052cda7e2d845d7977064ab3b8fe2e5788fb8e8f99` |
| `sound-footsteps/step_stone.mp3` | 49,572 | `d836fc4bc991dc55a52ae82d988491c71ad8f01127accab590a8f55a34c299e2` |
| `sound-footsteps/step_water.mp3` | 49,572 | `5a07318b901a45499441998dcdc65f756a5d39ff9095379e60150d568af18092` |
| `sound-footsteps/step_wood.mp3` | 49,572 | `ad42ded5249adfcead0181488df53a8591ff8ccc65201a2e8487e479e27606e2` |
| `sound-hits/hit2_armor_1.mp3` | 18,225 | `b8bf7f8830b81573926ba50d72295eafc4d3b6183b3dcb2078bec3c7f26234e7` |
| `sound-hits/hit2_armor_2.mp3` | 18,225 | `31c5832eee94a14a32c31b636d24332d7b47ded3cef8dc68c3e2f807f5f0ac4e` |
| `sound-hits/hit2_armor_3.mp3` | 18,225 | `43a68679f89f97ecfc83dc32f9e14b9f524bfa5f796fe454c47de8005339a518` |
| `sound-hits/hit2_bone_1.mp3` | 11,329 | `67221aa2a7b2f8c70b2aed318c8424dddb4fedafc557d38b653cd2ceeab83cc5` |
| `sound-hits/hit2_bone_2.mp3` | 11,329 | `6011814b3a78e2f95f62f1262ed8554e963326823bc34f234fbe0ae10c7d809d` |
| `sound-hits/hit2_bone_3.mp3` | 11,329 | `37bcf03d983ce00da7a80863c9571770b58f2d857a0b785c719f0303182443ad` |
| `sound-hits/hit2_flesh_1.mp3` | 12,582 | `ae92a92784ccfe487c929a295be6ae030eb4c996825fc2cfa37d8c364d458497` |
| `sound-hits/hit2_flesh_2.mp3` | 12,582 | `5a32e87ab1454fc8e5c04593acd85c10a02d3ee28444e97cf8490e3a6990ebd5` |
| `sound-hits/hit2_flesh_3.mp3` | 12,582 | `23568482e3dceccd887e71661e63bb491234be4420984eaf3f8c71d919e1ffe0` |
| `sound-hits/hit2_magic_1.mp3` | 15,090 | `c4b9368e15cee3858bbce42c851db8fb4c60d1b50e7c8e05e57cfbb4f8f7b935` |
| `sound-hits/hit2_magic_2.mp3` | 15,090 | `d6a0d8dc42e4539271587ff09ccaf427d648ef3e16b3cbce405145b602607b19` |
| `sound-hits/hit2_magic_3.mp3` | 15,090 | `ccda6662f039bd02c0e83f9ed0365753a61200eac50a53f73d082d36c62fe4d2` |
| `sound-hits/hit2_stone_1.mp3` | 13,836 | `3e277d0cd53c6057e8c85304cc3ff1b3d4ed774eeeb71ae87a8a9c1791938ea3` |
| `sound-hits/hit2_stone_2.mp3` | 13,836 | `01e30202a5c57416746fd616bc88da21a785447d463cbd0d720df611376d9422` |
| `sound-hits/hit2_stone_3.mp3` | 13,836 | `81cee585a58f64c29804ffd8b293c1d22f4d63472586054e489183ca1b84679f` |
| `sound-hits/hit2_wood_1.mp3` | 11,329 | `37aab9ca1afc02903f56d1743741a45bda5c9ae9af5ea10546716553dfb02485` |
| `sound-hits/hit2_wood_2.mp3` | 11,329 | `784b820f1207c0252af6519003b03fba682e319e3c491a14e1e2d39e789dcfa0` |
| `sound-hits/hit2_wood_3.mp3` | 11,329 | `f3c3a9fd72ebb163ecc9895241c2fa4ae74842b04121330632636161710471bd` |
| `sound-magic/magic2_dark-cast.mp3` | 28,256 | `2b7148f323fdcda0cf7a0dd3d6ba594bc8f9cbd9498dcfb71e43e11347a0e9db` |
| `sound-magic/magic2_dark-impact.mp3` | 21,986 | `4177bc93bab1ec297f52b97fb53b44fb6a01ce222a353a6e5d59413fec589025` |
| `sound-magic/magic2_earth-cast.mp3` | 25,748 | `72ce5e2302b8cc36a02841c6cbd971931705d4226872aad488eb5b1ec725eb79` |
| `sound-magic/magic2_earth-impact.mp3` | 23,240 | `11c80b36a4cd88d2383c1b0bb733e98a4bf5dc889ac54ef74a3a501b16da93a9` |
| `sound-magic/magic2_fire-cast.mp3` | 25,748 | `c1fc15f81b7cd28c6a577a4f4c7063f1cf2a853a79b1aab753359e71dc52ddcb` |
| `sound-magic/magic2_fire-impact.mp3` | 20,733 | `612b1da98d00b06ba39a7725b73e984e5d54855792603ba79e5e5de3f6530542` |
| `sound-magic/magic2_holy-cast.mp3` | 30,137 | `db8221a2d592806505ef1d969b5a68fda3103e8d30a6688173967ce47b22218f` |
| `sound-magic/magic2_holy-impact.mp3` | 21,986 | `590ac3e23a7213c156030fa3c1c2f887051c2b3d115fa9a2bdaaed8f6ca30cc6` |
| `sound-magic/magic2_ice-cast.mp3` | 25,748 | `5f29bf1021facd7cb54432f2045d5b1e9a726ba8d30ecca3e3f110efdeb0141d` |
| `sound-magic/magic2_ice-impact.mp3` | 18,225 | `8069db6b38256beb8097c29651768541da94675f1e864982380b2c4148ed05c5` |
| `sound-magic/magic2_lightning-cast.mp3` | 21,986 | `16198db9b27fe7a6a872064bd3d2b73d402abfe83c5001ee93ea28d753e89618` |
| `sound-magic/magic2_lightning-impact.mp3` | 23,240 | `f64e8d6865f3631bcc3a630a80151265e3ecc32289b892ee45a640a099a6f92d` |
| `sound-magic/magic2_poison-cast.mp3` | 28,256 | `c0ac9fd4a0053b03d8cdde58094c2855b889f4115a42b776a29060383067db35` |
| `sound-magic/magic2_poison-impact.mp3` | 18,225 | `9dde5f2498a0c1c340389d3bbe3984c208418189cd698aa4b047d9bc86e8ba25` |
| `sound-magic/magic2_wind-cast.mp3` | 24,494 | `f0f321a336e065c6add6d9558b016ba7ecd107d2872150294cfb3adf6d7a5c2b` |
| `sound-magic/magic2_wind-impact.mp3` | 16,971 | `350a0ca8c53954c3ed57de0c7a62594c180fb13490b27ee241eb30a868b976ba` |
| `sound-ui/ui2_click.mp3` | 4,432 | `c44a1dafef4c4ea348dfc0df6339e8ba79e599255e31f0fbf90eb54bb4e4db17` |
| `sound-ui/ui2_close.mp3` | 9,448 | `56e68e0a220b36efa95f076f299b5eb9add0d61bd50b3a3ad05d908f64e8e871` |
| `sound-ui/ui2_coin.mp3` | 13,836 | `c0ff0751950ec24d0931903e6b109bbac4fa077c809d6529dbec34c3633fbde0` |
| `sound-ui/ui2_equip.mp3` | 15,090 | `66ae5ab771a8968f544f0e1a8f1be99353cec0c35a0cee95706ac2e26c64cfcf` |
| `sound-ui/ui2_error.mp3` | 12,582 | `bfe8c33daf50a60c2b5727b9c0aa97560b5493ff87428859a84aeab657127460` |
| `sound-ui/ui2_levelup.mp3` | 44,556 | `4e2a6a0923dae9230d053f448ce56580a6c565a79f404629226230502981df24` |
| `sound-ui/ui2_map-open.mp3` | 19,479 | `4002aac97938387d5883aa7c711c8de1a18550dbd2ec9db6a91f1ac75cf03fa6` |
| `sound-ui/ui2_open.mp3` | 12,582 | `6750b48eb34c334f58fc39f692e2fdb4c463e7330b0bd2b3e598e09ea33e266d` |
| `sound-ui/ui2_page-turn.mp3` | 15,090 | `0fc8d1b3b53be3692f83eecd8f57dc1a2c39cc4c93171f5902c4127de16f839e` |
| `sound-ui/ui2_potion-drink.mp3` | 24,494 | `1b9720edcc20bf91a10278df360b3c5c25b6434119c2512e4cd76fcfeadc31b8` |
| `sound-ui/ui2_quest-complete.mp3` | 40,168 | `22b34deb06aca16647b26eb074e2e40f25ca5a233626ed297d7f58d27ceb598e` |
| `sound-ui/ui2_success.mp3` | 18,225 | `d732c23167213581002c6c4fdf2c97e4cb4336c7be660dbb161776871df7e720` |
