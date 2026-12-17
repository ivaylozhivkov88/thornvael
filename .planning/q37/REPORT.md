# Q37 — Save/load проверка: реверификация + жив път (2026-12-17)

Батч през съществуващите guard-ове (Q5/E2 кръпки): `save`, `savebackup`,
`monster-ai-save`, `h3-save-reputation`, `save-exit-confirm` — 39/39 зелени.
Покритието включва: checksum в плика, autosave ротация, повреден campaign
snapshot не сваля sim-а, Export-All с пропуснати повредени слотове, bundle
v4 storage записи, legacy миграции и дубликати.

Жива проверка (preview build, директна skirmish мисия): Save & Exit от HUD-а
отваря confirm диалог (снимка 01); потвърждението пише записа и връща в
hub-а с работно Continue (снимка 02, `docs/screenshots/q37/`). Нищо не се
губи или дублира в този път; стари записи минават през migrateSave
(покрито от тестовете).

Няма намерена липса в обхвата; няма кодова промяна в тази задача.
