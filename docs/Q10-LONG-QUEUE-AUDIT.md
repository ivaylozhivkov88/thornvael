# Q10 — Дълга опашка: одит на покритието (17.12.2026)

Цел: честна карта кое от `docs/DEEPSEEK-LONG-QUEUE.md` е покрито с автоматизирани проверки, кое е добавено от DeepSeek по Q10 и кое чака човек/одобрение. „Зелено“ = CI + Deploy на посочения HEAD.

## Фаза 1 — Пълен playtest
- Автоматично: `tests/q11-mission-smoke.test.ts` (Ember Q11 — всяка вградена карта: create, 150 тика, save/restore hash), `tests/act1-zone-clear.test.ts`, `tests/act2-zone-clear.test.ts`, `tests/act3-quests-ledger.test.ts`, `tests/act4-quests-ledger.test.ts`, `tests/t013` бележки в `docs/T-013-ACT2-*.md`.
- Ръчно: пълните playthrough-и на Акт I–IV са Q11–Q20 (Ember) и Q9 (Antigravity); DeepSeek не дублира.

## Фаза 2 — Диалози и куестове
- Автоматично: `tests/q12-dialogue-integrity.test.ts` (Ember Q12), `tests/dialogue-runtime.test.ts`, `tests/act1-quests*.test.ts`, `tests/act2-quests*.test.ts`, `tests/act3-quests-ledger.test.ts`, `tests/act4-quests-ledger.test.ts` (34 куеста, 136 стъпки, first-person журнали, без raw ids/шаблони), `tests/act{1,2,3,4}-real-choices.test.ts`, `tests/nightmare-hell.test.ts`.
- T-015 (DeepSeek): `src/data/act4/{zones,bosses,uniques,quests}.json` + `tests/act4-data.test.ts` + `docs/T-015-ACT4-DATA.md`.
- Q10 добавка: `tests/long-queue-quest-fuzz.test.ts` — 5 seed-а × 60 куеста (Act III + IV, 240 стъпки): несъвпадащи/шумови събития не напредват, всички стигат до край, journal редове без raw ids и в първо лице, награди точно веднъж, save/load roundtrip при междинно състояние, детерминизъм.

## Фаза 3 — Бой, умения и баланс
- Автоматично: `tests/class-skills.test.ts`, `tests/t036-*.test.ts` (дървета, level gates, рангове, пасивни, аури, Warlord, имунитет само шампиони, respec), `tests/t037-levels.test.ts`, `tests/difficulty-ttk.test.ts`, `tests/boss-encounters.test.ts`, `tests/boss-balance-probe.test.ts`, `tests/boss-telegraphs.test.ts`, `tests/perf-300.test.ts`, `tests/scatter.test.ts`, `tests/ai-*.test.ts`, `tests/chokepoint-navigation.test.ts`.
- Q10 добавка: `tests/long-queue-fuzz.test.ts` (5 seed-а × 30 тика, детерминизъм + граници), `tests/long-queue-soak.test.ts` (600 тика × 24 units, state/gradient invariants; втори тест: mid-battle snapshot 20× restore без hash drift), `tests/long-queue-combat-edges.test.ts` (Фаза 3.7 — hpMul 0.0001/1e6, изцяло избит бой + 5× restore, поръчки към мъртви/несъществуващи unit-и; hp/hpMax в граници, hash краен).

## Фаза 4 — Предмети, инвентар и кукла
- Автоматично: `tests/loot-audit.test.ts`, `tests/loot-drops.test.ts`, `tests/loot.test.ts`, `tests/affix-instance.test.ts`, `tests/uniques-act.test.ts`, `tests/sets.test.ts`, `tests/shop-equip-paperdoll.test.ts`, `tests/mobile-touch-paperdoll.test.ts`, `tests/t038-items.test.ts`, `tests/t039-visuals.test.ts`, `tests/holdings-ui.test.ts`, `tests/town-economy.test.ts`, `tests/t036-respec-town.test.ts`, `tests/t042-rarity-tint.test.ts`.
- Q10 добавка: `tests/long-queue-loot-fuzz.test.ts` — 5 seed-а × 4 сценария (normal/champion/boss, tier 1–5, diff 0–3) × 40 рунда `dropLoot`: валидни дефиниции, крайни координати, детерминизъм, >0 дроп при champion/boss.
- Чака: T-050 код, T-008 и нов арт без „да“ от Ивайло; Q9 (кукла) е на Antigravity.

