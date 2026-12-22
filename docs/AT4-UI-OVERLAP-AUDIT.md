# AT4 — UI Text Overlap Audit

Дата: 2026-12-22 (Europe/Sofia)  
Агент: Antigravity (`Gemini Helium Low`)  
Среда: жив Playwright (`chromium`, headless) срещу `dist/` в `d:\ROM 2 clone\_wt-vel2` през `vite preview --port 4200 --host 127.0.0.1 --strictPort`, viewport `1280×720`.  
Промяна по игрален код: **няма** (read-only одит).  
Нови скрийншоти: **няма** (не са записвани PNG файлове без provenance).

## Обобщение

| Сцена | URL параметри | `scrollW×scrollH` | Overflow (`100vh`) | `console.error` | `pageerror` | Out-of-bounds | DOM overlaps (>4 px²) |
|---|---|---:|---|---:|---:|---:|---:|
| Town | `mission=act1-world&campaign=town-thornwick&playtest=1` | `1280×720` | няма (`false`/`false`) | `0` | `0` | `2` | loading overlay* |
| Outskirts / Combat | `mission=act1-world&campaign=m01-blood-at-the-ford&playtest=1` | `1280×720` | няма (`false`/`false`) | `0` | `0` | `2` | `1` реален HUD overlap |

\* В `town` при snapshot-а на +4.5 s зареждащият слой (`p.tv-loading-tip`, `span.tv-loading-status`) все още беше видим над долния HUD бар.

## 1. Out-of-Bounds елементи (и в двете сцени)

И в Town, и в Outskirts двата етикета под сферите за живот/мана излизат **2 px** под долния ръб на `1280×720`:

| Елемент | Селектор | Текст | Rect `[left, top, right, bottom]` | Отклонение |
|---|---|---|---|---|
| Life globe label | `span.globe-label` | `LIFE` | `[104, 707, 152, 722]` | `bottom = 722` (+2 px под `720`) |
| Mana globe label | `span.globe-label` | `MANA` | `[1189.7, 707, 1246.3, 722]` | `bottom = 722` (+2 px под `720`) |

Това съвпада и с визуалното подрязване най-долу в двата `VEL3` кадъра (`vel3-hero-m-town-high.png` и `vel3-combat-hounds-low.png`).

## 2. DOM припокривания (`intersectionArea > 4px²`)

### Outskirts / Combat (`m01-blood-at-the-ford`)
- **Реален HUD overlap — `51 px²` (`14.5 × 3.5 px`)**:
  - `div#belt-slot-1.belt-slot` (`"1 0"`): `[525.5, 612, 569.5, 656]`
  - `span.dialogue-queue-count` (`"Directive Final"`): `[469, 600.5, 540, 615.5]`
  - Причина: броячът/диалоговата кутия над долната лента слиза до `y = 615.5`, а `belt-slot-1` започва на `y = 612`.

### Town (`town-thornwick`)
- При +4.5 s зареждащият слой все още покриваше долния HUD бар (`p.tv-loading-tip` с rect `[285, 669.8, 995, 686.6]` и `span.tv-loading-status` с rect `[563.9, 603.8, 738.1, 619.8]`):
  - `#btn-quest` (`Q Quests`, `[646, 662, 698, 710]`) × `p.tv-loading-tip` — `874 px²`
  - `#btn-run` (`R Walk`, `[702, 662, 750, 710]`) × `p.tv-loading-tip` — `806 px²`
  - `#btn-char` (`C Stats`, `[496, 662, 542, 710]`) × `p.tv-loading-tip` — `773 px²`
  - `#btn-inv` (`I Inv`, `[546, 662, 592, 710]`) × `p.tv-loading-tip` — `773 px²`
  - `#btn-spells-hud` (`T Skills`, `[596, 662, 642, 710]`) × `p.tv-loading-tip` — `773 px²`
  - `#btn-alt-loot` (`ALT Loot`, `[754, 662, 800, 710]`) × `p.tv-loading-tip` — `773 px²`
  - (Преходен артефакт по време на зареждане, а не след като loading екранът се скрие.)

## 3. Кръстосана справка с визуалните находки от `VEL3`

1. **`docs/screenshots/vel3-hero-m-town-high.png` (Town)**:
   - Canvas-рендерираните етикети на NPC-тата (`Sergeant-at-Arms Garrick`, `Reeve ...rlow`, `Cooper Apprentice`, `Mar...`) се припокриват помежду си и минават зад спрайта на героя и съседните NPC-та.
   - `LIFE` и `MANA` етикетите са точно на долния ръб на кадъра.
2. **`docs/screenshots/vel3-combat-hounds-low.png` (Outskirts)**:
   - Банерът **`Thornwick Outskirts`** (`Fields the militia no longer patrols...`) се рендерира директно върху етикета **`Warrior`** и зелената HP лента над героя.
   - Диалоговият тост **`GARRICK CAPTAIN`** (`Three patrols overdue from Sunken Ford...`) закрива/припокрива тракера **`Slay Briar Matron and take the Ford Ledger · 126m`**.
   - `LIFE` и `MANA` етикетите са точно на долния ръб на кадъра.

## 4. Препоръки за собственика на UI (без промени в кода от AT4)

1. Да се повдигнат `span.globe-label` (`LIFE`/`MANA`) с поне `4 px`, за да останат изцяло в `720 px`.
2. Да се добави отстояние (`margin-bottom` / по-висок `bottom`) за диалоговата опашка (`span.dialogue-queue-count` / `GARRICK CAPTAIN` тоста), за да не докосва `#belt-slot-1` и тракера за целта.
3. При показване на zone intro банера (`Thornwick Outskirts`) да се измести по-нагоре в горната третина на екрана, за да не покрива героя и HP лентата му.
4. За градските NPC имена в canvas слоя да се добави collision/fade правило или показване само при hover/близост.

## Предавателна карта

- **built**: жив Playwright bounding-box одит на Town и Outskirts при `1280×720` + проверка за `console.error`/`pageerror` + кръстосана справка с `VEL3` кадрите + този доклад.
- **missing**: нов screenshot (по правило не се пазят untracked PNG без provenance).
- **broken**: `span.globe-label` (`LIFE`/`MANA`) е `bottom = 722` (+2 px извън `720 px`); `div#belt-slot-1` × `span.dialogue-queue-count` (`51 px²` overlap в Outskirts); canvas NPC labels и `Thornwick Outskirts` / `GARRICK CAPTAIN` припокриванията от `VEL3`.
- **not assessed**: състояние на отворени модални прозорци (Inventory/Skills/Shop) и мобилни резолюции.
- **Not yet played by a person**: да — автоматизиран Playwright одит.
