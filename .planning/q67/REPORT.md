# Q67 — Save/load пълен цикъл и NG+: реверификация (2026-12-17)

Батч на текущия build: save + savebackup + save-exit-confirm +
monster-ai-save + phase4-5-regressions — **51/51** зелени. Плюс живият
Save & Exit път от Q37 (confirm диалог → hub с работещ Continue).

Покритие:
- Пълен цикъл: запис → зареждане → snapshot/hash идентичност (вкл.
  monster AI състоянието); повреден campaign snapshot сваля само
  кампанията, не сейва; грешна контролна сума се отказва.
- Backup/export: bundle v4 носи achievements/codex/preferences към ново
  устройство; legacy v1 codex fallback.
- NG+: безкрайна възходителна верига през всички трудности (tier
  scaling, MF бонус, имена на тирове), ford се зарежда на NG+1 с
  по-твърди врагове (q18 проверка от Q58 батча).

Промяна не е наложила.
