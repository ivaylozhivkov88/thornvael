# Thornvael пакет 7, задача 109: Patreon devlog чернови (5 нови)

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за одобрение. Нищо не е публикувано. Това не е платено Patreon съдържание и не обещава награди, достъп, дата, цена или срок.
- Проверено / непроверено: проверени са пакет 7 (задача 109), маркетинг черновите от пакет 6 (`ivan-patreon-devlogs-10.md`, `ivan-marketing-posts-30.md`), по-ранните `ivan-marketing-drafts.md` и докладът за блок A `paket7-020.md` за честното състояние. Не е проверено на живо в играта; артът и звукът от пакетите са чернови за одобрение, не са нарязани на спрайтове, не са вкарани в играта и живият им мащаб не е проверен. Без линк към играта, без твърдение, че играта е публично играема.

## Направено

Пет нови devlog чернови на английски (както предишните Patreon чернови), с различни ъгли от пакет 6. Пакет 6 вече покри: произход/ledger, класове, наемници, градове Act 1, босове и музика, баланс одит, икономика, арт листове, достъпност и „какво следва“. Новото тук е фокусът върху работата по поправките и честните липси от блок A на пакет 7: одит на празните клетки, арт посока и мащаб, аудио одит, имена-чернови за одобрение и открит списък с липси. Никой текст не повтаря дословно пакет 6.

Факти, използвани в текстовете, само от източниците: Act 1 = 11 главни + 13 странични куеста; 50 заклинания; 61 skill node-а, от които 26 от 38 active node-а все още не са castable; одитът на пакет 6 е измерил 144 webp листа и 72 същински празни клетки; аудио одитът е обхванал 118 mp3 файла с RMS разброс 14,2 dB; таблиците с имена-чернови са 108 NPC реда и 66 + 71 реда врагове (Act1–2 и Act3–4), повечето непотвърдени; female позите на героинята липсват след блокирана генерация; живият мащаб не е проверен.

---

### Devlog 1 — Counting the Empty Cells

*Ъгъл: процес. Ново спрямо пакет 6: вместо общ арт преглед — конкретният одит на празните клетки и поправките му.*

Every art sheet is a promise: sixteen cells, sixteen things the game might one day use. This week we checked how many of those promises were actually empty.

We measured all 144 draft sheets from our last big art pass, cell by cell. After setting aside a few deliberately sparse weather cells, the honest count was 72 genuinely empty cells — projectiles that were barely there, spell effects that never arrived. Not a disaster, but not something we wanted to wave past.

So we refilled them. The projectile and special-cast sheets for the later acts are now complete, sixteen out of sixteen, checked visually one cell at a time. The Act 1 sheets turned out to be full already, so we left them alone rather than regenerate work that was fine.

None of this is in the game yet. These are draft sheets awaiting approval, and they still have to be cut, scaled and tested before anyone sees them in motion. But a sheet with no empty cells is a better starting point than a sheet with good intentions.

*Предложение за картинка (чернова, без публикуване): `paket7-001a.webp` или `paket7-002a.webp` от пакет 7 — запълнен projectile / special-cast лист. Бележка: фонът на 002a не е точно #FF00FF според `paket7-020.md`; преди публикуване екипът да реши дали листът се показва като работна чернова с magenta фон или се изрязва предварително.*

### Devlog 2 — The Hero Stays the Hero

*Ъгъл: арт посока. Ново спрямо пакет 6: моделът на героя като непокътната сверка и непровереният жив мащаб.*

When you generate a lot of draft art, the quiet risk is drift: a face changes a little here, a silhouette changes a little there, and one day the hero in the portraits is not the hero in the poses.

Our rule is simple: the hero model does not change. The reference portraits are the measure, and every new pose sheet and portrait draft is checked against them, with the differences written down honestly instead of smoothed over. In the latest pass the male poses and both portrait sets came through that check; one cell in each portrait sheet is still the weakest, and we have said so in our notes rather than pretending otherwise.

The other honest part: scale. Draft sheets can look right on their own and still be wrong next to a doorway, a mercenary or a narrow path. Live scale has not been verified yet, and until that check happens, none of these sheets should be described as finished game art. They are direction, not delivery.

*Предложение за картинка (чернова, без публикуване): портретен лист от задача 7 (`paket7-007a.webp` / `paket7-007b.webp`) до референцията-модел, само след одобрение на екипа; не се твърди, че портретите са в играта.*

