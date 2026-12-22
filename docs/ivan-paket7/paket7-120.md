# Thornvael — пакет 7, задача 120: финален доклад

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: всичко е чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Числа, текстове и имена се вкарват само от екипа след одобрение.

## Проверено / непроверено (честно)

**Проверено програмно върху реалната папка на пакета:**
- Преди този доклад: 119 доклада `paket7-001.md`…`paket7-119.md`, без липсващ номер от 1 до 119.
- С този доклад: 120 от 120 доклада.
- Deliverables общо: **328 файла** — 120 .md, 113 .webp, 95 .mp3.
- Общ размер на файловете в таблицата по-долу (всички deliverables без този финален доклад): 93,706,745 bytes.
- Няма дубли по SHA-256. Двата служебни media-generation json файла, останали от паралелните блокове, са изтрити и не влизат в архивите.
- Архивите са само от пакет 7, на части под 20 MB, списъците им са проверени срещу папката, всеки файл влиза точно веднъж.

**Непроверено / ограничения:**
- Живият мащаб на арта спрямо играта не е проверен (slice A липсва; от playtest-а героят изглежда твърде голям и проходите са тесни).
- Magenta фонът на листовете е плътен, но не точно #FF00FF — при рязане трябва chroma-key толеранс или преоцветяване.
- Аудиото е процедурни чернови, анализирани програмно, не човешко прослушване и не проверка в играта.
- Дали нещо от пакети 5/6 вече е приложено в жив build пред HEAD 9d1896a, от лекото копие не може да се установи.

## Агенти

Пакетът е направен с **50 агента общо** (7 блока × координатор + 6 подагента = 49, плюс този финален агент за доклад 120 и опаковане), при **максимум 42 едновременно**. Блок A вървя сам, блокове B–G паралелно след разрешението за до 49 едновременно. За сравнение пакет 6 пусна 109 агента, 106 в първата минута, и заби на rate limit.

## Направено — статус по блокове

- **A. Липси и поправки от пакет 6 (1–20): 19 готови, 1 частична.** Projectiles и special-cast листовете са поправени до 0 празни клетки; одитът потвърди точно 72 същински празни клетки в пакет 6; achievement-icons3 е пълен 16/16; имената на NPC/врагове са таблици за одобрение (само част потвърдени от данните); ground/faction/ui-kit са преформатирани програмно; аудио одитът намери RMS разброс 14.2 dB, 22 слаби и 37 почти еднакви звука, най-слабите 20 са поправени, monster/NPC гласове и ambient шевове са коригирани. **Частична: задача 5, female пози — артът липсва**, заявката по модела е блокирана от safety проверката на генератора; докладът с модела и реда на позите е готов.
- **B. Анимации продължение (21–40): 17 готови, 3 частични.** Elite врагове за четирите акта, босове фаза 3 и enrage, наемници attack/hit/death, NPC деца/старци, животни, геройски пози, магии по школа, summon, капани, врати/сандъци — 38 листа 4x4 magenta с пълни клетки. **Частични: задачи 33, 34 и 35** — female листовете за танци/поздрави, щит block и двуръчни оръжия са блокирани от safety проверката въпреки пълното облекло; male листовете са готови, редът на позите е в докладите. Walk кадровите двойки са с минимална разлика; рибите са огледални във втория кадър.
- **C. Свят и среда (41–60): 20 от 20 готови.** Интериори Act 2–4, сергии, кръчми, ковачници, храмове, гробища, пристанища, мостове, дървета по сезони, скали, overlays за вода/лава/сняг, спецификации за дъжд/мъгла/светкавици (с предупреждение за фотосензитивност) и ден/нощ, подземия, тайни стаи, регионална карта. Имената на места/региони са чернови, картата не е сверена с реалните зони.
- **D. Иконки, UI, портрети (61–80): 20 от 20 готови като чернови.** Предметни/unique/set/consumable/craft/валутни/статус/buff икони, нови постижения, skill/spell икони, NPC и наемник портрети, бос портрети, емблеми, UI рамки и mockup-и, loading екрани, store капсули и лого варианти. Нови предмети/постижения са чернови, не съществуващи механики; фрагмент-валутата е блокирана от дизайн решение; UI числата са примерни.
- **E. Текстове и куестове (81–96): 16 от 16 готови, пълни и несъкратени.** Codex Act 1/фракции/предмети, 300 NPC реплики за Act 2–4, 160 наемник реплики, 72 бос реплики, по 10 нови странични куест предложения за Act 1 и Act 2 (Act 1 остава точно 11 главни + 13 странични), ending варианти, death текстове, tutorial върху реалния цикъл, help/FAQ, точно 50 нови loading съвета без повторения, генератори на имена.
- **F. Одити и баланс (97–108): 12 от 12 готови.** Главни находки: скорост/елемент на враговете се показват в UI, но не влизат в симулацията; Gorrathul 4698 HP извън скалата; Act 1 главната линия плаща 0 злато от trigger-и и след Act 2 няма sink; loot изтичането прави unique шанс 38.01% вместо 0.250% и блокира калибрацията; тих save parse проблем може да изтрие целия roster; performance рискът е артът (пакет 6: 144 webp / 80.1 MiB, един лист декодиран ~9.8 MiB), без сканиране на repo-то; Text Size и Colorblind настройките може да са мъртви; Cinzel шрифтът няма кирилица; 155 от 245 реда имена са чернови. Q52 variant A е вече приложен и не е предлаган отново.
- **G. Маркетинг, звук, playtest (109–119): 11 от 11 готови.** 5 Patreon devlog чернови, 10 кратки поста, press kit, трейлър сценарий, wiki структура — всичко без линк към играта, без playable твърдения и без измислени дати/цени. BG речник с 339 нови термина без дубли. 14 музикални спецификации и 47 нови звука (оръжия, среда, fanfares) без клипване. Playtest скрипт само за Act 1 с P0 протокол при Thornmaw.

## Липсва

- **Female арт:** задача 5 (пози по модела) и female листовете на задачи 33, 34, 35 — блокирани от safety проверката на генератора, не са повтаряни/преформулирани. Male вариантите и редът на позите са готови.
- **Празни редове от пакет 6:** бос портретите (21 измерени празни клетки) и hero портретите (8 клетки) още не са запълнени с нови листове.
- **Жив мащаб / slice A:** нито един лист не е сверен с живата игра; рязане, keying, tiling и blending не са тествани в играта.
- **P0 стена при Thornmaw (objective 315m)** и засядането при Ford Warden 101m не са потвърдени оправени; Act 2 playtest остава заключен до поправка и пълен Act 1 pass.
- **26/38 active skill node-а не са castable** — икони, дърво и текстове не обещават работещ скил там.
- Аудио: останалите файлове от пакет 6 не са приведени към целевите нива; човешко прослушване липсва.

## Чака решение на екипа

1. Female арт липсите (5, 33, 34, 35): нова инструкция за генератора, ръчна изработка или приемане само на male вариантите.
2. Да се запълнят ли празните редове при бос/hero портретите от пакет 6 с нови листове.
3. Slice A жив мащаб и ширина на проходите — от това зависи рязането на целия арт; magenta толеранс при keying.
4. P0 стена Thornmaw и засядане на 101m — поправка, после пълен Act 1, чак тогава Act 2.
5. Одобрение на имената-чернови (155 от 245 реда), текстовете, числата и цените по задачи — вкарва ги екипът след одобрение.
6. Дали фракциите, постиженията и фрагмент-валутата стават механики или остават чернови.
7. Аудио стандарти: целеви нива, loop формат (ogg/wav/gapless вместо mp3), прослушване и одобрение на тембъра.
8. Save приоритетите, loot пул поправката и баланс предложенията от блок F — ред и одобрение.
9. Локализация: ключове и псевдо-локализация първо, кириличен шрифт, български като първа проба.

