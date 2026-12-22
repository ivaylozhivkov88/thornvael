# Thornvael — пакет 9, задача 65: Tutorial стъпки за новите системи

- Дата: 2026-12-22
- HEAD: 9d1896a (текстова чернова, не от repo — този доклад е писан като текст, без четене/промяна на кода в repo-то)
- Статус: ЧЕРНОВА ЗА ОДОБРЕНИЕ. Всички имена на екрани/бутони и числа по-долу са чернова. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push.
- Решенията 9/9 ДА не се пререшават: фрагмент-валута, фамилни loot таблици, избор на seed, Hardcore/Solo/Speedrun режими, Filter/Sort в инвентара, версия на играта в UI, смъртта записва убиеца, Act 1 мисии дават злато, достъпност — тук се пишат само tutorial стъпки за тях.
- Act 1 = 11 главни + 13 странични куеста — спазено като контекст; tutorial-ът не добавя твърдения за съдържанието му.
- Термини по paket8-098: `Fragments` / „Фрагменти“ (не shard за валутата, не осколки/кристали), `enemy-family loot tables` / „loot таблици по семейство врагове“ (не голо „фамилни таблици“), `World Seed` / UI етикет `Seed` (BG „Seed на света“ / „Seed“; не „семе“, не „сийд“), `Filter` / „Филтър“ и `Sort by …` / „Сортирай по …“ (инвентарен филтър, не аудио/графичен), `Version` / „Версия“ в UI (не голо `Build`/`билд` за версията на играта; `character build` / „билд на героя“ е за героя), `Slain by {killer}` / „Убит от {убиец}“, `Accessibility` / „Достъпност“, `Colorblind Mode` / „Режим при цветна слепота“, `Text Size` / „Размер на текста“ (не „Font size“ като втора настройка).

## Направено / Липсва / Чака решение

**Направено:** tutorial стъпки на английски за седем системи — Fragments, enemy-family loot tables, Seed, Filter/Sort, Accessibility, Version в UI, смъртта записва убиеца — всяка система с по 6 номерирани стъпки, общо 42 стъпки. Всяка стъпка е честно маркирана, че важи след имплементация на системата.

**Липсва (честно):** системите са проектирани (пакет 8), не е твърдяно, че са имплементирани; затова нито една стъпка не описва съществуващ екран като факт. Не е проверявано в игра къде стоят бутоните/етикетите, дали текстовете се побират и в какъв ред tutorial-ът се показва. Маркетингът и помощните текстове не бива да твърдят, че тези системи вече са играеми.

**Чака решение:** одобрение на имената на екрани/бутони; дали tutorial-ът се показва при първо срещане на системата (предложението тук), от меню за помощ, или и двете; дали стъпките се пропускат/повтарят свободно.

## Разлика спрямо пакет 8

- paket8-078: tutorial за режимите Hardcore/Solo/Speedrun (екрани, предупреждения, таймер/сплитове/PB).
- Тук (следващо ниво): tutorial за останалите нови системи от решенията 9/9, които в пакет 8 нямаха tutorial стъпки — Fragments, enemy-family loot tables, Seed, Filter/Sort, Accessibility, Version, death killer. Режимите не се повтарят; където стъпка докосва режим (напр. мемориал при Hardcore), се препраща към paket8-078 вместо да се преписва.

## Как се чете маркировката

Всяка стъпка носи маркер, че важи след имплементация на съответната система. Докато системата не е имплементирана, стъпката е проектен текст за одобрение, не описание на играта. Когато системата влезе в играта, екипът сверява всяка стъпка с реалния екран и маха маркера само за проверените стъпки.

## 1. Fragments (Фрагменти)

Увод (игрови текст): > **Fragments** — a second currency, earned and spent where the game says so. Gold remains gold; Fragments are not a replacement for it. (ЧЕРНОВА ЗА ОДОБРЕНИЕ: точните места за печелене/харчене се вписват след имплементация, не се измислят тук.)

