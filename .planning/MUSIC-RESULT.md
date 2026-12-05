# MUSIC-RESULT — the owner's main theme in-game

Branch `feat/main-theme` (worktree `C:\Users\SD\AppData\Local\Temp\opencode\tv-music`), based on `b46593c`.
Track: **"The Anvil's Last Chord"** by **empolo**, album **Thornvael** — 66.000 s seamless loop,
AAC 48 kHz mono ~130 kbps, `public/audio/music_main_theme.m4a`, 1 072 101 bytes (1.02 MiB).

## 1. Where the track is wired

| File | Change |
|---|---|
| `src/audio-catalog.ts` | New `MAIN_THEME` constant (id, title, artist, album, duration, loop points). `MUSIC_MENU.mainTheme = MAIN_THEME.id`. The entry is in `ALL_MUSIC_TRACKS` with `category: 'menu'`, `loop: true`, so the existing catalog-integrity test checks it exists on disk and is < 3 MiB. |
| `src/audio-adaptive.ts` | `AdaptiveAudioDirector.setMenu()` now crossfades to `MUSIC_MENU.mainTheme` instead of `music_main_menu`. New `isFading()` accessor and an optional `fadeIn` argument on `crossfadeTo` (only the title theme uses it, so every other mix keeps its previous instant start). |
| `src/audio.ts` | `syncMediaSession()` keeps `navigator.mediaSession` in step with the director's current track; `setMusic(false)` clears the card; the crossfade tick now also runs during a cold-start fade-in. |
| `src/media-session.ts` | New, dependency-free Media Session module. |
| `src/sw.ts`, `vite.config.ts` | Precache exclusion + a dedicated network-first route for the theme. |

The title screen calls `setMainMenuMusic()` → `director.setMenu()`; nothing else points at
`music_main_menu`, so the old synth bed stays on disk and is simply no longer selected (easy revert).

## 2. Loop configuration

* `el.loop = true` on the streamed `<audio>` element (`createLiveTrackHandle`) — set from
  `MusicTrackEntry.loop` / the `crossfadeTo(trackId, true, …)` call.
* Recorded loop points: `loopStartSec: 0`, `loopEndSec: 66` (`MAIN_THEME`), i.e. the whole file.
* **No `loopStart`/`loopEnd` AudioParam is used, and this is deliberate:** the game streams music
  through `HTMLAudioElement` (never `decodeAudioData`) so a 66 s track does not sit in memory as
  ~6.3 MB of float32 PCM. `loopStart`/`loopEnd` only exist on `AudioBufferSourceNode`, and printing
  loop points onto a media element would mean seeking on `timeupdate`, which *creates* the gap we
  are trying to avoid. Because the shipped file is already a cut-to-zero-crossing 66.000 s loop
  (exactly 66.000 s per `ffprobe`, MP4 edit list handles AAC encoder priming), element looping is
  gapless in Chrome, Edge, Firefox and Safari.
* **Crossfade-in:** the director fades the title theme in over `fadeDurationMs` = **1600 ms**
  (`COMBAT_CROSSFADE_DURATION_MS`), which is inside the requested ~1.5 s. The tick chain runs every
  100 ms and stops itself at progress 1. Other tracks keep their historical instant start.

## 3. iOS / Android autoplay

Nothing plays before a gesture. The existing unlock path is reused unchanged:

1. `shell.ts` registers `pointerdown` / `click` / `keydown` (capture, passive) on first paint and
   calls `unlock()` — `AudioContext` creation, the iOS silent-buffer pulse and the 1-sample
   `AudioBufferSourceNode` start all happen inside that gesture.
2. Only then does `syncShellMusic()` call `setMainMenuMusic()` → `director.setMenu()`.
3. Stored preference `thornvael.preferences` `music:false` short-circuits the whole path, so a
   returning player who muted music is never surprised (the same flag drives the shell music button
   and the settings toggle).
4. `backgrounded` (page hidden) still blocks `play()`, so no autoplay console warning is produced on
   iOS/Android. Media Session handlers live behind the same gate.

## 4. Media Session API

`installMediaSession()` (called from `syncMediaSession()` whenever the active track becomes the
theme) sets:

* `metadata.title` = `The Anvil's Last Chord`, `artist` = `empolo`, `album` = `Thornvael`,
  `artwork` = `icons/icon-512.png` (so Android shows art instead of a blank note).
* handlers: `play` → `setMainMenuMusic()`, `pause` / `stop` → `setMusic(false)`.
* `playbackState` = `playing`; the pause handler flips it to `paused`.
* When any *other* track becomes current (battle, boss, ending, char select, town) the card is
  cleared, so a boss theme never shows up labelled with the main theme.

