# PERF-2 — fps и download след зоните (02.01.2027)

Реален Chrome (1280x720, GPU d3d11, `--ignore-gpu-blocklist`), production `dist` (vite build на `bf58b99b` + WebP врагове), локален preview :5355. Мерено с `performance.getEntriesByType('resource')` и `requestAnimationFrame` проби.

## Числа преди оптимизацията

- **Старт (boot до свят + art 110/110):** град 4.1–10.6 s (топъл/студен), предградия 8.4 s.
- **Download:** град **24.6–25.2 MB** (250 заявки), бойна зона ~25.2 MB; decoded ~30.3 MB; JS heap ~750 MB.
- **По тип:** PNG 15.57 MB (44 файла), WebP 7.86 MB (70), JS 1.11 MB, JPG 0.72 MB, JSON 0.42 MB.
- **Най-тежки ресурси:** `vfx/spells.png` 2.62 MB, `objects/wave3-objects.png` 1.72 MB, `vfx/static.png` 1.60 MB, `sprites/hero-warrior-mixamo.png` 1.39 MB, `art/slides/slide_act1_thornwick_rain.jpg` 0.70 MB, `townart/portrait-warrior-m.png` 0.60 MB, 4-те нови seamless текстури ~1.99 MB (swamp-terrain 533 KB, ash-seamless 490 KB, river-sand 487 KB, rocky-terrain 478 KB), `skillicons/skillicons.png` 0.42 MB, `art-wave3/city-buildings.png` 0.41 MB, paket12/13 walk листове по 0.27–0.38 MB.
- **FPS:** Willows 60.1, Sunken Sanctum 60.1, Outskirts 60.2 (avg 16.6 ms), град 60.2 (при чисто мерене) / 37.9 при тежък сеанс с 97 пропа и 31 светлини (p95 66.8 ms).

## Какво е направено (оптимизация)

- **Вражески спрайтове PNG → WebP q88/alpha92** (sharp, `public/art/sprites/enemies-act1/webp/*.webp`, 16 файла): **3721 KB → 510 KB (−3211 KB, −86%)**. `enemyImg()` вече зарежда WebP; PNG-тата остават за съвместимост. Спестява ~3.2 MB при бойните зони. Проверка: briar-hound се рисува коректно (screenshot `perf2-outskirts-webp.png` temp), 0 console/page грешки, e2e `iso-main.spec.ts` 4/4 зелени, `check-repo` passed.

## Заключение срещу целта

| Цел | Резултат | Статус |
|---|---|---|
| 60 fps на хардуер | Willows/Sanctum/Outskirts 60.1–60.2; град 60.2 при чисто мерене | **изпълнено** (градът пада до ~38 fps при тежък сеанс) |
| Старт под 10 s | 4.1–8.4 s (студен 8.4–10.6 s) | ~ изпълнено |
| Download под 10 MB | 24.8 MB град / ~22 MB бойна зона след WebP | **НЕ е изпълнено** |

## План за <10 MB (следваща стъпка, изисква пипане на preload пайплайна)

1. В изометричен режим да не се предзареждат класическите Pixi атласи и слайдове, които изо слоят не ползва: `vfx/spells.png` (2.62), `objects/wave3-objects.png` (1.72), `vfx/static.png` (1.60), `sprites/hero-warrior-mixamo.png` (1.39), `slide_act1_thornwick_rain.jpg` (0.70), `portrait-warrior-m.png` (0.60) → ~8.6 MB.
2. 4-те seamless текстури в по-ниска резолюция/качество (напр. 512 px WebP q82) → ~1.5 MB.
3. Lazy-load на paket12/13 walk листовете и skillicons само когато се показват → ~2–3 MB.
4. По желание: кеширане на статичния градски слой в offscreen canvas за град 60 fps и при тежък сеанс.

Без промяна по баланс/логика; арт файловете от Muse не са пипани (само форматна конверсия на вече декодирани вражески PNG към WebP).
