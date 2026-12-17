# Q62 — Диалози и NPC, всеки съществува: реверификация (2026-12-17)

Батч на текущия build: q12-dialogue-integrity + act1-dialogues +
dialogue-runtime + town-dialogue-nodes + h2-dialogue-choice —
**22/22** зелени.

Директна сверка със същата логика като guard-а (npcs.json +
field-npcs.json + per-act `src/data/<act>/towns.json`):
- Диалогни възли в `npc-dialogues.json`: **337**
- Различни speakers: **36**
- Runtime NPC регистър: **93** записа
- Липсващи speakers: **0**

Guard-ът (`q12-dialogue-integrity`) освен това пини: никой празен npc,
choice `next`/`sets_flag`/`requires_flag` сочат реалниProducer-и и възли,
седемте single-node greeting NPC-а остават single-node (fallback пътят в
`pickGreetingNode`). Промяна не е наложила.
