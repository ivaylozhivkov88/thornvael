# Q31 — Звуци проверка и връзване (2026-12-17)

Целият звук е WebAudio синтез + AAC файлове; няма mp3/ogg/wav в репото.
Tracked аудио: 2513 файла, всички `.m4a` под `public/audio/` (+ `voices/`).

## Инвентаризация (скрипт + guard тест)

- Каталог (`src/audio-catalog.ts`): всички music id-та от MUSIC_MENU/HUBS/
  EXPLORE/BATTLE/BOSS/SKIRMISH/OUTCOME/ENDINGS + WAVE2 + MAIN_THEME имат файл
  `public/audio/<id>.m4a`; всички on-demand и wave-2 SFX id-та също; всички
  voice clip id-та имат `public/audio/voices/<id>.m4a`. Пинато в
  `tests/q31-audio.test.ts` (3/3 групи + core резолваемост + wiring pin).
- Core SFX (`SFX_NAMES` в audio.ts, 76 имена): всяко е резолваемо — файл или
  синтезиран fallback в `play()` (hit_/death/step_/shield_block/potion + bow →
  алиаса `yew_release_01` в loadBuffer:364). Литералните `play('...')` сайтове
  в src са 5 на брой и всички резолват; останалите тригери минават през
  feel.ts таблици и helper-и.
- Helper консумация (споменавания извън audio.ts): blip 40, playTraderBark 16,
  playPickupRustle 16, playEquipSfx 11, playSpeakerSwitchThrill 4,
  playTownAmbience 4, setAmbienceAct 3, setMusicAct 3, playNotEnoughMana 3,
  playShopEntry 2, playInventoryFull 2, playLowHpHeartbeat 2,
  setCharSelectMusic 2, setMainMenuMusic 4 — всички живи.

## Намерен и поправен дефект: мъртва skirmish музика

`setSkirmishMusic(biome)` беше експортирана, но никога викана — skirmish
арените свиреха generic explore/battle тракове. Окабелена в `src/main.ts`:
биом ключът идва от region биома на картата (fallback `currentBiomeKey`),
прилага се при първия жест (`startPreferredMusic`), при music toggle и не се
препокрива от adaptive explore/battle превключването в скърмиш мисии.
Бос фазите запазват собствения си път (boss branch връща по-рано).

## Жива проверка (нов build, preview)

Директно отваряне на `?mission=skirmish-fen-attrition&hero=...` + жест (клик):
performance resources показват зареден `music_skirmish_marsh.m4a` — skirmish
биом тракове вече се избират и текат. Снимка:
`docs/screenshots/q31/01-skirmish-music.png`. Честно: чуваемост не може да се
верифицира в headless автоматизация — верифицирани са зареждане, избор на
трак и липса на грешки; UI/бой контекстите минават през същия `play()` път
(Q27 живият проход клика през менюта/панели без console грешки).

## Записани остатъци (без измислени поправки)

- `setBiomeAmbience` — 0 викания: биом ambience никога не се сменя по биом
  (act-based ambience през `setAmbienceAct` работи в градове/мисии). Запис
  за координаторско решение, не е окабелявано прибързано.
- `setMusicRegion` — 0 викания: explore регион вариантите не се избират
  (винаги regionIndex от `setModeWithAct` default при `setMusicAct` пътя).
- `tickAudio` — 0 външни викания: вътрешният `scheduleCrossfadeTick` тика
  director-а през fades сам; експортът е неизползван, но безвреден.
Тези три са мъртви експорти на истина — guard-ът за skirmish wiring-а пази
поне живия път да не се разпадне мълчаливо отново.

## Промени

- `src/main.ts`: skirmish музика окабелена (импорт + флаг + 3 точки на прилагане).
- `tests/q31-audio.test.ts`: existence/resolvability guard + wiring pin.
- Този доклад + снимка. Нула нов аудио файл, нула измислени числа.
