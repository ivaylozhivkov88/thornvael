# Пътеки мрежа до куест точки, табели на кръстовища (02.01.2027)

## Какво е направено

- **Код:** feat(trail-signposts) + e2e тест (виж `git log` / DEEPSEEK-STATE за hash-а).
- **Табели на всички кръстовища/waypoint-и в Акт 1:** `addWaypointSignposts` в `src/iso-main.ts` слага по един `signpost` (готов Muse проп) до всеки от 17-те waypoint-а на света (`doc.waypoints`) — до 24 табели; визуално, без промяна по карта/колизия/симулация. Табелата е на 1 плочка източно от waypoint-а, за да не закрива героя/статуята на waypoint-а.
- **Пътеки:** пътната мрежа в земята вече е част от теренните клетки (`dirtRoad`/`gravel`/`dirtMuddy`/`riverSand`/`woodenPlanks`), а куест целта се маркира с пулсиращ златен пръстен + духовен лъч (`frame.goal`, `issueNavigateLeg`/`navigateTo` от журнала). Прототипната ISO-8 мрежа (5 routes/3 forks/3 signposts) остава за прототипа.
- **Данни за проверка:** `state().paths = { waypoints: 17, signposts: 17 }`.

## Проверка (реален Chrome, production dist, 1280x720)

- Thornwick: `paths { waypoints: 17, signposts: 17 }`; до героя (28.5,22.5) се вижда табелата на waypoint-а; 0 console/page грешки.
- `e2e/iso-main.spec.ts` 4/4 зелени (нови проверки `paths.waypoints >= 10`, `paths.signposts >= 10`).
- Скрийншот: `docs/screenshots/2027-01-02-trail-town-signposts.png`.
