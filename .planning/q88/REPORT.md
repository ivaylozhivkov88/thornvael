# Q88 — Кеш и зареждане: стар build не се сервира (2026-12-17)

Механизъм в `src/sw.ts` (четен изцяло) + `tests/sw-contract.test.ts`
**3/3**:

- **Нов worker поема веднага**: `install` → `skipWaiting()`; редът на
  одобрение в кода: чакащ worker активира само при затворени табове и
  е оставял играчите на стар build с дни (мотивът е записан в кода) —
  затова няма waiting.
- **Страниците се уведомяват**: `activate` прави `clients.claim()` и
  праща `THORNVAEL_UPDATED` към отворените прозорци; update banner-ът
  (`src/updatebanner.ts`) показва „нова версия — презареди" — видян
  на живо в Q73 снимката при смяна на build-а.
- **Старите кешове се чистят**: `cleanupOutdatedCaches()` при
  активиране; precache-ът е ревизиран по хешове (`__WB_MANIFEST`).
- **Навигацията е network-first**: HTML-ът (който сочи хешираните
  chunk-ове) се ревалидира на всяка навигация, precached shell е само
  offline fallback; editor/wiki страници са denylistaни от shell
  fallback-а. Асетите остават CacheFirst — стар build не може да се
  сервира след успешен fetch на новия HTML.

Обновяване без ръчно чистене: да, редът е автоматичен (нов deploy →
нов worker → banner → reload). Промяна не е наложила.
