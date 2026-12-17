# Q41 — Арт одит в runtime: всеки качен файл (2026-12-17)

Разширение на Q28 инвентаризацията върху **всички** 5149 арт/аудио файла под
`public/` (вкл. `.m4a`, които Q28 не броеше), спрямо git tracked множеството,
HEAD манифеста и пълния runtime корпус (src + public/data + wiki +
boss-telegraphs index + hero voice index).

## Резултат

| Група | Брой | Статус |
|---|---|---|
| Tracked не-doll, вързани (exact/pattern/basename) | 1367 изображения + арт | вързани (Q28) |
| Tracked аудио (.m4a, музика/SFX/ambience) | ~2513 | вързани през каталога (`audio-catalog.ts`, guard Q31) |
| Tracked hero voice клипове `audio/voices/hero/**` | 608 | вързани през `index.json` + `herovoice.ts` (проверено 608/608, 0 orphan, 0 ghost) |
| Tracked doll слоеве (Q9 линия) | 905 | вързани; собственост на Antigravity — не редактирани |
| Untracked не-doll | **0** | няма какво да се маха |
| Untracked doll WIP (`doll-probe-limbs` 308, `doll-probe` 12, `doll-test` 22, `doll` 15 и др.) | 355 | чужди потребителски файлове на собственика — записани, не трити и не вързани от мен |

Наивният скан маркираше 608 hero voice файла като unreferenced (шаблонен URL
`audio/voices/${clipId}.m4a` + вложен index) — същата класа грешка като
boss-telegraphs в Q28. Ръчната проверка на двете посоки (файл↔index) е чиста.

Нов guard: `tests/q41-art-audit.test.ts` (index пълнота в двете посоки +
loader pin), заедно с q28/q31 батча 11/11.

## Изтриване

Нищо не е изтрито: няма tracked осиротял файл за махане, а untracked
файловете са чужда собственост (протокол: никога не stage-вай/триеш чужди
unstaged). Решението „махнато“ за doll WIP групата е на Antigravity.

## Жива проверка

Находките са данни; визуалното рендиране на тези групи е покрито от Q27
живия проход (меню/инвентар/град с иконки, спрайтове, портрети) и Q31
(музика зарежда) на свежи build-ове от същия ден.
