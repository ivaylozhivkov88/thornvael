# Phase 2 — Dialogue dock, grouped loot/Grail feed, bottom-right toast slot

**Дата:** 2026-12-23 (Sofia) · клон `feat/phase2-dialogue-loot-grail` (без push; база `origin/main` @ `31b698ed`)

## Диагноза (преди промяната)
- **Диалог:** `#gothic-dialogue` (`.gothic-dialogue-overlay`) беше центриран full-screen modal с `.gothic-dialogue-frame` `920×580` — покриваше средата на екрана, не стоеше долу.
- **Loot/drop log:** `#drop-log` беше долу-вдясно под `#toast` (`right: 14px; bottom: 10px`), а не групиран с grail известията.
- **Grail/„NEW GRAIL!“:**
  - `src/loot-overlay.ts` слагаше `🏆 NEW GRAIL!` на **всеки** непознат предмет на земята (вкл. Healing Draught и базов армамент), защото проверяваше само `!isGrailDiscovered(itemId, sim)`.
  - `.relic-loot-new-grail` имаше `z-index: 100 !important` и безкрайна пулсация `1.3s infinite`.
  - `src/main.ts` на `onDiscovery` пускаше toast `✨ Codex: Discovered …!` за всеки нов базов предмет (мани/потъни) — дублиране/спам.
  - `isGrailDiscovered(dynamicId, sim)` падаше към `armory:<baseId>` дори за непознат unique/set/runeword върху вече открит базов предмет, скривайки истински NEW GRAIL.
- **HUD върху менюта:** `#toast`/`#drop-log` не се криеха при всички модали (напр. `#quest-modal`, `#spellbook-modal`, `#book`, пауза, дневник, lore modal), а `#loot-overlay` не се криеше при отворен sheet.

## Какво е сменено
- `src/style.css`
  - `.gothic-dialogue-overlay` е долен dock (`align-items: flex-end`), `padding-bottom: calc(var(--hud-h, 114px) + 12px)`; фонът е вертикален градиент, за да остане светът видим отгоре.
  - `.gothic-dialogue-frame` е `width: min(94vw, 860px); height: auto; max-height: min(62dvh, 420px)`; портретът е `align-self: stretch` колона; тялото скролва; медиите за ниски/телефонни екрани също са bottom-dock над HUD.
  - `#drop-log` е долу-вдолу **вляво**, над HUD (`left: 14px; bottom: calc(var(--hud-h, 114px) + 8px)`), ляво подравнен; grail редовете (`[data-kind="grail"]`) са златни, bold, с ✦ bullet; `#drop-log` остава скрит на compact телефон.
  - `#toast` е в собствения си долен десен слот (`bottom: 12px; right: 14px`); при тесни desktop прозорци (`max-width: 840px`) минава над HUD; compact toast е над compact HUD (`var(--hud-h, 60px)`).
  - Всички HUD overlay-и (`#toast`, `#drop-log`, `#mission-dispatch`, `#objectives`, `.gothic-hud-tracker`, `#quest-compass`, `#zone-banner`, `.squad-bar`, `#loot-overlay`) се скриват при отворен диалог/overlay и при всички sheet/panel/journal модали.
- `src/main.ts`
  - `--hud-h` се измерва от `#gothic-hud` (ResizeObserver) — реалната височина на HUD (114px desktop, ~55px compact) кара dock-а, feed-а и toast-а никога да не застъпват HUD.
  - `onDiscovery` toast-ът е заменен с `onGrailDiscovery` → `grailFeedLine()`: само rare Grail томове влизат в долния feed (`dropLog.pushGrail`), с dedupe прозорец 1.2s; на compact телефон fallback е toast.
