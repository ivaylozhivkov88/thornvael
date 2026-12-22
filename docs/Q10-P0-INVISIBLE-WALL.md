# Q10 P0 — невидимата стена към Thornmaw the Ironroot (Navigate не мърда героя)

Дата: 22.12.2026. База: `origin/main` `acff5846`. Комит с поправката и guard теста: `d2d167db`.

## 1. Възпроизвеждане (преди поправката)

- Build: `origin/main` `acff5846`, отделен worktree `q10p0-before-wt`, `vite build` + `vite preview` на `127.0.0.1:5261` (1280×720, Playwright headless Chromium). Жив Playwright probe: `tools/q10p0-thornmaw-live.mjs --mode=before`.
- URL: `?mission=act1-world&campaign=m01-blood-at-the-ford&spawnX=607&spawnY=171&hero=warrior,m,medium&playtest=1`.
- Състояние (реконструирано, защото точният save на Q10A не е наличен): предишните зони на m01 са отметнати като изчистени (units 36 и 72 са мъртви, а героят носи Ford Ledger, Drowned Reliquary, River Seal, Granary Strongbox), героят е на плочката на южната стена на `m01-granary` (607.5, 171.5), злато 1008, ниво 4 (след zone bounty опита). HP е вдигнато до 400 за probe-а, за да не умре герой на ниво 1 при пристигане (движението и навигацията са същите).
- Видяно на екрана: tracker „Clear The High Bluff Ridge: Slay Thornmaw the Ironroot“, компас „Slay Thornmaw the Ironroot · 315m“, в журнала ред с бутон **Navigate**.
- Клик на journal **Navigate** (и после на tracker реда): героят остава на (607.5, 171.5), `moved = 0` плочки след 2–3 s; 0 console/page errors. Това е точно Q10A: цел 315m, невидима стена, Navigate не помръдва героя.

## 2. Root cause

- `src/main.ts` (преди поправката, `navigateTo`, ред ~2864) слагаше една сурова заповед `{ type: "move", x: tx, y: ty }` към целта (Thornmaw, (607, 486) в `m01-bluff`), без маршрут през зоналните врати.
- В `src/sim/sim.ts` (`apply(move)`) целта (607, 486) е в същия голям walkable регион (регион 0), затова не се пренасочва; `lineClear` е false (скалният пояс между `m01-granary`, y ≤ 171, и `m01-bluff`, y ≥ 397), и се вика `Pather.find(607, 171, 607, 486)` в `src/sim/path.ts` с бюджет 4096 разширения.
- A* от стената изследва 4097 възела откъм стената, `bestNode === start`, и връща `null`; `apply` приключва без път → заповедта се изхвърля и героят не мърда. Guard тестът го доказва директно: `pather.find(607, 171, 607, 486) === null`.
- Реалният път е авторската врата на `m01-granary` (720, 171) → `m01-bluff`; `transitionToZone` (`src/campaign-lifecycle.ts`) прави `warpHeroTo` към реципрочната врата (720, 397), откъдето до Thornmaw (607, 486) A* минава в бюджета (1094 разширения). Navigate нито търсеше зонална врата, нито продължаваше след zone transition.

## 3. Поправка (минимална, без нови системи)

- `src/connected-world.ts`: нов експорт `nextZoneNavLeg(doc, heroX, heroY, tx, ty)` + `ZoneNavLeg`. В същата зона (или без зони) връща самата цел; при цел в друга зона прави BFS по авторските `zone.doors` и връща първата врата по най-краткия маршрут (`door:true, via: зона`); `null` само ако няма маршрут.
- `src/main.ts`: `navGoal` пази целта на Navigate; `issueNavigateLeg()` води следващия крак (врата или целта) и пуска move; `navigateTo` го ползва; `armZoneExit` (при zone transition / warp) спира стария крак и вика следващия; при пристигане `navGoal` се чисти; ръчен move и клик на компаса също минават през `navGoal`/`issueNavigateLeg`.
- Не са пипани `src/sim/path.ts`, `src/terrain.ts`, `src/worlds/act1-world.map.json`, `src/render.ts` — не беше нужно.
- `tests/q10-p0-thornmaw-nav.test.ts`: 6 guard теста — суровият move от (607,171) към Thornmaw е `null`; целта на m01-bluff е (607,486); първият крак е врата (720,171) и е достижим; от bluff arrival (720,397) целта е (607,486) и е достижима; пълната верига от Thornwick до Thornmaw минава през 5 врати; всяка врата във всички 4 act свята има routeable следващ крак.
- `tools/q10p0-thornmaw-live.mjs`: възпроизводим жив probe (before/after).

