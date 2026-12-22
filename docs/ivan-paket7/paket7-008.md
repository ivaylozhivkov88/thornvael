# Thornvael пакет 7, задача 8 — NPC имена чернови

- Дата: 2026-12-22
- HEAD: 9d1896a
- **Честно проверено:** пакет 6 `ivan-npc-dialogues-act1.md`, `ivan-npc-dialogues-act2-4.md`, `ivan-npc-portraits-extra.md`, `ivan-names-bank.md` (само за контекст; там няма NPC имена) и по-ранните `ivan-npc-portraits.md`, `ivan-npc-dialogues.md`, `ivan-quest-texts.md`, `ivan-mercenaries.md` (за дубли). Act 1 контекст: 11 главни + 13 странични куеста.
- **Честно НЕпроверено:** не е отваряно repo/код за тази задача, не е играно, не е сверено кои NPC реално съществуват в данните с име/роля/град. Всички „стари“ имена от портрети/диалози са изрично чернови в източниците си. Само имената от куест текстовете са записани като срещащи се в куест текстове/данни според `ivan-quest-texts.md`; ролята/градът им пак са основно неизвестно.
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Всяко „предложение“ по-долу е предложение-чернова, включително „Запази: …“.

## Направено

Таблица с 108 реда: 12 имена, срещащи се в куест текстове според източник, и 96 имена-чернови от предишни пакети (портрети/диалози). Където роля/град липсва в източника — „липсва/неизвестно“, не е измисляно. Градове от диалозите са черново разпределение, освен където е отбелязано, че градът е потвърден според доклада (NPC-то пак е чернова).

