# Q87 — Save миграция: стари записи, версия, повреден запис, continue, NG+ (2026-12-17)

Батч на текущия build: save + savebackup + phase4-5-regressions —
**43/43** зелени.

- **Версии и стари записи**: envelope версията се проверява; липсваща
  контролна сума (pre-Q5 сейвове) се приема, грешна се отказва;
  legacy codex v1 → v2 provenance fallback; bundle v4 с records.
- **Повреден запис**: повреден campaign snapshot сваля само кампанията
  (`state.campaignDamaged`) вместо целия сейв; стриктната идентичност
  остава в `campaignForSave`.
- **Continue**: живият Save & Exit път (Q37) води до hub с работещ
  Continue; NG+ възходът през трудностите и зареждането на NG+1 са
  покрити в phase4-5 (и q18 при Q58).

Промяна не е наложила.
