# Q94 — Звук: пълен финален преглед (2026-12-17)

Батч на текущия build: q31-audio + audio-cues + audio-balance +
audio-combat-crossfade + weapon-audio — **41/41**.

- **Пълнота (липсващи файлове: няма)**: q31 guard-ът проверява всеки
  каталоген/музикален/гласов файл да съществува на диска; core SFX
  се резолват (вкл. `bow`→`yew_release_01` алиас в loadBuffer).
- **Стари звуци: няма мъртви** — Q78 сканът: всички 2512 tracked
  `.m4a` са в каталозите; legacy формати (mp3/ogg/wav) — 0.
- **Канали**: бой (weapon/cues+crossfade прагове), град/зони
  (biome ambience каталог + skirmish музика от Q31), бос (фазови
  смени в main.ts), UI (click cue-ове), музика (adaptive
  explore/battle директор).

Честно: слушането не се твърди (автоматизацията няма аудио изход).
Мъртвите експорти `setBiomeAmbience`/`setMusicRegion`/`tickAudio`
остават неокабелени и записани в POST-DAY0 регистъра.
