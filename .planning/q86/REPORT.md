# Q86 — Tutorial: първи минути (2026-12-17)

Реверификация на фиксираната tutorial група (`a076a66c` — тригерите не
са преработвани). Батч: `tests/tutorial.test.ts` — **1/1**.

Веригата в `src/data/tutorial.json` е цяла: 10 стъпки за 10 минути с
последователни `next` връзки и типизирани тригери —
select-hero → move-order → control-group → attack-move → cast-spell →
pause-tactics → loot-pickup → healing-potion → town-visit →
save-export. Всяка стъпка има heading/body popup (dismissable флаг),
minuteMark 1–10, уникални id-та.

Покритие на „нов играч без помощ": първите минути минават през
hero-select (Q27 жива снимка), движение/атака (controls hint в HUD),
лут и сейв път (tutorial стъпки 7/10) — входните екрани са снимани
живо в Q27/Q33. Пълен ръчен нов-аккаунт проход не е извършен тук;
веригата е доказана схемно и тригерно.
