# Q10, фаза 6, т.6 — браузъри

`tools/playtest-browser-smoke.mjs` зареди локалния build в Playwright Chromium и WebKit без грешки в страницата. Firefox не стартира в средата с код 3221225477 и грешка при достъп до Windows registry. Edge липсва на очаквания път.

Google Chrome, реален Safari/iOS и физически устройства остават за проверка. WebKit в Playwright покрива само част от поведението на Safari. Не са инсталирани допълнителни браузъри и не е проверен публикуван build.