### Devlog 3 — Listening to 118 Sounds Honestly

*Ъгъл: звук. Ново спрямо пакет 6: аудио одитът с измервания, вместо теми на босове.*

Sound work is easy to describe and hard to verify, so this time we measured first. All 118 draft audio files from the last pass were analysed programmatically: levels, clipping, how far apart the quietest and loudest files actually sit. The spread was 14.2 dB, which is another way of saying some sounds would have whispered and others would have shouted.

The weakest twenty sounds were corrected. Monster voices for twelve kinds were pushed further apart so they read as different creatures, not variations of one growl. NPC voice drafts — male, female, old, child — were separated the same way, with the honest caveat that these are procedural sounds, not recorded speech. Four ambient loops had their seams repaired so the join does not click.

What remains: most files still need level-matching, more monster kinds are untreated, and none of it has had a full human listen-through yet. Numbers first, ears next, claims last.

*Предложение за картинка (чернова, без публикуване): няма звукова картинка; предложение — waveform/нива графика от аудио одита (задача 15) или неутрална чернова като `ui-ledger.webp` от пакет 6. Нищо не се качва като аудио пример без отделно одобрение.*

### Devlog 4 — Names Are Drafts Until Someone Signs

*Ъгъл: куестове и имена. Ново спрямо пакет 6: таблиците с имена-чернови и одобрението им, вместо структурата на Act 1 сама по себе си.*

Act 1 stands at 11 main quests and 13 side quests. Around those quests sits a much larger, quieter pile of work: names. Who keeps the tollhouse, who owes the miller, what the thing in the roots is called before it tries to kill you.

We have put that pile into tables for approval: 108 NPC name rows, and enemy name rows across all four acts. Here is the part we will not dress up: only a small share of the NPC names are confirmed by quest texts so far. The rest are drafts from earlier work — proposals, not facts. Some duplicates and disagreements between lists are written into the tables exactly as found.

That may sound like bookkeeping, and in Thornvael it always is. A name that nobody approved should not end up carved over a door. When the team signs the tables, the names become part of the world. Until then, they wait in the ledger like everyone else.

*Предложение за картинка (чернова, без публикуване): `ui-quest-journal.webp` от пакет 6 като чернова на journal UI; без реални имена в кадъра, докато таблиците не са одобрени.*

### Devlog 5 — What Is Missing, Written Down

*Ъгъл: честни липси. Ново спрямо пакет 6: конкретен списък с липси след блок A, вместо общ поглед напред.*

A devlog that only lists finished work is an advertisement. This one is a list of what is missing.

The female hero pose sheet is missing. The generation attempt was blocked by the generator's safety check, and we did not keep retrying or rewording around it; the report and the pose order are ready, and the team has to decide how that sheet gets made. Some boss and hero portrait sheets still have an empty fourth row — either they get new full sheets, or the team accepts them as twelve-of-sixteen by design. Several draft sheets have backgrounds close to, but not exactly, the magenta we key against. Names, new achievement drafts and audio levels all wait for approval. And live scale — how any of this actually looks in the world, next to paths that playtesting found too narrow — is still unverified.

We would rather publish that list than a shinier one. Thornvael is a game about accounts coming due; the least its devlogs can do is keep honest books.

*Предложение за картинка (чернова, без публикуване): `paket7-003.webp` (achievement icons, пълен 16/16 лист-чернова) или ground лист с прозрачен ръб от задача 11; и двете са чернови за одобрение, не съдържание от играта.*

## Липсва

- Одобрение на екипа за всеки от петте текста и за предложените картинки; картинките са чернови листове, не скрийншоти от играта.
- Решение дали devlog-ите се публикуват изобщо, къде и в какъв ред — тук няма график и няма обещание към читатели или поддръжници.
- Жив мащаб, рязане на спрайтове и вкарване в играта не са направени за арта, споменат в текстовете; човешко прослушване на аудиото предстои.
- Female позите на героинята липсват (блокирана генерация, задача 5); имената от задачи 8–10 чакат одобрение.

## Чака решение

1. Одобряват ли се петте ъгъла и текстовете в този вид, или някой се пренаписва/отпада?
2. Показват ли се чернови листове с magenta фон публично, или картинките се изрязват/подготвят предварително от екипа?
3. Devlog 5 публикува ли се с открития списък липси, или остава вътрешна бележка?
4. Ред и канал на публикуване — без дата и без обещания, докато екипът не реши.
