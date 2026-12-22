# Thornvael пакет КОРЕКЦИИ, задача 30 — Финален доклад

- Дата: 2026-12-22 · HEAD: 9d1896a
- **Направено:** всички 30 задачи са готови, без частични. Задача 15 е затворена от независимата проверка на финалния агент (не автор на арта). Пълен скан за забранени имена върху целия пакет е повторен тук. Архивът е опакован в две части под 20 MB (един zip излезе 21 470 453 B): thornvael-korekcii-part1.zip 19 096 513 B / 16 файла и thornvael-korekcii-part2.zip около 2,4 MB / 105 файла, testzip минава, списъците са сверени срещу папката, всеки файл точно веднъж.
- **Липсва:** имплементация — нищо не е публикувано и нищо не е вкарано в играта; коригираните версии чакат одобрение и заместване от екипа, оригиналите са непокътнати.
- **Чака решение:** кутийките от задача 28 (52 + К-13…К-16), включително Act 4 финалът и името на врага от задача 7.
- **Източник:** пакет 10 (независимата проверка) + докладите korekcii-001…029.
- **Метод и извадка:** папката е проверена файл по файл; артът е измерен независимо 16/16 листа, 256/256 клетки; сканът за забранени имена е regex върху 100% от .md файловете, включително скан-списъци и примери; дублите са проверени по SHA-256.

## Потвърждения

- **Забранени оригинални имена: 0.** Пълен скан върху целия пакет корекции (57 .md файла преди този доклад, включително паралелните блокове и коригираните копия): 0 срещания на известни заглавия на други игри, включително старото кухо-рицарско име (заменено с Empty Knight в копието, задача 6/7). „Blizzard“ се среща само като разрешено име на Thornvael заклинание/бележка за правилото. Две дребни поправки при финалния скан: обяснителната форма за Seed в korekcii-001-paket9-019.md и буквалната търговия в korekcii-021.md са пренаписани без спорната дума, за да е сканът чист и по строг regex. OCR върху арт не е правен, аудио не е сканирано; списъкът от заглавия не е изчерпателен регистър на всички игри.
- **Magenta отклонение нула:** 16/16 листа, четирите ъгъла точно #FF00FF, максимално отклонение на медианния фон 0,0 при 256/256 клетки, лента 0<d≤30 = 0 пиксела (независима проверка, задача 15).
- **Празни клетки 0:** 0 празни и 0 почти празни от 256 клетки, минимална заетост 13,61%.
- **Дубли 0:** SHA-256 на всички файлове са различни; служебни/media-generation json файлове няма.
- **Канон:** Vesperion Act 3, Ashkarath Act 4 навсякъде в пакета (решение на Ивайло 2026-12-22). Act 1 = 11+13 навсякъде.

## Задачи готови/частични

**30/30 готови, 0 частични.** A 1–8, B 9–15 (15 затворена независимо тук), C 16–21, D 22–24, E 25–27, F 28–30.

## Агенти

Общо **6 агента** за целия пакет (таван 5–6): 5 паралелни блок агента A–E, всеки сам без подагенти, + 1 финален агент за задачи 15 (независима проверка), 28–30 и опаковането. Най-много едновременно: 5. Rate limit не е удрян.

## Файлове

Общо **121 файла**: 58 .md (30 доклада + 28 коригирани копия/приложения), 16 .webp арт листа, 47 .mp3 звука (20 поправени нива + 27 липсващи системни). Таблицата долу е за останалите 120 файла; собственият размер/хеш на този доклад не е вътре, за да не се самопозовава.

