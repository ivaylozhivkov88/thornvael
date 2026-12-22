# Thornvael пакет 7, задача 93: Tutorial текстове стъпка по стъпка

- Дата: 2026-12-22
- HEAD: 9d1896a
- Статус: чернови за одобрение. Нищо не е публикувано, нищо не е вкарано в играта, без GitHub/push. Текстовете по-долу са предложение; екипът ги въвежда само след одобрение.
- Честно проверено / непроверено: прочетени са пакетът (`thornvael-ivan-paket-7.md`, задача 93 и твърдите правила), tutorial подсказките от пакет 6 (`ivan-tutorial-texts.md`, 40 подсказки по механика), loading съветите, death текстовете, новият играч гайд и playtest докладът Act 1 от 2026-12-22 (герой Playtest22, Warrior, ниво 4, заседнал при Ford Warden на 101m; Thornmaw стената на 315m не е достигната/претествана). **Не е проверено в runtime:** дали играта има tutorial/hint система, къде и колко дълго се показват текстовете, дали стъпка може да чака действие на играча и да се отбелязва като изпълнена. Затова всяка стъпка по-долу има предложен тригер и условие за завършване като чернова за одобрение, не като описание на съществуваща система. Не е играно за тази задача; repo не е сканирано.
- Разлика спрямо пакет 6: там подсказките са по механика и в произволен ред. Тук са подредени като път на нов играч стъпка по стъпка, около реалния цикъл: силен враг → бягане в града → купуване на предмети/отвари → екипиране след покупка → фармене на по-слаби врагове за level/skills → връщане при трудния враг.

## Направено

- 18 tutorial стъпки на английски, в 5 фази: първи минути; първи бой и раница; градът и цикълът; умения и компания; запис и безопасност.
- Всяка стъпка има: **Trigger** (кога да се покаже, чернова), **Text** (точният текст за екрана, 1–3 къси изречения), **Done when** (какво действие я завършва, чернова) и бележка защо е там, където помага на одобрението.
- Изрично включени: екипиране след покупка (играта не го подсказва добре), запис в града, проверка на екипировката преди излизане от града.
- Честни ограничения от playtest-а са в стъпките, маркирани **[bug]**: проходите са тесни и героят може да забие — съвет за къси стъпки настрани/заобикаляне/връщане, без твърдение, че е оправено; мащабът на героя изглежда голям спрямо света — стъпка за четене на сцената, без обещание за промяна; P0 невидимата стена при Thornmaw the Ironroot (objective 315m) не е потвърдена оправена — tutorial-ът не води играча през нея и не твърди, че пътят е чист.
- Act 1 е посочен коректно: 11 главни + 13 странични куеста. Няма playable твърдения, няма линк към играта, няма измислени механики.

## Липсва

- Потвърждение дали има tutorial система с тригери/условия, или текстовете ще са статични подсказки/loading съвети.
- Точни клавиши/бутони за всяко действие в текущия build (тук са ползвани само потвърдените от предишните доклади: I за раница, WASD/клик за движение, десен бутон за skill, Esc/Pause, журнал, objective pill с разстояние).
- Цена на смъртта и retry точка — tutorial-ът съзнателно не ги обещава.
- Български превод — след одобрение на английския.

## Чака решение

1. Одобрение на 18-те стъпки, реда им и дължината на текста на екран.
2. Дали tutorial-ът е интерактивен (тригер + условие за завършване), или само текстове за показване; ако е интерактивен — кои тригери са възможни в runtime-а.
3. Дали **[bug]** стъпките (тесни проходи/забиване, autosave, Saves без пауза, „No castable skill yet“, голям мащаб на героя) да влизат в играта, или да чакат поправките; всяка такава стъпка трябва да се махне/пренапише, когато проблемът се оправи и се потвърди.
4. Какво да казва tutorial-ът за смъртта, когато цената и retry точката се потвърдят.
5. Дали стъпката за Thornmaw/P0 да се показва на играча изобщо, или да остане само вътрешна бележка до поправката (виж бележката след стъпка 18).

---

## Пълен текст за одобрение — 18 tutorial стъпки

### Фаза 1: Първи минути

**Step 1 — Move**
- Trigger: first control of the hero.
- Text: “Click the ground to walk there, or use WASD. If clicks only turn you, switch the movement mode in Settings.”
- Done when: the hero has moved a few steps.

**Step 2 — Read the objective**
- Trigger: first objective shown.
- Text: “The pill at the top shows your current objective and its distance. When you are lost, read the journal first, then walk the number down. Act 1 holds 11 main quests and 13 side quests; the main quest is always listed first.”
- Done when: the journal has been opened once.

**Step 3 — “You have arrived”**
- Trigger: first arrival message.
- Text: “‘You have arrived’ means the objective is near, not always visible. Look at your feet and around the marker; labels and panels can hide the thing you came for.”
- Done when: acknowledged / next objective started.

**Step 4 — Reading a crowded screen [bug]**
- Trigger: first fight or first loot labels.
- Text: “Your hero is large on screen and labels can stack until nothing is readable. Step back, let the fight clear, then read the ground. If the small text hurts, raise Text Size in Settings and check that it changed.”
- Done when: acknowledged.
- Note: honest about the hero sprite looking too large next to the world (playtest observation); it teaches reading the scene and promises no scale change.

### Фаза 2: Първи бой и раница

**Step 5 — Right-button skill**
- Trigger: before the first real fight.
- Text: “Your right mouse button casts the skill shown beside it. Check it before a hard fight: it should fit your class, and the label and icon should agree.”
- Done when: the right-button slot has been inspected.