1. [след имплементация] Open your inventory and find the Fragments counter beside your gold. The icon and number are your Fragments; the tooltip names them plainly.
2. [след имплементация] When a reward grants Fragments, the reward line names them as Fragments — never as gold, and never under another currency name.
3. [след имплементация] At a place that accepts Fragments, the price shows the Fragments icon. If you cannot afford it, the game says how many you have and how many you need.
4. [след имплементация] Spending Fragments asks for confirmation when the amount is large. ЧЕРНОВА ЗА ОДОБРЕНИЕ: прагът за потвърждение.
5. [след имплементация] Fragments are not dropped on death unless a mode says so in its warning. ЧЕРНОВА ЗА ОДОБРЕНИЕ: правилото при смърт по режими.
6. [след имплементация] If you are unsure where Fragments can be spent, check the tooltip first — it lists the current uses, and the list grows only when the game grows.

## 2. Enemy-family loot tables (loot таблици по семейство врагове)

Увод (игрови текст): > **Loot by enemy family** — enemies belong to families, and each family drops from its own loot table. Learn the family, and you learn what the road can give you. (ЧЕРНОВА ЗА ОДОБРЕНИЕ: списъкът със семейства и таблици се вписва от данните след имплементация.)

1. [след имплементация] When you meet a new enemy, its nameplate or codex entry names its family. The family is a fact about the enemy, not a guess.
2. [след имплементация] After a fight, dropped items come from that family's loot table. A different family drops different things, even in the same place.
3. [след имплементация] Open the codex entry for a family to see what its table can drop. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали таблицата се показва цяла, частично или след откриване.
4. [след имплементация] If you are hunting a particular item, hunt the family whose table holds it — wandering at random is slower than reading the table.
5. [след имплементация] Bosses have their own tables, separate from their family's. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали това важи за всички босове.
6. [след имплементация] A drop you have never seen is marked as new, so the table teaches itself as you play.

## 3. Seed (World Seed / Seed на света)

Увод (игрови текст): > **World Seed** — the code that shapes this run's road. The same seed, entered again, walks the same road. Share the code and a friend walks it too. (ЧЕРНОВА ЗА ОДОБРЕНИЕ: точно какво определя seed-ът — карта, loot, врагове, магазини — се вписва след имплементация и тест.)

1. [след имплементация] When you start a new hero, you may enter a Seed, copy one you were given, or press Random Seed and let the game choose.
2. [след имплементация] The Seed of your current run is shown on the run summary and can be copied from there. Copying shares the road, not your hero, loot or time.
3. [след имплементация] To accept a challenge, paste the whole code, not only the seed part — the code carries the mode and conditions with it.
4. [след имплементация] If a code is mistyped, the game tells you the code looks damaged and where to check it. The checksum catches copying mistakes; it is not anti-cheat, and there is no server checking your run.
5. [след имплементация] If a seed was made on another game Version, the game warns you that the world may differ, and lets you continue with open eyes.
6. [след имплементация] Starting a challenge from a code never silently overwrites your current hero. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точният механизъм на слотовете/предупреждението (виж paket8-092 за autosave риска).

## 4. Filter / Sort в инвентара (Филтър / Сортирай по)

Увод (игрови текст): > **Filter and Sort** — find what you carry without reading every line. Filter narrows the list; Sort by puts it in order. Nothing is deleted by looking at it differently.

1. [след имплементация] Open your inventory and press Filter. Choose what to show — for example weapons, armour or consumables. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точните категории на филтъра.
2. [след имплементация] While a filter is active, the inventory says so plainly, and one press clears it. Hidden items are hidden, never lost.
3. [след имплементация] Press Sort by and choose the order — for example by rarity, by name or by value. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точните опции за сортиране.
4. [след имплементация] Filter and Sort work together: filter to potions, sort by strength, and the strongest stands first. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали силата е опция за сортиране на консумативи.
5. [след имплементация] Sorting changes the view, not the items. Prices, stats and counts stay exactly as they were.
6. [след имплементация] If the list looks empty, check the filter before you panic — an active filter is the usual reason, and clearing it brings everything back.

## 5. Accessibility (Достъпност)

Увод (игрови текст): > **Accessibility** — settings that change how the game is read, not how hard it is. Change them at any time; nothing about your hero changes with them.