## Архиви

Само deliverables от пакет 7, на части под 20 MB, пътища вътре с `thornvael-paket7/`, без дубли и без служебни json. Размерът и SHA-256 на всяка част се дават при доставката; списъкът е проверен срещу папката и сборът на частите е всички 328 deliverables точно веднъж.

## Размери и хешове

Таблицата е за 327 файла (всички deliverables без този финален доклад; хешът на самия доклад не може да е вътре в него и се дава при доставката). Общ размер: 93,706,745 bytes. SHA-256 за всеки файл:

| Файл | Bytes | SHA-256 |
|---|---:|---|
| `paket7-001.md` | 7,947 | `ed2fa3927981185a79e3b18a183676774ed26d4d682396bc946508ff7d76e5c3` |
| `paket7-001a.webp` | 665,732 | `9c05cec052a2cc92371133c216c5160b071868a2decb929ff89f42368364919e` |
| `paket7-001b.webp` | 829,138 | `faf996d47351ff024a4430997c38994dad86892085f192d91b597ceaa3002fdb` |
| `paket7-001c.webp` | 753,092 | `83f2938438af558880a35e3e72ae117d47e073526f41945a21ddc05521ef0b6c` |
| `paket7-002.md` | 9,439 | `cfd80ffa0f073d50e0df739ad3d87dbc1d1ae0e873391e5314590097ca3258ba` |
| `paket7-002a.webp` | 668,962 | `2697d3589c35c570f6f9790cdd4836f53ec863c7f1702ff69878363506675355` |
| `paket7-002b.webp` | 624,416 | `12d158944226e0466f0f4766a86ec4df4feddb8e1f4bc1626a66c41c917ea79c` |
| `paket7-003.md` | 8,248 | `878bf23e05b11a265f6be6c7492fa51b01fed3ff11969564a86529adedfb496b` |
| `paket7-003.webp` | 782,056 | `78f75b729dc98a57d1a9b8aee621b4973baa83507eb3194444f0287080cd4740` |
| `paket7-004.md` | 14,343 | `cd5ac6cdcce6cdcd45998099cd2af9df4cb7be1067f66e7333bae4afc60426f2` |
| `paket7-005.md` | 6,741 | `7f1b3eea73d6ade2ea3f7f23033fdc7ef4c088bbe4afd46de5a2e0633d9eaac4` |
| `paket7-006.md` | 8,625 | `e70ce3b073ac1c8f940cf0926cae36e30b37bd75efa517ca18c9cf904818f831` |
| `paket7-006.webp` | 365,062 | `2f3848e5e88c0f1783ac6841563e9dc58853fdba521e340f377dbb8859d734a0` |
| `paket7-007.md` | 11,569 | `2647c8433f1f5de3f46955ba86620de09f5721a5842a642bec76ca3860f2c178` |
| `paket7-007a.webp` | 635,638 | `9039992a316e85f5f98394cc15330edb73a46cda8c6a25b78a997049e0f97330` |
| `paket7-007b.webp` | 691,626 | `167f56099efed3e8cd479071b85acb902662efb922cf2e35832873bece066924` |
| `paket7-008.md` | 30,190 | `7b05425bd327d86078fcc037a39bf9517736fa35c2fc0252ded2c0b199152acf` |
| `paket7-009.md` | 22,415 | `1012bc84ae97e1eeb43511cbde4d24163b13f0a10ab7937a0f6a9624fb50e434` |
| `paket7-010.md` | 21,030 | `8fbccfa936f46d7dcb0f6bb12e6756c2bdeae149b6cbe36a78606bab7ce5ab28` |
| `paket7-011.md` | 6,300 | `e200debc1cc4fc1c78ca4bdecfc358d67873eea331afad1b05afc531829747ae` |
| `paket7-011a.webp` | 695,568 | `0f183c3371630efc635a0ef16efca051dedb2ff49b3ca029ba1912ee429fcf74` |
| `paket7-011b.webp` | 775,528 | `53fd512d3ca8a947bde69bb6f11976142083a7ed42972e80ebce91f4d04d1722` |
| `paket7-011c.webp` | 647,526 | `5b1408caf19b84c741a198e348c3292a47643e9f9140fdc7a0dc912bf8bfb572` |
| `paket7-011d.webp` | 869,502 | `2be18addb973a733aacf267f48ff5cc65ae54f82e981a21aeb2c3da0095ec5e9` |
| `paket7-012.md` | 7,677 | `3534b015fa34b9cdb4932292baa132250d6c7e22fd589993575dc8fb2d2d7106` |
| `paket7-012a.webp` | 670,994 | `b4f83e1e531aa4a35749d9d91684b128d38cc8dc653d451279f59754a9afffc3` |
| `paket7-012b.webp` | 388,018 | `2eadb386e65359ce7b3201dfe28740d5058d5445e09497ea69108b0a1f882c1e` |
| `paket7-013.md` | 8,476 | `c1ebdc083c94ec60c85d0252d06496b44c46cbdb9efb44437be1a398b1f42cbb` |
| `paket7-013a.webp` | 2,037,976 | `79a0c7f3067f823a6a1226c7e11602a68fafdf244a63e50b5f6a251e5619bcd0` |
| `paket7-013b.webp` | 1,961,286 | `43e7bd7fea002d079ebaf6b51d4fa9fc5a5c75930184be2579e1441fba4de147` |
| `paket7-013c.webp` | 1,992,806 | `8d87eb9609530dbc59a0e304a1c4f72120e15e578fa015b6f33d2b76ac430790` |
| `paket7-013d.webp` | 1,899,608 | `84742d1c637201c27d890d180c0c2b6d3bafc3636f39c1a0e8e7fb3395b49829` |
| `paket7-014.md` | 6,973 | `82f60a6b25ed5a3712288af63c9dec1c6216fcb6464c60d9b8a3ad89a0e9d7af` |
| `paket7-014a.webp` | 1,379,826 | `4419f9799af02c252542c63454b92773df81604078adcb0388b39aa73418a53b` |
| `paket7-014b.webp` | 998,846 | `8b235210f00b17a5516ec808fc11a232ecce01da41485cdc7a26e3701d52458f` |
| `paket7-015.md` | 57,310 | `dc611e890fb5ba2c444b41e98bc7c2aa79d09f34e77b0b4e57fec4fc45dfd4f4` |
| `paket7-016.md` | 14,239 | `18005b38174ccba209169f4323fce7c1ed8058142d6a0352c4a731bd12018b74` |
| `paket7-016/ambient2_night.mp3` | 1,153,611 | `54f3099492b651e4149de95f263d056d6b6b29a86d09c5f0c9c7a09af511b249` |
| `paket7-016/fanfare_level-up-b.mp3` | 52,706 | `3811b56c52bcf2a4f6d2bc7a2ec292b8e2ef677411012c5694e0c42f556b80e3` |
| `paket7-016/hit2_armor_1.mp3` | 18,852 | `198bb005e364fd48ddbc47d5986e5683477624ae1a45de6b2d8b2bb3c58ce002` |
| `paket7-016/hit2_armor_2.mp3` | 18,225 | `38c5fd8d95f49ccd42bc18632406d19b071561737c037c1b86de37a670c6d7a8` |
| `paket7-016/hit2_armor_3.mp3` | 19,479 | `e230190ddf0883b9fd15cfac88496e4be5c6219708877ff43ba644829309499e` |
| `paket7-016/hit2_bone_1.mp3` | 10,702 | `c7083a3063fe373ea24b561e2cc4b649c9d817314f76dce37204919b3e43af32` |
| `paket7-016/hit2_bone_2.mp3` | 10,702 | `e61380dfbd733da3ee12d3f1488473d61d8f4cc277ee92335949c25629b4a88c` |
| `paket7-016/hit2_bone_3.mp3` | 10,702 | `77666657dab6bad19d20446577e00b577f125b12008b686b94feea2c9491fd7a` |
| `paket7-016/hit2_stone_1.mp3` | 14,463 | `fe7c121d49cb57cd05e2d578516ed9409cac65cf488411787faba9e4cc0447e5` |
| `paket7-016/magic2_ice-impact.mp3` | 16,344 | `12cde7f078f29b2ce77741936bab0a55f7478487d1580d08e93995f8f9708c27` |
| `paket7-016/magic2_lightning-impact.mp3` | 23,867 | `8d9614754f5b99909249dde6a583f64ce839dbd5b54a1a6416f527600607736e` |
| `paket7-016/magic2_poison-impact.mp3` | 19,479 | `2c64829792290951126d4f8eb92b113db83587875c080359a112d55941d352cc` |
| `paket7-016/step_grass.mp3` | 45,810 | `27782929722ee4f0998d13ca2d0a46a3b93b744f5bb267ad04e3b5fd30569a10` |
| `paket7-016/step_snow.mp3` | 43,302 | `ebd5bd06000b2750b2e15afa3404f9075e425a01679a31d9d147ab4452aaac24` |
| `paket7-016/step_stone.mp3` | 41,422 | `734437e084c9a75bbcdfc426de8d931b0fc3eff1b068b5bae241a31040f40ae7` |
| `paket7-016/step_water.mp3` | 45,810 | `920d1effc5839932cc965832925b32dd78e9f7337959d660e972677b2a0e06f5` |
| `paket7-016/ui2_equip.mp3` | 14,463 | `896c01be0a793ad0153c589dfe1de5de7c4bad4abec8f36e1cc60b242597535f` |
| `paket7-016/ui2_map-open.mp3` | 18,852 | `4a0fdf04456ce043cb8a99fcb82dd0ab5a332a0e74de4c047b4e0a12fcd2ffc7` |
| `paket7-016/voice_dune-scarab.mp3` | 30,137 | `35116e029643278a0b725823e6d02370036ab5d9db404819cedbecd690e0b988` |
| `paket7-016/voice_maggot-swarm.mp3` | 26,375 | `6c310ad85e8f6f0461598dc3622544bcbff2fba62a19e067ce73b2aec3f59f2e` |
| `paket7-017.md` | 8,468 | `0ef4209e40510f613f227af7ccb5377cb4eb00c5b7f40a8cd0d6c4a7aeca6389` |
| `paket7-017/voice_anvilmaw-smith.mp3` | 36,406 | `71899982b65f63910fbc82ccf5ada8e72842acff4bda5b8afc71ae149633fac6` |
| `paket7-017/voice_basalt-brute.mp3` | 40,168 | `09a3680e3d1507589a0b64c1a4bc46974e3225a16973381fce1e95a50391a83e` |
| `paket7-017/voice_briar-hound.mp3` | 24,494 | `fbf9c1a1f8f4e4c11daeb02bd86db4f63be29a2f90689ca0dee32ef0627218fa` |
| `paket7-017/voice_cinderling.mp3` | 15,717 | `a06bb9b42a5a3c6d53df84ba46d6530e1873624879678fd52ca430ab8489c580` |
| `paket7-017/voice_claw-viper.mp3` | 21,986 | `22863a6b4e37ff6d23f7f1cb7ca6d427e187c20d2e15e4a70b04dfb3dcce2e02` |
| `paket7-017/voice_dune-scarab.mp3` | 18,225 | `c2e74eb3b359e42c767665fae823e1ae3776998a5407307c64886b2ef2290d0e` |
| `paket7-017/voice_hollow-king.mp3` | 44,556 | `3b8ed35bc7a14297e4be3d65423e273c571c488ee215d8f7040a905c7742b8c4` |
| `paket7-017/voice_lantern-eel.mp3` | 31,391 | `d1eb26ff212906f194feb8385a8c0fc1cddbd6165eb3a95a3cc5577248124f8f` |
| `paket7-017/voice_mire-wisp.mp3` | 33,898 | `cee7912d72e374be7e4f8ea73ccc5998534eae4d93207cfd9f7015620b48aade` |
| `paket7-017/voice_rootbound.mp3` | 47,064 | `f95d4fa9fc78c84b42facd2c8427b7f94accf1e0cedf43f7125d3d277ae39b3f` |
| `paket7-017/voice_silt-colossus.mp3` | 49,572 | `6a4806f22f6043eb8f7451cd0808110b7236a9c50eebaed21dae3c35b2230176` |
| `paket7-017/voice_thorn-boar.mp3` | 27,002 | `93d82133a90a54c77804f20859fc2fdfe61060c7823c28e9a1526b63a24e4a87` |
| `paket7-018.md` | 7,453 | `17a56103289881630435dbe616d491d9f234ceb97283218ed8e50a4e47ae933f` |
| `paket7-018/npc_child_fortuneteller.mp3` | 21,986 | `f0e5b866db004949f9fcca70cd0dd6a90de21b3606172e8b374e4e2f4feed54b` |
| `paket7-018/npc_child_scribe.mp3` | 18,225 | `977c3f95c86bb40384b9e0213f6647363c5f9a0b0fbe706dc704ca2a6df7c6de` |
| `paket7-018/npc_child_stablehand.mp3` | 20,733 | `7d5850ec5a7440eabb488c547a90d51f503db3664abe3cd09ef961005e5ba95a` |
| `paket7-018/npc_female_baker.mp3` | 29,510 | `6268010336a0c91a980e18332f114ab43777bfb79a013621ed9b9fc0013896f3` |
| `paket7-018/npc_female_herbalist.mp3` | 31,391 | `cae58e59aad2461b3f9115675a6ba3e522ded0b22fa83babbb80776e722f8912` |
| `paket7-018/npc_female_thief.mp3` | 23,240 | `2d2751501919b58b6379256cfd22ef19afe3661a083d86e45cabef05ade3aafe` |
| `paket7-018/npc_male_blacksmith.mp3` | 24,494 | `f3b370cf7a68eaff2c4d41093b527b7c414d1f8764b93b6cd1b8f22b867bec9b` |
| `paket7-018/npc_male_guard.mp3` | 30,137 | `210f7a74089e0200e975209478f32da56ff851619f430d21d2bf626b3cef302e` |
| `paket7-018/npc_male_merchant.mp3` | 28,256 | `6d4601062020dbdeacb58df384199a77992f970e3c1cb9c539ac021bd9b871d3` |
| `paket7-018/npc_old_beggar.mp3` | 32,644 | `55e010affa40f87bf8334792031518c6bd623d31c162ab2b37d8e08cd2228232` |
| `paket7-018/npc_old_priest.mp3` | 38,914 | `54cf5b0fbd74fcd6a0e693a4073a1d7541ec92c9d0f8629844167a3c01ac8ecc` |
| `paket7-018/npc_old_veteran.mp3` | 36,406 | `81d7f0aca0b8ea416860fcb89319d62bcaffe29a4ffb2ad3e7b3fcb9db5f850d` |
| `paket7-019.md` | 7,207 | `c623c0f3cce89cee3d4194dfcb1b37ba17598015d0d2de8154932357a5ee7c16` |
| `paket7-019/ambient2_night.mp3` | 1,116,622 | `36de3ee0d5dfe0eb181dfbac53f84bf85ff42d7b4f6e40c242a7833a603ede60` |
| `paket7-019/ambient2_rain.mp3` | 1,084,648 | `ded84492e5193f0f2591a45b477a5241cb1d02e676628b5b41455c24b20dd6d9` |
| `paket7-019/ambient2_town.mp3` | 1,096,560 | `04dab70467754a388ce9670cdc59311cafa58741b2c0e7339276ff61a0ba8b8a` |
| `paket7-019/ambient2_wind.mp3` | 1,127,906 | `703f3898375d6a9eb82e49119187c25d105997a235277645f1f00affca73a485` |
| `paket7-020.md` | 9,299 | `fca7e7d262ea704e39395e0cecef02128d88eed257abd10d519bf8c76aa4b9ef` |
| `paket7-021.md` | 9,925 | `d5bad4d536203c3b4b344af7252b7c805cfd20c94ff4d1fcbd0c4282d4ccc084` |
| `paket7-021a.webp` | 711,884 | `c79cbc484c55910c2430f5ba65a579a11b55f82317062f295412f67cbe8e97af` |
| `paket7-021b.webp` | 731,288 | `8a7a91d455b503ac379e499e52e719679f9d9dd41bdab5041f3a84e637cedd83` |
| `paket7-022.md` | 9,807 | `cf797e0e80d0e2b081e0bec5b53a29c0d565c9e1e5d9a4e1ec9d4b2706f851e7` |
| `paket7-022a.webp` | 676,888 | `2af0a87da1616ea204c3a3a63a6fb863cd4f88e3cf43ff43730384db9da4acba` |
| `paket7-022b.webp` | 773,246 | `fbbdb13d2e46a55482205facccdf1d932aaacb462427b2ada9a83d211023c311` |
| `paket7-023.md` | 10,037 | `76f0fe49e4efd6524d40b4887e5eed0e22b4d27a7e414d91ebefa8d489cb0684` |
| `paket7-023a.webp` | 741,978 | `1ce05cb56169238601656b6cbe7874969dea0cca194c2ca5b2dc568272c6bfe7` |
| `paket7-023b.webp` | 881,100 | `fb9012f2d57dd1d3548981b1b40f2455c4431bfea009bf379c0661904edd1582` |
| `paket7-024.md` | 9,948 | `01c9277f713f98628fc9eda55e4403b7072311e303e7dfceae2946067d1b939c` |
| `paket7-024a.webp` | 726,476 | `57797adf7d6ed7d97994a3bca6776fbc36adf413b46de6cff81cf22f45aca5dc` |
| `paket7-024b.webp` | 789,502 | `0b79290213f73bd1a180d53ae5a3180137108bc7090afdde485f5b946ff7f927` |
| `paket7-025.md` | 8,415 | `9ed0e09c6f69df0c039b761feb2cd26e6c6935bb86dca344fa015ae8ca1e00f6` |
| `paket7-025a.webp` | 895,628 | `8c4a447be6bdab8700ba36bf4dd86305eba9a078fcec380191d10c8d72fa3dd8` |
| `paket7-025b.webp` | 859,864 | `9e02219472db38df9062d17fc37bccc689583899338f8dc7a1b9c9abbe87f403` |
| `paket7-026.md` | 6,768 | `e1cde1e58905ced2372602467e68cc1ff7fc8deb1c71aa85ac3d74eea4f8cf82` |
| `paket7-026a.webp` | 1,025,314 | `9e281382f42ff5088c5a0b26dbb49d4985b41317e9fdfe014043b7be3eecb6b6` |
| `paket7-026b.webp` | 865,664 | `7df5f35b590e921aa6889734c2b16e594206e4fcb419557aeec00016c36ce079` |
| `paket7-027.md` | 7,761 | `44cbfdb51730afbba453f2227b1ee329bc2cb384ee3a8ceed8fa5823b7557dd4` |
| `paket7-027a.webp` | 576,076 | `cc5b57bef6799fcc9e184a76e785b236068be9d05af3a52d1623175f50a410bd` |
| `paket7-027b.webp` | 974,392 | `c6c0eb312113bd198d18941d81c57cd96ea7c8ab9ba81f4819ae58389df3e0be` |
| `paket7-028.md` | 7,586 | `5ab34946cf252727b3999cfd3d4a724ebe77b5477c8f061f5ffa1e171127f65d` |
| `paket7-028a.webp` | 636,606 | `daaf171554179bd184a60c485684156f4a49ad2b8d15130ab63a34ec10504f88` |
| `paket7-028b.webp` | 613,690 | `19ed58a819c7d0d596a991277a3a68bb85be1706ba06758b8d4df07bc4fb0a25` |
| `paket7-029.md` | 7,300 | `fbe287f7ed8e63ef6cef4ac1d629f4f488039dfab2318d46a3d4e320d84ab1be` |
| `paket7-029a.webp` | 358,556 | `a2810547a07b5128ea7223beca34cf20cb06268304cde30b4d01154cba8bb34c` |
| `paket7-029b.webp` | 465,704 | `2ab0eaa5cc5e11ba47b543f7dc8108536f285cd6588e482acd8052680f234924` |
| `paket7-030.md` | 9,044 | `d28fc1f08fd0fc0b7230943d357655125b7b95e2b19ac88c3611f0b747776ec9` |
| `paket7-030a.webp` | 317,936 | `036b0c15222da8f404cbbf805f702db0075e4ebe61ca07ae462c31a7c26af4ee` |
| `paket7-030b.webp` | 325,572 | `b370ff17d8478086dc5d6d9bc79d5d4975447056ebc84467f5a9fed505feff36` |
| `paket7-030c.webp` | 473,268 | `82a20b826009a3ab0fc32e0c3071e40daa33145a3b9ae82f964572bcbb9eac0f` |
| `paket7-031.md` | 12,871 | `f27e33a9dfd194c08da9d9a86fd8a689e5fa33a285ea022f35ffff7202f6f95d` |
| `paket7-031a.webp` | 339,372 | `98246e00a1a1a7b240c428998c7f7393df0e98d5531f8990c67d9870ccee766a` |
| `paket7-031b.webp` | 367,120 | `be30c912200005bf32d7d6d3dc066afa76887d71ab39e24ba4806c62a4f0befb` |
| `paket7-032.md` | 10,830 | `9365a7cecd304a740b65fc9dd22a993b0c65a8fab8b050c3aafdb36cc99ac235` |
| `paket7-032a.webp` | 454,246 | `477d5c8899cebee23c622ee3aac52f1ef8f316db14d5c2d47406212005007e99` |
| `paket7-032b.webp` | 454,266 | `2b1aa07646625f016667bcf98ca28f1c637e6ecda699313a7ef813b36e300dfd` |
| `paket7-033.md` | 11,181 | `4ae9bc43635e15680d089610b93afff3f365ca8feff01a0460e6679b5d2ad281` |
| `paket7-033a.webp` | 378,056 | `dedeaaa8d502de0e38d5599f6cc40ddf632cfbbdf03d6e5b4c56638060994850` |
| `paket7-034.md` | 8,632 | `cff8305ad0b8caece6f02974e72f2e205d2f6572a223ed45d67a798aed8a3648` |
| `paket7-034a.webp` | 405,212 | `da48c88980a1a43cfc8897d2d1fa40ce320476d49e34d8b26c410da6054b4a92` |
| `paket7-035.md` | 10,012 | `7b37f6fa30fbbcb0c5626a513dfacb5a79a439226558534f3bfe99e80c43ddc3` |
| `paket7-035a.webp` | 393,844 | `ba38698a65294381564fd767bea624ad39bf095072b7f56c0ac1993637b279c3` |
| `paket7-036.md` | 9,804 | `b27f45a2420640b29722b91e90f34f952d736ca101469a448dc3d51c966e1e90` |
| `paket7-036a.webp` | 409,386 | `0c1c7530f08b2d3a5983b20d957d55dea0a039ad243cba17e31b2d298738d830` |
| `paket7-036b.webp` | 402,872 | `4670e8752f76679629d0f27546cb78e1e9a6d84a3e77e8e0e2a865a7fd55a9af` |
| `paket7-037.md` | 8,208 | `c1a0523d2c3ec0d332e81006ca4dbedb6d2a0f3f7f2d7e72e9667fa34501afa4` |
| `paket7-037a.webp` | 913,082 | `2e94fe4d7631ec428da38e4ba9c1a9f57d2210a8bb93b5782cb140ac0c2a7141` |
| `paket7-037b.webp` | 1,119,434 | `85cfb08b3e5b5dc152bed1496e52ee165a3c997924a0b8a4e9bc67311b4f7b5d` |
| `paket7-038.md` | 6,322 | `fc89a1272de06bcb52757911145ece1021d6e6630c70948932974ca5e6cbe888` |
| `paket7-038a.webp` | 836,420 | `47813cb3b5bcadbd6785cda3d7b7032c797b5050396b1a00742af81593c91edf` |
| `paket7-038b.webp` | 868,996 | `18160ad2c0053dc9b1be5b241f6169f2d27eb344e2620ef41eab247171aae9d3` |
| `paket7-039.md` | 6,689 | `6004cdf1fc94ac2ab22a39bbcbb846007f52df5c9114884be98ce12f265916ab` |
| `paket7-039a.webp` | 549,112 | `9c6822f13e79e7f33da48d506bc7fcb9360e8191cf5e373e0789d118e3ebde82` |
| `paket7-039b.webp` | 554,634 | `9c82dc867dc3aee7927e12c569b9ee05d0c301cafcf780c40759caf1cb83f60c` |
| `paket7-040.md` | 6,829 | `5db91899b94483a207ddfc58404f3b50671905d02a61370a44a4657897b8093c` |
| `paket7-040a.webp` | 711,368 | `a8a3106fe26c4d232bc8a2a9130f3fe6fedf2e960f6722ae82f88bc3ad351b45` |
| `paket7-040b.webp` | 816,316 | `9cdf8af14faad12d6ad1ca265754f2f511a7c10ed323c88e4399a5aaf18c95f1` |
| `paket7-041.md` | 5,365 | `6452d7c7e7951fb801a9c9a090ad4fc906325f9107dcfa7a3bc167dc27f4e7f1` |
| `paket7-041.webp` | 1,212,146 | `88744d5744f06585b1b3bda8c48b26b8975dfcbeb3913ad27fdbe9188c8abf92` |
| `paket7-042.md` | 5,673 | `c200850c8b245a7d00c08b47c849df7c142b41688f74d04a7b86b1133f22b394` |
| `paket7-042.webp` | 1,183,166 | `7b098327192cbeab961035252f14042768426fd93fafb2c44de6b4c83edcf28d` |
| `paket7-043.md` | 5,949 | `feee3185cfc5be4e952ee0baf42f1197140fdaa6bd0f67686fc40b2a04f03005` |
| `paket7-043.webp` | 1,001,396 | `f45041fffcae50671b07e584f259e09d011069ed1e127b49e5212f76e85ad8c9` |
| `paket7-044.md` | 6,237 | `6a97c6a29d7f4da625fe4b0f43c9d1abfbf8cdd881c3908efa2fdca7562fc760` |
| `paket7-044.webp` | 1,134,044 | `017b9c6cb2f90e17396651e6eb8feace15494dc5dcf40f3d8b5fb21fe478c4d7` |
| `paket7-045.md` | 4,463 | `42231496cda8a0fe8b068e4ec8a192f0f7a54bedcde9c3de8c85e05f477fc5cf` |
| `paket7-045.webp` | 689,406 | `05085066dc74316ac988e7183cd9e31a4f9644f58ee1c39c695b91fdab8e07cd` |
| `paket7-046.md` | 4,774 | `3fbaa9601a724c734f5737a34929a5aed34315e44989d44e644b780ccba42ba0` |
| `paket7-046.webp` | 631,040 | `c5711f6da5941f09fbc158445a765a6109e483c6bb27659ef6fd0d11f75d1a18` |
| `paket7-047.md` | 5,943 | `9b5746d44b635ca39391d4e404440444aaeea2dc7f0f926d27de60de0b807a00` |
| `paket7-047.webp` | 711,718 | `c4033d81a9987e24b43bbf097b9e2bd2954dc36536625fb34d26dfa36060e215` |
| `paket7-048.md` | 5,499 | `2db8c0ba2c99416b59ac29a300ba8ba0e25a4b4ff8449ca2944e79b543776f26` |
| `paket7-048.webp` | 979,020 | `b097250e99e429ffbc21c2dda36177f566b3549ccba3974c892102ac2b44a6fb` |
| `paket7-049.md` | 5,263 | `6136309c2feeb30cda1d261eebf57afe86f60b2647aee130c8aa836df8413531` |
| `paket7-049.webp` | 586,824 | `0097217f6329c5d61b1ebd28dc28ecd4f19687df1cd2acfc11d2ba723a4feddb` |
| `paket7-050.md` | 5,517 | `95ea36e8f81f97dddf78e33d97f458739d26714bf35a4c90735b1ba1702c194c` |
| `paket7-050.webp` | 771,282 | `4f11e59dbd214b290a5f68697bed0acd3f8da2283ef396fbc69e2dc648107b73` |
| `paket7-051.md` | 8,878 | `83f18e818e12d75e9049048c2eddc8913e577aa5d3d895f0c90a552ac7e15df0` |
| `paket7-051a.webp` | 841,914 | `0c81f964713228311b15e109272dfa28b66b9f937a2f5b17f0586a12c832140d` |
| `paket7-051b.webp` | 687,246 | `5b15ab9890dd9b90756539fd163a47e8bf04a3ef9b882f5572974e3bdd64d64f` |
| `paket7-052.md` | 4,935 | `005c05bf86c857a286560b39d450a3986e54d9118dcb50edbdf9506224035554` |
| `paket7-052.webp` | 698,206 | `e570792f64012db6f5859ac672235175845a7cf4306928bc0917aff4403ec281` |
| `paket7-053.md` | 8,720 | `b8751d2d70378d14fa9db02edcba842c1f01c8f02ce51ed7ebdd2fcea2640556` |
| `paket7-053.webp` | 1,136,626 | `7018dad467d456759e5ac49763d3747a73516c22e6da2ad1eb4ff02f62e5d19c` |
| `paket7-054.md` | 8,985 | `291f7fa2ff657d819b2578f82343fc0d78b93d79cdcbcdb692b445408f1173ba` |
| `paket7-054.webp` | 1,198,026 | `7d3df69a43fb93b80ac8c3b81b158aa6dd2fea20511b9b0661bbb56ba7f85c10` |
| `paket7-055.md` | 9,583 | `60dd51ca49b9c098776d954645967a89134cd00753d7f11f170844440235b023` |
| `paket7-055.webp` | 1,168,132 | `7b9b2462d92a00a82093c7ce325a312d0c538619bfc68f8c2c22bfc23d795f99` |
| `paket7-056.md` | 25,349 | `1e811f21fe437e567928d2b59c51a97551ff83dfd105b61d2d68e21637415766` |
| `paket7-056.webp` | 793,364 | `8378ce26335fe3f29443e7b0c70ab852cc3a560dd4c06d61cb761f7b90968104` |
| `paket7-057.md` | 21,763 | `a36dc1b5db76a8c17712be20fd154f2121957953239efe530c1cb4264893dd84` |
| `paket7-058.md` | 5,437 | `13942bc392c57b3cda9c2974736a7e0102a858ed736f02d37ca2179c7342a5d1` |
| `paket7-058.webp` | 1,194,368 | `fd2ddcd046955bd5c53401b46c5381b5e0940dc7706eb8e6f3e442f449f108eb` |
| `paket7-059.md` | 5,163 | `ccc5a224aa9e09da7ff97e7fd2dd0f9ba694a6cccbe4a6cfb3ed38b776cae9b6` |
| `paket7-059.webp` | 767,934 | `a398f17090d5d93726be8689b011618fd7867a431391d95651100d194edee378` |
| `paket7-060.md` | 5,980 | `d16ce0100a6af23d96b2056598890529524aa61be1564385123494760df0bbed` |
| `paket7-060.webp` | 1,180,260 | `6efd7564b54e5656c431072cd81fe546bbce54bce3ea58c85f0c7a24c46244fe` |
| `paket7-061.md` | 5,797 | `14661d3bf2294f9faa0ab8fa7a2626349e8a2fbaa74f6d17180781095940e748` |
| `paket7-061a.webp` | 421,368 | `46ce71ed198c99bb3c5e30c8a28c254cf882f68bc26bf474b166e032edcae5f3` |
| `paket7-061b.webp` | 677,194 | `7ad90e7a903b0f4954c8ea9aff256afe70dcc1a142fcab296f38f513a6ad9d79` |
| `paket7-062.md` | 5,198 | `61351d9136feb9fd858f3ac2bd60de06d11c31c45bd1130cd556ced06fed213d` |
| `paket7-062.webp` | 708,342 | `b80b3ff17e9a312223437c4195d04190a557cad8c50649541516337bd24fdb2d` |
| `paket7-063.md` | 5,587 | `bb5fbb7cb81e5558f4e81950acf243e3b13fc2a5148053c45e174f4c4fd04ac6` |
| `paket7-063.webp` | 678,066 | `c701d6aab9c4670be0db397d9e215825dcf89f1fe915141d0a87257c5ca05346` |
| `paket7-064.md` | 4,502 | `d8a6bb7589c0a4fb19f8a95a653e92847389f438fbe54df1d31d3b6a8c115779` |
| `paket7-064.webp` | 413,808 | `c81911c395c68905f11f9a49940f5ae70064c047fc7a5c854428d7c96ffae576` |
| `paket7-065.md` | 4,655 | `5d8baa76f0171e93f7cb3538813462a7c1ccbb8ccd70c8c70a16b172efdfd2ab` |
| `paket7-065.webp` | 446,860 | `817d279e11db83ddf973224d418d774c9bfe3b1a7039771d5cf112b664accb8e` |
| `paket7-066.md` | 4,606 | `3105602f7ba8e135bac7d26eac213e6f7c877fd8d80d5a45d576ee6438f13d5c` |
| `paket7-066.webp` | 445,088 | `0c6123d81ce5157a93b376631398f60450e7d5f8f2e9cf77d0618790030f93fe` |
| `paket7-067.md` | 3,775 | `4581067cb362633e5b463c1e80c6a22146a1a5f8660bbc89d2ef9476a92eb4ad` |
| `paket7-067.webp` | 209,566 | `39b8abf624c2fdbd2991891daad2855aaef11d90b247c3a5f2ca5491c24b106a` |
| `paket7-068.md` | 5,076 | `eabe21d9ca7f55df3d01049bf2b7a732383e36d6b4aba6811fcd9b130b840093` |
| `paket7-068.webp` | 725,094 | `9030e26163c4c2efe111332b83e850e86139267a53f5cb32110b51e26c5f8472` |
| `paket7-069.md` | 7,904 | `912b012b01d9200a50ca1aedb7a80ea14284758a68a82e465e1196d6d7402cb4` |
| `paket7-069.webp` | 648,020 | `7ce717bee5b81ef539983db4c419069c7360ab92fa28e9898047c5ef519e1fe8` |
| `paket7-070.md` | 7,506 | `d5f2bacfa766309b09c3fd056676d212414db864badb7ec177fbf7e1107b8675` |
| `paket7-070.webp` | 414,296 | `92fba8fd3f9ca4938d95efa5a3e19260144986ab5153a2b8e63fcf5854c8e3f8` |
| `paket7-071.md` | 6,589 | `e39c222946eb34f64aaa429dd8f67026c8b214caff695a96df7760b367728e2e` |
| `paket7-071.webp` | 862,336 | `defadd204186c8472120934f90d87003fde799afe3d0403e6a4c30bba5298da3` |
| `paket7-072.md` | 7,710 | `b941d4379ffaf60409b6bc02d00b21dadca06aa93a6ba5318fe4a871d116154e` |
| `paket7-072a.webp` | 734,182 | `7f0250f0f899fd120292f93b6c3ee17842c61743612d00e6877650f1750b5d6d` |
| `paket7-072b.webp` | 723,314 | `55492647f74d27deeb5f5c1cd0d19ed3fec2c1b72075ac765ae541e0d18e3ab5` |
| `paket7-073.md` | 8,010 | `59c8cf2c9c205a1312612a2a34d914210b0569066ec4d034e4817ea936c1681e` |
| `paket7-073a.webp` | 761,410 | `5be2608f15e0bdda56f187d8dc296ffb5e7792250b352c2ad780df48f0716fbf` |
| `paket7-073b.webp` | 746,036 | `04b35a393d75935660bfc7380aa78225ea18321efc6653b3e944aba5b6d67044` |
| `paket7-074.md` | 6,836 | `020a68823054935a925a8079c92191d0a9bd28eb4b88ec43503089493793e12c` |
| `paket7-074.webp` | 856,572 | `87c4badd1615b2f22b772e668df12a1164554b6ea5749e8caa1743878938860c` |
| `paket7-075.md` | 6,698 | `9963749e495b36e099aaa761c5e4e38f4e6a0bf13b5f530ef27b4d420153ecc1` |
| `paket7-075a.webp` | 565,262 | `f585fa9453a94c162e006c02c972ac0f4b3b6851cb99e98d9acd3b3f20d66009` |
| `paket7-075b.webp` | 623,176 | `29f8c68fb6b0f69f187a1554ea81b84b4f5ffb3d43acdf28cfe5763477bcc70c` |
| `paket7-076.md` | 7,488 | `d3c159c1d08d66c1208c4e221904a68147028a48b0a3161a714eefde28898f82` |
| `paket7-076a.webp` | 353,632 | `f545139df2e85eb43b0e16c75637aeee94f16bfe0d35c77f155e6a9a24051de9` |
| `paket7-076b.webp` | 460,206 | `1498c6602cad11f87cff09007311762eeb0dd078cc535f1b5918a0eb55380c20` |
| `paket7-077.md` | 8,410 | `dae260904040811ddf7125bdf0caebaf836ca4877aedecfc9a5ba27678266e9e` |
| `paket7-077a.webp` | 521,242 | `f22450286db0948cfbc9341ab1266cdf8fe947b6e80648f3d32a32561c27e853` |
| `paket7-077b.webp` | 631,602 | `cea89edd81b5dca8355bb4a0d071a6a2898cb958eb3f805459b7840fdbf1f85d` |
| `paket7-077c.webp` | 608,296 | `ec476982acdcc63ceb3ba3eda5490d511f3ea9e4c45c7d5cc10cd133f308c06d` |
| `paket7-078.md` | 6,344 | `45d4d3073ea7cb897724cd026f3aa897fea7b6e744787861efd0bf18d32c539c` |
| `paket7-078a.webp` | 318,910 | `5142e64efc6bc5e46aec4e59db0fbc4419f2b3e37e9d55efd1ba3178fa96c831` |
| `paket7-078b.webp` | 303,454 | `a2a4b60196e63a87a55f8f28b9a20ceae59b41db48ce0fc1b41ebf1ac8d7bfe0` |
| `paket7-078c.webp` | 266,558 | `70c5d828dcf900a31ebdfba945b2a6bff12df955051650f6ee283f288ea80105` |
| `paket7-078d.webp` | 309,470 | `1cf420d24b90a9751810f9662368198f210bfd29e9db2fa9ed2d42d4b3671b71` |
| `paket7-078e.webp` | 164,752 | `54e05054ee9c973a437ef40279854c9475295100425956d29942ca960b66afb4` |
| `paket7-079.md` | 4,572 | `d14e9e47474748137e9560fab2de0c5038af1e6aa06b2c5ef1ed006e008300b4` |
| `paket7-079a.webp` | 248,564 | `86e663bc08415512d89ceb59cde007ac109c8a79886127e78c22be6574930582` |
| `paket7-079b.webp` | 277,368 | `747b67b362433c3330ca341cd56398b51a7e5755c4d147d40e305f74dad7fcef` |
| `paket7-079c.webp` | 244,544 | `34c3f7e3c81888df939d2080b5175dcebbc79c17a0545ba799ae2b4190f98b03` |
| `paket7-079d.webp` | 252,790 | `6e847124cb96da95ad793d390ae6d420bf71ce652ef9f982f8baeb91cfdade59` |
| `paket7-080.md` | 5,643 | `6ce87e86eb3dd132152cc5b57ef09e74253f2a8b644f1ddcbc3351ade3703e27` |
| `paket7-080.webp` | 253,350 | `22296191891281f8f591d29c9665a9f5414c7e862e365ca0334177d9209c9813` |
| `paket7-081.md` | 9,644 | `1a8aafa2e2f773882245ff2e74de6c9516d1bc20c599d0adf6a21e8f9235daed` |
| `paket7-082.md` | 11,819 | `653ac911a547f7e8a1d9bb4060d919c4334b4e14ddbc8e6d80ef9d70d5cc73ce` |
| `paket7-083.md` | 7,447 | `0cf250eb2ea53aeea548474d231c1583e80e522d0eb2922a89153c9a3607a258` |
| `paket7-084.md` | 19,467 | `ac8560964d88770153828acd17b2f7cfc18a43ca7167ab27b4d659b7f91d41a2` |
| `paket7-085.md` | 20,771 | `cbbdeab865053f338a9edf84e0c731df95aada1cba3f02ac05380f79e6d53591` |
| `paket7-086.md` | 21,132 | `016590d1fbf4c88ab6838b710cd9b98438d486245934c71919a8703add0bbed6` |
| `paket7-087.md` | 15,883 | `35811c3e859d15ee3d46694c3c69172d1421971055c7d71449195804798ff9e2` |
| `paket7-088.md` | 12,993 | `480ec2622928c19e9097d8f47f90a29306589e7ac4dd825af2489c5a3c6f2d34` |
| `paket7-089.md` | 28,098 | `b8e87c0cd318a4ce2a126f2f96d511031326be2e95615b64221eb9bf0fe603f1` |
| `paket7-090.md` | 33,260 | `c10f8f6a36f995c06481205b9ce16c0960a9b149f2690b340e8a97bf36dc06bf` |
| `paket7-091.md` | 18,189 | `3f62f95899e5b184dd3d9b77abd61c9fc6e7891bf5658487af729d8d97f482a3` |
| `paket7-092.md` | 12,263 | `0dac9b501b8e4db747203f9a373c6ef1d4118fcca994908431d11eb8a556b4e1` |
| `paket7-093.md` | 14,743 | `dadcaaa55a3884228da9710b8e3c8792c4133af3bc4ad7d6ffad2063ddc8b542` |
| `paket7-094.md` | 14,542 | `525f6183988d9f2fd7e7a8991168e8ce958513e27c06785e82b4f061fe9527c2` |
| `paket7-095.md` | 8,598 | `6eb9128f1088fdf8a8bdcbaafc5e9249fc897cf6bf4421db0c57d5818526050a` |
| `paket7-096.md` | 17,008 | `be36349f232a9ceae24543d18f72b35b60579ccaedb0406aada7876017448158` |
| `paket7-097.md` | 12,946 | `00d78992604a95be0bdfad005d51f8f898143ff4a993ac2afa11f8a3ff1f603b` |
| `paket7-098.md` | 12,918 | `854b1387a6adacd11bdd6ee3ee161305810fca35f07b4acd0fd60412e677b5fc` |
| `paket7-099.md` | 23,929 | `d72cbe6687a426325b6f19c79ec8966832e6d19dc31b630c24ff67e2f3b477d1` |
| `paket7-100.md` | 30,736 | `5b8e18a33dfcb9bd6e564d03dc8a4dab503497126820f60c117ed38a386701f9` |
| `paket7-101.md` | 30,103 | `158b1b44ad46f7926b6d04160547d8c8ec1f81f5983c1a48b41c13a1762bbe52` |
| `paket7-102.md` | 30,069 | `902b4f86008676f867d653fb07f07128b6acff68bd7f99b30c5baac1abc684fd` |
| `paket7-103.md` | 28,371 | `be35f9ea99aa75bc2d38645400719df88405df018d2d00639b88fefa0bbad7c1` |
| `paket7-104.md` | 30,289 | `016788b8c4d81c2dc3474a632fbf80182fdfa531a701547307f482c37f22eacf` |
| `paket7-105.md` | 11,731 | `13460119e8bccef892cc27cc65734bde442d6af4fbeab280a474b2415a47c8b7` |
| `paket7-106.md` | 9,971 | `3ba8c29a457a3bcb922195a4e9905767da089d54382aad234845fe9ffb06b704` |
| `paket7-107.md` | 23,884 | `d636658b464ed35e5c47e077c5f05e37079a58c140a46bcfde7b5e196483c912` |
| `paket7-108.md` | 26,036 | `12aaf76b674e643f8b751676a344c59736a8dfaff1b02a461bee9241a66df2fc` |
| `paket7-109.md` | 12,352 | `84300af8ecd7d0224da3577ce7dd3966ba556372a3c11db27dd8464160d2dd86` |
| `paket7-110.md` | 8,670 | `a5d84581c6dcaf485fe0e3bdd0f9a61cc2ea51be5bf972b51ca3cf2b73904c2e` |
| `paket7-111.md` | 19,953 | `ea433237c484f46bbce5c19f09121af3d8199a49f58c522d946ec890c3c43cbd` |
| `paket7-112.md` | 16,966 | `21c237b5ca9bfd1566601c3956b99d60484d35fcea4e4358c34b9fcf506467e7` |
| `paket7-113.md` | 18,807 | `1efd6b67abd4a3a6fea0d7d6c9b0e7c45353b2b19ae7414412723b41af2feffd` |
| `paket7-114.md` | 48,491 | `8c3570f32f9d2bd0efc5ab3ed189057e34ff6bbd5a1754a41e88e936da68482f` |
| `paket7-115.md` | 31,604 | `013d709ea7a3815b17289d200069e81aa15cde58c4c603c76e75ed6759458550` |
| `paket7-116.md` | 8,485 | `7b0aaedfdb880b9e6432fc298336bee347e7d6e6eab626c9d7bca1b544073c86` |
| `paket7-116/weapon_arrow-hit-wood.mp3` | 18,852 | `7a2905ae104c128486cd7a9e953a3591c85d61be4d37c7ba378fdb426f64a6aa` |
| `paket7-116/weapon_axe-hit-wood.mp3` | 14,463 | `0211d26470f0566a66e02847148e3093490c942ef1c2a6f6d8b07bb94ce59ed1` |
| `paket7-116/weapon_axe-swing.mp3` | 15,717 | `4038d451ca37de94e7e3a69fe63d22a916714f681d386c633801b41f1b5f04ee` |
| `paket7-116/weapon_bow-draw.mp3` | 26,375 | `c32a6517bede80c921d69f5d6c2edec32b72bf5d9174ff8924b3766805047af1` |
| `paket7-116/weapon_bow-release-arrow.mp3` | 18,852 | `699706e1f1dca1f2953e1ddedd6e1b3e8b883dd32e904931895ab2fa51ba635d` |
| `paket7-116/weapon_crossbow-shot.mp3` | 16,971 | `ccbe124dc3dd036b1d16206a7c0ff93091ac85a2117c4cf8c6909cc13786f7c6` |
| `paket7-116/weapon_dagger-stab.mp3` | 13,209 | `8c25da6ed15ce1336996b8b84f3cb9858f271d66b0a966355535aa189cfa4797` |
| `paket7-116/weapon_dagger-throw.mp3` | 19,479 | `7999c8e4047b9ac4684e3fc870f3c79d67d5e4db899bd9920b3c6a0057f0cd19` |
| `paket7-116/weapon_flail-chain.mp3` | 20,733 | `6a16f9f2a94bcf5b121f6638fcc36913e808bc819ceeed2552fb51dbadb19b33` |
| `paket7-116/weapon_mace-hit.mp3` | 18,852 | `a8fd96d0699fe7870d4439f3d484cd97b84a1e81bf3ebd9b22d102dab66cb079` |
| `paket7-116/weapon_mace-swing.mp3` | 15,090 | `2184e841acc205a6435f6720ed6557727bcd257b943d8e3315f525db06e87442` |
| `paket7-116/weapon_magic-enchant.mp3` | 29,510 | `2c961cc2ba3f5fd33e9e6a072b6713dfdd19da2da06c1ffbcc526da23a379b8f` |
| `paket7-116/weapon_shield-bash.mp3` | 18,225 | `06c461d3cd512de02d3f0fcb001de88eefceb60348b4f4e164694bd9dcdbe66c` |
| `paket7-116/weapon_shield-block.mp3` | 23,867 | `9e8bed2135edb985adb09b8197b8042d672a4d2be6171293acfda0dca05d267b` |
| `paket7-116/weapon_spear-thrust.mp3` | 13,209 | `019334e4ad71c601e9145a0cee199bf490a1b86328a30a6a2ac42b149458677f` |
| `paket7-116/weapon_sword-hit-armor.mp3` | 22,613 | `5fd94555b301012776014bb491f0a6e15c6f8338b3e4fe2f94f78a1fc35b4ae7` |
| `paket7-116/weapon_sword-hit-flesh.mp3` | 14,463 | `fc1c307d52df586570cbffe098aa0b70d59a9a36861f5ee738c16edb5b6df601` |
| `paket7-116/weapon_sword-parry.mp3` | 18,852 | `e98c0cd88daed2e4e13f2cf426ea1a9d395fa59abefdc2bd1cd2845fe8d63e45` |
| `paket7-116/weapon_sword-swing-heavy.mp3` | 16,971 | `ca384231c982d399cba0a6e29ec3b1b52d856562a0f521fdce9756b5336b55f8` |
| `paket7-116/weapon_sword-swing-light.mp3` | 11,955 | `dd6241fb602b424e6b017d4b8fef5c8034fe30123fd825394b622c05abbd3b0b` |
| `paket7-117.md` | 13,909 | `11a54ba081b84386b66703c2d492209b55c772883d08fa942d34dc80a7438a7b` |
| `paket7-117/env_bell-distant.mp3` | 169,317 | `a6d2393c82ef2c43eb7f587c31effe85f77d61b867436d14f1360a5c52b056bb` |
| `paket7-117/env_birds-dawn.mp3` | 385,611 | `9e0d9d36a083041e81d3178f736e0cfbec6b266c9570ba66327f37e30f896730` |
| `paket7-117/env_cave-drips.mp3` | 385,611 | `9cdc4fd8afb75f6e74243f6275e92324e484798a5bf8cb3a5e8f1488bc1f7419` |
| `paket7-117/env_crow-caw.mp3` | 63,991 | `d2da7f446c0cee69b6b7349ee06d8748effb797de78db982a9fc344e083d7612` |
| `paket7-117/env_door-creak.mp3` | 69,007 | `5a503f8afc7eedd0c0bb5004a97b58af650bd38e199a711edb09d74e5027b204` |
| `paket7-117/env_fire-crackle.mp3` | 385,611 | `3da3832fcfbb18df88adc1d88f0b361d1b83f729b537f62585eb449730337ec7` |
| `paket7-117/env_gust-rain-burst.mp3` | 121,670 | `7fb60f3a565575aa1563031c9835a1e23c58f8dc87414abee932efbe2c8d2c60` |
| `paket7-117/env_night-insects.mp3` | 385,611 | `0fac00786e01ef5c13ddebe2ae7f67febf53ad2aac094d1e06b4346ee7bed31a` |
| `paket7-117/env_rain-light.mp3` | 385,611 | `357a5ef86862cb074c65385b3e64edc8001dd4f936af66f340ad8f2415ca9157` |
| `paket7-117/env_river.mp3` | 385,611 | `cd5bca60b6143a21a7e63b14bac964798b4e13ba937fe9967b165e620504cea7` |
| `paket7-117/env_swamp.mp3` | 385,611 | `eb5caa02efc1e034ab84a2556e5632e4a7a628e563a44d2366d084c93d0356af` |
| `paket7-117/env_thunder-distant.mp3` | 169,317 | `610ce7470eb7fb0f4976ed06fb402a6f80575efc0df9730ef7209e35dd09dbda` |
| `paket7-117/env_waterfall.mp3` | 385,611 | `c7603a89e961a523bcc17bafec41fa65d4b84e65095df89ea3ab9dc5bd8875a2` |
| `paket7-117/env_wind-thorns.mp3` | 385,611 | `c6ad1f1c93313d1fc6c33b7e9740fdf3b2dfef2213a70cc4917c00e8d8b3f080` |
| `paket7-117/step2_gravel.mp3` | 47,064 | `db769e12282e11ded4a53771018a79d90cfea751047ae8798581c764937a80c1` |
| `paket7-117/step2_mud.mp3` | 47,064 | `2d0ae0a8e7d03ce6db3ad64d3d53c42781ed8422440e4dbe02262a15233fa94e` |
| `paket7-117/step2_stone.mp3` | 47,064 | `a960a7edc000899112c8b74ef6c124d48c1ca72f502a35a3023535659813ea8b` |
| `paket7-117/step2_wood.mp3` | 47,064 | `4f353efe074532a0e066ca563f9623702675d80d487e691ef42b721cf5ab3a8d` |
| `paket7-118.md` | 10,280 | `618f2da504cb39e46aab5d332fd0f0d1112c6e19d3f0871ae85f287a6ee1e62a` |
| `paket7-118/fanfare_boss-defeated-new.mp3` | 109,758 | `4b25299051672083f7ce6c14d0d52b24fae8babdb98df16b02750b7f932294ef` |
| `paket7-118/fanfare_death-sting.mp3` | 71,515 | `d94c141374753d3d27f80b146bcf76f0361df7ce5377a254e1133dde9b4e12de` |
| `paket7-118/fanfare_level-up-new.mp3` | 61,484 | `a4f70eabf9609d51acef1170b58438f941d95305886ecb943921fc2057f6e4cf` |
| `paket7-118/fanfare_quest-complete-new.mp3` | 57,095 | `f60624f5e46a297c8c508f2463201325e647bd127735ba1fa284516a0e69b479` |
| `paket7-118/fanfare_rare-item.mp3` | 52,080 | `cae8549bae86ec5a740554c1879a51964baa39b2d903343b8cbca310ad395141` |
| `paket7-118/fanfare_town-reached.mp3` | 80,919 | `31325d28402da798b88adbd7fedb8e46238fb02e8efa50fa3344819158a8c5aa` |
| `paket7-118/fanfare_unlock.mp3` | 49,572 | `8b58b9e7a6ec40fd46252846a281dad4762abd6c26fe17fcef3666e4c6118101` |
| `paket7-118/fanfare_victory-large.mp3` | 95,338 | `4dc9ee6dcb88545845fb3a3c74ee7a50b14e8212f04f69b3ccb0201b2b7a9799` |
| `paket7-118/fanfare_victory-small.mp3` | 42,675 | `2bbba34848c123861502a2578bfdc9ce829933374a1b1a6bd5419bcaec11eaf7` |
| `paket7-119.md` | 49,463 | `e755a97df5d99b51ceda4dc268706c97318d26c46f3d054467d482117d62ca1b` |