**Step 6 — Check your pack and equip**
- Trigger: first reward or first loot pickup.
- Text: “Open your pack with I after every reward. The game will not point out the better item sitting in your bag — compare what you wear with what you carry, and equip the better piece yourself.”
- Done when: the pack has been opened and equipment checked.

**Step 7 — Empty slots**
- Trigger: first time the equipment screen shows empty slots.
- Text: “An empty slot is lost armour. Check helm, shield, boots, gloves, belt, amulet and rings, not only the weapon. Read the item, not the label: NEW GRAIL also appears on potions and quest items.”
- Done when: acknowledged / a slot filled.

**Step 8 — Potions**
- Trigger: first potion received or health below half.
- Text: “Potions in the pack do not heal you; keep them where your hand can reach them. Small healing draughts give more health per gold than the greater ones — the big bottle is for pack space, not value.”
- Done when: a potion is on the belt / acknowledged.

### Фаза 3: Градът и цикълът (сърцето на играта)

**Step 9 — The loop, stated plainly**
- Trigger: first enemy that is clearly too strong, or first retreat / first death.
- Text: “A too-strong enemy is not a wall. It is a shopping list. Run back to town, buy better gear and potions, farm weaker enemies for a level or a usable skill, then return and take the fight you left.”
- Done when: acknowledged.
- Note: this is the intended loop stated as the tutorial's spine; the following steps walk it one action at a time.

**Step 10 — Retreat while you can walk**
- Trigger: health low in a losing fight.
- Text: “If the fight is lost, break off and heal while you can still walk. Healing after a retreat is cheaper than resurrection after a rout, and the enemy will still be there when you are stronger.”
- Done when: combat broken off / healed.

**Step 11 — In town: sell, then buy**
- Trigger: first arrival in town / first shop opened.
- Text: “In Act 1 the main story pays in experience, not gold; your coin comes from selling loot. Sell what you will not wear, then buy the gear and potions the hard fight is asking for.”
- Done when: shop used once.

**Step 12 — Equip after buying (do not skip this)**
- Trigger: first purchase of an equippable item.
- Text: “Buying is not wearing. Open your pack and equip what you just bought — the game does not prompt you, and a better sword in the bag protects nobody.”
- Done when: the purchased item is equipped.
- Note: called out explicitly because the game does not prompt equipping well; this step should not be merged into Step 11.

**Step 13 — Before leaving town: save and check**
- Trigger: leaving town after shopping.
- Text: “Save in town and check your equipment before leaving: every slot filled or knowingly empty, potions on the belt, right-button skill set. Then walk out.”
- Done when: manual save made in town and equipment screen checked.

**Step 14 — Farm weaker enemies, then return**
- Trigger: after Step 13, on the road out of town.
- Text: “Weaker enemies are the stairs, not a detour. Take the level or the skill they pay for, heal, and only then go back to the enemy that sent you to town.”
- Done when: a level gained or a skill point spent on a usable skill, then the hard objective retried.

### Фаза 4: Умения и компания

**Step 15 — Spend skill points carefully [bug]**
- Trigger: first skill point available.
- Text: “Before you spend a skill point, check the node does not say ‘No castable skill yet’. A passive you feel in every fight beats a spectacular skill you cannot cast. Archers can also use Warrior spells, and Necromancers can also use Mage spells — compare everything you can actually cast.”
- Done when: a point spent on a usable node / acknowledged.

**Step 16 — One mercenary, kept close**
- Trigger: first hiring opportunity.
- Text: “Everyone beside you is hired, paid, and mortal, and you can field only one mercenary at a time. Hire for the fight you are walking into, keep the company together, and do not let your hireling be surrounded alone.”
- Done when: a mercenary hired / acknowledged.

### Фаза 5: Запис, забиване и честни ограничения

**Step 17 — Saves that keep you safe [bug]**
- Trigger: first manual save / first autosave message.
- Text: “A manual save is the safe path; the autosave can fail. The game does not pause behind the Saves dialog, so do not save in the middle of a fight expecting time to stop. After Select Hero and Continue, check which hero actually loaded before you play on.”
- Done when: a manual save exists.

**Step 18 — Stuck in a narrow passage [bug]**
- Trigger: marching stalls or objective distance grows while marching.
- Text: “Passages are narrow and your hero can get stuck. If the distance grows instead of falling, stop marching: click a few short steps sideways, go around the pinch, or turn back and take another way. Note where it happened.”
- Done when: movement resumed / acknowledged.
- Note: workaround advice only. This step does not claim narrow passages are fixed, and it must be rewritten when they are widened and confirmed.

### Вътрешна бележка след стъпка 18 (не е текст за екрана, чака решение)

- **P0 невидима стена при Thornmaw the Ironroot (objective 315m):** не е потвърдена оправена. Playtest-ът от 2026-12-22 не я е достигнал (заседна по-рано, при Ford Warden на 101m), а по-ранният playtest Q10 е спрял точно там. Tutorial-ът съзнателно не съдържа стъпка, която води играча към Thornmaw като към чист път, и не твърди, че стената я няма. Ако екипът иска предупреждение за играча, то трябва да се напише честно като известен проблем, не като пъзел — решение по т. 5 от „Чака решение“. Редът остава: първо стената пада и се потвърждава, после Act 1 се играе до края, после Act 2.
- **Act 2:** tutorial-ът не твърди, че Act 2 е проверен или игран до края; Act 2 playtest-ът е заключен зад поправката на P0 и пълен Act 1 проход.
- **Мащаб на героя:** стъпка 4 само учи играча да чете сцената; не обещава промяна на мащаба.
