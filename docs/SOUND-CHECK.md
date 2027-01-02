# Звукова проверка — без липсващи файлове (02.01.2027)

Скрипт сканира всичкиаудио id токени в `src/audio-catalog.ts`, `src/voice-clips.ts` и `src/audio.ts` и ги сверява с файловете в `public/audio/`.

## Числа

- **Файлове на диск в `public/audio/`:** 5256 (root 264, voices 3903, realistic452 455, themes 7, town-ambient 6, ui-sounds 15, footsteps 10, hit-sounds 14, magic-sounds 18, monster-voices 19, boss-themes 14, boss-roars-sfx 24, fanfares 6, ambient 7, korekcii 50, paket6–10 435, music 9).
- **Каталожни id токена:** 816 (music_*, sfx_*, bark__*, map__*, voice_*, radio__*, ambient_*, stinger_*).
- **Резолювнати:** 813/816 (99.6%).
- **„Липсващи“ 3:** `music_boss_`, `sfx_quest`, `sfx_spell_` — това са шаблонни префикси в кода (`music_boss_${slug}`), не реални id; **реално липсващи файлове: 0**.

## Заключение

Няма липсващи звукови файлове за каталога в `public/audio`; всички 813 реални id сочат към съществуващ файл (m4a/mp3). Не е пускан звук в браузър (headless без аудио изход) — проверката е файлова/каталожна.
