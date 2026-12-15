# DEEPSEEK-STATUS

Обновява се след всяка завършена задача и на всеки 2 часа. Времената са Europe/Sofia.

## 2026-12-15 19:50 Sofia

- **Текуща задача:** T-041 (атлас strongbox/beacon/lantern/mill) — **ГОТОВА**; следваща **T-032** (партида 4, Акт II, на дневни парчета).
- **Свършено от последния отчет (18:56):**
  - **T-029** — партида 3 (`e3e859f`, `docs/T-029-BATCH-3-CHOICES.md`): m07 стражите са по сметката (южен печат като олтара на Mordred) + THE LEDGER; m08 бежанци + Velen засаден + реален oil избор (A: група 4 на 70% и −75 злато, B: +150 злато); m09 Krag Ironhide е маркиран от Silk Matron, премахнат „Glass in the Thicket“ (няма такова място на картата); m10 cultist-ите са сапьори на Morvessa + реален vault избор (A: +120 злато, m11 започва с 70% гарнизон, B: m11 защитниците +15% макс. живот и пълни редици); m11 Velen parley, Morvessa умира до Velen и signet ring ѝ е взет, пренаписан epilogue/ending/radio/texts, `hasMorvessaRing` вече се вдига от m11 + реален wagons избор (A: +50 злато и 2 резервни копиеносеца в m12, B: +350 злато и m12 стартира на 85%); странични 17 → 13 (махнати sq49/sq52/sq55/sq58), уникатни награди 14 → 5 (`uniques-act1-chronicle.json` 6 → 5), `quest-specs.json`, wiki регенерирани.
  - **T-033** — `393cab8`, `docs/T-033-STORY-PROPS-ATLAS.md`: 11 одобрени обекта от `gemini-delivery/props-story/` в `public/props-story/props-story.png` + `.json` (468×352) чрез нов `tools/pack-story-props.mjs`; 2 provenance реда в `assets.json` без преформатиране (+12 реда).
  - **T-041** — същият атлас разширен с още 4 кадъра (strongbox, beacon, lantern, mill) → 15 кадъра, 488×468, 180 569 байта; бележките в `assets.json` обновени; поправен biome `noUnusedImports` в `tools/pack-story-props.mjs` (причината CI на `393cab8` да падне).
  - **Compaction check (по искане на Ивайло):** `C:\Users\SD\.config\opencode\opencode.json` → `compaction.buffer` беше **"15%"** (не "83%"), оставен е **"15%"** без промяна; `auto: true` и `keep.tokens: 15000` непокътнати.
- **Commit-и:** `e3e859f` (T-029), `393cab8` (T-033), следващ комит: T-041 + biome fix + този отчет.
- **Проверка:** T-029: `typecheck` 0, `vitest` 262 файла 2126 passed / 1 skipped, build ok, Playwright smoke `D:/downloads/t029-smoke` (7 скрийншота: m08/m10/m11 избори, флагове и злато −75/+120/+350, m11 victory със signet ring, 0 page/console errors). T-033/T-041: `check:atlases` 0, `typecheck` 0, `vitest` 262 файла 2126 passed / 1 skipped, `npm run validate` OK, biome lint 0 грешки (385 warnings са стари).
- **CI/Deploy:** на `e3e859f` CI `49604744175` **success**; Deploy `49604743774` cancelled (нормално при нов push). На `393cab8` CI `49606022438` **failure** — biome `noUnusedImports` в `tools/pack-story-props.mjs`, поправено в следващия комит. Deploy `49606022265` queued. След push на T-041 комита се проверяват наново.
- **MUSE-CORRECTIONS:** прочетен; от 19:06 Go модел със старите лимити (дневна цел ~320 млн., пик 03:00–06:00 и 08:00–12:00 без тежка работа, седмично ~25%); T-050 код, T-008 и нов арт чакат „да“.
- **Токени (19:45 Sofia, pill `at=1797356718151`):** месец **31.9066%** (2 839 685 798 / 8.9B), седмица **10.6390%** (217 780 050 / 2.047B), ден **45.2258%** (120 752 962 / 267M); дневна цел ~320 млн. (3.6%) — остават ~199 млн. до целта. T-029+T-033+T-041 ≈ +11.3 млн. от 19:36 (общо +38.1 млн. днес ≈ +0.43 п.п. от месеца).
- **Блокажи:** T-050 код P1–P8, T-008 и нов арт чакат „да“ от Ивайло; 76 prefixed paperdoll armor пътя чака решение (T-050).
- **Точна точка за продължаване:** main @ T-041 commit; следва T-032 от `TASKS.md` редове 150–152; прочети `docs/MUSE-CORRECTIONS.md` преди старт.
- **Следваща задача:** T-032 (партида 4, Акт II: 14 дубликата, mq2 сцени, финал истина/лъжа, m18/m19 сцени, Voss/Vorn говорят, m18 зърно/огън, журнал счетоводна книга, странични 17, Probate/Sluice сцени, Акт II карта хъб, signet в Redmarsh) → T-013 → T-034 → T-035 → T-042 → T-012 → T-036 → T-037 → T-038 → T-039, после дългата опашка в `docs/DEEPSEEK-LONG-QUEUE.md`.
- **Прекъсвания:** безплатният модел удари Usage limit 19:06; Ивайло върна Go модела — работата продължи без загуба.
