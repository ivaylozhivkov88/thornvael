# Q56 — Магазини, цени и злато sink: реверификация (2026-12-17)

Батч: q17-town-pass + town-economy + q24-gambling-ev + q55-economy-100h
— 29/29 зелени на текущия build.

- Магазини: вход ролва рафт с цени; buy таксува точно priceOf, sell плаща
  sellPrice (= price>>1); school learn/train/respec таксуват през
  townCommand (Q17 услуги, живи през реалния път).
- Цени: gear-prices.json е генериран от priceOf/sellPrice с guard (Q4);
  всеки non-key предмет има положителна цена (Q15).
- Sink-ове: gamble EV < цена при всяко ниво (Q24/Q55 проекция), train/
  respec/gamble/hire са повтаряемите разходи; златото има смисъл през
  цялата игра ( sink расте с power/ниво).

Промяна не е наложила; визуалният shop екран остава недостигнат от
canvas автоматизацията (Q27/Q32 бележки) — услугите са доказани през
townCommand пътя в тестовете.
