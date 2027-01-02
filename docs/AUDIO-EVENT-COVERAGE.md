# NEW-3 — Звук за всички събития: преглед на cue-та по зони / бой / град / UI (02.01.2027)

## Файлове и тестове

- `docs/SOUND-CHECK.md` (02.01.2027): **5256** файла в `public/audio/`, **816** каталожни id токена, **813/816** резолювнати; 3-те „липсващи“ са шаблонни префикси (`music_boss_`, `sfx_quest`, `sfx_spell_`) → **реално липсващи файлове: 0**.
- Днес: `npx vitest run` на 13 аудио тест файла (`audio-balance`, `audio-combat-crossfade`, `audio-cues`, `audio-recovery`, `audio-system`, `audio-wave2`, `audio`, `phase10-visual-audio-fidelity`, `q170-audio-wiring`, `q31-audio`, `voice-coverage`, `weapon-audio`, `wire1-radio-triggers`) → **13 файла / 105 теста зелени**.
- `src/audiologic.ts` `cueFor()` покрива всички типове combat fx (0–15): оръжие/броня hit, miss, смърт на враг (по вид), gold, nomana, boom, heal, status buff/curse, cast на всички заклинания (`SPELL_CAST_SFX` + apex 24–31), revive, shield block, bow, item pickup/equip/use (отвара), отказано, level-up stat buff.

## Покритие по категории (намерени call sites)

| Категория | Какво свири | Къде |
|---|---|---|
| Бой | оръжия, броня, miss, смърт по вид, spell cast/boom, shield block, bow, revive, potion, heal, buff/curse | `audiologic.ts` `cueFor` → `play(...)` от fx bus в `main.ts` (40+ места) |
| Стъпки | `step1`/`step2` + terrain pickers | `audiologic.ts` / `audio.ts` |
| Злато/лoot | `pickup_gold`, `playPickupRustle`, `loot_unique`, `loot_set`, item pickup/death cues | `main.ts` (5× pickup_gold, 4× rustle), `audiologic.ts` |
| Куестове | `sfx_quest_accept`, `sfx_quest_complete` | `townui.ts` (`play("sfx_quest_*")`) |
| Търговия/магазин | `ui_trade_buy`, `ui_trade_sell`, `playShopEntry` (ducking), `playTraderBark`, `playEquipSfx` | `townui.ts`, `paperdoll.ts` |
| Град/диалог | NPC barks, `playDialogueVoice`, tavern/shop/temple ambience, `stopTownAmbience` | `townui.ts`, `herovoice.ts`, `modals.ts` |
| UI | `blip()` → `ui_button_click`, `playInventoryFull`, `playNotEnoughMana`, `playLowHpHeartbeat`, `playSpeakerSwitchThrill` | `audio.ts`, `main.ts`, `heroui.ts` |
| Save/постижения | `sfx_game_save`, `sfx_achievement` | `saveui.ts`, `main.ts` |
| Зони/преходи | `select_hero` (waypoint откритие, преход между зони, respawn/нова зона), zone/act music + biome ambience | `main.ts` (6425, 4068), `campaign-lifecycle.ts` |
| Музика | menu / char select / hub (по акт) / explore (по акт) / battle / boss (по slug) / skirmish / cutscene / outcome / stinger; boss roars + ducking | `audio.ts` / `audio-catalog.ts`, `PAKET6_UNWIRED_BOSS_THEMES = []` |

## Открити липси (каталогизирани, но без call site)

Проверка в `src/**/*.ts` извън `audio.ts`/`audio-catalog.ts`: следните cue id-та от `SFX_UI` (`src/audio-catalog.ts:285`) **съществуват като файл и са в каталога, но нямат директен call site** в gameplay/UI кода:

- `sfx_level_up` — при вдигане на ниво (`main.ts` ~1618) се показва само toast/hero bark, не се свири fanfare.
- `sfx_quest_fail` — няма извикване при провал на куест.
- `sfx_waypoint_activate` — откриването на waypoint свири `select_hero`, не този cue.
- `sfx_low_health`, `sfx_cooldown_ready`, `sfx_mana_empty` — има отделен `playLowHpHeartbeat`/`nomana`/`playNotEnoughMana`, но не и тези UI cue-та.
- `sfx_cmd_attack`, `sfx_cmd_hold`, `sfx_cmd_move`, `sfx_unit_select` — команди/селекция на отряд без директен cue.
- `ui_menu_open`, `ui_menu_close` — отваряне/затваряне на менюта без cue.
- `ui_button_hover`, `ui_error` — `ui_error` има helper `playUiError()` в `audio.ts:2292`, но никъде не се вика; hover няма call site.
- `ui_inv_pick`, `ui_inv_equip`, `ui_inv_drop` — директни id-та не се ползват; екипирането минава през `playEquipSfx` (метал/кожа), вдигането през `playPickupRustle`.

Това са **липси в wiring, не липсващи файлове** (0 липсващи файла по SOUND-CHECK). Докладът е само констатация — без промяна по аудио/код днес; за да се свържат, е нужна задача (напр. level-up fanfare при `hl > lastHeroLevel`, `sfx_waypoint_activate` при `checkWaypointTouch`, quest fail при провал, UI hover/open/close).

## Заключение

**Статус: DONE DeepSeek 02.01.2027 15:28 Sofia** — одит на звуковите cue-та по всички категории: 0 липсващи файла (813/816 реални id), 13 файла / 105 аудио теста зелени, бой/град/търговия/музика/ambience покрити; отчетени 17 каталогизирани, но невързани UI/събитийни cue-та (вкл. `sfx_level_up`, `sfx_quest_fail`, `sfx_waypoint_activate`, `ui_error`) — за бъдеща задача по желание на Ивайло.