## Фаза 5 — Карти, светове и навигация
- Автоматично: `tests/act-worlds.test.ts` (валидност, размери, waypoint достижимост за Акт II–IV), `tests/act1-maps-reachable.test.ts` (всички единици в региона на героя за 11-те карти на Акт I), `tests/chokepoint-navigation.test.ts` (40 единици през 1-плочков мост), `tests/chunk-loading.test.ts`, `tests/perf-300.test.ts`, `tests/q11-mission-smoke.test.ts`, `tests/zone-content.test.ts`, `tests/biome-seeds-all.test.ts`, `tests/town*.test.ts` (достижимост на градски карти), `tests/skirmish-maps.test.ts`.
- Наблюдение от Q10 одит: в `act2-world`/`act4-world` има dormant вражески резерви (group 1010/1012, `pack` 10001+) извън региона на героя — това са резервни pack-зони, не са NPC/waypoint; всички waypoint-и са достижими (потвърдено от `act-worlds.test.ts`). Не се променя карта.

## Фаза 6 — UI, достъпност и устройства
- Автоматично: `tests/hud-level.test.ts`, `tests/mobile-touch-paperdoll.test.ts`, `tests/atmosphere-ux.test.ts`, `tests/pausemenu.test.ts`, `tests/panel-dismiss.test.ts`, `tests/preferences.test.ts`, `tests/gamepad.test.ts`, `tests/touch.test.ts`, `tests/device-tier.test.ts`, `tests/pwa-install.test.ts`, `tests/pwa-smoke.spec.ts`, `tests/offline.test.ts`, `tests/update-banner.test.ts`.
- Q10 добавка: `tests/sw-contract.test.ts` (service worker: skipWaiting + THORNVAEL_UPDATED + clients.claim, network-first навигация + precached shell + denylist editor/wiki, media/sprites кешове с 503, cleanupOutdatedCaches).
- Ръчно: реални устройства/браузъри (Chrome, Edge, Firefox, Safari/iOS) — извън CI.

## Фаза 7 — Save/load и устойчивост
- Автоматично: `tests/save.test.ts`, `tests/savebackup.test.ts`, `tests/save-exit-confirm.test.ts`, `tests/monster-ai-save.test.ts`, `tests/q11-mission-smoke.test.ts` (snapshot/restore hash за всяка карта), `tests/campaign-*.test.ts`.

## Фаза 8 — Аудио и глас
- Автоматично: `tests/audio*.test.ts`, `tests/weapon-audio.test.ts`, `tests/audio-wave2.test.ts`, `tests/voice-coverage.test.ts`, `tests/phase10-visual-audio-fidelity.test.ts`.
- Чака: нови гласове/музика без одобрение не се пипат.

## Фаза 9 — Wiki и документация
- Автоматично: `tests/wiki-data.test.ts`, `tests/wiki-spoilers.test.ts`, `tests/wiki-smoke.spec.ts`, `tests/t042-*.test.ts` (класове, магии, икони, props-story, gated texts, rarity tint, language, status counts), `tests/act1-wiki.test.ts`, `tests/act1-book-givers.test.ts`, `tests/rumors-tips.test.ts`.
- Документация: README честно казва „In development - not yet ready to play“; `STATE.md`, `TASKS.md`, `docs/DEEPSEEK-STATUS.md`, `docs/AGENT-QUEUE.md` се обновяват след всяка задача.

## Фаза 10 — Регресия и повторения
- Автоматично: CI пуска `check:repo`, `typecheck`, `validate`, `check:atlases`, `biome`, `build` и пълния `npm test` (вкл. `tests/phase4-5-regressions.test.ts` за T-023/T-044–T-049, 503 offline handler, save миграции); Deploy пуска `e2e` (Playwright).
- Q10 добавки: `tests/long-queue-fuzz.test.ts`, `tests/long-queue-soak.test.ts`, `tests/sw-contract.test.ts`, `tests/long-queue-loot-fuzz.test.ts`, `tests/long-queue-quest-fuzz.test.ts`, `tests/long-queue-combat-edges.test.ts`.
- Зелен HEAD при одита: `87e386fe`; последен зелен HEAD след Q10 добавките: `5cd2a692` (CI `49943377600` / Deploy `49943377523`), после `946c5278` (soak 20× restore).

## Фаза 11 — Крайна готовност
- Автоматични критерии: зелени CI/Deploy, 0 console/page грешки в e2e, performance тестове, wiki/smoke.
- Ръчни критерии (чакат Ивайло/Ember/Antigravity): playthrough без debug, реални браузъри/устройства, финални визуални проверки на Q1/Q2 дефектите, 17 липсващи сет части.

## Заключение
Всички автоматизируеми точки от Фази 1–10 имат тест или CI проверка; Q10 добави 6 regression файла (map/combat fuzz, soak, service worker контракт, loot fuzz, quest fuzz, combat edges). Отвореното е ръчен playtest/арт/одобрения — не се пипа от DeepSeek без изрично „да“.