- `src/ui/grail-feed.ts` (нов) — чиста функция `grailFeedLine`: `NEW GRAIL: <name>` за нов unique/set/runeword/rune/trophy, `GRAIL UPGRADE: <name> prev% → next%` за по-висок roll; `armory` (потъни, базов gear, геми), повторения без upgrade → `null`.
- `src/loot-overlay.ts` — `isGrailRareItem(def, inst)` (unique/set/runeword/rune чрез rarity/quality/име); `NEW GRAIL!` само за rare непознат предмет; без `z-index: 100`, без `infinite` пулсация (еднократен 1.6s glow).
- `src/codex.ts` — `isGrailDiscovered` не свива rare dynamic instance към вече открит base `armory` запис.
- `src/ui/drop-log.ts` — нов `'grail'` kind, `DROP_LOG_GRAIL_COLOR = 0xffd76a`, `pushGrail()`, ✦ bullet.
- `src/missionui.ts` — `focus({ preventScroll: true })` при показване на избор/бутон, за да не скролва долния dock и да не отрязва началото на репликата на телефон.
- Тестове: нов `tests/phase2-dialog-loot-grail.test.ts`; обновени `tests/hud-no-overlap.test.ts`, `tests/drop-log.test.ts`.
- Инструмент: `tools/phase2-dlg-live-probe.mjs` (реален production build, `vite preview`, Chrome `channel:'chrome'`, headless; 1280×720 + 390×844; staging на реални ground bags potion/rune/unique, реални pickups, реални toast-ове, rect проверки + скрийншоти).

## Доказателства
- **Тестове:** 15 файла / **146 passed** (`phase2-dialog-loot-grail`, `hud-no-overlap`, `drop-log`, `loot`, `loot-sim`, `loot-drops`, `loot-audit`, `codex-holy-grail`, `codex`, `d2-ui-layout`, `q149b-no-scroll-screens`, `q152-mobile-hud`, `q171-visual-wiring`, `loot-skills`, `q57-loot-codex`).
- **TypeScript:** `npx tsc --noEmit` → 0; `npx tsc --noEmit -p tsconfig.sw.json` → 0.
- **Biome lint (променени/нови файлове):** 0 errors (само warnings/infos, предимно наследени style правила).
- **Build:** `npx vite build --outDir D:/_tmp_p2_after_dist` → OK (exit 0).
- **Live probe:** `node tools/phase2-dlg-live-probe.mjs --out D:/_tmp_p2_after_dist --port 5281` → `ok:true`, Chrome 159.0.8154.113, **0 console/page errors**.
  - Desktop dialogue frame `x210 y174 w860 h420 bottom594`; HUD top `606` → 12px gap, centered, continue бутонът е вътре; всички HUD overlay-и скрити при диалог.
  - Desktop feed `x14..354 bottom598` (HUD top 606), toast `x946..1266 bottom708` → без застъпване с HUD/orbs/belt или feed.
  - Ground labels: `Healing Draught` без NEW GRAIL; `Rune of Eldun` и `Reliquary Test Relic` с NEW GRAIL (2/2).
  - Phone 390×844: compact=true, dialogue frame `x16..374 bottom777` срещу HUD top `789`, continue бутон вътре; grail toast `bottom779` срещу HUD top `789`, текст `NEW GRAIL: Reliquary Test Relic`; drop-log `display:none`.
  - Отворен Inventory: `#toast`, `#drop-log`, `#mission-dispatch`, `#objectives`, `#loot-overlay`, `.squad-bar` са `visibility:hidden` под sheet-а.
- **Скрийншоти (`docs/screenshots/`, за централно добавяне в `assets.json` — `license:"own"`, source „Phase 2 dialogue/loot/grail live probe“):**
  - `phase2-dlg-dialogue-desktop.png`
  - `phase2-dlg-ground-labels-desktop.png`
  - `phase2-dlg-loot-grail-toast-desktop.png`
  - `phase2-dlg-inventory-clean-desktop.png`
  - `phase2-dlg-dialogue-mobile.png`
  - `phase2-dlg-ground-labels-mobile.png`
  - `phase2-dlg-grail-toast-mobile.png`
- **`node tools/check-repo.mjs`:** очаквано FAIL само с 7-те липсващи provenance реда за новите PNG-та (задачата изрично забранява пипане на `assets.json`/`public/chapter1-manifest.json` — централно при интеграция).

## Остава / BLOCKED
- `assets.json` + `public/chapter1-manifest.json`: НЕ са пипани (по инструкция); нужни 7 provenance реда за PNG-тата по-горе.
- `docs/HANDOFF.md`, `tools/HANDNOTE.md`, `docs/MUSE-CORRECTIONS.md`, `docs/CODEX-STATUS.md`, `docs/DEEPSEEK-STATUS.md`: НЕ са пипани.
- Push: НЕ е правен; един commit в клона, централният batched push.
