# Зелен CI+Deploy на един HEAD — диагноза (2026-12-17, Ember)

## Точна причина за Deploy #1273 (320a9ca6, run 50088772001) и #1284 (cf66afea, run 50093917261)

И двата run-а: **completed / failure**, един и същ единствен провал
в job `e2e`, стъпка `Run npm run e2e` (76 passed, 1 failed):

```
e2e/hero-presentation.spec.ts:43 › skill thresholds and growth explanations are visible in Character Stats, including the cap
Error: expect(locator).toContainText(expected) failed
Locator: locator('#char-sheet [data-skill="2"]')
Expected substring: "Sorcery: Rank 0"
Error: element(s) not found (Timeout 5000ms)
at hero-presentation.spec.ts:59:25
```

CI кръговете на същите HEAD-ове (CI #1024 / #1035) са `cancelled`
от concurrency (паралелни push-ове отменят предишния run в групата).

## Коренна причина

Q149 преработката на Stats панела рендира в `src/heroui.ts` само
`classMeta.legacyTracks` за класа на героя (Warrior: Blade, Guard —
`src/skills/icons.ts`); тестът очаква Sorcery ред и на Warrior.
Blade/Guard assert-ите минават; Sorcery елементът не съществува
за Warrior, защото е Mage track.

## Фикс (в този commit)

Само тестова корекция в `e2e/hero-presentation.spec.ts`: преди
Sorcery assert-ите тестът превключва героя към Mage (`cls = 1`) и
refresh-ва панела — тогава `[data-skill="2"]` съществува по дизайн.
Без UI промени, без арт/модели/paperdoll/css пипане.

## Q150 статус (проверено по т.5)

В регистъра Q150 е `IN PROGRESS DeepSeek 2026-12-17 18:00 Sofia` —
не е обявен за DONE; корекция не се налага и няма да го маркирам
DONE без зелен CI+Deploy на същия HEAD + жив скрийншот + commit.

## Честен отчет: живо / runtime / непроверено

- Живо видяно днес: меню/create без грешка 3/3; избор на клас;
  Grimoire един списък; Stats breakpoint-и/resists; Codex
  Sets/Uniques/Pin (1/3, персистира след reload); quest journal
  следваща цел; телефонен HUD/create; звук toggle персистира.
- Само runtime/автоматизирано: бойната верига (hit/XP/drop/
  level-up на живо не е затворена — блокерите са в Q99–Q104
  редовете); shop/respec екраните не се отварят под автоматизация.
- Непроверено: production A/B SW тест (Q123.1); пълни човешки
  изигравания; реален телефон с пръст.