## 4. Жив retest (след поправката)

- Build: worktree `q10p0-wt`, комит `d2d167db`, `vite build` + `vite preview` на `127.0.0.1:5262`, същият URL/състояние/1280×720. Probe: `node tools/q10p0-thornmaw-live.mjs --mode=after --url=http://127.0.0.1:5262/thornvael/ --shots=docs/screenshots`.
- След клик на journal **Navigate**: след 1 s героят е на (611.48, 171.5) — тръгна; върви на изток покрай стената към вратата.
- 33.99 s: премина вратата и влезе в `m01-bluff` на (719.57, 397.58) (реципрочната врата); компасът става 138m.
- 95.59 s: стигна до Thornmaw the Ironroot на (608.32, 484.88) — 1.73 плочки от целта (607, 486); toast „You have arrived“; после (609.95, 483.51), зона `m01-bluff`, HP 386/400, злато 1008, ниво 4.
- 0 console/page errors и в before, и в after probe-а. `report.ok = true`.

## 5. Скрийншоти (прегледани с read)

- `docs/screenshots/q10p0-before-blocked.png` — преди поправката: герой на стената в `m01-granary`, tracker „Slay Thornmaw the Ironroot“, компас 315m.
- `docs/screenshots/q10p0-route-bluff-arrival.png` — след поправката: зона `m01-bluff`, banner „The High Bluff Ridge“, компас 138m.
- `docs/screenshots/q10p0-thornmaw-reached.png` — след поправката: герой до Thornmaw the Ironroot, HP 386/400, злато 1008, tracker целта видима.

## 6. Тестове (реален изход)

- `node node_modules/vitest/vitest.mjs run tests/q10-p0-thornmaw-nav.test.ts --maxWorkers=1` → **1 файл, 6/6 passed**.
- Targeted: `act1-world`, `act1-world-exits`, `act-worlds`, `world-zones`, `zone-objectives`, `gameplay-assists-p0`, `q10-minimap-goals`, `q10-zone-reload` → **8 файла, 205/205 passed**.
- `tsc --noEmit` → 0; `tsc --noEmit -p tsconfig.sw.json` → 0; `node tools/check-repo.mjs` → `Repo check passed (12327 files)` (с новите docs/screenshots/tool); `node --check tools/q10p0-thornmaw-live.mjs` → 0.
- `npm run manifest` → `chapter1-manifest.json: 7129 files` (без промяна в git).

## 7. Комити / CI / Deploy

- `d2d167db` `fix(q10-p0): route Navigate through zone doors so Thornmaw is reachable` (src/connected-world.ts, src/main.ts, tests/q10-p0-thornmaw-nav.test.ts) — **CI run `50951954669` success + Deploy run `50951954662` success** на същия HEAD.
- Docs/evidence follow-up `910210ae` (`docs(q10-p0): record Thornmaw navigation fix, live proof and screenshots`: този файл, `assets.json`, 3 screenshots, `tools/q10p0-thornmaw-live.mjs`, статус) — run-овете му бяха отменени от push-ове на Muse; **финална зелена двойка на `c7ca3537`** (наследник на `d2d167db` и `910210ae`, проверено с `git merge-base --is-ancestor`): **CI run `50978352868` success + Deploy run `50978352869` success** на един HEAD.

## 8. Остатък / BLOCKED

- Няма BLOCKED по Q10 P0.
- Честни бележки: точният save на Q10A не е наличен — състоянието е реконструирано в probe-а (ниво 4, 1008 злато, 4-те quest предмета, boss-ът жив; HP 400 за да оцелее героят до кадъра). Скалният пояс между `m01-granary` и `m01-bluff` е геометрия на картата и остава; Navigate, tracker редът и кликът на компаса вече водят през вратата, а не през стената. Компасът сам по себе си още показва правата линия/разстояние до целта (без промяна на визуала).
