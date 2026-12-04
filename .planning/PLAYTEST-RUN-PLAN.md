# PLAYTEST RUN PLAN — без фиксиран час, пуска се при пълна готовност (цел: изигран Act I до 09:00)

Цел: реален пробег на Act I с двама агенти (PLAYER + SCRIBE), резултати до сутринта.

## Преди старт (readiness gate на всеки 30 мин; нищо не се пуска половин готово)
1. `gh run list --limit 3` в `D:\ROM 2 clone\game` — последният CI **и** Deploy трябва да са `success`.
   Ако не са: не пускай играча, кажи на потребителя какво е паднало.
2. Провери `http://127.0.0.1:4175/thornvael/?playtest=1` → 200.
   Ако не отговаря: `npm run preview -- --host 127.0.0.1 --port 4175 --strictPort` във фон (background shell) и изчакай 5 с.
3. Провери дали `.planning/PLAYTEST-RUN-PLAN.md` вече съдържа готовата команда за бота (долу).
   Ако липсва — виж резултата от агента `feat/playtest-bot-v2` и я допиши.

## PLAYER
- Предпочитан вариант: подобреният бот v2 (ако е слят в `main`):

```bash
cd "D:\ROM 2 clone\game"
node tools/playtest-drive.mjs --url http://127.0.0.1:4175/thornvael --minutes 75 --out .planning/playtest
```

- Ако ботът още не е слят/не работи: PLAYER агент (general) с Chrome през Playwright, реални клавиши и
  кликове, по `.planning/PLAYTEST-PROTOCOL.md`.
- PLAYER винаги пише: `.planning/playtest/events.json`, `run.json`, `shoots/NN-reason.png`.
- Не пипа продукционен код; не комитва.

## SCRIBE (след PLAYER)
Чете `events.json` + `run.json` + скрийншотите и пише в `.planning/playtest/`:
- `journal.md` — хронология по минути, на български, само доказани неща;
- `timeline.md` — таблица `t | мин | зона | събитие | резултат | цена` + блокове „темпо“ и „икономика“;
- `summary.json` — числа: време до първи куест/град/ниво/бос/край, смърти, злато, отвари;
- `map.html` — маршрут, бойни точки, куести, смърти, босове, слайдер по време;
- `defects.md` — дефекти по важност: блокиращи → баланс → козметични, всеки с доказателство.

## Накрая
- Доклад на български: какво е намерено, кои дефекти са блокиращи, следваща стъпка.
- Маркер `%USERPROFILE%\.claude\usage-limit\pending-resume.json` не се пипа, освен ако бюджетът наистина удари таван.