| # | Старо име | Предложение-чернова (за одобрение) | Роля | Град | Източник на старото име |
|---:|---|---|---|---|---|
| 1 | Garrick | Garrick of the Muster Rolls | липсва/неизвестно (куест връзка sq51/sq59/sq60) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 2 | Fenwick | Fenwick the Tollkeeper | липсва/неизвестно (strongbox/punt в куест текстове) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 3 | Hobb | Hobb the Muster-Smith | ковач — само по реплика за наковалня/strapping, не потвърдена роля в данни | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 4 | Marta | Marta of the Kiln Ember | липсва/неизвестно (giver в данните за sq56 според доклада) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 5 | Merrin | Merrin the Ledger-Keeper | липсва/неизвестно | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 6 | Talia | Talia of the Muster | липсва/неизвестно (giver sq60 според доклада) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 7 | Aldous | Aldous of the Kiln-Row | липсва/неизвестно (giver sq62, escort sq64 според доклада) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 8 | Mara | Mara of the Peat-Cuts | липсва/неизвестно (докладване sq63) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 9 | Mother Tilda | Mother Tilda of the Weir | билкарка — escort target field-ford-herbalist според доклада; потвърждение в данни липсва | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 10 | Bren | Bren the Ford Watchman | липсва/неизвестно | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 11 | Vaelen | Vaelen the Ember Speaker | липсва/неизвестно (диалог sq56) | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 12 | Durn | Durn the Tollman | липсва/неизвестно | липсва/неизвестно | ivan-quest-texts.md (име в куест текстове/данни според доклада) |
| 13 | Old Merrick | Запази: Old Merrick | търговец с везни | Thornwick (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 14 | Branka the Smith | Запази: Branka the Smith | ковачка | Ravenwatch (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 15 | Jovial Tam | Tammas the Innkeeper | ханджия | Thornwick (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 16 | Guardswoman Sefa | Запази: Guardswoman Sefa | градска стража | Ravenwatch (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 17 | Bowl-Beggar Ansel | Ansel the Bowl-Beggar | просяк | Thornwick (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 18 | Scribe Petyr | Запази: Scribe Petyr | писар | Ravenwatch (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 19 | Herbalist Lida | Запази: Herbalist Lida | билкарка | Thornwick (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 20 | Butcher Goran | Запази: Butcher Goran | касапин | Ashbrook (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 21 | Blind Mother Vesa | Запази: Blind Mother Vesa | врачка | Greywood (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 22 | Stable Boy Milo | Milo the Stable Boy | конярче | Greywood (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 23 | Taxwoman Irina | Запази: Taxwoman Irina | данъчна събирачка | Ashbrook (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 24 | One-Eyed Radek | Запази: One-Eyed Radek | ветеран пазач на портата | Ravenwatch (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 25 | Baker Anka | Запази: Baker Anka | пекарка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 26 | Father Ondrej | Запази: Father Ondrej | свещеник | Ashbrook (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 27 | Moneylender Silas Vane | Silas Vane the Moneylender (дубъл фамилия Vane — виж бележки) | лихвар | Ashbrook (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 28 | Wren the Informant | Запази: Wren the Informant | крадла информаторка | Greywood (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 29 | Fishwife Marta | Marta the Fishwife → Marda the Fishwife (да не се слива с Marta от куестовете) | рибарка продавачка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 30 | Cobbler Ivo | Запази: Cobbler Ivo | обущар | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 31 | Crier Boro | Запази: Crier Boro | градски глашатай | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 32 | Midwife Stana | Запази: Midwife Stana | акушерка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 33 | Brewer Hilda | Запази: Brewer Hilda | пивоварка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 34 | Gravedigger Casimir | Запази: Gravedigger Casimir | гробар | Greywood (чернова разпределение) | ivan-npc-portraits.md; град: thornvael-paket6/ivan-npc-dialogues-act1.md |
| 35 | Seamstress Nina | Запази: Seamstress Nina | шивачка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 36 | Miller Pavel | Запази: Miller Pavel | мелничар | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 37 | Rat-Catcher Olga | Запази: Rat-Catcher Olga | ловджийка на плъхове | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 38 | Apprentice Fenn | Fenn the Alchemist's Apprentice (Fenn/Фен — провери дубъл с Odile Fenn, наемник-чернова) | чирак алхимик | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 39 | Recruiter Dasha | Запази: Recruiter Dasha | набирачка на наемници | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 40 | Keeper Ambrose | Запази: Keeper Ambrose | пазач на фар | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 41 | Lute-Girl Sona | Sona the Lute-Girl | улична музикантка | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 42 | Headsman Marko | Запази: Headsman Marko | палач | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 43 | Widow Elena | Запази: Widow Elena | вдовица | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 44 | Messenger Boy Luka | Luka the Messenger Boy | куриерче | липсва/неизвестно | ivan-npc-portraits.md (име-чернова) |
| 45 | Marta Bell | Запази: Marta Bell | cloth merchant | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 46 | Odo Pell | Запази: Odo Pell | smith | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 47 | Sella Hart | Запази: Sella Hart | innkeeper | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 48 | Tam Rook | Запази: Tam Rook | gate guard | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 49 | Pippa Low | Запази: Pippa Low | beggar | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 50 | Henric Quill | Запази: Henric Quill | scribe | Thornwick (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 51 | Edda Vane | Запази: Edda Vane | provision merchant | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 52 | Berric Stone | Запази: Berric Stone | smith | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 53 | Hulda Marr | Запази: Hulda Marr | innkeeper | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 54 | Corvin Ash | Запази: Corvin Ash | watch guard | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 55 | Old Fen | Запази: Old Fen | beggar | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 56 | Ysolde Penn | Запази: Ysolde Penn | garrison scribe | Ravenwatch (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 57 | Aldo Pruitt | Запази: Aldo Pruitt | wagon merchant | Ashbrook (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 58 | Edda Karg | Запази: Edda Karg | smith | Ashbrook (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 59 | Maren Quist | Запази: Maren Quist | innkeeper | Ashbrook (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 60 | Silas Pence | Запази: Silas Pence | gate guard | Ashbrook (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 61 | Wren Hallow | Запази: Wren Hallow | beggar | Ashbrook (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 62 | Ivo Silt | Запази: Ivo Silt | charcoal merchant | Greywood (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 63 | Agnes Thorne | Запази: Agnes Thorne | smith and farrier | Greywood (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 64 | Pell Durn | Запази: Pell Durn | scribe and letter-writer | Greywood (чернова разпределение) | ivan-npc-dialogues.md (име-чернова) |
| 65 | Vesna | Запази: Vesna | билкарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 66 | Tobin | Запази: Tobin | бъчвар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 67 | Yara | Запази: Yara | акушерка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 68 | Klem | Запази: Klem | гробар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 69 | Runa | Запази: Runa | кожарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 70 | Osip | Запази: Osip | мелничар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 71 | Zora | Запази: Zora | шивачка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 72 | Dain | Запази: Dain | градски страж | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 73 | Ilka | Запази: Ilka | вдовица кръчмарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 74 | Stoyan | Stoyan — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | каруцар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 75 | Milena | Запази: Milena | писарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 76 | Harlan | Запази: Harlan | чирак ковач | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 77 | Greta | Запази: Greta | пчеларка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 78 | Vasko | Запази: Vasko | рибар/продавач на риба | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 79 | Tilda | Tildy the Messenger (да не се слива с Mother Tilda) | момиче вестоносец | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 80 | Bogdan | Запази: Bogdan | данъчен чиновник | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 81 | Savka | Запази: Savka | перачка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 82 | Emil | Запази: Emil | свещар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 83 | Draga | Запази: Draga | гадателка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 84 | Novak | Запази: Novak | пенсиониран пазач на портата | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 85 | Luba | Запази: Luba | хлебарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 86 | Kiril | Запази: Kiril | аптекар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 87 | Aneta | Запази: Aneta | тъкачка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 88 | Mladen | Mladen — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | овчар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 89 | Petra | Petra the Stonecutter (дубъл с Petra the Diver, Act 3 чернова) | каменоделка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 90 | Janko | Запази: Janko | цигулар | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 91 | Cveta | Cveta — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | продавачка на цветя | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 92 | Rumen | Rumen — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | коняр | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 93 | Nevena | Nevena — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | учителка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 94 | Gorazd | Gorazd — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | дървосекач | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 95 | Biljana | Biljana — запази само ако се приеме славянски именен пласт; иначе преименувай в английски регистър (виж бележки) | сиренарка | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 96 | Teodor | Запази: Teodor | камбанджия | липсва/неизвестно | thornvael-paket6/ivan-npc-portraits-extra.md (име-чернова) |
| 97 | Sefra Nal | Запази: Sefra Nal | water-seller | Redmarsh Outpost (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 98 | Old Bracken | Запази: Old Bracken | bog fisher | Redmarsh Outpost (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 99 | Corporal Ilya Venn | Запази: Corporal Ilya Venn | palisade guard | Highgate Watch (място в мисия; град не потвърден) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 100 | Tamri Osk | Запази: Tamri Osk | salt-scraper and beggar | Saltmere Hollow (град не потвърден) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 101 | Maren Holt | Запази: Maren Holt | shipwright's mate | Oakhaven (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 102 | Brother Anselm Quire | Запази: Brother Anselm Quire | scribe and refugee registrar | Oakhaven (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 103 | Captain Ysolde Renn | Запази: Captain Ysolde Renn | harbour watch | Harborwatch (отношение към Oakhaven неизвестно) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 104 | Petra the Diver | Запази: Petra the Diver | salvage diver | Sunken Citadel approaches (селище не потвърдено) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 105 | Varga Holt | Запази: Varga Holt | forge-runner | Ironcamp / Highcrest Citadel (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 106 | Old Mother Cress | Запази: Old Mother Cress | ash-sifter and beggar | Ironcamp / Highcrest Citadel (градът потвърден според доклада; NPC чернова) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 107 | Keeper Joren Ash | Запази: Keeper Joren Ash | vent-keeper | Obsidian Caldera (град не потвърден) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |
| 108 | Nilsa Brand | Запази: Nilsa Brand | deserter and camp pedlar | Ashveil Camp (лагер не потвърден) | thornvael-paket6/ivan-npc-dialogues-act2-4.md (име-чернова) |

## Дубли / еднакви и близки имена

- **Marta ×3:** Marta (куест текстове), Fishwife Marta (портрети), Marta Bell (ранни диалози) + Marta Quill (наемник-чернова в `ivan-mercenaries.md`). Не е известно дали са един човек; не сливай без решение.
- **Tam:** Jovial Tam, Tam Rook, Tamri Osk (близко) + Tam Wick (наемник-чернова).
- **Wren:** Wren the Informant, Wren Hallow (+ наемник Wren Hallow — същото име в `ivan-mercenaries.md`).
- **Silas / Vane:** Moneylender Silas Vane, Silas Pence (+ наемник), Edda Vane; Vane се среща и при бос Baron Vane (виж задача 10) — фамилна връзка не е потвърдена, не я твърди.
- **Edda ×2:** Edda Vane, Edda Karg (+ наемник Edda Karg).
- **Ivo:** Cobbler Ivo, Ivo Silt (+ наемник Ivo Silt).
- **Pell / Durn:** Odo Pell, Pell Durn (+ наемник), Durn (куест текстове) — Pell е и име, и фамилия.
- **Tilda:** Mother Tilda (куест) срещу Tilda вестоносец (extra портрети).
- **Petra ×2:** Petra каменоделка (extra) и Petra the Diver (Act 3 диалози).
- **Ansel / Anselm:** Bowl-Beggar Ansel и Brother Anselm Quire — близки, лесно се бъркат на слух.
- **Maren:** Maren Quist (+ наемник) и Maren Holt; Holt се повтаря и при Varga Holt.
- **Ysolde:** Ysolde Penn, Captain Ysolde Renn (+ наемник Ysolde Marr).
- **Наемник-чернови, повторени като NPC-чернови** (отбелязано и в `ivan-npc-dialogues.md`): Berric Stone, Edda Karg, Silas Pence, Wren Hallow, Agnes Thorne, Ivo Silt, Pell Durn, Aldo Pruitt, Maren Quist, Corvin Ash. В runtime наемниците са безименни оферти според `ivan-mercenaries.md`; имената са чернови и в двата списъка.
- **Роли-дубли без имена:** `ivan-npc-extra-sheet.md` има 16 townsfolk архетипа без имена (дете с цветя, страж, монах и др.) — не са в таблицата, защото няма старо име; чакат имена/роли, ако се ползват.

## Имена, които звучат извън света / непоследователен регистър

- **Описателни прякори като име:** Jovial Tam, Bowl-Beggar Ansel, Fishwife Marta, Lute-Girl Sona, Stable Boy Milo, Messenger Boy Luka — звучат като етикет на клетка от арт лист, не като име в свят с Thornwick/Ravenwatch. Предложението обръща реда (име + прякор).
- **Славянски пласт срещу английски регистър:** Branka, Goran, Irina, Petyr, Ondrej, Casimir, Anka, Stana, Pavel, Olga, Dasha, Marko, Luka и почти целият extra лист (Vesna, Stoyan, Milena, Bogdan, Savka, Draga, Novak, Kiril, Mladen, Cveta, Rumen, Nevena, Gorazd, Biljana, Teodor) стоят до Old Merrick, Silas Vane, Marta Bell, Henric Quill. Това може да е съзнателна култура на един град, но в източниците не е обяснено; без решение списъкът звучи като два различни свята. Транслитерацията също се колебае (Petyr/Pavel, Cveta без гласна за английски читател).
- **Модерни/общи:** Dain, Harlan, Greta, Emil, Petra, Teodor сами по себе си не са грешни, но без фамилия/прякор в extra листа звучат като списък за кръщене, не като градски NPC; предложението е да получат прякор при одобрение, не тук да се измисля биография.
- **Fenwick:** име на човек и едновременно звучи като място (в names-bank има и Fenwick Minor, The Fenwick Arms — чернови); риск играчът да го чете като град.

## Липсва

- Потвърден списък на реалните NPC в данните (име/роля/град/магазин/куест) — в използваните доклади такъв няма; затова 96 от редовете са чернови, а при куест имената роля/град са неизвестно.
- Кой списък важи: портрети (32) срещу ранни диалози (20) срещу extra портрети (32) срещу Act 2–4 диалози (12) — ролите се повтарят с различни имена (напр. ковач: Branka / Odo Pell / Berric Stone / Edda Karg / Agnes Thorne).
- Фамилии/прякори за extra листа и град за 32-та extra NPC.

## Чака решение

- Одобрение/отхвърляне на всяко предложение-чернова; дали „Запази“ е приемливо или се иска ново име за всеки ред.
- Сливане или разделяне на дублите по-горе, особено Marta, Wren, Silas/Vane, Petra, Tilda и наемник/NPC повторенията.
- Един именен регистър ли важи за всички градове, или славянският пласт е култура на конкретен град/акт — и кой.
- Кои NPC реално са търговци/куест даващи; без това ролите в таблицата остават чернови.

