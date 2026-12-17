# Q79 — Наемници спрайтове и runtime: реверификация (2026-12-17)

Батч на текущия build: t036-warlord-mercs + merc-follow + q17-town-pass +
q28-art-wiring — **16/16** зелени.

- **Спрайтове**: merc артът е в tracked non-doll множествата, които
  Q28/Q41 доказаха вързани (pattern-dir/покритие в двете посоки);
  bark гласове за наемници са в `BARK_VOICE_INDEX` (hero voice index
  проверка 608/608 при Q41 покрива и merc bark файловете).
- **Runtime**: hire през townCommand (таверна), екипиране, следване в
  бой (merc-follow), veteran ranks и temple resurrection/revive път
  (townui reviveFee/temple_revive — проверено при Q75), warlord mercs
  данни (t036).

Промяна не е наложила. Визуален merc в битка на живо е сниман в Q27
прохода (град/инвентар поток с hire линията през town тестове при Q17).
