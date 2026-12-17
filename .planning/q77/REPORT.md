# Q77 — Регресия пълен набор тестове след ремонтите (2026-12-17)

Пълен `npx vitest run` на чист HEAD (`da2c9f4d`, temp worktree; главният
tree е мръсен с чужди файлове и тестът там не е представителен):

- **2563 passed, 1 skipped, 1 failed** от 2565 (347 файла), ~163 s.
- Провалът е един и същ и в двата прогона: `tests/q29-doll-fit.test.ts`
  („arm, front, eraser and cutout layers have organic contours … no
  magenta spill") — guard на DeepSeek върху doll слоевете на Antigravity.
  Това е същата материя като 682-те измерени fit failure-а от Q42/Q43
  (линия Q81/Q29) и **не е Ember повърхност** — записана, не поправяна
  и не представяна за зелена.

Всички останали тестове минават, включително новите guard-ове от тази
сесия: q55-economy-100h, q57-loot-codex, q70-class-passes (4 класа),
q73-tracker-default, q41-art-audit. Ремонтите от Q73 (tracker), Q74
(manifest/provenance/wording), Q75/Q76 нямат регресии извън doll-fit
линията.
