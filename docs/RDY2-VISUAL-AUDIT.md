# RDY2 — Визуален одит PX1–PX5 + SPR1–SPR4 в живата игра (Low/Med/High)

Дата: 2026-12-19 ~14:20 Sofia. Агент: Ember (claim 14:10).
Build: `main-39X-2toG.js` (пресен след godray настройката по-долу).
Метод: три отделни контекста с `localStorage thornvael.graphicsMode` =
low/medium/high преди зареждане; герой Warrior през менюто; бой с Briar Hounds;
`__game.vfx()` probe за филтър веригата; `triggerMeteor` през същия debug hook
(методът на PX2/PX5 пробите) на Medium/High. 0 page грешки и на трите нива.

## Находки по нива (probe: кои филтри са във веригата)

| Ниво | airLayer филтри | Какво се вижда |
|---|---|---|
| Low | ∅ (веригата е null; bloom/godray инстанции съществуват, но не са закачени) | Чист бой без bloom halo; SPR сенки/outline/flash работят (`rdy2-low.png`) |
| Medium | 4 (bloom + shockwave/displacement + godray + motionblur) | Бой с bloom; метеор с motion streak (`rdy2-medium.png`) |
| High | 4 (същите, пълни стойности) | Бой с bloom, червени erosion puffs под хъндсовете (`rdy2-high.png`); метеор четим след настройката (`rdy2-high-meteor.png`, `rdy2-high-impact.png`) |

SPR елементите се виждат и на трите нива: меки контактни сенки под единиците,
златен outline на героя (спътникът е без), hit swing арки и damage числа;
hit-flash прозорецът (~8 тика) не е замразен в статичен кадър — доказан е с
unit тест (SPR3), тук се отбелязва честно като не-заснет в този пробег.

## Находка и настройка (единствена промяна в кода)

GodrayFilter-ът на PX5 (gain 0.55/0.32, alpha 0.85) при метеор потъмняваше
целия екран почти черен — същият воал се вижда и в оригиналния `px5-fall.png`.
Причина: филтърът се прилага върху прозрачния VFX слой; изходът му е черен
където няма лъчи, с alpha ~1 → непрозрачен воал над терена за времетраенето
на метеора. Това беше нечетимо в бой и на двете нива над Low.

Настройка в разрешената от RDY2 регулация: alpha 0.85 → 0.15, gain
Medium 0.32 → 0.12, High 0.55 → 0.20 (`src/vfx.ts`). След настройката
метеор кадрите са четими (леко затъмняване + motion streak долу в центъра),
веригата и probe резултатите остават същите. Структурна поправка (godray
върху отделен additive слой) е извън обхвата „само настройки“ и остава за
PX5/render собственика — записано като остатък, не се твърди за поправено
архитектурно.

## Предавателна карта — RDY2

- Задача / claim: RDY2, Ember, 2026-12-19 14:10 Sofia
- Commit: godray настройка + този доклад и скрийншоти; CI/Deploy — на същия HEAD след push (виж DONE реда)

| Критерий | Статус | Доказателство |
|---|---|---|
| PX1 bloom Low/Med/High | built | probe вериги + `rdy2-low/medium/high.png` |
| PX2 shockwave/displacement | built | probe (верига=4 на Med/High; displacement=on); пръстените не са замразени в кадър тук — PX2 доказателство от собствения му пробег остава валидно |
| PX3 erosion bursts | built | червени puffs в `rdy2-high.png`; `erosionBursts` брояч в probe |
| PX5 godray/motionblur | built след настройка | `rdy2-high-meteor.png` + `rdy2-high-impact.png` (чете се; преди — черен воал, виж находката) |
| SPR1 сенки / SPR2 motion / SPR4 outline | built | всички нива кадри |
| SPR3 hit flash жив кадър | not assessed | статичен кадър не улавя 8-тика прозорец; unit тест SPR3 го доказва |
| PX4 flipbook | missing | BLOCKED по арт (чака Ивайло), без промяна |
| Реален телефон / FPS числа | not assessed | headless Chromium; FPS е в RDY6 обхвата |

Not yet played by a person: не — автоматизиран Playwright пробег, никой човек не е играл този build.

## Честни остатъци

Godray архитектурата (върху прозрачен слой) остава структурно слаба — само
настройката е пипната; реален телефон и FPS профил не са мерени (RDY6).