| Файл | Размер (B) | SHA-256 |
|---|---|---|
| korekcii-001-paket8-038.md | 17503 | 41313150fada3fb2c8fc9f65415e9441c2830ef2e05f78cb5e1cd1ab9a8624d0 |
| korekcii-001-paket9-001.md | 15397 | c4733258a37ba76d867f0241d7e4d8253b237744ecf4487d4dea7e94b4ce9b48 |
| korekcii-001-paket9-002.md | 19222 | f6bcb3bbc4d129265855d7124cafe7fe7c4df00668a3e05c633c92a9bb24af9b |
| korekcii-001-paket9-007.md | 136799 | 4d18420b1f70e2784cbb16ce5977396a1ffa9ee32eb303e62aaf48bd16bad06f |
| korekcii-001-paket9-010.md | 52223 | 21aba9af607cc4a825f92396e622757dedd90f88d3b1c0518c682c8922aaf38f |
| korekcii-001-paket9-012.md | 16525 | 28d81e25f41f1445049dddf8eeb4ac5b75e95fb4c04196425c6ffe7786b96768 |
| korekcii-001-paket9-013.md | 15436 | 6e0b62e654302caae49dfb8f8dd89c7c596be53571f03cb438b0560ff0121166 |
| korekcii-001-paket9-014.md | 13105 | 7135fca12b6119fd6e0a467fc16d3a6c2c518777761b2e95108129d1635b169c |
| korekcii-001-paket9-019.md | 39278 | 0776d1ebf99ada74f1b4425bf28086fe8a471db6afc2b652000c26f9ca7fd425 |
| korekcii-001-paket9-020.md | 39405 | 4f8647fce5e37ef5ab38de3b9728c5d04377fb9d22247f8ae46af414765d9fb7 |
| korekcii-001-paket9-021.md | 13280 | 51ae8f1a6b93910a8ffc6d2843ffdfe4d50c7721f66b714a2c06cf3b128a0d65 |
| korekcii-001-paket9-022.md | 12526 | b91f55673f29a20bc435acf6e6c4fef22d0ef3a35e0bcae873dad41a42db5c8c |
| korekcii-001-paket9-023.md | 12378 | b25bad1d54ada4fa392b070e01079aefcecf561ad04da2e3218f9a511b7741ba |
| korekcii-001-paket9-026.md | 36506 | caa70dc193549f31c68fda7d7fdcde9b02d7e550207e217eabe473c6466df692 |
| korekcii-001-paket9-027.md | 11591 | cb8e326da2c0222d9d30b4555ac37e54bca4235cdfb39e093847e8668796e487 |
| korekcii-001-paket9-028.md | 13113 | c848f1dcea80d999ee042e410cc67ab878cf698a53e43549dbb8f3ccc1aa4951 |
| korekcii-001-paket9-029.md | 12498 | cf4dbe509417665718e12d6f1b275f01c765fda23f8bdcfd7d5cb8f9820895cf |
| korekcii-001-paket9-053.md | 12293 | 360bef5f0f5608c9f7f484de77fb39ec2ffe4c478c96c1488ae0565dd519241e |
| korekcii-001-paket9-055.md | 10063 | 68fdbabf24e1f8df084aa7890896f1fa4d9f53409ff9cd4a07371c32d328b156 |
| korekcii-001-paket9-056.md | 13499 | e7b47943a78abd8364f5d6aeef85d42671243986813f98e7d7e777653253d2be |
| korekcii-001-paket9-057.md | 15156 | 27e54e0057bdd05e726638869499b709c89f5e84ca524a7097619944dddbfc08 |
| korekcii-001-paket9-058.md | 10863 | 508dae330f38ef5f4fefe78bb11b821b45044927993f5170dfba0b6cede28ca6 |
| korekcii-001-paket9-061.md | 12861 | 26f385b47a975f08b843ac1e7b291427323dcb73a82faf0b1f8b4fa4717967dd |
| korekcii-001-paket9-064.md | 22216 | e76d97e00af9edfb84cf65d7d6e02cd688578d478e2f097ba9105bf27b20c3f4 |
| korekcii-001-paket9-066.md | 23647 | 6fc512bfc08278492ba56eef60eaf7d49ac5993af7e803471176209a58e6be26 |
| korekcii-001-paket9-067.md | 21206 | 4cba82f142c2cec25c8339edd8fb7b61020c9302807c8115fc763f3103072d9d |
| korekcii-001.md | 38248 | aea40b3c149ce6c5b56ccfdf7b45095e289b0291dde03b35c68341f099f8498a |
| korekcii-002.md | 8043 | b1919a8fc38726650bb7c2986c750fab19bdf03249f918acf7941e4d07d1d522 |
| korekcii-003.md | 4979 | beef76b0cee4d69bcad6cffc76e5d21b02a9812489b214f002e760b4e7f4404a |
| korekcii-004.md | 15513 | aafbe73dcc2fb3dcbd4fd355420872cfec6cb9e1cc4a5096d3db99ae71fd517f |
| korekcii-005-paket9-096.md | 27468 | a6aa93f0d43c1da960eed61e9dfe2d1ae7a92f093559a7c9cce5941c256ffda7 |
| korekcii-005.md | 4722 | 7e85f8a75d95016e97bbc8aca1ab3b29f1155104fe4417178b2abf0c7d3269f8 |
| korekcii-006-paket9-114.md | 23102 | 240cb91bcbea83a77e47feae7b288b83556b7094d79fb83d47731bf7f5d59a5f |
| korekcii-006.md | 4144 | 86ae4e23fe8e32e52314c576caffc464b42742e2d77f0bc8d7c9bd4fd9f00fe9 |
| korekcii-007.md | 12869 | 9c72e8fdbaf232c2a503fba4fb43c3f26188324e09d6361214a391e0e6b01f90 |
| korekcii-008.md | 35081 | 6468e7bd5a666b6e306677e13d48936a280f6997ceb38402a925dd4f895f1b12 |
| korekcii-009.md | 4226 | 645609f9d3ef56031687dbf5cdba591e4a7d7f31800f398f0a8202ee6b2db6ff |
| korekcii-009.webp | 996084 | e0e3c99a9e766dd93633735baa2623df0ca530c5f052f0f9ae818619132de994 |
| korekcii-010.md | 6373 | 60b0257633caa4b48da161f33a208824e21291e10c817cdb4748b7fdb014eef5 |
| korekcii-010a.webp | 953194 | 969acc75e445ac7eb3d284fe21aa3adc5d34b0730ac576486b6aecad09ed409c |
| korekcii-010b.webp | 1088728 | d758055215ef5990db9accf3cad3fbcc2edcf1f985d59a1ee40021b78655cf49 |
| korekcii-011.md | 7879 | 3ea77098004cb6d4f2e8ebfa9e5b6e4b7b4633b9d97b7124511ffdf5fbd45171 |
| korekcii-011a.webp | 1611124 | b048bb9ac9115c6bb35ea1666ea2054f06d38a4fb9651b046d207e205e66535c |
| korekcii-011b.webp | 1958742 | c05fd7c6be17e75d5fe5d3bf5bb47c501ed5922b6c81aa3a5f967ad61f0d6e15 |
| korekcii-011c.webp | 1528592 | 1580ea7e7aa256a6b982e05bf4d89e2eebb2fb80bf4fa880087e2bcc7393be15 |
| korekcii-011d.webp | 1994238 | ebefa2f94a3a48b05f709d7b406c9bbe2d3f589e2fd1f482e2905a0770977bc6 |
| korekcii-012.md | 3640 | 1163d977ed6d0c88e342d71d9306495b58f518c38d9aef54fee4604da912543c |
| korekcii-012.webp | 1093506 | f30a5c447ab1fd4957076d684f5f08357a93c400495d3e7ea7c7458be3011f0f |
| korekcii-013.md | 5233 | 7bea177f9be6d3b92c1834eec9f71998401b4d4c8f56eae2a538f378f78630cb |
| korekcii-013.webp | 947046 | 2c3b114b650fee9499f989e71de28e20106b50411697c7353846a7f3d8200993 |
| korekcii-014.md | 10499 | dc6ac486fd978e6b45f3b1c799c24b4fee24f020678e8bd972e641d548c7342c |
| korekcii-014a.webp | 904886 | 9f32ec39b91ad0ac18006f30fd95d344dbccdaa8c0a1019c6dfe6df8c7ece3c5 |
| korekcii-014b.webp | 807040 | 1961bafcb0e61767dd8d472e76481c446f6918d6423b5cb1767faaa57151d299 |
| korekcii-014c.webp | 1061744 | 6a87e825d4566b1421d9cbc4a874a2dcacdd695d2ba5f7fd14ad5fa2213bdecb |
| korekcii-014d.webp | 789712 | 7936335fc55cca866fdd9e789850872cdc294557602650aa85823ba731e5853e |
| korekcii-014e.webp | 960394 | 3a2bdb02ef415557c21b9538ef51a013016fcf0176561ce4f2ff390be3ffe663 |
| korekcii-014f.webp | 868036 | 75106cd3743c7d0647d565e0365caed5094e716f77f7f1b47fd8320e9bd2c95a |
| korekcii-014g.webp | 1214796 | cd1b69eb0ccbf7fdcb1cbbdaa22d70ca5f3638abd0ea5e55cf5509bbd715c147 |
| korekcii-015.md | 7269 | 877085ee1976b8000404924eb831b4bffdd76b0b976f3311eb98de7356c307f9 |
| korekcii-016.md | 16394 | 80b5fe6091a1ef0250997164c63a753eea04d81be6103e66c639f0352f4864fc |
| korekcii-017.md | 20957 | 26be491982881d81b20dc6a91639f2b6417d4bc4b0d5911196eabad4d065b1e3 |
| korekcii-018.md | 14132 | b5a9564749684e5b256b9074dc2327ce8c6758420ee12808937505543027d489 |
| korekcii-019.md | 12038 | 36966c50c04f52f12096fcccfa8bea3845513c405cf6cb2cef73680725bb71cc |
| korekcii-020.md | 9765 | 0fe2cac4750ecc1677d25c5a93c736cbe898b84ce61be61a2eac6e13ce6edbb6 |
| korekcii-021.md | 301681 | 47930ff8ff53e5e444e6853b74f0ee810514ed0f9ffe5e8540ba52ae579acad8 |
| korekcii-022.md | 9599 | 48493206790c94889576ba47057e494ee0df63e011bf434a3e0ea21e4bd1ec73 |
| korekcii-023-ambient-act4-lava.mp3 | 1153611 | b2c573066e7824a521c82c872f36042e35889cc30d8c971bc05611353a88d81a |
| korekcii-023-hit_bone_1.mp3 | 10075 | 4122aedd1214257f93ce7feab316532ad48cd4353c6ecb0ddf3a93b7949abdac |
| korekcii-023-magic2_dark-cast.mp3 | 28256 | e789424cc79b558289b5f0c2fdaac8ad9f8aa03fdeeb9f2ded9ca4058eebbadc |
| korekcii-023-magic2_lightning-cast.mp3 | 21986 | d06bdec784cd3fc6ff1de78a72fb39aa2058d45cebdbb9b07f31c0e8d4b53bc7 |
| korekcii-023-paket8-061-09.mp3 | 23240 | 2eec370d5313707c6c2e303dcd8c2bb9fa710b8a31cc83197d2614afe4732f78 |
| korekcii-023-paket8-066-01.mp3 | 10075 | b662bcbeee745ce63ce83e0b9ed82bc1a1bc15f58febca7cd462e1e7546c8cd5 |
| korekcii-023-paket8-066-10.mp3 | 25748 | ea52926fcca3cf890ba0320e2a07452dc2430035fc345ab633e6d5fa33a8614f |
| korekcii-023-paket8-066-12.mp3 | 44556 | 922ec37457263ebab7e92ede68e76ddb1c947f9597d5b001eccb9574420f18db |
| korekcii-023-paket8-066-14.mp3 | 28256 | b42d8f7c5d6e59bd5d3d535698d78bd2f4941752279987a77c81d0b32c2e10ee |
| korekcii-023-paket8-068-02.mp3 | 7567 | fb6e50ec5657f8e1d87aea4bc8047c421d0db5b18799d52b3ee18097322f6526 |
| korekcii-023-paket8-068-04.mp3 | 7567 | 1e9d252d4aef105166209632cf2527c9f91047780cc31fcafc473dc1798fd5e7 |
| korekcii-023-paket8-068-10.mp3 | 13836 | bfd8a6bb539f749b3e29c7d81a751d2d6383212dd44ecb67a45b6c29e81e63c8 |
| korekcii-023-roar_arch-warden.mp3 | 69007 | 3bf51c356e0c1b89199c36fd737914e2d0b382e1f90a3ed6d25e54c526e09627 |
| korekcii-023-roar_high-tide-oracle.mp3 | 83426 | 24b2cd394754b6fee198f12d49eeec1ad4720744a13833f359d8103f5ac53f66 |
| korekcii-023-roar_inquisitor.mp3 | 63991 | d8848ac7706797f2ab827178e183f588a087eaa8cc370afe5c5126f429d2eef2 |
| korekcii-023-roar_malakor.mp3 | 92831 | 5c71d95864e011570f8b876ade2f0e41d6659eba7737b82d666090ae5c5c289d |
| korekcii-023-ui2_potion-drink.mp3 | 24494 | 65727927e5c6805a47b42a4b5ce189be17d69f27a872aaa2777b3c57506257e6 |
| korekcii-023-ui_hover.mp3 | 3805 | ac34f51e5f526a73ebd971f8f0c704cdb8d3360b4467e11ace8de1f0047cc26b |
| korekcii-023-voice_gnoll.mp3 | 44556 | 9cd2b14c71ee194bd39ca5a93f519f7170cead93c3bd1fdd75609d3a66055ec4 |
| korekcii-023-voice_rootbound.mp3 | 47064 | 1a8fcc477c0aff55b04fb08c4a81b412a49f9f33a1500c45ddb767f0564c4960 |
| korekcii-023.md | 12241 | e37c678a9800c592f7148df1b545f610a7f987d57f6e4267844a3f5a36d26357 |
| korekcii-024-achievement-unlocked.mp3 | 28883 | bdfbd2ef4c6e4bb8f7e4600b9a8084a575744563f9eec3a6f9bf904d0db4f198 |
| korekcii-024-bounty-accepted.mp3 | 18225 | 59bc9963f8412a0af83ba371730ecdf6b544ff002f75e12a0ad51068611362c7 |
| korekcii-024-bounty-completed.mp3 | 25748 | 902b1bcb31fa297df287506157438b19690a5426d459fb8fef78051e829f7ae6 |
| korekcii-024-bounty-expired.mp3 | 20733 | 45841e4d9d24f1f15ee9fff1160a7f4e6d02bf7b274309a758e75010bb256810 |
| korekcii-024-bounty-poster-tear.mp3 | 12582 | 1f7f6dea5c03f70ea15d5b104961a9836fb70e6baea264bc36c98eec1b1fca5e |
| korekcii-024-corruption-dark-choice.mp3 | 31391 | ff6b12a5bb6d3dcdf8d16949a314dcf3539946941ba54f32c3832d770fb2eb37 |
| korekcii-024-corruption-threshold.mp3 | 30137 | e1473bd36743af739a84b8298253afd97aaf8d5bdc0e5d3b5f5311e6d1820474 |
| korekcii-024-day-night-transition.mp3 | 40168 | e33a72684d9640332a7074b1f968ccf59f179d1839bc87cb6d2742c4c2111963 |
| korekcii-024-encounter-sting.mp3 | 18225 | 7ce9d3f314b26e6e7b92055e3c87ead9e97d254da94283ffee58e7ced7c07416 |
| korekcii-024-faction-rep-down.mp3 | 26375 | d0ff94a3767115c70fffc5e242abc05f6586bb2ad1ffa7fb593bc0a2a7290ab3 |
| korekcii-024-faction-rep-up.mp3 | 23867 | 9a578e8c0256cdff0f85c15d9e90f6f54e4712b8bfd242f8ec046b368d372fe2 |
| korekcii-024-faction-territory-taken.mp3 | 31391 | 710560c16950c026e022a32af735b0a003404e4b9b620cf97aca620d965e3258 |
| korekcii-024-faction-war-declared.mp3 | 31391 | 4b9e438daa58e3fd7d821e9c84fc5c235e798d57cecf5a45415e51f1904b31a7 |
| korekcii-024-mercenary-death.mp3 | 35152 | 2c8d6a3cea70c2c2c04bc0c6486d72c7c140c12dddb1c71f0e321fcf7c12611a |
| korekcii-024-mercenary-deserted.mp3 | 25748 | 50163f9c0b8a193f52694ebfa1bde8c289f3fe1fce4cb859a3614a3e2aaed9d4 |
| korekcii-024-mercenary-dismissed.mp3 | 18225 | 8c41d9b2a819d150d54c617d6e770e84175ed0067a834c994b1e30a5200a2fc2 |
| korekcii-024-mercenary-hired.mp3 | 23867 | 838312620b711ec029bd8685c4abf17344c9fe0b0ea1c326e40e56bed490a0a8 |
| korekcii-024-mercenary-loyalty-up.mp3 | 27002 | 5716d5a0847321cc03094b726d7159ab2080e964bd27f75facbb2e12c2aeb5e4 |
| korekcii-024-mode-selected.mp3 | 21986 | f0a37a20b61f382f4fa68e354d0a66f17f2762ba833e81d6e354a92c904b16ea |
| korekcii-024-ngplus-started.mp3 | 40168 | a509d12706cb20c9f0b16fef2d09077aede1cb166654db73a095f16f6f8d186d |
| korekcii-024-ngplus-unlocked.mp3 | 36406 | 95715756ad86d530bb14a03bbbb3b38a3c6d4391c59b4451d55406b4e4b1de8e |
| korekcii-024-season-weather-change.mp3 | 35152 | 529ee0c6e70a80cef4d934f9258099087e19f296c06cd1ee618d3d89b49fe071 |
| korekcii-024-secret-boss-unlocked.mp3 | 37660 | 8fa8989e9f18d06af0ae6c39eda849efc3259ac9be65e962a5f88abf80c867c0 |
| korekcii-024-seed-accepted.mp3 | 20733 | 0a56350a0bcde4d57283232d274e9e9177a7e723667c42bac849706d457c60de |
| korekcii-024-seed-rejected.mp3 | 17598 | a507150a03c911e77c9274c28ed589a1011c3a1081eb74e8151c5525f17459b8 |
| korekcii-024-transmog-applied.mp3 | 25748 | 7c3a27da5db3fa1076172785290f046d2b4b95da65df5200f459330ea5859b86 |
| korekcii-024-transmog-collection-complete.mp3 | 35152 | 0956f3cd91bf47403e1abc539d657b7921b33bbce43bd794e441387c6ed50b9a |
| korekcii-024.md | 9274 | dfd4b854a50bbac5919d3883bf149bf851a78f98b8d7d09f84007e276d840436 |
| korekcii-025.md | 16324 | 87e5269a1b0d9e1d17d16d0ab9ed0669b86a5ae95406582972910d89dac35227 |
| korekcii-026.md | 25902 | af84f3d2332b9e83d4177436a8e6fa11c61249094c5a74c01d424dd9356b5166 |
| korekcii-027.md | 17023 | 786a3771626c11556739c86d1b0d24778e8709dfb1fcdbee54d53939003b2850 |
| korekcii-028.md | 17852 | b9236d25d9bbb4f3d8a9c85be26a53b5a59964fed8a55ba079c081a09a5dd37e |
| korekcii-029.md | 9224 | 7e392a3858d4b482ff54a00b4e8c53fe118b022da7b175d182f2282d3923b352 |

## Отворени решения на едно място

Пълният списък с кутийки да/не и препоръки е в задача 28. Най-тежките: P0 стената Thornmaw 315m преди всичко; slice A размери от екипа; save characterId/v9; loot изтичане; 26/38 умения — изпълнение или рязане; Gorrathul ~2610 HP; Act 4 финалът (Vorak/Ashkarath/First Warden); новото име на врага от задача 7; одобрение на единните спецификации (К-13) и заместване на оригиналите с коригираните копия (К-15).

## Честни липси

- Оригиналите от пакети 5–10 са непокътнати; коригираните версии чакат одобрение и заместване от екипа. Нищо не е публикувано/вкарано в играта.
- Бос теми като аудио няма — само спецификация (задача 22); звукът е процедурен placeholder, нито един файл не е слушан от човек.
- Live scale/slice A и рязане/keying в двигател не са проверени; артът е чернова за одобрение, моделът на героя е непокътнат.
- Числа и имена са ЧЕРНОВА ЗА ОДОБРЕНИЕ; оценката на оставащата работа (задача 29) е порядък с широки граници, не обещание.
- Act 2 остава заключен до P0 поправката и пълен Act 1 проход; играта не е играна в този пакет.
