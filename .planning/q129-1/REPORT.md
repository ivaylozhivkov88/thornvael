# Q129 — Отваряне и нов герой (2026-12-17, жива сесия)

## DONE на живо

- **Q129.1** Играта се отваря до меню/create без грешка — 3/3 чисти
  навигации (Start бутон + canvas налице, без грешки в текста).
  `docs/screenshots/q129-1.png`
- **Q129.2** Избор на клас работи: Mage сменя описанието
  („Frail but wise…") и атрибутите на живо; Warrior/Female също
  превключват. `docs/screenshots/q129-2.png`
- **Q129.4** Continue само при валиден save: с изчистен storage се
  вижда Create-your-hero (няма save за продължаване); със запис
  Start влиза направо в играта (наблюдавано многократно днес).
- **Q129.6** Телефон меню: create панелът (Class/Sex/Difficulty/
  Start) е достъпен на 844×390 landscape; DOM бутоните са налице.
  `docs/screenshots/q129-6.png`

## BLOCKED

- **Q129.3** Име и старт: Start работи (Stats показва Warrior,
  female, Lvl 1), но create екранът **няма поле за име**
  (проверено с DOM eval: няма text input) — името не може да се
  въведе от играча.
- **Q129.5** Звук/език: Sound toggle персистира след reload
  („Sound: off" остана след презареждане — доказано), но в pause
  менюто **няма language настройка** (само Sound/Music бутони).