1. [след имплементация] Open Settings and choose Accessibility. Every option here can be changed mid-run and changed back.
2. [след имплементация] Turn on Colorblind Mode if colours are hard to tell apart. Important information is never carried by colour alone — shapes and labels say it too. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точният обхват на режима.
3. [след имплементация] Set Text Size larger if text is hard to read. The setting is called Text Size everywhere it appears — there is no second, separate font setting. ЧЕРНОВА ЗА ОДОБРЕНИЕ: брой и имена на стъпките на размера.
4. [след имплементация] Preview each change before you confirm it, so you judge the real screen, not a description of it. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали има preview.
5. [след имплементация] Accessibility settings belong to you, not to a hero: a new hero keeps your settings. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали настройките са глобални или по герой.
6. [след имплементация] If a setting makes something harder to read, turn it off again — the game will not punish the experiment.

## 6. Version в UI (Версия на играта)

Увод (игрови текст): > **Version** — the number that says which version of the game you are playing. It sits quietly in the corner until the day you need it: reporting a bug, or comparing a seed.

1. [след имплементация] Find the game Version on the main menu and in Settings. It reads as the word Version followed by a number. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точното място и формат на номера.
2. [след имплементация] When you report a bug, copy the Version exactly as shown. The report form may fill it in for you. ЧЕРНОВА ЗА ОДОБРЕНИЕ: дали има бутон за копиране.
3. [след имплементация] When you share a Seed or a challenge code, the Version travels with it, so the other player knows which game made that road.
4. [след имплементация] If a code comes from a newer Version than yours, the game says so and asks you to update, instead of failing silently.
5. [след имплементация] Version is about the game, not about your hero. Your character build is your choices; the game Version is the game's own number. The two are never shown under the same name.
6. [след имплементация] After an update, check the Version once — if a seed or a save behaves differently, the Version is the first fact worth reporting.

## 7. Смъртта записва убиеца (death killer)

Увод (игрови текст): > **Slain by …** — when a hero falls, the game records who or what ended the run. The record is honest: a named killer when there is one, and silence when there is not.

1. [след имплементация] When your hero dies, the death screen names the killer: Slain by, followed by the killer's name. Read it before you close the screen — it is the run's last fact.
2. [след имплементация] If a trap, a lingering effect or the environment ended the run, the record names that source instead of inventing a creature. ЧЕРНОВА ЗА ОДОБРЕНИЕ: точното поле/етикет за източник.
3. [след имплементация] If the killer is genuinely unknown, the record says the killer was not recorded. The game does not invent a name to fill the line.
4. [след имплементация] In Hardcore, the same record enters the memorial: name, level, and killer. The memorial is a record, not a reward. (Режимът е описан в paket8-078; тук не се повтаря.)
5. [след имплементация] The killer record travels with a shared seed challenge, so the next hero knows what ended the last one on that road.
6. [след имплементация] Use the record to learn: if the same killer ends two runs, the road is telling you where to prepare, retreat, or grow stronger before returning.

## Проверка на бройката (машинно)

- Системи: 7 (Fragments; enemy-family loot tables; Seed; Filter/Sort; Accessibility; Version; death killer).
- Стъпки на система: по 6 номерирани стъпки, всяка с маркер за след имплементация.
- Общо стъпки: 42. Бройката е проверена с grep по маркера на стъпките (резултатът е докладван на родителския агент).

## Честни липси / чака решение

- Всички седем системи са проектирани, не е твърдяно, че са имплементирани; всяка стъпка е маркирана и чака сверка с реалния екран след имплементация. Дотогава текстовете не бива да се ползват като описание на играема функционалност.
- Имената на екрани/бутони/категории и всички числа/прагове са ЧЕРНОВА ЗА ОДОБРЕНИЕ и са маркирани на място.
- Не е решено къде и кога tutorial-ът се показва, дали се пропуска и дали се повтаря от помощно меню — чака решение.
- Термините следват paket8-098; ако екипът одобри други BG форми или собствено име на Fragments валутата, текстовете се обновяват от речника, не обратно.
- Нищо не е публикувано и нищо не е вкарано в играта.
