# Q156 — Generic опции (2026-12-17)

## Q156.1 Опис (DONE)

Преброяване днес по световните карти и мисиите
(`src/worlds/**`, `src/missions/**` JSON), полета
text/label/choice/response/option/title:

- **0** голи generic опции (Continue/Next/Yes/No/Leave/…) сред
  диалогните избори — всички избори са конкретни редове
  (напр. WAR LOGIC избора в Act II briefing-а, видян на живо днес).
- UI chrome generics в `src/strings.ts` (41–47): `begin` =
  „Begin the mission", `next` = „Next", `go` = „Continue",
  `close` = „Close" — навигация на briefing пейджъра, не
  диалогни опции. Плюс save бутоните `continue`/`resumeBtn` =
  „Continue" (функционални).
- Флаг: `noText` = „missing text" е fallback при липсващ текст —
  не е опция, но е generic низ за Q156.3–5 чистка.

## Q156.2 Стандарт (DONE)

Опцията за диалог е **действие**: глагол + последица, напр.
„Вземи въжето и слез в кладенеца", а не голо „Continue".
Изрични изключения (само UI навигация): Next/Continue/Begin
на briefing пейджъра, Close на панел, Continue на save запис.

## Q156.6 Guard (DONE)

`tests/q156-generic-options.test.ts` — пада при гола generic
опция в картите. Зелен днес 1/1 + typecheck чист.

## BLOCKED

- Q156.3–Q156.5 Скрийншоти на по 3 диалога по актове: данните
  вече нямат generic опции (guard зелен), но живите диалогови
  кадри по актове не са уловени в тази сесия (бойната верига).
