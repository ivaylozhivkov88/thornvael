# Мобилен тест — телефонна ширина 390x844 (02.01.2027)

Реален Chrome (Playwright, isMobile+hasTouch, deviceScaleFactor 2, 390x844), production dist `1778aa36` (след Q33 compact tavern и WASD fix), локален preview :5355, кампания `town-thornwick`, Easy Archer.

## Резултати

- **Viewport:** inner 390x844, документ без хоризонтален/вертикален скрол (390x844), `#iso-world` canvas 390x844 (пълно покритие).
- **HUD:** компактен горен бар (Gold 300, [Q] Quests, Save & Exit, меню), портрет Lv1, Squad (1), quest tracker в две линии, бутон за карта (+/-), HP/MP ленти над долния бар, 4 слота за отвари + LMB/RMB + „…“ меню — 7 видими бутона, нищо не излиза извън екрана.
- **Joystick:** `.virtual-stick-container` присъства и се вижда долу вляво (златен кръг); реален touch drag (CDP `Input.dispatchTouchEvent`: touchStart в центъра на базата → touchMove +38px надолу → touchEnd) задвижва героя: `[28.5,22.5] → [28.5,23.16]` (0.66 плочки), `is-dragging` е активен по време на drag и след отпускане героят спира (0.00 допълнително); pointerdown/pointermove идват с `pointerType: touch`; 0 грешки.
- **Бой на телефонна ширина:** след реално придвижване до `m01-outskirts` (enemies drawn 11) героят е в бой с глутницата: HP 97/100, балон „Hold the line!“, HUD/joystick/quest tracker видими, `docScrollW = 390` (без хоризонтален скрол), 0 грешки; снимка `docs/screenshots/2027-01-02-mobile-combat.png`.
- **FPS:** 60.2 fps за 4 s (стар тест) и **60.6 fps** за 2.5 s в бой на 390x844 (десктоп хардуер, същият GPU; на истински телефон ще е по-нисък — не е мерен на устройство).
- **Грешки:** 0 console/page грешки.
- **Скрийншоти:** `docs/screenshots/2027-01-02-mobile-390.png`, `docs/screenshots/2027-01-02-mobile-combat.png`.

## Забележки / за следващо

- На 390px височина 844 целият екран е сцена — добре; при по-нисък телефон (667px) не е тестван тук.
- При 390x844 loading overlay (`#tv-loading-screen`, „Summoning all cohorts & attire...“) стои видимо >20 s в headless преди да изчезне (десктоп зарежда за 4–8 s); вероятно е бавно декодиране на мобилния viewport/арт в headless, но заслужава отделна проверка на истински телефон. След като изчезне, HUD/бой/joystick работят с 60.6 fps.
- Пълният Quest Log модал на 390px не беше отворен в този тест (loading overlay блокира tap-а по време на прозореца); видим е quest tracker-ът в две линии. За следващ тест: изчакай overlay-а да изчезне и отвори `[Q] Quests`.