Media Session metadata is ignored on browsers without the API (guarded, never throws). Note:
backgrounding the tab already suspends audio by design (`suspendAudio` on `visibilitychange`), so
the card is a foreground/title-screen affordance; it does not keep the game playing while locked.

## 5. Service worker: what is cached

* `vite.config.ts` → `globPatterns` never matched `audio/**` (only js/css/html/svg/json/terrain/
  icons/uiskin/selected townart). `'audio/**'` is now also in `globIgnores` to make the intent
  explicit and future-proof.
* `src/sw.ts` registers a dedicated route for `/audio/music_main_theme.m4a` **before** the generic
  `.m4a` rule:
  * `Range` request → straight to the network (WebKit refuses byte-range media out of Cache
    Storage). Nothing is written to a cache.
  * other requests → network-first, falling back to the chapter-cache copy the player may already
    have (the optional "download for offline" pack), then a clean 503.
* The theme is therefore **never in the install precache** and never grows `thornvael-audio-v1`.

Build evidence (`npm run build`, then `dist/`):

```
dist/audio/music_main_theme.m4a   1072101 bytes        # emitted, streamed from network
dist/sw.js: occurrences of "audio/"            = 1     # the route matcher only
dist/sw.js: occurrences of "music_main_theme"  = 1     # same single matcher, no precache URL
PWA injectManifest: precache 175 entries (7428.52 KiB)
```

The precache manifest contains zero audio URLs, so the theme adds **0 KiB** to the installed app
(precache) and **+1.02 MiB** to the deployed bundle, downloaded lazily on first title-screen play.

`public/chapter1-manifest.json` was regenerated by `tools/make-manifest.mjs` and now lists the theme
(+1 072 101 bytes, total 293 173 793) so the *optional* offline chapter download includes it; the
SW route above serves that copy only for non-Range requests.

## 6. Mute / volume

Existing UI, no new framework: Settings → "Audio & Display" → `Music: On/Off`
(`settings-binder.ts`, writes `readPreferences().music`), plus the shell music button and the
`Music` volume slider (`setMusicVolume` → `director.setBusVolume('music')`). The theme is a normal
music-bus track, so both controls apply to it; `thornvael.musicVol` and the mute flag persist in
localStorage and are honoured on the next visit before any audio starts.

## 7. Swapping the track later

1. Replace `public/audio/music_main_theme.m4a` (keep the id and the filename; 66 s, seamless,
   loudness-normalised, < 3 MiB — the catalog test enforces the size).
2. If the new file has a different length, update `MAIN_THEME.durationSec` / `loopEndSec` in
   `src/audio-catalog.ts` (they are metadata only, but they must stay truthful) and the title/artist
   strings there — the Media Session reads them from that single object.
3. Run `npm run check:repo` (assets.json) and `npm run build`; nothing else references the file name
   except the two SW/catalog matchers.

## 8. Verification

Commit `068b9a3` on `feat/main-theme`.

* `npx tsc --noEmit` — pass. `npx tsc --noEmit -p tsconfig.sw.json` — pass.
* Targeted suites (2 batches): `audio-system`, `audio-balance`, `audio-combat-crossfade`,
  `audio-cues`, `audio`, `audio-recovery`, `audio-wave2`, `offline`, `pwa-install`,
  `phase10-visual-audio-fidelity`, `weapon-audio` — **101 tests passed, 0 failed**.
* Full suite: `npx vitest run` — **226 files, 1769 passed, 1 skipped, 0 failed**.
* `npm run check:repo` — `Repo check passed (4937 files).`
* `npx biome lint --reporter=summary` — 0 errors (356 warnings / 100 infos are pre-existing).
* `npx playwright test --config playwright.smoke.config.ts --project=chromium -g offline` —
  2 passed (Android + iOS offline reload).
* Runtime probe against `npm run preview` (Pixel 5 emulation, Chromium):
  * before the first tap: **zero** `.m4a` requests (nothing preloads, nothing autoplays);
  * after one tap: `GET music_main_theme.m4a range=bytes=0-` — the Range request goes to the
    network exactly as the SW route intends;
  * `navigator.mediaSession.metadata.title` = `The Anvil's Last Chord`;
  * console errors: none.
* Test edits (not weakening): `ALL_MUSIC_TRACKS` 41 → 42 and `ALL_CATALOG_MUSIC_TRACKS` 43 → 44
  (one new catalog entry), plus one new assertion test for the theme's loop/media metadata.
