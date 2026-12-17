# E7 — Catalog truth-up срещу runtime (2026-12-17)

Находка от Q25 доклада: описанията в `src/sim/item-catalog.ts`
(`BOSS_AFFIXES`) твърдяха бойни ефекти, които runtime-ът не прилага —
каталогът се консумира само от wiki билдера (`tools/build-wiki-data.mjs`).

## Поправено в източника на каталога

Десетте runtime афикса вече носят числата от combat кода
(`BOSS_MOD_THREATS` в `src/monster-info.ts`):

- lightning_enchanted: махнати „+75% Lightning Resist“/„Charged Bolts“ →
  2–5 counter-strike при удар + Holy Shock аура (резист бонус няма).
- cold_enchanted: махнат „Frost Nova on death“ → +50% Water res, +15% HP,
  Holy Freeze аура.
- fire_enchanted: „Corpse Explosion“ → точното: splash на удар + експлозия
  при смърт.
- stone_skin / extra_fast / extra_strong / spectral_hit: фалшивите проценти
  заменени с runtime числата (+25% HP/+4 def/+3 absorb; ×0.7 cd и ×1.3
  скорост; Might аура на пака; +5 acc/+3–5 щета/+40 Astral res).
- mana_burn: махнат „+20% Magic Resist“ → −10 мана на удар.
- cursed: „Amplify Damage“ → Weaken (−30% щета, 5 s) на 50% от ударите.
- teleporting: точното веднъж-под-⅓-механично описание.

## Нова находка при теста

Каталогът изобщо нямаше `magic_resistant` и `blessed_aura`, макар
respawn-ът да ги ролва и Super-Unique-тата да ги носят — wiki-то мълчеше за
два живи модификатора. Добавени са с runtime описания (+30 ко всички
елементи/+15% HP; +4–6 щета/+2 def/регенерация/Blessed Aim).

## Маркирани catalog-only

`multi_shot` и `aura_enchanted` никога не се присвояват в combat (grep:
само каталогът ги споменава) — описанията им казват „Catalog entry only“,
тип-коментарите също. `CHAMPION_TYPES` получи header бележка: wiki catalog
only, combat прилага champion като respawn ранг таг, не тези типове;
полетата с числа остават както са (DeepSeek wiki регенерацията решава
дали да ги печата) — тук не се „поправят“ с измислени числа.

## Guard

`tests/e7-catalog-truth.test.ts`: забранени фалшиви твърдения по афикс,
покритие на всички ролнати модификатори в каталога и регистъра,
catalog-only множеството е точно пинато на {multi_shot, aura_enchanted},
всеки Super-Unique мод е каталогизиран. Археологическият pin в
`tests/arpg-systems.test.ts` (12 записа) е актуализиран на 14 с коментар.

## Непипано по дизайн

Wiki регенерация (`tools/build-wiki-data.mjs` → `src/wiki/data/*`) не е
пускана — това е DeepSeek wiki повърхност; следващата регенерация ще вземе
новите описания от източника. Няма sim промяна, няма манифест промяна.
