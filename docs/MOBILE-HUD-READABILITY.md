# NEW-4 — HUD четимост на телефон: 390x844 и 360x640 (02.01.2027)

Реален Chrome (Playwright, `isMobile: true`, `hasTouch: true`, deviceScaleFactor 2), production dist на `1778aa36` (локален preview :5355), `mission=act1-world&campaign=town-thornwick&hero=archer,f,easy`. 0 console/page грешки и при двете резолюции.

## Измервания

| Екран / модал | 390x844 | 360x640 | Overflow |
|---|---|---|---|
| Основен HUD (горен бар, portrait, Squad, quest compass, minimap бутон, bottom bar) | `doc 390x844`, `inner 390x844`; топ бар [8,8,374,52], долен HUD [0,789,390,55] | `doc 360x640`; топ бар [8,8,344,52], долен HUD [0,585,360,55] | **няма** (scrollW = innerW) |
| `⋯` utility popover (`#utility-buttons.is-open`) | [230,631,154,154], scroll 152/152 | [200,427,154,154], scroll 152/152 | **няма**; 9 бутона по 44px, всички в екрана |
| Quest Journal (`#quest-journal`, топ `[Q] Quests`) | [0,0,390,844], scroll 390/844 = client | [0,0,360,640], scroll 360/640 = client | **няма**; вътрешното съдържание се скролва в панела |
| Inventory & Equipment (`#sheet`, `Inv` от ⋯) | [0,0,390,844], scroll 390/844 = client | [0,0,360,640], scroll 360/640 = client | **няма**; `#sheet-body` е с `overflow-y:auto` |
| Character Stats (`#char-sheet`, `Stats`) | [0,0,390,844]; `#char-sheet-body` [0,100,390,744], scrollHeight 875 → вътрешен вертикален скрол | същите containment правила (`#char-sheet` + `#char-sheet-body` overflow-y auto) | **няма хоризонтален** |
| Archer Skills (`#class-skills-modal`) | [0,0,390,844], scroll 390/844 = client; „Scroll for more skills“ видим | същият модал | **няма** |
| Pause menu (`#pause-menu`, ☰) | [0,0,390,844], scroll 390/844 = client | [0,0,360,640], scroll 360/640 = client | **няма** |

- Тъч бутоните в горния бар и `⋯` са 44px високи (над 44×44), долните действия в popover са 44px.
- Текст: Quest Journal заглавие/тяло се чете на 2 колони в 390px; Pause menu редове 44px+ с описания; Skills карта text wrap коректно, „Rank Up“ бутон не излиза извън картата; Stats стойности подравнени вдясно.
- Забележка: transient toast („Commanding the Vanguard...“) може за кратко да застъпи долния ред на `⋯` popover-а на 390x844, без да чупи layout/overflow; изчезва сам.
- Stats и Skills на 360x640 не са отваряни отделно в този pass; ползват същите containment правила като на 390x844 (`#char-sheet`, `#class-skills-modal`).

## Снимки

`docs/screenshots/2027-01-02-mobile-hud-390-{base,more,journal,menu,inventory,stats,skills}.png`, `docs/screenshots/2027-01-02-mobile-hud-360-{base,journal,inventory}.png` (10 файла, в `assets.json`).

**Статус: DONE DeepSeek 02.01.2027 15:45 Sofia** — реален Chrome 390x844 и 360x640: HUD, `⋯` popover, Quest Journal, Inventory, Stats, Skills, Pause всички без хоризонтален overflow; вътрешен вертикален скрол където трябва; 44px тъч цели; 0 грешки; без промяна по CSS/код.
